// Local Firebase emulator only, demo project. No production credentials.
const assert=require('node:assert/strict');
const root='projects/demo-family/databases/(default)/documents';
const url='http://127.0.0.1:8219/v1/'+root;
const owner='gCw35pToIaYbmejcOox7DY5XQn73';
const student='student', path='/activitySessions/1234567890abcdefghijkl';
function token(id){
  const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
  return enc({alg:'none',typ:'JWT'})+'.'+enc({sub:id,user_id:id,aud:'demo-family',
    iss:'https://securetoken.google.com/demo-family',iat:Math.floor(Date.now()/1000),exp:9999999999,
    firebase:{sign_in_provider:'password'}})+'.';
}
async function check(uid,endpoint,status,data,method=data?'POST':'GET'){
  const headers={'Content-Type':'application/json'};
  if(uid) headers.Authorization='Bearer '+token(uid);
  const res=await fetch(url+endpoint,{method,headers,body:JSON.stringify(data)});
  assert.equal(res.status,status,endpoint+' '+(await res.text()).slice(0,300));
}
function save(uid,status,extra={},initial=false,id=path) {
  const values={activeSeconds:5,stats:'{}',...extra};
  if(initial)Object.assign(values,{grade:'א',uid:student,signIn:true,isNew:false,...extra});
  const fields={};
  for(const [key,val] of Object.entries(values)) fields[key]={
    [typeof val==='boolean'?'booleanValue':typeof val==='number'?'integerValue':'stringValue']:val
  };
  const write={update:{name:root+id,fields},updateTransforms:(initial?['started','updated']:['updated'])
    .map(fieldPath=>({fieldPath,setToServerValue:'REQUEST_TIME'}))};
  if(!initial)write.updateMask={fieldPaths:Object.keys(fields)};
  return check(uid,':commit',status,{writes:[write]});
}
(async()=>{
  await save(null,403,{},true);
  await save('someone',403,{},true);
  await save(student,403,{grade:'admin'},true);
  await save(student,403,{extra:1},true);
  await save(student,403,{},true,'/activitySessions/x');
  await save(student,200,{},true);
  await save(student,200,{activeSeconds:120});
  await save(student,403,{activeSeconds:119});
  await save(student,403,{activeSeconds:120,grade:'ב'});
  await save('someone',403,{activeSeconds:121,uid:'someone'});
  await save(student,403,{activeSeconds:130,stats:'x'.repeat(20001)});
  await save(student,403,{activeSeconds:86401});
  await save(student,200,{grade:'parent'},true,path+'2');
  for(const who of [null,'someone',student,owner]){
    const status=who===owner?200:403;
    await check(who,path,status);
    await check(who,':runQuery',status,{structuredQuery:{from:[{collectionId:'activitySessions'}],
      where:{fieldFilter:{field:{fieldPath:'started'},op:'GREATER_THAN_OR_EQUAL',value:{timestampValue:'2025-01-01T00:00:00Z'}}},
      orderBy:[{field:{fieldPath:'started'},direction:'DESCENDING'}],limit:500}});
    await check(who,path,403,undefined,'DELETE');
  }
  if (process.argv.includes('strict')) {
    await check(owner,'/publicProfiles',200);
    await check(student,'/publicProfiles',403);
    await check(owner,'/users',403);
  }
  console.log('Activity rules passed');
})().catch(e=>{console.error(e);process.exitCode=1});
