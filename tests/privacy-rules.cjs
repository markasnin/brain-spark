// Run against the local demo-family Firestore emulator only:
// node tests/privacy-rules.cjs [port]   (default 8219)
'use strict';
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const port = process.argv[2] ?? '8219';
assert.ok(/^[1-9]\d{0,4}$/.test(port) && Number(port) <= 65535, 'Expected a numeric local emulator port');
const root = 'projects/demo-family/databases/(default)/documents';
const base = 'http://127.0.0.1:' + port + '/v1/' + root;
const reporter = 'gCw35pToIaYbmejcOox7DY5XQn73'; // Same emulator role as activity-rules.cjs.
const suffix = randomUUID().replaceAll('-', '');
const alice = 'alice-' + suffix, bob = 'bob-' + suffix, newcomer = 'new-' + suffix;
const username = 'player' + suffix;
const account = '/users/' + alice, handle = '/handles/' + username, profile = '/publicProfiles/' + alice;
let checks = 0;

function emulatorToken(uid) {
  const encode = x => Buffer.from(JSON.stringify(x)).toString('base64url');
  const iat = Math.floor(Date.now() / 1000);
  return encode({ alg: 'none', typ: 'JWT' }) + '.' + encode({
    sub: uid, user_id: uid, aud: 'demo-family', iss: 'https://securetoken.google.com/demo-family',
    iat, exp: iat + 3600, firebase: { sign_in_provider: 'password' }
  }) + '.';
}

function value(x) {
  if (Array.isArray(x)) return { arrayValue: { values: x.map(value) } };
  if (typeof x === 'object') return { mapValue: { fields: fields(x) } };
  if (Number.isInteger(x)) return { integerValue: String(x) };
  return typeof x === 'string' ? { stringValue: x } : { booleanValue: x };
}
const fields = data => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, value(v)]));
const write = (path, data) => ({ update: { name: root + path, fields: fields(data) } });
const merge = (path, data) => ({ ...write(path, data), updateMask: { fieldPaths: Object.keys(data) } });

async function check(uid, path, status, body, method = body ? 'POST' : 'GET') {
  const headers = { 'Content-Type': 'application/json' };
  if (uid) headers.Authorization = 'Bearer ' + emulatorToken(uid);
  const response = await fetch(base + path, {
    method, headers, body: JSON.stringify(body), redirect: 'error', signal: AbortSignal.timeout(15000)
  });
  const result = await response.text();
  const target = body?.writes?.map(w => w.update.name + ' [' + Object.keys(w.update.fields) + ']').join(', ');
  assert.equal(response.status, status, (uid || 'guest') + ' ' + method + ' ' + (target || path) +
    ' expected ' + status + ', got ' + response.status + ' ' + result.slice(0, 300));
  checks++;
  if (status === 200 && method === 'GET') return JSON.parse(result).fields;
}
const commit = (uid, status, ...writes) => check(uid, ':commit', status, { writes });

async function main() {
  const stats = { score: 19, level: 1, totalSolved: 3, specialGlowColor: '#456abc', specialBadgeColor: '' };
  const visible = { username, displayName: 'Sample', grade: 'ב', st: stats };
  const privateData = {
    ...visible, contactEmail: 'sample@example.invalid', cfg: { sound: false }, friends: [bob],
    termsAccepted: true, gender: 'f', createdAt: Date.now(),
    st: { ...stats, history: [{ q: '1 + 2', answer: 3 }], dailyRun: { count: 1, best: 4 } }
  };

  // A pre-existing account and a new registration exercise both client write patterns.
  await commit(alice, 403, write(account, privateData));
  await commit(alice, 200, write(account, privateData), write(handle,{uid:alice}));
  assert.deepEqual(await check(alice, account, 200), fields(privateData));
  for (const who of [null, bob, reporter]) {
    await check(who, account, 403);
    await commit(who, 403, merge(account, { contactEmail: 'other@example.invalid' }));
    await check(who, account, 403, undefined, 'DELETE');
  }
  for (const who of [null, alice, bob, reporter]) {
    await check(who, '/users', 403);
    await check(who, '/handles', 403);
    if (who !== reporter) await check(who, '/publicProfiles', 403);
  }
  // The legacy username query must not expose private documents, even at limit one.
  await check(bob, ':runQuery', 403, { structuredQuery: {
    from: [{ collectionId: 'users' }], limit: 1,
    where: { fieldFilter: { field: { fieldPath: 'username' }, op: 'EQUAL', value: value(username) } }
  } });
  await check(alice, handle, 200);
  await commit(alice, 200, write(handle, { uid: alice }), write(profile, visible));
  const bobProfile = { ...visible, username: 'friend' + suffix, displayName: 'Friend', grade: '' };
  await commit(bob, 200, write('/users/' + bob, bobProfile),
    write('/handles/' + bobProfile.username, { uid: bob }), write('/publicProfiles/' + bob, bobProfile));
  await check(bob, '/users/' + bob, 200);
  await check(alice, '/users/' + bob, 403);
  await check(null, handle, 403);
  await check(null, profile, 403);
  await check(reporter, '/publicProfiles', 200);
  assert.deepEqual(await check(bob, handle, 200), fields({ uid: alice }));
  assert.deepEqual(await check(bob, profile, 200), fields(visible));

  // Friend updates and public score saves must leave recovery and history data private.
  const updated = { ...visible, st: { ...stats, bestStreak: 4 } };
  await commit(alice, 200, merge(account, { friends: [bob, newcomer] }),
    write(handle, { uid: alice }), write(profile, updated));
  for (const key of ['contactEmail', 'cfg', 'friends', 'gender', 'termsAccepted', 'createdAt']) {
    await commit(alice, 403, merge(profile, { [key]: privateData[key] }));
  }
  for (const bad of [{ history: privateData.st.history }, { dailyRun: privateData.st.dailyRun }, { bestStreak: -1 }]) {
    await commit(alice, 403, merge(profile, { st: { ...stats, ...bad } }));
  }
  await commit(alice, 403, merge(handle, { contactEmail: privateData.contactEmail }));
  await commit(alice, 403, merge(account, { username: 'changed' + suffix }));
  await commit(alice, 403, merge(account, { admin: true }));
  await commit(bob, 403, write(profile, visible));
  await commit(bob, 403, merge('/publicProfiles/' + bob, { username }));
  await commit(newcomer, 403, write('/users/' + newcomer, { username: 'asasin' }));
  await commit(newcomer, 403, write('/users/' + newcomer, { username }), write(handle, { uid: newcomer }));
  await check(newcomer, '/users/' + newcomer, 404);
  assert.deepEqual(await check(bob, handle, 200), fields({ uid: alice }));
  assert.deepEqual(await check(bob, profile, 200), fields(updated));
  assert.deepEqual(await check(alice, account, 200), fields({ ...privateData, friends: [bob, newcomer] }));
  console.log('PASS ' + checks + ' emulator requests covering private accounts and the friend directory');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
