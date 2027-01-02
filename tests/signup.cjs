// Run with node tests/signup.cjs. Never contact Auth or Firestore.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const html = read('index.html'), fb = read('firebase.js');
const section = (from,to) => {
  const start = fb.indexOf(from), end = fb.indexOf(to,start+1);
  assert.ok(start>=0 && end>start,from);
  return fb.slice(start,end);
};
assert.ok(html.includes('id="regNotice"') && html.indexOf('id="regNotice"') < html.indexOf('id="regDisplayName"'));
assert.doesNotMatch(html,/scheduleUsernameCheck/);
for (const id of ['regTermsChk','regActivity']) {
  const control = html.match(new RegExp('<input [^>]*id="'+id+'"[^>]*>'))[0];
  assert.match(control,/type="checkbox"/);
  assert.doesNotMatch(control,/\bchecked\b/);
  assert.equal(/\brequired\b/.test(control),id==='regTermsChk');
}

const stored = new Map([['brainspark.activity.disabled','no']]);
const connections = [];
let authCalls = 0, disconnected = 0;
const field = value => ({value,style:{}});
const preference = {};
const elements = {
  activityPrefs:{querySelector:()=>preference},
  regUsername:field('example'), regDisplayName:field('Test'), regGrade:field('ב'),
  regRole:field('child'), regPass:field('test.example.only'), regPass2:field('test.example.only'),
  regTermsChk:{checked:false, setAttribute(){}, focus(){this.focused=true}},
  regActivity:{checked:false}, authBtn:field(), authErr:field(), consentError:{hidden:true}
};
const env = vm.createContext({
  document:{getElementById:id=>elements[id]},auth:{currentUser:null},
  registering:false, loggingIn:false, unfinishedRegistration:null, interfaceText:s=>s, cleanUsername:s=>s,
  async createUserWithEmailAndPassword(){ authCalls++; throw new Error('Stopped before Auth'); },
  BrainActivity:{connect:opts=>connections.push(opts.uid),disconnect:()=>disconnected++},
  localStorage:{getItem:k=>stored.get(k), setItem:(k,v)=>stored.set(k,v), removeItem:k=>stored.delete(k)}
});
env.window = env;
vm.runInContext(section('function startActivity(', '// The URL selects')+
  section('function validMailbox(', 'window.fbLogin ='),env);

(async()=>{
  for (const role of ['child','parent']) {
    elements.regRole.value = role;
    elements.regTermsChk.checked = false;
    elements.regTermsChk.focused = false;
    elements.regActivity.checked = true;
    elements.consentError.hidden = true;
    const before = authCalls;
    await env.fbRegister();
    assert.equal(authCalls,before,'Activity opt-in cannot replace approval');
    assert.ok(!elements.consentError.hidden && elements.regTermsChk.focused);
    elements.regTermsChk.checked = true;
    elements.regActivity.checked = false;
    await env.fbRegister();
    assert.equal(authCalls,before+1,'Optional activity must not gate registration');
  }

  function visit(uid,isNew=false,share=false) {
    env.auth.currentUser = {uid};
    env.startActivity(env.auth.currentUser,true,isNew,share);
    return preference.checked;
  }
  assert.equal(visit('existing'),false,'Old device flags do not establish consent');
  assert.equal(visit('A',true,true),true);
  assert.equal(visit('B',true,false),false);
  assert.equal(visit('B'),false);
  assert.equal(visit('A'),true);
  preference.checked = false;
  preference.onchange();
  assert.equal(disconnected,1);
  assert.equal(visit('A'),false);
  preference.checked = true;
  preference.onchange();
  assert.equal(visit('B'),false);
  env.localStorage.getItem = () => { throw new Error('Storage blocked'); };
  assert.equal(visit('A'),false);
  assert.deepEqual(connections,['A','A','A']);
  console.log('Registration approval and per-account activity preferences passed');
})().catch(error=>{console.error(error); process.exitCode=1});
