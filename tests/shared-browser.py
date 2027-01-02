"""Shared-device regression. Run python tests/shared-browser.py [--site PATH].

Uses Python 3.9+ and Chrome/Chromium. The loopback parent holds synthetic Auth
and document records across an actual reload of the app iframe. The app keeps
its own browser storage. No Firebase SDK, live accounts or external requests.
Defaults to immediate and 2.5-second writes. Use --delay-ms 750 for a shorter
delay. Each case also delivers an old profile read after a direct user switch.
"""
import argparse
import http.server
import json
import os
import re
import shutil
import subprocess
import tempfile
import threading
from pathlib import Path
from urllib.parse import urlsplit


RUNNER = r"""<!doctype html><meta charset="utf-8"><img hidden src="/hold"><script>
const delays = [0, DELAY_MS];
let frame;
async function next(result) {
  if (result) await fetch('/result', {method:'POST',body:JSON.stringify(result)});
  frame?.remove();
  if (!delays.length) return;
  // Clean between test cases only. Nothing clears or seeds storage on reload.
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('yanMath2',JSON.stringify({st:{score:149,history:[{previous:true}]}}));
  localStorage.setItem('test-device',crypto.randomUUID());
  window.fixture = {
    delay:delays.shift(), device:localStorage.getItem('test-device'), errors:[],
    accounts:{}, docs:{}, currentUser:null, pages:0, pending:0, signOuts:0
  };
  frame = document.createElement('iframe');
  frame.width=1120; frame.height=800; frame.src='/index.html';
  document.body.append(frame);
}
next();
</script>"""


# Keep the application's real ES module imports and replace only the SDK URLs.
SDK = r"""
const store=parent.fixture, auth={currentUser:store.currentUser};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const latency=()=>pause(Math.min(store.delay,180));
export const initializeApp=()=>({}), getAuth=()=>auth, getFirestore=()=>({});
export function onAuthStateChanged(a,observe) {
  a.observe=observe;
  queueMicrotask(()=>observe(a.currentUser));
}
export function beforeAuthStateChanged(a,check) {
  a.check=check;
  return ()=>{delete a.check;};
}
function change(a,user) {
  a.check?.(user);
  a.currentUser=store.currentUser=user;
  a.notified=Promise.resolve().then(()=>a.observe(user));
  return {user};
}
export async function createUserWithEmailAndPassword(a,email,password) {
  await latency();
  if (store.accounts[email]) throw Error('duplicate account');
  const uid='child'+(Object.keys(store.accounts).length+1);
  store.accounts[email]={uid,password};
  return change(a,{uid,email});
}
export async function signInWithEmailAndPassword(a,email,password) {
  await latency();
  const account=store.accounts[email];
  if (!account || account.password!==password) throw Error('invalid credentials');
  return change(a,{uid:account.uid,email});
}
export async function signOut(a) {
  if (store.failSignOut) { store.failSignOut=false; throw Error('test sign-out failed'); }
  store.signOuts++;
  change(a,null);
}
export const doc=(_,path,id)=>({path,id,key:path+'/'+id}), collection=(_,path)=>({path});
export const query=ref=>ref, where=()=>{}, getDocs=async()=>({empty:true,docs:[]});
export function onSnapshot(ref,fn) {
  const timer=setTimeout(()=>fn(ref.key
    ? {exists:()=>!!store.docs[ref.key],data:()=>structuredClone(store.docs[ref.key])}
    : {docs:[]}),0);
  return ()=>clearTimeout(timer);
}
function owner(ref) {
  if (ref.path==='users' && ref.id!==auth.currentUser?.uid) {
    store.errors.push('Accessed another learner’s private document '+ref.key);
    throw Error('wrong account');
  }
}
export async function getDoc(ref) {
  owner(ref);
  if (ref.path==='users') store.privateReads.push(ref.id);
  await latency();
  const value=structuredClone(store.docs[ref.key]);
  if (ref.key===store.holdKey) {
    delete store.holdKey;
    await new Promise(resolve=>store.release=resolve);
  }
  return {id:ref.id,ref,exists:()=>!!value,data:()=>structuredClone(value)};
}
function apply(ref,value,opts) {
  const previous=store.docs[ref.key];
  if(opts?.merge && value.st)value.st={...previous?.st,...value.st};
  store.docs[ref.key]=opts?.merge ? {...previous,...value} : value;
}
export function writeBatch() {
  const writes=[];
  return {
    set(ref,data,opts) { owner(ref); writes.push([ref,structuredClone(data),opts]); },
    async commit() { await latency(); for (const args of writes) apply(...args); }
  };
}
export async function setDoc(ref,data,opts) {
  owner(ref);
  // Snapshot at dispatch. Unacknowledged writes are lost if the page unloads.
  const copy=structuredClone(data);
  if (ref.path==='users') {
    if (store.failSave) { store.failSave=false; throw Error('test save failed'); }
    store.pending++;
    await pause(store.delay);
    store.pending--;
  } else await latency();
  apply(ref,copy,opts);
}
export const updateDoc=(ref,data)=>setDoc(ref,data,{merge:true});
export async function runTransaction(db,callback) {
  const writes=[];
  const result=await callback({get:getDoc,set:(ref,data,opts)=>writes.push([ref,data,opts])});
  for (const args of writes) await setDoc(...args);
  return result;
}
function unused() { throw Error('unexpected SDK call'); }
export { unused as deleteDoc, unused as deleteUser, unused as updatePassword,
  unused as EmailAuthProvider, unused as reauthenticateWithCredential,
  unused as sendPasswordResetEmail, unused as verifyBeforeUpdateEmail, unused as Bytes,
  unused as increment, unused as orderBy, unused as limit, unused as startAfter,
  unused as addDoc, unused as serverTimestamp, unused as getDocsFromServer };
"""


INIT = r"""
parent.fixture.privateReads=[];
window.confirm=()=>true;
addEventListener('error',e=>parent.fixture.errors.push(e.message+' '+e.filename+':'+e.lineno));
addEventListener('unhandledrejection',e=>parent.fixture.errors.push(String(e.reason)));
"""


CHECK = r"""
(async()=>{
  const f=parent.fixture, $=selector=>document.querySelector(selector);
  const A={name:'Learner Alpha',user:'qaalpha',pass:'qa-alpha-only',grade:'א',uid:'child1'};
  const B={name:'Learner Beta',user:'qabeta',pass:'qa-beta-only',grade:'ב',uid:'child2'};
  const stored=child=>f.docs['users/'+child.uid];
  const check=(condition,msg)=>{if (!condition) throw Error(msg)};
  async function wait(fn,msg) {
    const end=performance.now()+8000+f.delay;
    while (!fn()) {
      if (performance.now()>end || f.errors.length) {
        throw Error(msg+' '+($('#authErr')?.innerText||'')+' '+($('#loginErr')?.innerText||''));
      }
      await new Promise(resolve=>setTimeout(resolve,20));
    }
  }
  function empty(state,label) {
    check(state?.score===0 && state.totalSolved===0 && state.correctCount===0 &&
      state.history?.length===0 && state.streak===0,label+' inherited progress');
  }
  function clearForms() {
    for (const id of ['loginUsername','loginPass','regUsername','regDisplayName','regPass',
                      'regPass2','regGrade','oldPass','newPass','setContactEmail']) {
      check($('#'+id).value==='',id+' retained');
    }
    check(!$('#regEmail')?.value && !$('#regTermsChk').checked && !$('#regActivity').checked,
          'registration details retained');
  }
  async function home(child) {
    await wait(()=>$('#home.on'),'home missing for '+child.user);
    check(window._fbUser?.uid===child.uid && window._username===child.user &&
          window._grade===child.grade && $('#playerName').textContent.includes(child.name),
          'wrong account shown for '+child.user);
  }
  async function register(child) {
    $('#tabReg').click();
    clearForms();
    $('#regDisplayName').value=child.name;
    $('#regUsername').value=child.user;
    $('#regStep1 .reg-next-btn').click();
    $('#regForm .reg-grade-card[data-grade="'+child.grade+'"]').click();
    $('#regStep2 .reg-next-btn').click();
    $('#regPass').value=$('#regPass2').value=child.pass;
    $('#regTermsChk').click();
    $('#authBtn').click();
    await home(child);
    check(stored(child)?.username===child.user,'missing registration for '+child.user);
    empty(stored(child).st,child.user+' registration');
    empty(st,child.user+' home');
    clearForms();
  }
  async function login(child) {
    $('#loginUsername').value=child.user;
    $('#loginPass').value=child.pass;
    $('#loginBtn').click();
    await home(child);
  }
  async function logout() {
    $('.app-logout').click();
    await wait(()=>$('#auth-scr.on'),'sign-out incomplete');
    check(!window._fbUser && !f.currentUser && !window._username && !window._displayName,
          'identity retained');
    check(!$('#playerName').textContent && !$('#histList').textContent && !$('#qTxt').textContent,
          'name, history or question still in DOM');
    empty(st,'sign-out');
    clearForms();
    check(!localStorage.getItem('yanMath2'),'shared progress cache retained');
  }
  function retained(state,label) {
    const h=state?.history?.[0], saved=f.answer;
    check(state?.score===f.score && state.totalSolved===1 && state.correctCount===1 &&
          state.history.length===1 && h.correct && h.q===saved.q && h.answer===saved.answer &&
          h.userAns===saved.userAns && h.ts===saved.ts,label+' lost A’s practice');
  }
  async function switchWithStaleRead() {
    // Simulate a second tab changing the active user with no sign-out event.
    async function switchTo(child) {
      const email=Object.keys(f.accounts).find(key=>f.accounts[key].uid===child.uid);
      await _fb.signInWithEmailAndPassword(_fb.auth,email,child.pass);
    }
    const signOuts=f.signOuts;
    const form=$('#home [data-feedback-box] form');
    form.elements.message.value='A draft';
    form.elements.kind.value='idea';
    let finish;
    const send=window.saveFeedback;
    window.saveFeedback=()=>new Promise(resolve=>finish=resolve);
    form.requestSubmit();
    check(finish && form.dataset.sending,'pending feedback missing');
    await switchTo(B);
    await _fb.auth.notified;
    await home(B);
    empty(st,'direct switch to B');
    check(!form.elements.message.value && !form.dataset.sending,'feedback retained');
    form.elements.message.value='B draft';
    finish();
    await Promise.resolve();
    window.saveFeedback=send;
    check(form.elements.message.value==='B draft' && !form.querySelector('output').textContent,
          'late feedback overwrote B’s draft');
    clearForms();
    check(!qs.current && !$('#histList').textContent && !$('#qTxt').textContent,
          'A’s question or history survived direct switch');
    // Switch back, holding A's private read until B signs in again.
    f.holdKey='users/'+A.uid;
    await switchTo(A);
    const stale=_fb.auth.notified;
    await wait(()=>f.release,'old profile request missing');
    await switchTo(B);
    await _fb.auth.notified;
    await home(B);
    check(f.signOuts===signOuts,'unexpected sign-out during direct switch');
    f.release();
    await stale;
    delete f.release;
    await home(B);
    empty(st,'B after A’s delayed profile');
    empty(stored(B).st,'B document after A’s delayed profile');
    retained(stored(A).st,'A document after switch');
    clearForms();
  }
  try {
    ++f.pages;
    await wait(()=>!$('#startup'),'startup failed');
    if (f.pages>1) check(performance.getEntriesByType('navigation')[0]?.type==='reload',
                         'actual page reload missing');
    if (f.pages===4) {
      check(!f.currentUser && $('#auth-scr.on') && !f.privateReads.length,'reopened A after interrupted logout');
      check(!localStorage.getItem('brainspark.pendingSignOut'),'sign-out marker retained');
      empty(st,'sign-out after interruption');
      clearForms();
      retained(stored(A).st,'A after logout interruption');
      empty(stored(B).st,'B after logout interruption');
      parent.next({delayMs:f.delay,pages:f.pages,pendingAtReload:f.pendingAtReload,
                   scoreA:stored(A)?.st.score,scoreB:stored(B)?.st.score,errors:f.errors});
      return;
    }
    if (f.pages<3) check($('#auth-scr.on') && !f.currentUser,'expected signed-out startup');
    check(localStorage.getItem('test-device')===f.device,'browser storage changed');
    clearForms();
    if (f.pages===1) {
      await register(A);
      await logout();
      await login(A);
      $('#oldPass').value=A.pass;
      $('#newPass').value='unused-test-value';
      $('#setContactEmail').value='alpha@example.invalid';
      openCat('add');
      await wait(()=>$('#diff-scr.on .skill-start'),'addition practice unavailable');
      $('#practiceChoices .skill-start').click();
      await wait(()=>$('#q-scr.on') && qs.current,'question missing');
      $('#ansInp').value=qs.current.answer;
      $('#ansInp').dispatchEvent(new Event('input',{bubbles:true}));
      $('#qBtns .bsubmit').click();
      check(st.score>0 && st.history.length===1 && st.history[0].correct,'answer was not scored');
      f.score=st.score;
      f.answer=structuredClone(st.history[0]);
      // Sign out in the same task as submitting the answer, before the debounce.
      await logout();
      f.pendingAtReload=f.pending;
      check(f.pending===0,'sign-out returned before the private write');
      location.reload();
      return;
    }
    if (f.pages===2) {
      await register(B);
      await BrainAssets.prepare('practice');
      openHistory();
      check($('#history-scr.on') && !$('#histList .hist-entry'),'A’s history visible to B');
      await logout();
      await login(A);
      retained(st,'A login');
      retained(stored(A).st,'A document');
      empty(stored(B).st,'B document after A login');
      openHistory();
      check(document.querySelectorAll('#histList .hist-entry .hs-ok').length===1,
            'restored history missing from screen');
      $('#histList .hist-entry').click();
      check($('#q-scr.on') && qs.current.answer===f.answer.answer && qs.current.text===f.answer.q,
            'restored question cannot be replayed');
      await switchWithStaleRead();
      location.reload();
      return;
    }
    check(f.pages===3 && f.currentUser?.uid===B.uid,'B session missing on reload');
    await home(B);
    check(f.privateReads.length && f.privateReads.every(uid=>uid===B.uid),
          'wrong private document loaded on B reload');
    empty(st,'B signed-in reload');
    empty(stored(B).st,'B document on reload');
    await logout();
    await login(A);
    retained(st,'A login after direct switch and B reload');
    f.failSave=true;
    save();
    await wait(()=>$('#progressRetry'),'failed save needs a retry');
    $('#progressRetry').click();
    await wait(()=>!f.pending && !$('#progressRetry') && !$('#progressWaiting') && stored(A).st._savedAt===st._savedAt,'retry failed');
    f.failSignOut=true;
    $('.app-logout').click();
    check(!window._fbUser && !$('#home.on') && $('#startup'),'sign-out left the old screen active');
    await wait(()=>$('#startup button:not([hidden])'),'sign-out retry missing');
    check(f.currentUser?.uid===A.uid,'test auth failure missing');
    location.reload();
    return;
  } catch (error) {
    f.errors.push(error.message+' '+String(error.stack).split('\n')[1]);
  }
  parent.next({delayMs:f.delay,pages:f.pages,pendingAtReload:f.pendingAtReload,
               scoreA:stored(A)?.st.score,scoreB:stored(B)?.st.score,errors:f.errors});
})();
"""


def app_assets(site):
    assets = {'/': RUNNER.encode(), '/test-sdk.js': SDK.encode()}
    for file in [*site.glob('*.*'), *site.glob('Flags/*.svg')]:
        name = file.relative_to(site).as_posix()
        if file.suffix not in ('.js', '.css', '.svg', '.ico', '.png', '.json') and name != 'index.html':
            continue
        data = file.read_bytes()
        if name in ('firebase.js', 'family.js'):
            data = re.sub(rb'https://www\.gstatic\.com/firebasejs/[^/]+/firebase-[\w-]+\.js',
                          b'/test-sdk.js', data)
        if name == 'index.html':
            html = re.sub(r'<link [^>]*https://[^>]*>', '', data.decode('utf8'))
            html = re.sub(r"if\s*\('serviceWorker' in navigator\)", 'if(false)', html)
            html = html.replace('<head>', '<head><script>'+INIT+'</script>')
            data = html.replace('</body>', '<script>'+CHECK+'</script></body>').encode()
        assets['/'+name] = data
    if '/index.html' not in assets:
        raise SystemExit(f'No index.html in {site}. Supply --site PATH.')
    return assets


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    default = Path(__file__).resolve().parent.parent
    parser.add_argument('--site', type=Path, default=default if (default/'index.html').exists()
                        else default/'site-live99')
    parser.add_argument('--chrome', default=os.environ.get('CHROME') or shutil.which('google-chrome')
                        or shutil.which('chromium') or r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    parser.add_argument('--delay-ms', type=int, default=2500, help='slow case account write latency')
    args = parser.parse_args()
    if args.delay_ms <= 0:
        parser.error('--delay-ms must be positive')
    assets = app_assets(args.site)
    assets['/'] = assets['/'].replace(b'DELAY_MS', str(args.delay_ms).encode())
    results, finished = [], threading.Event()
    timeout = 50 + 4 * args.delay_ms / 1000

    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            key = urlsplit(self.path).path
            if key == '/hold':
                finished.wait(timeout)
                self.send_response(204)
                self.end_headers()
                return
            if key not in assets:
                self.send_error(404)
                return
            data = assets[key]
            mime = {'js':'text/javascript','html':'text/html','css':'text/css','svg':'image/svg+xml',
                    'json':'application/json','png':'image/png','ico':'image/x-icon'}
            self.send_response(200)
            self.send_header('Content-Type', ('text/html' if key=='/' else mime[key.split('.')[-1]])+'; charset=utf-8')
            self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; "
                             "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'none'")
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self):
            if self.path != '/result':
                self.send_error(404)
                return
            result = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
            results.append(result)
            print(json.dumps(result), flush=True)
            self.send_response(204)
            self.end_headers()
            if len(results) == 2:
                finished.set()

    with tempfile.TemporaryDirectory(prefix='bs-shared-') as profile:
        with http.server.ThreadingHTTPServer(('127.0.0.1',0), Handler) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            try:
                subprocess.run([args.chrome,'--headless','--disable-gpu','--disable-extensions',
                                '--disable-background-networking','--disable-component-update',
                                '--disable-crash-reporter','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
                                '--user-data-dir='+profile,'--window-size=1320,1000','--dump-dom',
                                f'http://127.0.0.1:{server.server_port}/'], timeout=timeout+10, check=True,
                               stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            finally:
                server.shutdown()
    passed = sum(not r['errors'] for r in results)
    print(f'{passed}/2 shared-device cases passed')
    raise SystemExit(0 if passed == 2 else 1)


if __name__ == '__main__':
    run()
