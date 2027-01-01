// node tests/privacy-client.cjs. Exercise the same projection and account guards used by the app.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const js=read('firebase.js'),ui=read('ui.js');
const part=(s,a,b)=>{const i=s.indexOf(a), j=s.indexOf(b,i+1);assert.ok(i>=0 && j>i);return s.slice(i,j);};
const writes=[],pending=[],auth={currentUser:{uid:'first'}};
const prefs={score:5,xp:0,level:2,totalSolved:7,correctCount:1,learnedTopics:[],dailyRun:{best:19},history:[]};
let cloud={username:'test',displayName:'Test',grade:'ז',st:structuredClone(prefs),friends:['friend'],cfg:{email:'private'}};
const events={},elements=new Map();
let fail=false,loseAck=false,hold;
const element=()=>({dataset:{},style:{},setAttribute(){},remove(){elements.delete(this.id);}});
const env=vm.createContext({
  db:{},auth,_fb:{auth},_fbUser:auth.currentUser,st:prefs,cfg:{email:'private'},
  _displayName:'Test',_username:'test',_grade:'ז',_friends:['friend'],
  DailyStreak:{bestOf:d=>d.st?.dailyRun?.best||0},
  localStorage:{removeItem:k=>pending.push(k)},clearTimeout(){},setTimeout:f=>pending.push(f),
  doc:(_,collection,id)=>collection+'/'+id,
  setDoc:async(ref,data)=>{writes.push([ref,structuredClone(data)]);},
  async runTransaction(_,action) {
    const changes=[];
    const result=await action({
      async get(){return {exists:()=>true,data:()=>structuredClone(cloud)};},
      set(ref,data){changes.push([ref,structuredClone(data)]);}
    });
    if(hold) await hold;
    if(fail) throw Error('Simulated interruption');
    for(const [ref,patch] of changes){
      assert.equal(ref,'users/first');
      writes.push([ref,patch]);
      cloud={...cloud,...patch,st:{...cloud.st,...patch.st}};
    }
    if (loseAck) { loseAck=false; throw Error('Lost acknowledgement'); }
    return result;
  },
  document:{addEventListener(){},getElementById:id=>elements.get(id),createElement:element,
    body:{append:node=>elements.set(node.id,node)}},
  LEVELS:[{xp:50},{xp:120},{xp:250},{xp:Infinity}],
  interfaceText:value=>value,addEventListener(name,fn){events[name]=fn;},
  console:{warn(){}}
});
env.window=env;
vm.runInContext(part(ui,'function load()','function save(')+
  part(ui,'function isCurrentAccount','async function playerProfiles')+
  part(js,'let accountBest','// ── LOAD USER DATA')+
  part(js,'let _saveTimer','// ── REGISTER'),env);
// Preserve the tuples used in graphs and ignore undefined optional fields.
const history=[{qObj:{coords:[[2,3],[1,-2]],unused:undefined},answer:0,correct:false}];
const packed=structuredClone(env.packHistory(history));
assert.deepEqual(packed[0].qObj.coords,[{bsTuple:[2,3]},{bsTuple:[1,-2]}]);
assert.deepEqual(structuredClone(env.unpackHistory(packed)),JSON.parse(JSON.stringify(history)));
assert.deepEqual(structuredClone(env.unpackHistory(prefs.history)),prefs.history);
assert.equal(history[0].qObj.coords[1][1],-2);
env.load();
assert.equal(pending.pop(),'yanMath2');
assert.doesNotMatch(ui,/setItem\(['"]yanMath2/);
assert.doesNotMatch(js,/collection\(db,\s*['"]users['"]\)/);
assert.doesNotMatch(ui,/doc\(db,\s*['"]users['"]/);
assert.match(js,/rosterSource = 'publicProfiles'/);
function dispatch() {
  env.fbSave();
  pending.pop()();
  return vm.runInContext('pendingSave',env);
}
async function test() {
  env.beginProgress(auth.currentUser);
  prefs.history.push({answer:'private'});
  assert.equal(await dispatch(),true);
  assert.deepEqual(writes.map(([ref])=>ref),['users/first','publicProfiles/first']);
  assert.deepEqual(writes[0][1].st.history,prefs.history);
  assert.deepEqual(writes[1][1],{
    username:'test',displayName:'Test',grade:'ז',
    st:{score:5,level:2,totalSolved:7,specialGlowColor:'',specialBadgeColor:'',bestStreak:19}
  });
  prefs.history.push({answer:'new'});
  await dispatch();
  assert.equal(writes.length,3);
  assert.equal(writes.at(-1)[0],'users/first');
  assert.deepEqual(Object.keys(writes.at(-1)[1]),['st']);
  // Another tab finished a question and changed the grade before a friend edit.
  Object.assign(cloud.st,{score:14,xp:9,totalSolved:8,correctCount:2});
  cloud.st.history.push({answer:'other tab'});
  cloud.grade='ב';
  cloud.friends.push('remote');
  env._friends.push('local');
  await dispatch();
  assert.deepEqual(writes[3][1],{friends:['friend','remote','local']});
  assert.equal(cloud.st.score,14);
  assert.equal(cloud.st.history.length,3);
  assert.equal(cloud.grade,'ב');
  // A failed private save must not publish a higher public score.
  const count=writes.length;
  fail=true;
  prefs.history.push({answer:'retry'});
  Object.assign(prefs,{score:15,xp:10,totalSolved:8,correctCount:2});
  assert.equal(await dispatch(),false);
  assert.equal(writes.length,count);
  assert.ok(elements.has('progressRetry'));
  let warned=false;
  events.beforeunload({preventDefault(){warned=true;}});
  assert.equal(warned,true);
  fail=false;
  events.online();
  await vm.runInContext('pendingSave',env);
  assert.equal(cloud.st.score,24);
  assert.equal(cloud.st.xp,19);
  assert.equal(cloud.st.totalSolved,9);
  assert.equal(cloud.st.correctCount,3);
  assert.deepEqual(cloud.st.history.map(h=>h.answer),['private','new','other tab','retry']);
  assert.equal(elements.size,0);
  events.beforeunload({preventDefault(){throw Error('warned after success');}});
  // Several answers while a transaction is pending. No duplicate points on retry.
  let release;
  hold=new Promise(r=>release=r);
  for(const answer of ['slow1','slow2','slow3']) {
    prefs.score++; prefs.xp++; prefs.totalSolved++;
    prefs.history.push({answer});
    dispatch();
  }
  release();
  await vm.runInContext('pendingSave',env);
  hold=null;
  assert.equal(cloud.st.score,27);
  assert.deepEqual(cloud.st.history.slice(-3).map(h=>h.answer),['slow1','slow2','slow3']);
  // The server accepted an answer, but its response was lost. A new
  // answer before the retry must add only that second answer.
  loseAck=true;
  prefs.score+=3; prefs.xp+=3; prefs.totalSolved++;
  prefs.history.push({answer:'ack-lost'});
  assert.equal(await dispatch(),false);
  assert.equal(cloud.st.score,30);
  prefs.score+=4; prefs.xp+=4; prefs.totalSolved++;
  prefs.history.push({answer:'next'});
  await dispatch();
  assert.equal(cloud.st.score,34);
  assert.deepEqual(cloud.st.history.slice(-3).map(h=>h.answer),['slow3','ack-lost','next']);
  // Explicit clears must still clear the shared account on the server.
  prefs.history=[]; prefs.totalSolved=0; prefs.correctCount=0;
  env.fbSave('clear-history');
  pending.pop()();
  await vm.runInContext('pendingSave',env);
  assert.equal(cloud.st.history.length,0);
  assert.equal(cloud.st.totalSolved,0);
  assert.equal(cloud.st.score,34);
  assert.equal(cloud.st.dailyRun.best,19);
  // The online event may arrive while a temporary write error is still
  // pending. The scheduled retry must save just once without another click.
  const regular=env.runTransaction;
  env.runTransaction=async()=>{throw Object.assign(Error('offline'),{code:'unavailable'});};
  prefs.score++;
  assert.equal(await dispatch(),false);
  assert.ok(elements.has('progressRetry'));
  env.runTransaction=regular;
  pending.pop()();
  assert.equal(await vm.runInContext('pendingSave',env),true);
  assert.equal(cloud.st.score,35);
  assert.equal(elements.size,0);
  const final=writes.length;
  env.fbSave();
  env._fbUser=auth.currentUser={uid:'second'};
  pending.pop()();
  env.shareRecord('first',{best:42});
  assert.equal(writes.length,final,'a stale callback wrote account data');
  console.log('PASS private saves, profile fields, stale tabs, interrupted writes, retry, clears and delayed callbacks');
}
test().catch(error=>{console.error(error);process.exitCode=1;});
