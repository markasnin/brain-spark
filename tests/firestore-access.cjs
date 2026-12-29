// Run with the local Firestore emulator for demo-family. No production endpoint is accepted.
const assert=require('assert/strict');
const base='http://127.0.0.1:8187/v1/projects/demo-family/databases/(default)/documents';
const prefix='projects/demo-family/databases/(default)/documents/';
const stamp=Math.random().toString(36).slice(2),p='parent'+stamp,c='child'+stamp,s='sibling'+stamp;
const link='familyLinks/'+p+'_'+c,task=link+'/tasks/sample';
function val(x){if(x===null)return{nullValue:null};if(Array.isArray(x))return{arrayValue:{values:x.map(val)}};if(typeof x==='object')return{mapValue:{fields:fields(x)}};if(typeof x==='number')return{integerValue:x};return{[typeof x==='string'?'stringValue':'booleanValue']:x}}
function fields(x){return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,val(v)]))}
function token(id){const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');return enc({alg:'none',typ:'JWT'})+'.'+enc({sub:id,user_id:id,aud:'demo-family',iss:'https://securetoken.google.com/demo-family',iat:Math.floor(Date.now()/1000),exp:9999999999,firebase:{sign_in_provider:'password'}})+'.'}
async function req(id,path,method,data){const r=await fetch(base+path,{method,headers:{Authorization:'Bearer '+token(id),'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});return [r.status,await r.text()]}
async function check(result,expected){const [status,msg]=await result;assert.equal(status,expected,msg);}
function write(id,path,data,time){const w={update:{name:prefix+path,fields:fields(data)}};if(time)w.updateTransforms=[{fieldPath:time,setToServerValue:'REQUEST_TIME'}];return req(id,':commit','POST',{writes:[w]})}
(async()=>{
const user='users/'+c, handle='handles/'+c, pub='publicProfiles/'+c;
await check(write(c,user,{st:{},contactEmail:'private@example.invalid'}),200);
await check(req(c,'/'+user,'GET'),200);
await check(req(s,'/'+user,'GET'),403);
await check(req(c,'/users','GET'),403);
await check(write(s,'users/'+s,{admin:true}),403);
await check(write(s,'users/'+s,{username:'asasin'}),403);
await check(write(s,'familyProfiles/'+s,{role:'parent',adminPractice:true}),403);
const profile={username:c,displayName:'Sample',grade:'ב',st:{score:1,level:0,totalSolved:1,specialGlowColor:'',specialBadgeColor:''}};
const batch=[{path:user,data:{username:c,st:{},contactEmail:"private@example.invalid"}},{path:handle,data:{uid:c}},{path:pub,data:profile}].map(x=>({update:{name:prefix+x.path,fields:fields(x.data)}}));
await check(req(c,':commit','POST',{writes:batch}),200);
await check(req(s,'/'+handle,'GET'),200);
await check(req(s,'/'+pub,'GET'),200);
const wallet={balance:8,owned:['orbit'],selected:{frames:'orbit'}};
await check(write(c,user,{username:c,st:{dailyRun:{count:1,best:52}},sparkWallet:wallet}),200);
await check(write(c,user,{username:c,sparkWallet:{...wallet,balance:-1}}),403);
await check(write(c,pub,{...profile,st:{...profile.st,bestStreak:52}}),200);
await check(write(c,pub,{...profile,st:{...profile.st,dailyRun:{count:1}}}),403);
await check(write(c,pub,{...profile,st:{...profile.st,bestStreak:-1}}),403);
await check(req(s,'/publicProfiles','GET'),403);
await check(req(s,'/handles','GET'),403);
await check(write(c,pub,{...profile,contactEmail:'private@example.invalid'}),403);
await check(write(s,pub,profile),403);
await check(write(s,handle,{uid:s}),403);
await check(write(s,'admin/'+s,{admin:true}),403);
console.log('PASS: private account access, exact friend lookups, denied lists, field allowlists, owner identity and role locks');
const parent2='second'+stamp,parent3='third'+stamp;
const documentWrite=(path,data)=>({update:{name:prefix+path,fields:fields(data)}});
const commit=(id,...writes)=>req(id,':commit','POST',{writes});
const slot=(first='',second='',approved=false)=>documentWrite('familyParentSlots/'+c,{first,second,approved});
const codes=new Map();
for(const parent of [p,parent2,parent3]){
  await check(write(parent,'familyProfiles/'+parent,{role:'parent'}),200);
  const code=require('crypto').randomBytes(16).toString('hex');
  codes.set(parent,code);
  await check(commit(parent,documentWrite('inviteOwners/'+parent,{code}),documentWrite('familyInvites/'+code,{parent})),200);
}
await check(commit(c,documentWrite('familyProfiles/'+c,{role:'child',grade:'ב'}),slot()),200);
await check(req(p,'/familyProfiles/'+c,'GET'),403);
const inviteCode=codes.get(p);
await check(req(c,'/inviteOwners/'+p,'GET'),403);
await check(req(c,'/familyInvites','GET'),403);
await check(req(c,'/familyInvites/'+inviteCode,'GET'),200);
await check(write(c,link,{parent:p,child:c,name:'sample',accepted:false}),403);
const l={parent:p,child:c,accepted:false,name:'sample',inviteCode};
await check(write(p,link,l),403);await check(write(c,link,l),403);await check(commit(c,slot(p),documentWrite(link,l)),200);await check(write(c,link,{...l,accepted:true}),403);
await check(write(p,link,{...l,accepted:true}),200);
await check(req(p,'/familyProfiles/'+c,'GET'),200);
const d={parent:p,child:c,parts:[{cat:'add',diff:'easy',skill:'mixed',count:1}],grade:'ב',index:0,correct:0,answers:[],total:1,completed:null};
await check(write(p,task,{...d,grade:'ה'},'created'),403);
await check(write(p,task,d,'created'),200);
await check(req(c,'/'+task,'GET'),200);await check(req(s,'/'+task,'GET'),403);
const update=(id,correct)=>req(id,':commit','POST',{writes:[{update:{name:prefix+task,fields:fields({index:1,correct,answers:[true],responses:[{index:0,value:'8',expected:'8',prompts:{en:'4+4',he:'4+4',ar:'4+4',ru:'4+4',uk:'4+4',fr:'4+4'}}]})},updateMask:{fieldPaths:['index','correct','answers','responses']},updateTransforms:[{fieldPath:'completed',setToServerValue:'REQUEST_TIME'}]}]});
await check(update(p,1),403);await check(update(c,4),403);await check(update(c,1),200);await check(update(c,1),403);
const pathFor=parent=>'familyLinks/'+parent+'_'+c;
const rowFor=parent=>({...l,parent,inviteCode:codes.get(parent)});
await check(commit(c,slot(p,parent2),documentWrite(pathFor(parent2),rowFor(parent2))),200);
await check(write(parent2,pathFor(parent2),{...rowFor(parent2),accepted:true}),403);
await check(commit(c,slot(p,parent2,true)),403);
await check(commit(parent2,slot(p,parent2,true)),403);
await check(commit(c,slot(p,parent3),documentWrite(pathFor(parent3),rowFor(parent3))),403);
await check(commit(p,slot(p,parent2,true)),200);
await check(write(parent2,pathFor(parent2),{...rowFor(parent2),accepted:true}),200);
await check(commit(c,slot(parent2),{delete:prefix+link}),200);
console.log('PASS: second-parent approval, two-parent limit, promotion after unlink');await check(req(p,'/'+task,'GET'),403);await check(req(c,'/'+task,'GET'),403);
console.log('PASS: role ownership, two-sided linking, grade restriction, private task reads, progress limits, unlink revocation');})().catch(e=>{console.error(e);process.exitCode=1})

