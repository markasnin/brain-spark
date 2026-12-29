// ══ FIREBASE CONFIG & AUTH ══
// This file handles: init, auth state, login, register, save/load, friends, password reset.

import "./family.js?v=162";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, signOut, updatePassword, EmailAuthProvider,
  reauthenticateWithCredential, sendPasswordResetEmail }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { Bytes, runTransaction, increment, orderBy, limit, startAfter, addDoc, serverTimestamp, writeBatch, getFirestore, doc, setDoc, getDoc, updateDoc,
  collection, getDocs, getDocsFromServer, query, where }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCT4liZo4u4Fs8DJ2jTImtUPG0yJFOdn5Y",
  authDomain: "brain-sprak.firebaseapp.com",
  projectId: "brain-sprak",
  storageBucket: "brain-sprak.firebasestorage.app",
  messagingSenderId: "829015668389",
  appId: "1:829015668389:web:525c91b159f1bb248fbf4c"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
window.saveFeedback = async (kind, message, language, file, type) => {
  if (!auth.currentUser) throw new Error('Sign-in required');
  const record = doc(collection(db, 'feedback'));
  const userId = auth.currentUser.uid;
  const data = {userId, kind, message, language, created: serverTimestamp()};
  if (!file) return setDoc(record,data);
  const bytes = Bytes.fromUint8Array(new Uint8Array(await file.arrayBuffer()));
  const batch = writeBatch(db);
  batch.set(record,{...data, attachmentName:file.name.slice(0,180)});
  batch.set(doc(db,'feedbackFiles',record.id),{bytes,type});
  batch.set(doc(db,'feedbackQuota','total'),{used:increment(file.size),last:record.id},{merge:true});
  await batch.commit();
};

const inboxOwner = 'gCw35pToIaYbmejcOox7DY5XQn73';
// The same private account owns the feedback inbox and the activity report.
// Reports are requested explicitly and paginated. Filters reuse the loaded pages.
let loggingIn = false;
const rosterSource = 'publicProfiles';
async function activityPage(source, since, cursor) {
  if (auth.currentUser?.uid !== inboxOwner) throw new Error('Owner only');
  const sessions = source === 'sessions';
  const size = sessions ? 500 : 60;
  const filters = sessions ? [where('started','>=',new Date(since)),orderBy('started','desc')] : [];
  if (cursor) filters.push(startAfter(cursor));
  const page = await getDocsFromServer(query(collection(db,sessions ? 'activitySessions' : rosterSource),
    ...filters,limit(size)));
  if (auth.currentUser?.uid !== inboxOwner) throw new Error('Account changed');
  const data = page.docs.map(entry => sessions
    ? {id:entry.id,...entry.data()}
    : window.ActivityReport.profile(entry.id,entry.data()));
  return {data,cursor:page.size === size ? page.docs.at(-1) : null};
}

function startActivity(user,signIn,isNew) {
  const uid = user.uid;
  const connect = () => window.BrainActivity?.connect({
    uid, signIn, isNew,
    grade:()=>window.familyAccounts.isParent() ? 'parent' : window._grade,
    save(id,data,first) {
      if (auth.currentUser?.uid !== uid) return;
      const ref = doc(db,'activitySessions',id);
      if (first) return setDoc(ref,{...data,started:serverTimestamp(),updated:serverTimestamp()});
      return updateDoc(ref,{activeSeconds:data.activeSeconds,stats:data.stats,updated:serverTimestamp()});
    }
  });
  const prefs = document.getElementById('activityPrefs');
  const enabled = prefs.querySelector('input');
  const key = 'brainspark.activity.disabled';
  try { enabled.checked = localStorage.getItem(key) !== 'yes'; }
  catch { enabled.checked = false; }
  prefs.hidden = false;
  enabled.onchange = () => {
    try { localStorage.setItem(key,enabled.checked ? 'no' : 'yes'); } catch {}
    if (enabled.checked) {
      signIn = isNew = false;
      connect();
    } else {
      window.BrainActivity?.disconnect();
    }
  };
  if (enabled.checked) connect();
}

// The URL selects a view. Both opening it and reading each page require the owner.
function syncActivityRoute() {
  if (location.hash !== '#activity') {
    window.ActivityReport?.close();
    return;
  }
  if (!auth.currentUser || auth.currentUser.uid !== window._fbUser?.uid) return;
  if (auth.currentUser.uid !== inboxOwner) {
    history.replaceState(history.state,'',location.pathname+location.search);
    showToast(document.documentElement.lang==='he'?'הדוח זמין לבעל האתר בלבד':'Only the site owner can open this report.');
    return;
  }
  if (!document.getElementById('activityReport')) {
    window.ActivityReport.open(activityPage,inboxOwner,()=>{
      if (history.state?.fromBrainSpark) history.back();
      else {
        history.replaceState(history.state,'',location.pathname+location.search);
        window.ActivityReport.close();
      }
    });
  }
}
window.addEventListener('hashchange',syncActivityRoute);

function activityButton() {
  const button = document.createElement('button');
  button.className = 'activity-launch';
  button.type = 'button';
  button.textContent = '📊 נתוני פעילות';
  button.onclick = () => {
    if (auth.currentUser?.uid !== inboxOwner) return;
    if (location.hash !== '#activity') history.pushState({fromBrainSpark:true},'','#activity');
    syncActivityRoute();
  };
  return button;
}
function resetInbox(user) {
  document.querySelectorAll('.activity-launch').forEach(el=>el.remove());
  if (user?.uid === inboxOwner) {
    document.querySelector('.header-actions').append(activityButton());
    document.querySelector('#mobileHomeDrawer nav').prepend(activityButton());
  }
  for (const box of document.querySelectorAll('[data-feedback-box]')) {
    box.querySelector('.feedback-inbox')?.remove();
    if (user?.uid !== inboxOwner) continue;
    if (box.closest('#familyScreen')) box.prepend(activityButton());
    const panel = document.createElement('details');
    panel.className = 'feedback-box feedback-inbox';
    const title = document.createElement('summary');
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden','true');
    icon.textContent = '📬';
    title.append(icon,' תיבת הדיווחים שלי');
    const more = document.createElement('button');
    more.textContent = 'הצגת הודעות נוספות';
    panel.append(title,more);
    box.append(panel);
    let cursor;
    async function load() {
      more.disabled = true;
      try {
        const filters = [orderBy('created','desc')];
        if (cursor) filters.push(startAfter(cursor));
        const page = await getDocs(query(collection(db,'feedback'),...filters,limit(20)));
        for (const entry of page.docs) {
          const report = entry.data();
          const row = document.createElement('p');
          row.dir = 'auto';
          row.dataset.noTranslate = '';
          row.textContent = report.message;
          panel.insertBefore(row,more);
          if (report.attachmentName && !report.attachment) {
            const download = document.createElement('button');
            download.textContent = '📎 ' + report.attachmentName;
            row.append(document.createElement('br'),download);
            if (/\.(png|jpe?g)$/i.test(report.attachmentName)) {
              const preview = document.createElement('details');
              const label = document.createElement('summary');
              label.textContent = 'תצוגה מקדימה';
              preview.append(label);
              row.append(preview);
              let loading = false;
              preview.ontoggle = async () => {
                if (!preview.open || loading || preview.querySelector('img')) return;
                loading = true;
                try {
                  const snap = await getDoc(doc(db,'feedbackFiles',entry.id));
                  const file = snap.data();
                  if (!['image/png','image/jpeg'].includes(file.type)) throw new Error();
                  const img = new Image();
                  img.alt = report.attachmentName;
                  img.style.cssText = 'display:block;max-width:100%;height:auto;margin:8px auto';
                  img.src = 'data:' + file.type + ';base64,' + file.bytes.toBase64();
                  await img.decode();
                  preview.append(img);
                } catch { label.textContent = 'התצוגה נכשלה · סגרו ופתחו שוב'; }
                finally { loading = false; }
              };
            }
            download.onclick = async () => {
              download.disabled = true;
              try {
                const snap = await getDoc(doc(db,'feedbackFiles',entry.id));
                const file = snap.data();
                const url = URL.createObjectURL(new Blob([file.bytes.toUint8Array()],{type:'application/octet-stream'}));
                const link = document.createElement('a');
                link.href = url; link.download = report.attachmentName; link.click();
                setTimeout(()=>URL.revokeObjectURL(url),60000);
              } catch { download.textContent = 'ההורדה נכשלה · נסו שוב'; }
              finally { download.disabled = false; }
            };
          }
        }
        cursor = page.docs.at(-1);
        more.hidden = page.size < 20;
      } catch { more.textContent = 'הטעינה נכשלה · נסו שוב'; }
      finally { more.disabled = false; }
    }
    panel.addEventListener('toggle',()=>{if(panel.open && !cursor && !more.disabled) load();});
    more.onclick = load;
  }
}

// Expose to non-module scripts
window._fb = {
  auth, db, doc, setDoc, getDoc, updateDoc,
  collection, getDocs, query, where,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  updatePassword, EmailAuthProvider, reauthenticateWithCredential
};

// ── AUTH STATE ──
load();
createStars();
const initialState=structuredClone(st);
const initialConfig=structuredClone(cfg);
let registering = false;
let unfinishedRegistration;
function clearAccount(){
  window.BrainActivity?.disconnect();
  window.ActivityReport?.close();
  const prefs = document.getElementById('activityPrefs');
  prefs.hidden = true;
  prefs.querySelector('input').onchange = null;
  DailyStreak.clear();
  SparkShop.clear();
  qs.isDaily=false;
  qs.dailyResult=null;
  resetInbox(null);
  document.querySelectorAll('[data-feedback-box] form').forEach(form => {
    form.reset();
    form.querySelector('output').textContent = '';
    form.closest('details').open = false;
  });
  clearTimeout(_saveTimer);
  window.familyAccounts.reset();
  for(const key of ['_grade','_username','_displayName','_gender','_contactEmail'])window[key]='';
  window._termsAccepted=false;
  window.applyGenderTheme?.();
  window._friends=[];
  for(const key of Object.keys(st))delete st[key];
  for(const key of Object.keys(cfg))delete cfg[key];
  Object.assign(st,structuredClone(initialState));
  Object.assign(cfg,structuredClone(initialConfig));
}
onAuthStateChanged(auth, async user => {
  if (registering) return;
  try {
    const signIn = loggingIn;
    loggingIn = false;
    await Promise.all([enterAccount(user,signIn),languageReady,stylesReady]);
    if (auth.currentUser?.uid === user?.uid) document.getElementById('startup')?.remove();
  } catch (error) {
    console.warn('Account startup failed', error.code);
    const retry = document.querySelector('#startup button');
    if (retry) retry.hidden = false;
  }
});
async function enterAccount(user,signIn=false,isNew=false) {
  if (user) {
    if(window._fbUser?.uid!==user.uid)clearAccount();
    window._fbUser = user;
    resetInbox(user);
    // Fetch both documents at once. Family routing still waits for profile state.
    const profileReady = fbLoad(user.uid);
    await Promise.all([profileReady,window.familyAccounts.init(user,profileReady)
      .catch(e=>console.warn('Family profile unavailable',e.code))]);
    if (auth.currentUser?.uid!==user.uid) return;
    window.applyGenderTheme?.(window._gender);
    startActivity(user,signIn,isNew);
    if (window.familyAccounts.parentHomeOnly()) {
      syncActivityRoute();
      return;
    }
    document.getElementById('auth-scr').classList.remove('on');
    if (!window._username) {
      document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
      document.getElementById('username-setup-scr').classList.add('on');
    } else if (!window._grade) {
      document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
      document.getElementById('grade-select-scr').classList.add('on');
    } else {
      await loadGradeConfig(window._grade);
      if (auth.currentUser?.uid!==user.uid) return;
      document.getElementById('home').classList.add('on');
      updateHome();
    }
    syncActivityRoute();
  } else {
    clearAccount();
    window._fbUser = null;
    document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
    for(const [id,text] of [['loginBtn','🚀 כניסה'],['authBtn','הרשמה ✅']]){const button=document.getElementById(id);button.disabled=false;button.textContent=text;}
    document.getElementById('auth-scr').classList.add('on');
  }
}

window.isBrainSparkOwner = () => auth.currentUser?.uid === 'gCw35pToIaYbmejcOox7DY5XQn73';

function writeDirectory(batch, uid, data) {
  const username = cleanUsername(data.username || '');
  if (!/^[a-z0-9א-ת]{2,120}$/.test(username)) return;
  const stats = data.st || {};
  const color = value => /^#[0-9a-f]{6}$/i.test(value) ? value : '';
  batch.set(doc(db,'handles',username),{uid});
  batch.set(doc(db,'publicProfiles',uid),{
    username, displayName:String(data.displayName || '').slice(0,120),
    grade:/^[א-ז]$/.test(data.grade) ? data.grade : '',
    st:{
      score:Number.isFinite(stats.score) ? stats.score : 0,
      level:Math.max(0,Math.trunc(Number(stats.level) || 0)),
      totalSolved:Math.max(0,Math.trunc(Number(stats.totalSolved) || 0)),
      ...(stats.dailyRun ? {bestStreak:DailyStreak.bestOf(data)} : {}),
      specialGlowColor:color(stats.specialGlowColor), specialBadgeColor:color(stats.specialBadgeColor)
    }
  }, {merge:true});
}

// ── LOAD USER DATA ──
window.fbLoad = async function(uid) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if(auth.currentUser?.uid!==uid)return;
    if (snap.exists()) {
      const d = snap.data();
      const directory = writeBatch(db);
      writeDirectory(directory,uid,d);
      directory.commit().catch(e=>console.warn('Friend directory sync',e.code));
      if (d.displayName)  window._displayName  = d.displayName;
      if (d.grade)        window._grade        = d.grade;
      if (d.username)     window._username     = d.username;
      if (d.friends)      window._friends      = d.friends;
      if (d.gender)       window._gender       = d.gender;
      if (d.contactEmail) window._contactEmail = d.contactEmail;
      if (d.termsAccepted)window._termsAccepted= d.termsAccepted;
      // Never include the streak in debounced practice saves. Merge it
      // separately so an older tab cannot erase a more recent completion.
      const {dailyRun, dailyDate, dailyDone, ...progress} = d.st || {};
      Object.assign(st, progress);
      DailyStreak.restore(uid, {dailyRun, dailyDate, dailyDone}, local =>
        runTransaction(db, async tx => {
          const latest = await tx.get(snap.ref);
          if (auth.currentUser?.uid !== uid || !latest.exists()) return;
          const cloud = latest.data().st?.dailyRun;
          const merged = DailyStreak.reconcile(cloud, local);
          if (merged !== cloud) tx.update(snap.ref, 'st.dailyRun', merged);
          if (merged && merged.best !== cloud?.best) {
            const data = latest.data();
            writeDirectory(tx,uid,{...data,st:{...data.st,dailyRun:merged}});
          }
          return merged;
        })
      );
      // Carry out purchases against the latest wallet and daily calendar together.
      SparkShop.restore(uid, d.sparkWallet, apply =>
        runTransaction(db, async tx => {
          const latest = await tx.get(snap.ref);
          if (auth.currentUser?.uid !== uid || !latest.exists()) return;
          const next = apply(latest.data().sparkWallet);
          tx.update(snap.ref, 'sparkWallet', next);
          return next;
        }),
        buy => runTransaction(db, async tx => {
          const latest = await tx.get(snap.ref);
          if (auth.currentUser?.uid !== uid || !latest.exists()) return;
          const data = latest.data();
          const next = buy(data.sparkWallet, data.st?.dailyRun);
          if (!next) return;
          tx.update(snap.ref, 'sparkWallet', next.wallet, 'st.dailyRun', next.run);
          if (next.run.best !== data.st?.dailyRun?.best)
            writeDirectory(tx,uid,{...data,st:{...data.st,dailyRun:next.run}});
          return next;
        })
      );
      if (d.cfg) Object.assign(cfg, d.cfg);
    }
    if (!window._friends) window._friends = [];
    if (!st.history) st.history = [];
  } catch(e) { console.warn('fbLoad error', e); }
};

// ── SAVE USER DATA ──
let _saveTimer = null;
window.fbSave = function() {
  if (!window._fbUser) return;
  clearTimeout(_saveTimer);
  const uid=window._fbUser.uid;
  _saveTimer = setTimeout(async () => {
    if(auth.currentUser?.uid!==uid)return;
    try {
      const data = {
        st, cfg,
        displayName: window._displayName || '',
        username:    window._username    || '',
        grade:       window._grade       || '',
        friends:     window._friends     || []
      };
      await setDoc(doc(db,'users',uid),data,{merge:true});
      const directory = writeBatch(db);
      writeDirectory(directory,uid,data);
      await directory.commit();
    } catch(e) { console.warn('fbSave error', e); }
  }, 1200);
};

// ── USERNAME AVAILABILITY CHECK ──
let _unameCheckTimer = null;
window.scheduleUsernameCheck = function(immediate = false) {
  clearTimeout(_unameCheckTimer);
  _unameCheckTimer = setTimeout(async () => {
    const val   = document.getElementById('regUsername').value.trim();
    const badge = document.getElementById('regUsernameBadge');
    if (!badge || !auth.currentUser) return;
    const clean = val.toLowerCase().replace(/[^\u05d0-\u05eaa-z0-9]/g, '');
    if (!clean || clean.length < 2) { badge.style.display = 'none'; return; }
    badge.style.cssText = 'display:inline-flex;padding:3px 10px;border-radius:99px;font-size:.78rem;font-weight:700;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:var(--txt2);margin-top:-8px;margin-bottom:10px;';
    badge.textContent = '⏳ בודק...';
    try {
      const snap = await getDoc(doc(db,'handles',clean));
      if (!snap.exists()) {
        badge.style.cssText = 'display:inline-flex;padding:3px 10px;border-radius:99px;font-size:.78rem;font-weight:700;border:1px solid rgba(46,213,115,.4);background:rgba(46,213,115,.12);color:var(--a3);margin-top:-8px;margin-bottom:10px;';
        badge.textContent = '✅ פנוי!';
      } else {
        badge.style.cssText = 'display:inline-flex;padding:3px 10px;border-radius:99px;font-size:.78rem;font-weight:700;border:1px solid rgba(255,71,87,.4);background:rgba(255,71,87,.12);color:var(--a1);margin-top:-8px;margin-bottom:10px;';
        badge.textContent = '❌ תפוס — נסה שם אחר';
      }
    } catch(e) { badge.style.display = 'none'; }
  }, immediate ? 0 : 600);
};

// ── REGISTER ──
window.fbRegister = async function() {
  const username    = document.getElementById('regUsername').value.trim();
  const pass        = document.getElementById('regPass').value;
  const pass2       = document.getElementById('regPass2').value;
  const role = document.getElementById('regRole').value;
  const grade = role==='child'?document.getElementById('regGrade').value:'';
  const displayName = document.getElementById('regDisplayName').value.trim();
  const gender      = window.getSelectedGender ? window.getSelectedGender('reg') : '';
  const contactEmail= document.getElementById('regEmail')?.value.trim() || '';
  const termsAccepted = document.getElementById('regTermsRow')?.classList.contains('accepted') || false;
  const err = document.getElementById('authErr');
  err.style.display = 'none';

  if (!displayName || displayName.length < 2) { err.textContent='שם תצוגה חייב להיות לפחות 2 תווים'; err.style.display='block'; return; }
  if (!username    || username.length < 2)    { err.textContent='שם משתמש חייב להיות לפחות 2 תווים'; err.style.display='block'; return; }
  if (role==='child' && !grade)  { err.textContent='בחר כיתה'; err.style.display='block'; return; }
  if (pass.length < 12) { err.textContent='סיסמה חייבת להיות לפחות 12 תווים'; err.style.display='block'; return; }
  if (pass !== pass2)  { err.textContent='הסיסמאות לא תואמות'; err.style.display='block'; return; }
  if (!termsAccepted)  {
    err.textContent='יש לאשר את תנאי השימוש כדי להמשיך'; err.style.display='block';
    document.getElementById('regTermsRow').style.animation='shk .4s';
    setTimeout(()=>document.getElementById('regTermsRow').style.animation='',400); return;
  }
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    err.textContent='כתובת מייל לא תקינה'; err.style.display='block'; return;
  }

  const cleanU    = cleanUsername(username);
  if (!/^[a-z0-9א-ת]{2,120}$/.test(cleanU) || cleanU === 'asasin') {
    err.textContent='שם משתמש זה תפוס, נסה אחר'; err.style.display='block'; return;
  }
  const fakeEmail = contactEmail ? contactEmail.toLowerCase() : cleanU + '@brainspark.local';

  try {
    document.getElementById('authBtn').disabled = true;
    document.getElementById('authBtn').textContent = 'נרשם...';
    registering = true;
    const cred=unfinishedRegistration?.user===auth.currentUser && auth.currentUser?.email===fakeEmail ? unfinishedRegistration : await createUserWithEmailAndPassword(auth,fakeEmail,pass);
    unfinishedRegistration=cred;
    const claimed = await getDoc(doc(db,'handles',cleanU));
    if (claimed.exists() && claimed.data().uid !== cred.user.uid) {
      err.textContent='שם משתמש זה תפוס, נסה אחר'; err.style.display='block';
      document.getElementById('authBtn').disabled=false;
      document.getElementById('authBtn').textContent='הרשמה ✅';
      return;
    }
    const userData = { displayName, username: cleanU, grade, createdAt: Date.now(), friends: [], st:structuredClone(initialState), cfg:structuredClone(initialConfig), termsAccepted: true };
    if (gender)       userData.gender       = gender;
    if (contactEmail) userData.contactEmail = contactEmail.toLowerCase();
    const batch=writeBatch(db);
    batch.set(doc(db,'users',cred.user.uid),userData,{merge:true});
    batch.set(doc(db,'familyProfiles',cred.user.uid),role==='parent'?{role}:{role,grade});
    if(role==='child')batch.set(doc(db,'familyParentSlots',cred.user.uid),{first:'',second:'',approved:false});
    writeDirectory(batch,cred.user.uid,userData);
    await batch.commit();
    unfinishedRegistration=null;
    window._displayName = displayName;
    window._username    = cleanU;
    window._grade       = grade;
    window._friends     = [];
    await enterAccount(cred.user,true,true);
  } catch(e) {
    document.getElementById('authBtn').disabled = false;
    document.getElementById('authBtn').textContent = 'הרשמה ✅';
    err.textContent = e.code === 'auth/email-already-in-use' ? 'שם משתמש זה כבר תפוס, בחר אחר' : 'שגיאה: ' + e.message;
    err.style.display = 'block';
  } finally { registering=false; }
};

// ── LOGIN ──
window.fbLogin = async function() {
  const username = document.getElementById('loginUsername').value.trim();
  const pass     = document.getElementById('loginPass').value;
  const err      = document.getElementById('loginErr');
  err.style.display = 'none';
  if (!username || !pass) { err.textContent='מלא שם משתמש וסיסמה'; err.style.display='block'; return; }
  try {
    document.getElementById('loginBtn').disabled = true;
    document.getElementById('loginBtn').textContent = 'נכנס...';
    const clean     = username.trim().toLowerCase().replace(/[^\u05d0-\u05eaa-z0-9]/g, '');
    const fakeEmail = username.includes('@')?username.toLowerCase():clean+'@brainspark.local';
    loggingIn = true;
    await signInWithEmailAndPassword(auth, fakeEmail, pass);
  } catch(e) {
    document.getElementById('loginBtn').disabled = false;
    document.getElementById('loginBtn').textContent = '🚀 כניסה';
    err.textContent = 'שם משתמש או סיסמה שגויים';
    err.style.display = 'block';
    loggingIn = false;
  }
};

// ── LOGOUT ──
window.fbLogout = async function() {
  if (!confirm('להתנתק?')) return;
  await Promise.race([window.BrainActivity?.flush(),new Promise(resolve=>setTimeout(resolve,400))]);
  await signOut(auth);
};

// ── SAVE USERNAME (setup screen) ──
window.fbSaveUsername = async function() {
  const val  = document.getElementById('setupUsername').value.trim();
  const err  = document.getElementById('setupErr');
  const btn  = document.getElementById('setupBtn');
  err.style.display = 'none';
  const clean = cleanUsername(val);
  if (!/^[a-z0-9א-ת]{2,120}$/.test(clean)) { err.textContent='שם משתמש חייב להיות לפחות 2 תווים'; err.style.display='block'; return; }
  btn.disabled = true; btn.textContent = 'שומר...';
  try {
    const snap = await getDoc(doc(db,'handles',clean));
    if (snap.exists() && snap.data().uid !== auth.currentUser.uid) { err.textContent='שם משתמש זה תפוס, נסה אחר'; err.style.display='block'; btn.disabled=false; btn.textContent='✅ שמור והמשך'; return; }
    const uid=auth.currentUser.uid;
    const batch=writeBatch(db);
    batch.set(doc(db,'users',uid),{username:clean},{merge:true});
    writeDirectory(batch,uid,{username:clean,displayName:window._displayName,grade:window._grade,st});
    await batch.commit();
    window._username = clean;
    document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
    if (!window._grade) {
      document.getElementById('grade-select-scr').classList.add('on');
    } else {
      await loadGradeConfig(window._grade);
      document.getElementById('home').classList.add('on');
      updateHome();
    }
  } catch(e) {
    err.textContent='שגיאה בשמירה'; err.style.display='block';
    btn.disabled=false; btn.textContent='✅ שמור והמשך';
  }
};

// ── PASSWORD RESET ──
window.fbSendPasswordReset = async function() {
  const contactEmail = window._contactEmail;
  const err = document.getElementById('passErr');
  err.style.display = 'none';
  if (!contactEmail) {
    err.textContent = 'לא קיים מייל מחובר לחשבון. הוסף מייל בהגדרות כדי לאפס סיסמה.';
    err.style.display = 'block'; return;
  }
  try {
    await sendPasswordResetEmail(auth, contactEmail);
    showToast(`✅ קישור לאיפוס סיסמה נשלח ל-${contactEmail}`);
  } catch(e) {
    err.textContent = (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-email')
      ? 'המייל לא מזוהה על ידי Firebase. עדכן את המייל בהגדרות ושמור שוב — ואז נסה מחדש.'
      : 'שגיאה: ' + e.message;
    err.style.display = 'block';
  }
};

// ── CHANGE PASSWORD ──
window.fbChangePassword = async function() {
  const oldPass = document.getElementById('oldPass').value;
  const newPass = document.getElementById('newPass').value;
  const err     = document.getElementById('passErr');
  err.style.display = 'none';
  if (newPass.length < 12) { err.textContent='סיסמה חדשה לפחות 12 תווים'; err.style.display='block'; return; }
  try {
    const cred = EmailAuthProvider.credential(window._fbUser.email, oldPass);
    await reauthenticateWithCredential(window._fbUser, cred);
    await updatePassword(window._fbUser, newPass);
    showToast('✅ סיסמה עודכנה!');
    document.getElementById('oldPass').value = '';
    document.getElementById('newPass').value  = '';
  } catch(e) {
    err.textContent = e.code === 'auth/wrong-password' ? 'סיסמה ישנה שגויה' : 'שגיאה: ' + e.message;
    err.style.display = 'block';
  }
};

// ── CHANGE DISPLAY NAME ──
window.fbChangeDisplayName = async function() {
  const newName = document.getElementById('newDisplayName').value.trim();
  const err     = document.getElementById('nameErr');
  err.style.display = 'none';
  if (!newName || newName.length < 2) { err.textContent='שם חייב להיות לפחות 2 תווים'; err.style.display='block'; return; }
  window._displayName = newName;
  window.fbSave();
  updateHome();
  showToast('✅ שם עודכן!');
};

// ── SAVE PROFILE SETTINGS (email + gender) ──
window.fbSaveProfileSettings = async function() {
  if (!window._fbUser) return;
  const gender   = window.getSelectedGender ? window.getSelectedGender('set') : '';
  const emailEl  = document.getElementById('setContactEmail');
  const email    = emailEl ? emailEl.value.trim() : '';
  const err      = document.getElementById('profileFieldsErr');
  if (err) err.style.display = 'none';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (err) { err.textContent='כתובת מייל לא תקינה'; err.style.display='block'; }
    return;
  }
  try {
    const update = {};
    if (gender) { update.gender = gender; window._gender = gender; }
    if (email)  { update.contactEmail = email.toLowerCase(); window._contactEmail = email.toLowerCase(); }
    if (Object.keys(update).length > 0)
      await updateDoc(doc(db, 'users', window._fbUser.uid), update);

    // Try updating Firebase Auth email too
    if (email && window._fbUser) {
      try {
        const { updateEmail } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
        await updateEmail(window._fbUser, email.toLowerCase());
      } catch(e) {
        if (e.code === 'auth/requires-recent-login') {
          const pass = prompt('כדי לעדכן מייל, הכנס סיסמה:');
          if (pass) {
            try {
              const { reauthenticateWithCredential: reauth, EmailAuthProvider: EAP, updateEmail: ue }
                = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
              const cred = EAP.credential(window._fbUser.email, pass);
              await reauth(window._fbUser, cred);
              await ue(window._fbUser, email.toLowerCase());
            } catch(e2) { console.log('reauth error:', e2.code, e2.message); }
          }
        } else { console.log('updateEmail error:', e.code, e.message); }
      }
    }
    showToast('✅ פרטים עודכנו!');
  } catch(e) {
    if (err) { err.textContent='שגיאה בשמירה'; err.style.display='block'; }
  }
};

// ── FRIENDS ──
window.fbSearchUser = async function() {
  const q   = cleanUsername(document.getElementById('friendSearch').value);
  const res = document.getElementById('friendResults');
  res.innerHTML = '<div style="color:var(--txt2)">מחפש...</div>';
  try {
    const handle = q && await getDoc(doc(db,'handles',q));
    const docSnap = handle && handle.exists() && await getDoc(doc(db,'publicProfiles',handle.data().uid));
    if (!docSnap || !docSnap.exists() || docSnap.data().username !== q) { res.innerHTML='<div style="color:var(--txt2)">לא נמצא משתמש</div>'; return; }
    {
      const d = docSnap.data();
      if (docSnap.id === window._fbUser.uid) { res.innerHTML='<div style="color:var(--txt2)">זה אתה 😄</div>'; return; }
      const alreadyFriend = (window._friends||[]).includes(docSnap.id);
      res.innerHTML = `<div class="friend-result-card"><div><div style="font-weight:700;color:var(--a2)">${profileText(d.displayName)}</div><div style="font-size:.8rem;color:var(--txt2)">@${d.username} • כיתה ${d.grade||'?'} • ${d.st?.score||0} נקודות</div></div>${alreadyFriend?'<span style="color:var(--a3);font-size:.85rem">✅ חבר</span>':`<button class="auth-btn" style="width:auto;padding:8px 16px;font-size:.85rem" data-add-friend>+ הוסף</button>`}</div>`;
      res.querySelector("[data-add-friend]")?.addEventListener("click",()=>fbAddFriend(docSnap.id,d.displayName));
    }
  } catch(e) { res.innerHTML='<div style="color:var(--a1)">שגיאה בחיפוש</div>'; }
};

window.fbAddFriend = async function(uid, name) {
  if (!window._friends) window._friends = [];
  if (window._friends.includes(uid)) return;
  window._friends.push(uid);
  window.fbSave();
  showToast(`✅ ${name} נוסף לחברים!`);
  openFriends();
};

window.fbRemoveFriend = async function(uid, name) {
  if (!confirm(`להסיר את ${name} מהחברים?`)) return;
  window._friends = (window._friends||[]).filter(id => id !== uid);
  window.fbSave();
  showToast(`🗑️ ${name} הוסר מהחברים`);
  openFriends();
};

window.fbLoadLeaderboard = async function(profiles=playerProfiles()) {
  const board  = document.getElementById('leaderboardList');
  board.innerHTML = '<div style="color:var(--txt2);text-align:center">טוען...</div>';
  try {
    const myUid  = window._fbUser?.uid;
    const rows = await profiles;
    if (!rows || myUid!==window._fbUser?.uid) return;
    const results= [];
    for (const [uid,d] of rows) {
      results.push({ profile:d, name: d.displayName, score: Number(d.st?.score)||0, level: Number(d.st?.level)||0, uid, grade: d.grade||'?', username: d.username||'', glowColor: d.st?.specialGlowColor||null, badgeColor: d.st?.specialBadgeColor||null });
    }
    sortLeaderboard(results);
    board.innerHTML = '';
    results.forEach((r, i) => {
      const medals   = ['🥇','🥈','🥉'];
      const isMe     = r.uid === myUid;
      const special  = SPECIAL_USERS[(r.username||'').toLowerCase()];
      const glowColor = /^#[\da-f]{6}$/i.test(r.glowColor) ? r.glowColor : special?.glowColor || '#00d362';
      const badgeColor = /^#[\da-f]{6}$/i.test(r.badgeColor) ? r.badgeColor : special?.badgeColor || special?.color || '#00d362';
      const nameHtml = special
        ? `<span class="leader-name" style="color:${glowColor};font-family:'Fredoka',sans-serif;font-weight:700;text-shadow:0 0 8px ${glowColor},0 0 20px ${glowColor}99,0 0 40px ${glowColor}66;"><span class="lb-name"></span>${isMe?' (אתה)':''}</span><span class="special-badge" style="--sc:${badgeColor};font-size:.7rem;padding:2px 8px;">${special.badge}</span>`
        : `<span style="color:${isMe?'var(--a2)':'var(--txt)'}"><span class="lb-name"></span>${isMe?' (אתה)':''}</span>`;
      board.insertAdjacentHTML('beforeend', `<div class="lb-row ${isMe?'lb-me':''}"><div class="lb-rank">${medals[i]||`#${i+1}`}</div><div class="lb-info"><div style="font-weight:700;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${nameHtml}</div><div style="font-size:.78rem;color:var(--txt2)">רמה ${r.level+1} • כיתה ${profileText(r.grade)}</div></div><div style="font-weight:900;color:var(--a3);font-size:1.1rem">${special?.scoreDisplay?special.scoreDisplay(r.score):r.score.toLocaleString()}</div></div>`);
      const name = board.lastElementChild.querySelector('.lb-name');
      name.textContent = r.name || r.username;
      if (!isMe) {
        const link = document.createElement('button');
        link.type = 'button';
        link.className = 'lb-profile-link';
        name.replaceWith(link);
        link.append(name);
        link.onclick = () => openFriendProfile(r.profile,r.uid);
      }
    });
    if (results.length === 0) board.innerHTML='<div style="color:var(--txt2);text-align:center">אין חברים עדיין 😢</div>';
  } catch(e) { board.innerHTML='<div style="color:var(--a1)">שגיאה בטעינה</div>'; }
};
