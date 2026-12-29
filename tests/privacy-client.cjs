// node tests/privacy-client.cjs. Exercise the same projection and account guards used by the app.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const js=read('firebase.js'),ui=read('ui.js');
const part=(s,a,b)=>{const i=s.indexOf(a), j=s.indexOf(b,i+1);assert.ok(i>=0 && j>i);return s.slice(i,j);};
const writes=[],pending=[],auth={currentUser:{uid:'first'}};
const prefs={score:5,level:2,totalSolved:7,dailyRun:{best:19},history:[{answer:'private'}]};
const env=vm.createContext({
  db:{},auth,_fb:{auth},_fbUser:auth.currentUser,st:prefs,cfg:{email:'private'},
  _displayName:'Test',_username:'test',_grade:'ז',_friends:['friend'],
  DailyStreak:{bestOf:d=>d.st?.dailyRun?.best||0},
  localStorage:{removeItem:k=>pending.push(k)},clearTimeout(){},setTimeout:f=>pending.push(f),
  doc:(_,collection,id)=>collection+'/'+id,
  setDoc:async(ref,data)=>{writes.push([ref,structuredClone(data)]);},
  document:{addEventListener(){},getElementById(){return null;}},addEventListener(){},
  console
});
env.window=env;
vm.runInContext(part(ui,'function load()','function save()')+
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
env.fbSave();
pending.pop()();
assert.deepEqual(writes.map(([ref])=>ref),['users/first','publicProfiles/first']);
assert.deepEqual(writes[0][1].st.history,prefs.history);
assert.deepEqual(writes[1][1],{
  username:'test',displayName:'Test',grade:'ז',
  st:{score:5,level:2,totalSolved:7,specialGlowColor:'',specialBadgeColor:'',bestStreak:19}
});
// Changing only private details should not overwrite any social fields.
env.st.history.push({answer:'new'});
env.fbSave();
pending.pop()();
assert.equal(writes.length,3);
assert.equal(writes.at(-1)[0],'users/first');
env.fbSave();
env._fbUser=auth.currentUser={uid:'second'};
pending.pop()();
env.shareRecord('first',{best:42});
assert.equal(writes.length,3,'a stale callback wrote account data');
console.log('PASS social field projection, legacy cache cleanup and delayed account saves');
