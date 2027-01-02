"""Exercise the sign-in form in Chrome with local synthetic Auth and Firestore data."""
import runpy
from pathlib import Path

fixture = runpy.run_path(str(Path(__file__).with_name('shared-browser.py')))
scope = fixture['run'].__globals__
scope['CHECK'] = r"""
(async()=>{
  const f=parent.fixture, $=selector=>document.querySelector(selector);
  const A={user:'qaalpha',email:'alpha@example.test',pass:'qa-alpha-only',uid:'child1'};
  const B={user:'qabravo',email:'',pass:'qa-bravo-only',uid:'child2'};
  const C={user:'qacharlie',email:'charlie@example.test',pass:'qa-charlie-only',uid:'child3'};
  const check=(ok,why)=>{if(!ok)throw Error(why);};
  const wait=async(test,why)=>{
    const end=performance.now()+8000+f.delay;
    while(!test()){
      check(!f.errors.length && performance.now()<end,why);
      await new Promise(resolve=>setTimeout(resolve,20));
    }
  };
  function fill(id,value){
    const input=$('#'+id);
    input.value=value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function consent(id,remember){
    const box=$('#'+id);
    if(remember) {
      check(box.offsetWidth && !box.disabled,id+' not available');
      if(!box.checked)box.click();
    }
    check(box.checked===remember,id+' unexpected value');
  }
  async function home(player){
    await wait(()=>$('#home.on') || $('#loginErr').offsetHeight || $('#authErr').offsetHeight,'no account result');
    check($('#home.on') && _fbUser?.uid===player.uid && _username===player.user,
          'wrong or missing account for '+player.user+' on page '+f.pages);
    check(f.docs['users/'+player.uid]?.username===player.user,'missing private profile');
    const profile=f.docs['publicProfiles/'+player.uid];
    check(profile && !JSON.stringify(profile).includes('@'),'email in public profile');
    check(!$('#loginPass').value && !$('#regPass').value,'password kept after login');
  }
  async function logout(){
    $('.app-logout').click();
    await wait(()=>$('#auth-scr.on') && !$('#startup'),'logout');
    check(!f.currentUser && !window._fbUser,'account still active');
    for(const id of ['loginPass','loginUsername','regEmail','regPass','regPass2','resetEmail']){
      check(!$('#'+id).value,id+' remained after logout');
    }
    const storage=JSON.stringify([localStorage,sessionStorage]);
    for(const player of [A,B,C]){
      check(!storage.includes(player.pass) && (!player.email || !storage.toLowerCase().includes(player.email)),
            'plain-text credentials left in web storage');
    }
  }
  async function register(player,remember){
    $('#tabReg').click();
    check(!$('#loginPass').value && !$('#regPass').value,'password carried into registration');
    fill('regDisplayName','Test '+player.uid);
    fill('regUsername',player.user.toUpperCase());
    $('#regStep1 .reg-next-btn').click();
    $('#regForm .reg-grade-card[data-grade="א"]').click();
    $('#regStep2 .reg-next-btn').click();
    fill('regEmail',player.email.toUpperCase());
    consent('regRemember',remember);
    fill('regPass',player.pass);
    fill('regPass2',player.pass);
    $('#regTermsChk').click();
    $('#authBtn').click();
    await home(player);
    const address=player.email || player.user+'@brainspark.local';
    check(f.accounts[address]?.uid===player.uid,'wrong Auth identity');
    await logout();
  }
  async function login(player,{email=false,remember=false,wrong=false,rejected=false}={}){
    const reads=f.privateReads.length;
    fill('loginUsername','  '+(email?player.email:player.user).toUpperCase()+'  ');
    if(email)consent('loginRemember',remember);
    fill('loginPass',wrong?'incorrect-test-value':player.pass);
    $('#loginBtn').click();
    if(wrong || rejected){
      await wait(()=>!$('#loginBtn').disabled && $('#loginErr').offsetHeight,'expected sign-in error');
      check(!f.currentUser && !window._fbUser && f.privateReads.length===reads,'failed login accessed a profile');
      const message=$('#loginErr').textContent.toLowerCase();
      check(message && !message.includes(player.email) && !/firebase|auth\//.test(message),'revealing login error');
      return;
    }
    await home(player);
    await logout();
  }
  try{
    f.pages++;
    await wait(()=>!$('#startup') && $('#auth-scr.on'),'signed-out startup');
    check(!f.currentUser && !f.privateReads.length,'signed-out startup restored a user');
    if(f.pages===1) {
      await register(A,true);
      location.reload();
      return;
    }
    if(f.pages===2) {
      await login(A,{wrong:true});
      // Even matching credentials must not open a different account if the
      // address on a remembered login has since been reassigned.
      f.accounts[A.email].uid='replacement';
      try { await login(A,{rejected:true}); }
      finally { f.accounts[A.email].uid=A.uid; }
      await login(A);
      await wait(()=>$('#forgetLogins').offsetHeight,'missing forget control');
      $('#forgetLogins').click();
      await wait(()=>!$('#forgetLogins').offsetHeight,'forget did not complete');
      await login(A,{rejected:true});
      await login(A,{email:true,remember:true});
      location.reload();
      return;
    }
    await login(A);
    await register(B,false);
    await login(B);
    await register(C,false);
    await login(C,{rejected:true});
    await login(C,{email:true});
    await login(C,{rejected:true});
    await login(A);
    check(Object.keys(f.accounts).length===3,'unexpected duplicate Auth account');
    check(Object.keys(f.docs).filter(k=>k.startsWith('users/')).length===3,'unexpected duplicate profile');
  }catch(e){f.errors.push(e.message+' '+String(e.stack).split('\n')[1]);}
  parent.next({delay:f.delay,pages:f.pages,accounts:Object.keys(f.accounts).length,errors:f.errors});
})();
"""

if __name__ == '__main__':
    fixture['run']()
