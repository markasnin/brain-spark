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

// The shop uses the device's calendar day at transaction time.
(async function protection() {
  // A writer may be reused, and a transaction can finish after a user switch.
  let finishWrite, retryPurchase;
  const sharedWrite=()=>new Promise(resolve=>{finishWrite=resolve;});
  streak.restore('leaving',{},sharedWrite);
  streak.record(day('2028-03-03'));
  const purchase=streak.purchase('freeze',apply=>new Promise(resolve=>{
    retryPurchase=()=>resolve(apply({balance:30},null));
  }));
  streak.clear();
  assert.equal(streak.record(),false,'no progress while signed out');
  streak.restore('arriving',{},sharedWrite);
  finishWrite({lastDay:'2028-03-03',count:45});
  retryPurchase();
  assert.equal(await purchase,undefined);
  assert.equal(streak.status().best,0);
  assert.equal(streak.status().freezes,0);
  assert.equal(cache.has('brainspark.daily.v1.arriving'),false);

  let now;
  class Clock extends Date {
    constructor(...args) { super(...(args.length?args:[now])); }
  }
  const create=()=>vm.runInNewContext(source+';DailyStreak',{
    document:listeners,window:listeners,clearTimeout,Date:Clock
  });
  const at=(date,time)=>{now=day(date,time).getTime();};
  const a=create(), b=create();
  let cloud, wallet, writes;
  const login=(client,id='a')=>client.restore(id,{dailyRun:cloud}, local=>{
    cloud=client.reconcile(cloud,local);
    return cloud;
  });
  const buy=async apply=>{
    const next=apply(wallet,cloud);
    assert.deepEqual(apply(wallet,cloud),next,'retry does not mutate the snapshot');
    if(next){cloud=next.run;wallet=next.wallet;writes++;}
    return next;
  };
  const reset=(count=52,balance=40)=>{
    cloud=count?{lastDay:'2028-02-28',count}:null;
    wallet={balance,owned:['orbit'],selected:{frames:'orbit'}};
    writes=0;
    at('2028-02-28');
    login(a);
  };

  reset();
  at('2028-02-29','23:59');
  assert.equal(a.status().count,52);
  assert.equal(a.status().canContinue,true);
  at('2028-03-01');
  assert.equal(a.status().count,0);
  assert.equal(a.status().restorable,52);
  assert.equal(a.status().best,52);
  assert.equal(a.record(),true);
  assert.equal(a.status().count,1);
  assert.equal(a.status().best,52);
  login(b);
  assert.equal(b.bestOf({st:{dailyRun:cloud}}),52);
  assert.equal(b.bestOf({st:{bestStreak:52}}),52);
  assert.equal(b.bestOf({st:{maxStreak:999}}),0,'correct-answer combo is separate');
  assert.equal(b.status().restorable,52,'today can be finished before restoration');
  await a.purchase('restore',buy);
  assert.equal(a.status().count,53);
  assert.equal(a.status().best,53);
  assert.equal(a.status().protection,'restore');
  assert.equal(a.record(),false);
  assert.equal(await b.purchase('restore',buy),undefined,'stale second tab');
  login(b);
  assert.equal(b.status().restorable,0);
  assert.equal(b.status().best,53);
  assert.equal(wallet.balance,28);
  assert.equal(wallet.selected.frames,'orbit');
  assert.equal(writes,1);

  reset();
  at('2028-03-01');
  await a.purchase('freeze',buy);
  assert.equal(a.status().count,0,'a new freeze cannot cover yesterday');
  await a.purchase('restore',buy);
  assert.equal(a.status().done,false);
  assert.equal(a.status().count,52);
  assert.equal(a.status().canContinue,true);
  assert.equal(wallet.balance,20);
  a.record();
  at('2028-03-03');
  assert.equal(a.status().count,53);
  assert.equal(a.status().protection,'freeze');
  assert.equal(a.status().restorable,0);
  assert.equal(a.status().freezes,0);
  assert.equal(a.status().done,false);
  a.record();
  assert.equal(a.status().best,54);
  assert.equal(a.status().count,54);
  login(b);
  assert.equal(b.status().count,54);
  assert.equal(b.status().freezes,0);
  at('2028-03-05');
  assert.equal(b.status().count,0,'can only use a freeze once');
  assert.equal(b.status().restorable,54);
  at('2028-03-06');
  assert.equal(b.status().restorable,0);
  assert.equal(await b.purchase('restore',buy),undefined);
  b.record();
  assert.equal(b.status().count,1);
  assert.equal(b.status().best,54);

  reset(0,8);
  login(b);
  await Promise.all([a.purchase('freeze',buy),b.purchase('freeze',buy)]);
  assert.equal(writes,1);
  assert.equal(wallet.balance,0);
  at('2028-04-15');
  login(a);
  assert.equal(a.status().count,0);
  assert.equal(a.status().freezes,1,'freeze waits until first completion');
  a.record();
  at('2028-04-16');
  a.record();
  at('2028-04-17','23:59');
  assert.equal(a.status().freezes,1);
  at('2028-04-18');
  assert.equal(a.status().freezes,0);
  assert.equal(a.status().count,2);
  at('2028-04-19');
  assert.equal(a.status().count,0,'one freeze cannot cover two consecutive missed days');
  assert.equal(a.status().restorable,0);
  assert.equal(a.status().best,2);

  // Every successful transaction adds one, including same-day purchases in
  // stale tabs. The buy helper replays each transaction before committing it.
  reset(52,32);
  login(b);
  await Promise.all([a.purchase('freeze',buy),b.purchase('freeze',buy)]);
  assert.equal(writes,2);
  assert.equal(wallet.balance,16);
  const firstPair=cloud;
  await a.purchase('freeze',buy);
  assert.equal(a.status().freezes,3);
  at('2028-02-29','23:59');
  await b.purchase('freeze',buy);
  assert.equal(b.status().freezes,4,'can top up before midnight');
  assert.equal(wallet.balance,0);
  assert.equal(await b.purchase('freeze',buy),undefined);
  assert.equal(writes,4);
  // Merging a duplicate or older cache must neither lose nor duplicate stock.
  cloud=a.merge(a.merge(cloud,cloud),firstPair);
  login(a);
  assert.equal(a.status().freezes,4);
  for(let i=1;i<=4;i++) {
    at('2028-03-0'+i);
    const info=a.status();
    assert.equal(info.freezes,4-i,'one freeze per missed day');
    assert.equal(info.count,52);
    assert.equal(info.best,52);
    assert.equal(info.done,false);
    assert.equal(info.protection,'freeze');
    assert.equal(info.restorable,0);
  }
  // A player coming back after the whole gap sees the same result.
  login(b);
  assert.equal(b.status().freezes,0);
  assert.equal(b.status().count,52);
  assert.equal(b.record(),true);
  assert.equal(b.status().count,53,'only completing a challenge advances the streak');
  login(a);
  assert.equal(a.status().freezes,0);
  assert.equal(a.status().best,53);

  reset();
  await a.purchase('freeze',buy);
  await a.purchase('freeze',buy);
  at('2028-03-03');
  assert.equal(a.status().count,0,'three missed days exhaust two freezes');
  assert.equal(a.status().freezes,0);
  assert.equal(a.status().restorable,0,'a multi-day gap cannot be restored');
  assert.equal(await a.purchase('restore',buy),undefined);
  await a.purchase('freeze',buy);
  await a.purchase('freeze',buy);
  login(b);
  assert.equal(b.status().count,0,'buying a stack cannot protect past days');
  assert.equal(b.status().freezes,2);
  b.record();
  at('2028-03-06');
  assert.equal(b.status().count,1);
  assert.equal(b.status().freezes,0);

  // Legacy inventory stored a single grant as a calendar date.
  reset();
  cloud={...cloud,freezeDays:[Date.UTC(2028,1,28)/86400000]};
  login(a);
  assert.equal(a.status().freezes,1);
  await a.purchase('freeze',buy);
  login(b);
  assert.equal(b.status().freezes,2,'a new purchase stacks on an old grant');
  at('2028-03-02');
  assert.equal(b.status().count,52);
  assert.equal(b.status().freezes,0);

  reset(0,800);
  for(let i=0;i<100;i++) assert.ok(await a.purchase('freeze',buy));
  login(b);
  assert.equal(b.status().freezes,100,'no small inventory limit');
  assert.equal(wallet.balance,0);
  b.record();
  at('2028-03-01');
  assert.equal(b.status().freezes,99);

  reset(52,7);
  assert.equal(await a.purchase('freeze',buy),undefined);
  assert.equal(await a.purchase('unknown',buy),undefined);
  assert.equal(a.status().freezes,0);
  assert.equal(wallet.balance,7);
  reset();
  await assert.rejects(a.purchase('freeze',async()=>{throw Error('offline');}));
  assert.equal(a.status().freezes,0);
  assert.equal(await a.purchase('restore',buy),undefined);
  assert.equal(writes,0);
  const rollOver=async apply=>{at('2028-02-29');return buy(apply);};
  assert.equal(await a.purchase('freeze',rollOver),undefined);
  assert.equal(writes,0);
  await a.purchase('freeze',buy);
  at('2028-03-01');
  assert.equal(a.status().freezes,0);
  await a.purchase('freeze',buy);
  assert.equal(a.status().freezes,1);
  a.record();
  at('2028-03-03');
  assert.equal(a.status().count,53);
  assert.equal(a.status().freezes,0);
  a.clear();
  assert.equal(a.status().best,0);
  assert.equal(a.status().freezes,0);
  assert.equal(await a.purchase('freeze',buy),undefined);
  // Replay a year with a reference counter and frequent device changes.
  reset(0,10000);
  let count=0, best=0, recent=-5, stock=0, seed=857;
  const roll=n=>{seed=seed*16807%2147483647;return seed%n===0;};
  for(let day=0;day<366;day++){
    now=new Date(2028,0,1+day,12).getTime();
    const client=day%2 ? a : b;
    login(client);
    let recovery=0;
    if(count && day-recent>=2) {
      if(stock) stock--;
      else {
        if(day-recent===2) recovery=count;
        count=0;
      }
    }
    assert.equal(client.status().count,count,'rollover '+day);
    assert.equal(client.status().restorable,recovery,'recovery '+day);
    assert.equal(client.status().freezes,stock,'inventory '+day);
    if(roll(6)) {
      const n=roll(3)?2:1;
      for(let i=0;i<n;i++) assert.ok(await client.purchase('freeze',buy));
      stock+=n;
    }
    if(recovery && roll(2)) {
      assert.ok(await client.purchase('restore',buy));
      count=recovery;
    }
    if(!roll(3)){
      assert.ok(client.record());
      assert.equal(client.record(),false);
      count++;recent=day;
    }
    best=Math.max(best,count);
    assert.equal(client.status().best,best,'record '+day);
    assert.equal(client.status().count,count,'after completion '+day);
    assert.equal(client.status().freezes,stock,'stock '+day);
  }
  assert.ok(cloud.ranges.length<15,'expired history was trimmed');
  console.log('Best streak, missed days, freeze, recovery, transaction retries and failed purchases passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
