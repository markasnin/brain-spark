// node tests/daily-streak.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../daily-streak.js'), 'utf8');
const listeners = {addEventListener() {}};
const cache = new Map();
const streak = vm.runInNewContext(source+';DailyStreak', {
  document:listeners, window:listeners, clearTimeout,
  localStorage:{getItem:k=>cache.get(k), setItem:(k,v)=>cache.set(k,v)}
});
const day = (date, time = '00:00') => new Date(date+'T'+time+':00');
const writes = [];
const save = run => { writes.push(run); return run; };
streak.restore('first', {}, save);
assert.equal(streak.status(day('2026-12-30')).count, 0);
assert.equal(streak.status(day('2026-12-30')).canContinue, false);
assert.equal(streak.record(day('2026-12-30','23:59')), true);
assert.equal(streak.record(day('2026-12-30','23:59')), false);
assert.equal(writes.length, 1);
assert.equal(streak.status(day('2026-12-31')).done, false);
assert.equal(streak.status(day('2026-12-31')).canContinue, true);
assert.equal(streak.status(day('2026-12-31')).count, 1);
assert.equal(streak.record(day('2026-12-31')), true);
assert.equal(streak.record(day('2027-01-01')), true);
assert.equal(streak.status(day('2027-01-01')).count, 3);
assert.equal(streak.status(day('2027-01-01')).canContinue, false);
assert.equal(streak.status(day('2027-01-03')).count, 0);
assert.equal(streak.status(day('2027-01-03')).canContinue, false);
streak.record(day('2027-01-03'));
assert.equal(writes.at(-1).count, 1);

// No cross-account credit, even when the shared device has pending data.
streak.restore('second', {}, save);
assert.equal(streak.status(day('2027-01-03')).count, 0);
assert.equal(streak.status(day('2027-01-03')).canContinue, false);
streak.restore('first', {}, save);
assert.equal(streak.status(day('2027-01-03')).done, true);
assert.equal(writes.at(-1).lastDay, '2027-01-03');
streak.restore('legacy', {dailyDate:day('2028-02-28').toDateString(), dailyDone:true}, save);
streak.record(day('2028-02-29'));
streak.record(day('2028-03-01'));
assert.equal(writes.at(-1).count, 3);

const run = (n, count) => ({lastDay:'2026-01-'+String(n).padStart(2,'0'), count});
for (const [a,b,count] of [[run(5,4),run(5,1),4], [run(5,5),run(7,2),7],
  [run(5,5),run(7,4),7], [run(5,4),run(7,1),1]]) {
  for (const [x,y] of [[a,b],[b,a]]) {
    assert.equal(streak.merge(x,y).count, count);
    assert.equal(streak.merge(x,y).lastDay, b.lastDay);
  }
}
for (const dates of [['2026-03-27','2026-03-28'],['2026-10-25','2026-10-26']]) {
  streak.restore(dates[0], {}, save);
  streak.record(day(dates[0]));
  assert.equal(streak.status(day(dates[1])).canContinue, true);
  streak.record(day(dates[1]));
  assert.equal(streak.status(day(dates[1])).canContinue, false);
  assert.equal(writes.at(-1).count, 2);
}
console.log('Daily calendar, recovery, legacy data and device merge checks passed');
