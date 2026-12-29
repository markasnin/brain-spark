const assert=require('node:assert/strict');
const fs=require('fs'),vm=require('vm'),path=require('path');
let now=Date.now(),tick;
const listeners={},events={addEventListener:(type,fn)=>listeners[type]=fn};
const w={...events,crypto:require('node:crypto').webcrypto};
const env=vm.createContext({window:w,document:{...events,hidden:false},crypto:w.crypto,
  Date:class extends Date{static now(){return now}},
  setInterval:fn=>{tick=fn;return 1},clearInterval:()=>{tick=null},uiTranslations:new Map(),ALL_CATS:[{id:'add'},{id:'graphs'}]});
for(const file of ['activity-tracker.js','activity-report.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env);
const a=w.BrainActivity,r=w.ActivityReport,calls=[];
let grade='א';
const options={uid:'one',grade:()=>grade,signIn:true,isNew:false,save:(id,data,first)=>calls.push({id,data,first})};
a.connect(options);
a.connect(options);
assert.equal(calls.length,1);
a.startGame('trail');
now+=30000;
a.finishGame('trail');
const q={grade:'א',cat:'add',skillKey:'א:add:pick1',text:'Never copy this',answer:9999};
a.question(q);a.question(q);
a.question({cat:'graphs',variantKey:'graphs:variant:1',text:'Never copy this'});
now+=90000;tick();
a.flush();
assert.equal(calls.length,3);
const v=calls.at(-1).data;
assert.equal(v.activeSeconds,120);
assert.equal(v.stats.includes('Never'),false);
assert.equal(v.stats.includes('9999'),false);
assert.deepEqual(JSON.parse(v.stats).games.trail,{starts:1,finishes:1,seconds:30});
assert.equal(JSON.parse(v.stats).questions.add['א:add:pick1'],1);
now+=90000;tick();
a.flush();
assert.equal(calls.length,3);
listeners.pointerdown();
now+=5000;
env.document.hidden=true;
listeners.visibilitychange();
assert.equal(calls.at(-1).data.activeSeconds,125);
now+=500000;
tick();
env.document.hidden=false;
listeners.visibilitychange();
now+=2000;a.flush();
assert.equal(calls.at(-1).data.activeSeconds,127);
now+=2000000;listeners.keydown();
assert.equal(calls.at(-1).first,true);
assert.equal(calls.at(-1).data.signIn,false);
assert.notEqual(calls.at(-1).id,calls[0].id);
grade='ז';a.startGame('mushroom');
now+=45000;a.flush();
assert.equal(calls.at(-1).data.grade,'ז');
assert.equal(JSON.parse(calls.at(-1).data.stats).games.mushroom.seconds,45);
const profiles=[r.profile('one',{username:'Ada',grade:'ז',contactEmail:'never',st:{history:[
  {cat:'add',q:'never',userAns:'never',ts:now-2000,qObj:q}]}}),r.profile('two',{username:'Ben',grade:'ג'})];
assert(!JSON.stringify(profiles).includes('never'));
assert.equal(profiles[0].history,undefined);
const sessions=[{...v,started:now-2000},{...calls.at(-1).data,started:now-1000},
  {...v,uid:'two',started:now-1000,isNew:true,grade:'ג',stats:'{malformed'},
  {...v,started:now-5000,uid:'outside'}];
const all=r.summarize(sessions,profiles,now-3000);
assert.equal(all.users.size,2);
assert.equal(all.newUsers.size,1);
assert.equal(all.accounts.find(a=>a.uid==='two').created,now-1000);
assert.equal(all.logins,2);
assert.equal(all.visits,3);
assert.equal(all.hours.reduce((a,b)=>a+b),3);
assert.equal(all.questions,2);
assert.equal(all.plays,2);
assert.equal(all.accounts[0].grade,'ז');
assert.equal(r.summarize(sessions,profiles,now-3000,'א').games.size,1);
assert.equal(r.summarize(sessions,profiles,now-3000,'ז').questions,0);
assert.equal(r.summarize(sessions,profiles,now-3000,'א',true).questions,2);
const initialGrade=r.summarize(sessions,profiles,now-3000,'א');
assert.equal(initialGrade.accounts[0].grade,'ז');
assert.deepEqual([...initialGrade.accounts[0].playedGrades],['א']);
const excluded=r.summarize(sessions,profiles,now-3000,'',false,'one');
assert.equal(excluded.accounts.length,1);
assert.equal(excluded.visits,1);
assert.equal(excluded.plays,0);
assert.equal(r.summarize(sessions,profiles,now-3000,'',true,'one').questions,0);

// Timelines use the visit's local start time. Multiple visits by one account
// count once in each distinct user bucket even after an account changes grade.
const ts=(date,hour=0,min=0)=>+new Date(2026,9,date,hour,min);
const roster=[
  r.profile('a',{username:'A',grade:'ז',createdAt:{toMillis:()=>ts(1)},contactEmail:'private',
    st:{bestStreak:52,dailyRun:{count:2,best:52,ranges:['private']},maxStreak:999,
      history:[{cat:'add',ts:ts(8),qObj:{...q,answer:'private'},userAns:'private'}]}}),
  r.profile('b',{username:'B',grade:'א',st:{bestStreak:3,dailyRun:{count:3}}}),
  r.profile('idle',{username:'C',grade:'א',st:{bestStreak:17}})
];
assert.equal(r.profile('invalid',{st:{dailyRun:{count:-1,best:'50'},bestStreak:1.3}}).bestStreak,0);
const entries=[
  {uid:'a',started:ts(8,9,6),grade:'א',signIn:true,activeSeconds:70,stats:JSON.stringify({
    games:{trail:{starts:2,finishes:1,seconds:30}},questions:{add:{easy:3,'invalid key':12}}})},
  {uid:'a',started:ts(9,9),grade:'ז',signIn:false,activeSeconds:40,stats:JSON.stringify({
    games:{trail:{starts:1,finishes:1,seconds:20}},questions:{graphs:{easy:1}}})},
  {uid:'a',started:ts(8,9,29),grade:'א',signIn:false,activeSeconds:5,
    stats:JSON.stringify({questions:{add:{easy:2,hard:-4}},answer:'private'})},
  {uid:'b',started:ts(8,9),grade:'א',signIn:true,activeSeconds:10,stats:'broken'},
  {uid:'missing',started:ts(9),grade:'parent',signIn:false,activeSeconds:15,stats:'{}'},
  {uid:'owner',started:ts(8),grade:'א',signIn:true,activeSeconds:30,stats:'{}'},
  {uid:'old',started:ts(7,23,59),grade:'א',signIn:true,activeSeconds:30,stats:'{}'}
];
const summary=r.summarize(entries,roster,ts(8),'',false,'owner');
const totals=row=>[row.users.size,row.visits,row.logins,row.seconds,row.plays,row.questions];
assert.deepEqual(totals(summary),[3,5,2,140,3,6]);
assert.equal(summary.byDay.size,2);
assert.equal(summary.byHour.length,24);
assert.deepEqual(totals(summary.byDay.get(ts(8))),[2,3,2,85,2,5]);
assert.deepEqual(totals(summary.byDay.get(ts(9))),[2,2,0,55,1,1]);
assert.deepEqual(totals(summary.byHour[9]),[2,4,2,125,3,6]);
assert.deepEqual(totals(summary.byHour[0]),[1,1,0,15,0,0]);
assert.deepEqual(totals(summary.byHour[1]),[0,0,0,0,0,0]);
assert.deepEqual(totals(summary.grades.get('א')),[2,3,2,85,2,5]);
assert.equal(summary.byHour[9].visits,summary.hours[9]);
assert.equal(summary.byHour[9].logins,summary.signInHours[9]);
assert.equal(summary.byDay.get(ts(9)).visits,summary.days.get(ts(9)));
const user=summary.accounts.find(p=>p.uid==='a');
assert.equal(user.created,0);
assert.equal(user.bestStreak,52);
assert.equal(user.total,3);
assert.deepEqual(totals(user),[1,3,1,115,3,6]);
assert.equal(user.topics.get('add').total,5);
assert.equal(user.games.get('trail').total,3);
assert.equal(user.games.get('trail').finishes,2);
assert.equal(user.games.get('trail').seconds,50);
assert.deepEqual(Array.from(user.sessions,s=>s.start),[ts(9,9),ts(8,9,29),ts(8,9,6)]);
assert.deepEqual({...user.sessions[2]},{start:ts(8,9,6),grade:'א',signIn:true,seconds:70,plays:2,questions:3});
assert.equal(summary.accounts.find(p=>p.uid==='b').bestStreak,3);
assert.equal(summary.accounts.find(p=>p.uid==='idle').bestStreak,17);
assert.equal(summary.accounts.find(p=>p.uid==='missing').bestStreak,0);
assert.doesNotMatch(JSON.stringify([roster,summary.accounts]),/private|contactEmail|answer|userAns|ranges/);
const filtered=r.summarize(entries,roster,ts(8),'ז',false,'owner');
assert.deepEqual(totals(filtered.byHour[9]),[1,1,0,40,1,1]);
assert.equal(filtered.accounts[0].sessions.length,1);
assert.equal(filtered.accounts[0].topics.has('add'),false);
const saved=r.summarize(entries,roster,ts(8),'',true,'owner');
assert.equal(saved.questions,6);
assert.equal(saved.byHour[9].questions,6);
assert.equal(saved.byDay.get(ts(8)).questions,5);
assert.equal(saved.people.get('a').questions,6);
a.disconnect();
assert.equal(tick,null);
const n=calls.length;
listeners.pointerdown();
assert.equal(calls.length,n);
console.log('Activity tracker, timing, privacy, roster, grade and report tests passed');
