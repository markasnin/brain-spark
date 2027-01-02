// node tests/recovery.cjs — no network, messages or real credentials.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=read('firebase.js');
function between(a,b) {
  const start=source.indexOf(a), end=source.indexOf(b,start+1);
  assert.ok(start>=0 && end>start);
  return source.slice(start,end);
}
const nodes=new Map();
function field(id) {
  if (!nodes.has(id)) nodes.set(id,{style:{},dataset:{},value:'',focus(){},setAttribute(){},removeAttribute(){}});
  return nodes.get(id);
}
const resets=[],changes=[],writes=[],toasts=[];
const account={uid:'one',email:'before@example.test'};
const auth={currentUser:null};
let resetError,changeError,hold,reauthenticated=false;
function reject(code) { if (code) throw Object.assign(new Error('Private error details'),{code}); }
const context=vm.createContext({
  document:{documentElement:{lang:'fr'},getElementById:field},
  db:{},auth,loggingIn:false,registering:false,sessionVersion:0,
  interfaceText:s=>s,showToast:s=>toasts.push(s),
  isCurrentAccount:user=>user && auth.currentUser===user,
  async sendPasswordResetEmail(_,email) {resets.push(email);await hold;reject(resetError);},
  async verifyBeforeUpdateEmail(user,email) {changes.push([user.uid,email]);reject(changeError);},
  EmailAuthProvider:{credential:(email,pass)=>({email,pass})},
  async reauthenticateWithCredential(user,credential) {
    assert.equal(user.email,credential.email);
    assert.equal(credential.pass,'test-only');
    reauthenticated=true;
  },
  getSelectedGender:()=>'other',doc:(_,p,id)=>p+'/'+id,
  async updateDoc(ref,data) {writes.push([ref,structuredClone(data)]);}
});
context.window=context;
vm.runInContext(between('function validMailbox(', 'window.fbRegister =')+
  between('const resetNotice=', '// ── CHANGE PASSWORD')+
  between('window.fbSaveProfileSettings =','// ── FRIENDS'),context);

async function test() {
  const output=field('resetStatus');
  for(const input of ['name','', 'user@BrainSpark.Local','bad@']) {
    field('resetEmail').value=input;
    await context.fbRequestReset();
    assert.equal(output.dataset.error,'true');
  }
  assert.equal(resets.length,0);
  field('resetEmail').value=' BEFORE@EXAMPLE.test ';
  await context.fbRequestReset();
  assert.equal(auth.languageCode,'fr');
  assert.deepEqual(resets,['before@example.test']);
  const generic=output.textContent;
  assert.ok(generic && !generic.includes('@') && !output.dataset.error);
  for (resetError of ['auth/user-not-found','auth/user-disabled']) {
    await context.fbRequestReset();
    assert.equal(output.textContent,generic);
    assert.ok(!output.dataset.error);
  }
  resetError='auth/too-many-requests';
  await context.fbRequestReset();
  assert.equal(output.dataset.error,'true');
  assert.ok(!output.textContent.includes('Private'));
  resetError=null;
  let release;
  hold=new Promise(done=>release=done);
  const pending=context.fbRequestReset();
  const count=resets.length;
  await context.fbRequestReset();
  assert.equal(resets.length,count);
  field('resetPanel').hidden=true;
  release();
  await pending;
  assert.equal(output.textContent,'');

  auth.currentUser=context._fbUser=account;
  context._contactEmail='unconfirmed@example.test';
  await context.fbSendPasswordReset();
  assert.equal(resets.at(-1),account.email);
  const before=resets.length;
  auth.currentUser=context._fbUser={uid:'two',email:'username@brainspark.local'};
  await context.fbSendPasswordReset();
  assert.equal(resets.length,before);
  auth.currentUser=context._fbUser=account;
  context._contactEmail=account.email;
  const box=field('setContactEmail'),password=field('emailConfirmPassword'),error=field('profileFieldsErr');
  box.value=' NEW@example.test ';
  password.hidden=true;
  toasts.length=0;
  changeError='auth/requires-recent-login';
  await context.fbSaveProfileSettings('email');
  assert.equal(password.hidden,false);
  password.value='test-only';
  changeError='auth/network-request-failed';
  await context.fbSaveProfileSettings('email');
  assert.ok(reauthenticated && !password.value);
  assert.equal(error.style.display,'block');
  assert.equal(toasts.length,0);
  changeError=null;
  password.value='test-only';
  await context.fbSaveProfileSettings('email');
  assert.deepEqual(changes.at(-1),['one','new@example.test']);
  assert.equal(box.value,account.email);
  assert.equal(context._contactEmail,account.email);
  assert.equal(writes.length,0,'Unverified change must not update Firestore');
  assert.equal(error.style.display,'none');
  assert.ok(password.hidden && !password.value);
  const attempts=changes.length;
  box.value='unused@example.test';
  await context.fbSaveProfileSettings('gender');
  assert.deepEqual(writes,[['users/one',{gender:'other'}]]);
  assert.equal(changes.length,attempts,'Unrelated settings must not initiate an email change');
  console.log('Signed-out recovery, private errors, current address and verified email change checks passed');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
