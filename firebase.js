// ══ FIREBASE CONFIG & AUTH ══
// This file handles: init, auth state, login, register, save/load, friends, password reset.

import "./family.js?v=168";
import {savedLogin,rememberLogin,hasLogins,forgetLogins} from "./device-logins.js?v=168";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, beforeAuthStateChanged, signOut, deleteUser, updatePassword, EmailAuthProvider,
  reauthenticateWithCredential, sendPasswordResetEmail, verifyBeforeUpdateEmail }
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
  const account=window._fbUser;
  if (!isCurrentAccount(account)) throw new Error('Sign-in required');
  const record = doc(collection(db, 'feedback'));
  const userId = account.uid;
  const data = {userId, kind, message, language, created: serverTimestamp()};
  if (!file) return setDoc(record,data);
  const bytes = Bytes.fromUint8Array(new Uint8Array(await file.arrayBuffer()));
  if (!isCurrentAccount(account)) throw new Error('Account changed');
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

function startActivity(user,signIn,isNew,shareActivity) {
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
  // Consent is specific to this account on this device. A shared browser's
  // old opt-out flag cannot establish which player chose to share activity.
  const key = 'brainspark.activity.optIn.'+uid;
  function remember(value) {
    try {
      if(value) localStorage.setItem(key,'yes');
      else localStorage.removeItem(key);
    } catch {} // If storage is unavailable the choice lasts for this visit.
  }
  enabled.checked = false;
  if (isNew) {
    enabled.checked = shareActivity === true;
    remember(enabled.checked);
  } else {
    try { enabled.checked = localStorage.getItem(key)==='yes'; } catch {}
  }
  prefs.hidden = false;
  enabled.onchange = () => {
    if (auth.currentUser?.uid !== uid) return;
    remember(enabled.checked);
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
        if (!panel.isConnected || !isCurrentAccount(user)) return;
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
                  if (!panel.isConnected || !isCurrentAccount(user)) return;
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
                if (!panel.isConnected || !isCurrentAccount(user)) return;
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
// Registration must never copy another learner's locally cached activity.
const initialState=structuredClone(st);
const initialConfig=structuredClone(cfg);
const initialQuiz=structuredClone(qs);
load();
createStars();
let registering = false;
let unfinishedRegistration;
let rememberAfterSetup = false;
let sessionVersion = 0;
const signOutKey='brainspark.pendingSignOut';
function clearAccount(){
  if (window._fbUser || !auth.currentUser) clearPendingPractice();
  ++sessionVersion;
  clearTimeout(_saveTimer);
  _saveTimer=null;
  pendingSave=null;
  clearTimeout(progressWriter?.notice);
  clearTimeout(progressWriter?.backoff);
  progressWriter=null;
  document.getElementById('progressRetry')?.remove();
  window.BrainActivity?.disconnect();
  window.ActivityReport?.close();
  const prefs = document.getElementById('activityPrefs');
  prefs.hidden = true;
  prefs.querySelector('input').onchange = null;
  DailyStreak.clear();
  SparkShop.clear();
  clearAccountUI();
  for (const key of Object.keys(qs)) delete qs[key];
  Object.assign(qs,structuredClone(initialQuiz));
  accountBest=0;
  lastShared='';
  unfinishedRegistration=null;
  rememberAfterSetup=false;
  resetInbox(null);
  document.querySelectorAll('[data-feedback-box] form').forEach(form => {
    form.reset();
    form.querySelector('output').textContent = '';
    form.closest('details').open = false;
  });
  window._fbUser=null;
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
const loadingScreen=document.getElementById('startup');
function coverAccount() {
  if (!loadingScreen) return;
  const retry=loadingScreen.querySelector('button');
  retry.onclick=()=>location.reload();
  retry.hidden=true;
  loadingScreen.querySelector('[role=status]').textContent=interfaceText('טוענים…');
  if (!loadingScreen.isConnected) document.body.prepend(loadingScreen);
}
// Never resume a frozen page with the previous player's dashboard visible.
window.addEventListener('pagehide',event=>{ if(event.persisted)coverAccount(); });
window.addEventListener('pageshow',event=>{ if(event.persisted)location.reload(); });
function showLoadRetry(){
  if (!loadingScreen) return;
  if (!loadingScreen.isConnected) document.body.prepend(loadingScreen);
  loadingScreen.querySelector('button').hidden=false;
}
async function followAuth(user) {
  if (registering || auth.currentUser!==user) return;
  const signIn = !!loggingIn;
  const remember = !!loggingIn && !!loggingIn.saveEmail && loggingIn.saveEmail===contactAddress(user);
  loggingIn = false;
  coverAccount();
  // A refresh or closed tab during the last save must not reopen a child
  // who already confirmed sign-out. Store the intent only, never answers.
  let leaving;
  try { leaving=localStorage.getItem(signOutKey); } catch {}
  if (user && leaving===user.uid) {
    clearAccount();
    return finishSignOut(user,sessionVersion);
  }
  if (leaving) forgetSignOut(leaving);
  const entering = enterAccount(user,signIn,false,false,remember);
  const version = sessionVersion;
  try {
    await Promise.all([entering,languageReady,stylesReady]);
    if (version===sessionVersion && auth.currentUser===user) loadingScreen?.remove();
  } catch (error) {
    console.warn('Account startup failed', error.code);
    if (version===sessionVersion && auth.currentUser===user) showLoadRetry();
  }
}
onAuthStateChanged(auth,followAuth);
async function enterAccount(user,signIn=false,isNew=false,shareActivity=false,remember=false) {
  clearAccount();
  if (user) {
    const version=sessionVersion;
    const current=()=>version===sessionVersion && isCurrentAccount(user);
    window._fbUser = user;
    resetInbox(user);
    // Fetch both documents at once. Family routing still waits for profile state.
    const profileReady = fbLoad(user.uid,current);
    const [recovery]=await Promise.all([profileReady,window.familyAccounts.init(user,profileReady)
      .catch(e=>console.warn('Family profile unavailable',e.code))]);
    if (!current()) return;
    if (remember && !window._username) rememberAfterSetup=true;
    if (window._username && contactAddress(user)) {
      await syncDeviceLogin(user,remember,current);
      if (!current()) return;
    }
    beginProgress(user,recovery);
    window.applyGenderTheme?.(window._gender);
    startActivity(user,signIn,isNew,shareActivity);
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
      if (!current()) return;
      document.getElementById('home').classList.add('on');
      updateHome();
    }
    syncActivityRoute();
  } else {
    document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
    for(const [id,text] of [['loginBtn','🚀 כניסה'],['authBtn','הרשמה ✅']]){const button=document.getElementById(id);button.disabled=false;button.textContent=text;}
    document.getElementById('auth-scr').classList.add('on');
    refreshForgetButton();
  }
}

async function syncDeviceLogin(user,remember,current) {
  const email=contactAddress(user), username=window._username;
  if (!email || !username || !current()) return;
  try {
    if (!remember) {
      // A verified address change may have happened in another tab. Only
      // refresh an existing shortcut belonging to this exact account.
      if (!user.emailVerified) return;
      const saved=await savedLogin(username);
      if (saved?.uid!==user.uid || saved.email===email || !current()) return;
    }
    await rememberLogin(username,user.uid,email,current);
  } catch {
    if (current()) showToast(interfaceText('לא ניתן לזכור את שם המשתמש כאן. היכנסו עם הדוא״ל.'));
  }
}

const forgetButton=document.getElementById('forgetLogins');
async function refreshForgetButton() {
  try { forgetButton.hidden=!(await hasLogins()); }
  catch { forgetButton.hidden=true; }
}
forgetButton.onclick=async()=>{
  if (loggingIn || registering || !confirm(interfaceText('למחוק את כל שמות המשתמש השמורים בדפדפן הזה?'))) return;
  forgetButton.disabled=true;
  try {
    await forgetLogins();
    forgetButton.hidden=true;
    document.getElementById('loginUsername').value='';
    document.getElementById('loginPass').value='';
    resetRememberOptions();
    showToast(interfaceText('שמות המשתמש נשכחו במכשיר הזה.'));
  } catch {
    showToast(interfaceText('לא ניתן למחוק כרגע. נסו שוב.'));
  } finally { forgetButton.disabled=false; }
};

window.isBrainSparkOwner = () => auth.currentUser?.uid === inboxOwner;

// The only information used by Friends and the reporting roster.
// Construct each field explicitly so newly added account data stays private.
let accountBest=0, lastShared='';
function socialProfile(data,best=0) {
  const {username,grade,displayName}=data;
  if (typeof username!=='string' || !/^[a-z0-9א-ת]{2,120}$/.test(username)) return null;
  const stats=data.st || {};
  const color=value=>typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value) ? value : '';
  const count=value=>Number.isSafeInteger(value) && value>0 ? value : 0;
  return {
    username,displayName:typeof displayName==='string' ? displayName.slice(0,120) : '',
    grade:typeof grade==='string' && /^[א-ז]$/.test(grade) ? grade : '',
    st:{
      score:Number.isFinite(stats.score) ? stats.score : 0,
      level:count(stats.level),totalSolved:count(stats.totalSolved),
      bestStreak:Math.max(count(best),count(DailyStreak.bestOf(data))),
      specialGlowColor:color(stats.specialGlowColor),specialBadgeColor:color(stats.specialBadgeColor)
    }
  };
}
function reserveProfile(batch,uid,data) {
  const profile=socialProfile(data);
  if (!profile) throw new Error('Invalid username');
  batch.set(doc(db,'handles',profile.username),{uid});
  batch.set(doc(db,'publicProfiles',uid),profile);
}
function syncDirectory(uid,data,writer) {
  if (auth.currentUser?.uid!==uid || (!writer?.ending && window._fbUser?.uid!==uid)) return;
  const profile=socialProfile(data,writer?.ending ? writer.best : accountBest);
  if (!profile) return;
  const signature=JSON.stringify(profile);
  if (signature===lastShared) return;
  if (!writer?.ending) lastShared=signature;
  setDoc(doc(db,'publicProfiles',uid),profile).catch(error=>{
    if (auth.currentUser?.uid===uid && lastShared===signature) lastShared='';
    console.warn('Friend profile sync',error.code);
  });
}
function shareRecord(uid,run,result) {
  if (auth.currentUser?.uid===uid && window._fbUser?.uid===uid && run?.best>accountBest) {
    accountBest=run.best;
    if (progressWriter) syncDirectory(uid,progressWriter.confirmed);
  }
  return result;
}

// ── LOAD USER DATA ──
async function fbLoad(uid,current) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if(!current())return;
    if (snap.exists()) {
      const d = await restorePractice(snap,current);
      if(!current())return;
      accountBest=DailyStreak.bestOf(d);
      syncDirectory(uid,d);
      if (d.displayName)  window._displayName  = d.displayName;
      if (d.grade)        window._grade        = d.grade;
      if (d.username)     window._username     = d.username;
      if (d.friends)      window._friends      = d.friends;
      if (d.gender)       window._gender       = d.gender;
      // Auth owns the sign-in address. A pending change or an old profile
      // field must never redirect a password reset to another mailbox.
      const account=auth.currentUser;
      window._contactEmail=contactAddress(account);
      if (account.emailVerified && window._contactEmail && d.contactEmail!==window._contactEmail) {
        updateDoc(snap.ref,{contactEmail:window._contactEmail}).catch(error=>
          console.warn('Contact sync deferred',error.code));
      }
      if (d.termsAccepted)window._termsAccepted= d.termsAccepted;
      // Never include the streak in debounced practice saves. Merge it
      // separately so an older tab cannot erase a more recent completion.
      const {dailyRun,dailyDate,dailyDone,practiceKey,historyGeneration,recentSaves,...progress} = d.st || {};
      Object.assign(st, progress);
      // Game grids share the history codec. Both legacy arrays and encoded
      // row maps must open as arrays when the player resumes a checkpoint.
      if (progress.minigames) st.minigames=unpackHistory(progress.minigames);
      st.history=Array.isArray(progress.history)
        ? unpackHistory(progress.history.filter(entry=>entry && typeof entry==='object' && !Array.isArray(entry)).slice(-200))
        : [];
      DailyStreak.restore(uid, {dailyRun, dailyDate, dailyDone}, local =>
        runTransaction(db, async tx => {
          const latest = await tx.get(snap.ref);
          if (!current() || !latest.exists()) return;
          const cloud = latest.data().st?.dailyRun;
          const merged = DailyStreak.reconcile(cloud, local);
          if (merged !== cloud) tx.update(snap.ref, 'st.dailyRun', merged);
          return merged;
        }).then(run=>current() && shareRecord(uid,run,run))
      );
      // Carry out purchases against the latest wallet and daily calendar together.
      SparkShop.restore(uid, d.sparkWallet, apply =>
        runTransaction(db, async tx => {
          const latest = await tx.get(snap.ref);
          if (!current() || !latest.exists()) return;
          const next = apply(latest.data().sparkWallet);
          tx.update(snap.ref, 'sparkWallet', next);
          return next;
        }),
        buy => runTransaction(db, async tx => {
          const latest = await tx.get(snap.ref);
          if (!current() || !latest.exists()) return;
          const data = latest.data();
          const next = buy(data.sparkWallet, data.st?.dailyRun);
          if (!next) return;
          tx.update(snap.ref, 'sparkWallet', next.wallet, 'st.dailyRun', next.run);
          return next;
        }).then(next=>current() && shareRecord(uid,next?.run,next))
      );
      if (d.cfg) Object.assign(cfg, d.cfg);
      return {secret:practiceKey,generation:historyGeneration||''};
    }
    if (!window._friends) window._friends = [];
    if (!st.history) st.history = [];
  } catch(e) { console.warn('Account could not load', e.code); throw e; }
};

// ── SAVE USER DATA ──
let _saveTimer=null, pendingSave, progressWriter;
// Firestore cannot store undefined properties or a list directly inside a list.
// Wrap only nested tuples, leaving old history records and the in-game shape intact.
function packHistory(value,inList=false) {
  if (Array.isArray(value)) {
    const items=value.map(item=>packHistory(item,true) ?? null);
    return inList ? {bsTuple:items} : items;
  }
  if (value && typeof value==='object') {
    const entries=Object.entries(value).filter(([,v])=>v!==undefined && typeof v!=='function');
    return Object.fromEntries(entries.map(([k,v])=>[k,packHistory(v)]));
  }
  return typeof value==='function' ? undefined : value;
}
function unpackHistory(value) {
  if (Array.isArray(value)) return value.map(unpackHistory);
  if (!value || typeof value!=='object') return value;
  if (Object.keys(value).length===1 && Array.isArray(value.bsTuple)) return unpackHistory(value.bsTuple);
  return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,unpackHistory(v)]));
}
function retryProgress(account) {
  document.getElementById('progressWaiting')?.remove();
  let button=document.getElementById('progressRetry');
  if (!button) {
    button=document.createElement('button');
    button.id='progressRetry';
    button.type='button';
    button.className='practice-choice';
    button.setAttribute('aria-live','polite');
    button.style.cssText='position:fixed;inset-inline:12px;bottom:16px;margin:auto;width:fit-content;max-width:90%;z-index:9000';
    button.dataset.noTranslate='';
    document.body.append(button);
  }
  button.textContent=interfaceText('ההתקדמות לא נשמרה. נסו שוב');
  button.onclick=()=>flushAccount(account);
}
// Capture only this login's changes. The session baseline stays local while the
// transaction reads the latest private progress, including work from other tabs.
function progressSnapshot(writer) {
  const {history,dailyRun,dailyDone,dailyDate,recentSaves,...fields}=st;
  return {
    displayName:window._displayName || '', username:window._username || '',
    grade:window._grade || '', friends:[...(window._friends || [])],
    st:packHistory(fields), history:history.slice(),
    cleared:writer.cleared, reset:writer.reset
  };
}
function beginProgress(account,recovery={}) {
  const writer={account,cleared:0,reset:0,dirty:false,ending:false,
    items:[],revision:0,retries:0,secret:recovery.secret,generation:recovery.generation||''};
  writer.base=progressSnapshot(writer);
  writer.confirmed=writer.base;
  progressWriter=writer;
}
function changedFields(before,after) {
  return Object.fromEntries(Object.entries(after).filter(([key,value])=>
    JSON.stringify(value)!==JSON.stringify(before?.[key])));
}
function mergeList(base,local,cloud=[]) {
  const kept=cloud.filter(item=>!base.includes(item) || local.includes(item));
  return [...new Set([...kept,...local.filter(item=>!base.includes(item))])];
}
function totalXp(progress) {
  const level=Math.min(progress.level||0,LEVELS.length-1);
  return LEVELS.slice(0,level).reduce((sum,row)=>sum+row.xp,progress.xp||0);
}
function levelForXp(xp) {
  let level=0;
  while (level<LEVELS.length-1 && xp>=LEVELS[level].xp) xp-=LEVELS[level++].xp;
  return {level,xp};
}
function progressPatch(base,next,cloud) {
  const before=base.st, after=next.st, latest=cloud.st || {};
  const patch={};
  const changes=changedFields(before,after);
  for(const field of ['grade','displayName']) {
    if (base[field]!==next[field]) patch[field]=next[field];
  }
  if (JSON.stringify(next.friends)!==JSON.stringify(base.friends)) {
    patch.friends=mergeList(base.friends,next.friends,cloud.friends);
  }
  // Practice settings already have a separate, explicit save. An unrelated
  // answer or profile edit should never roll those settings back.
  if (changes.minigames) changes.minigames=changedFields(before.minigames,after.minigames);
  if (changes.learnedTopics) changes.learnedTopics=mergeList(before.learnedTopics,after.learnedTopics,latest.learnedTopics);

  if (base.reset!==next.reset) {
    for(const key of ['score','level','xp','streak','maxStreak','learnedTopics']) changes[key]=after[key];
  } else {
    if ('score' in changes) changes.score=Math.max(0,(latest.score||0)+after.score-before.score);
    if ('level' in changes || 'xp' in changes) {
      Object.assign(changes,levelForXp(Math.max(0,totalXp(latest)+totalXp(after)-totalXp(before))));
    }
    if ('maxStreak' in changes) changes.maxStreak=Math.max(latest.maxStreak||0,after.maxStreak);
  }
  // The history UI keeps its entries by identity. Append only answers since
  // the last acknowledged snapshot, even when the local window is full.
  const clear=base.cleared!==next.cleared;
  if (clear) changes.historyGeneration=next.id;
  const index=clear ? 0 : next.history.lastIndexOf(base.history.at(-1))+1;
  if (clear || index<next.history.length) {
    const previous=clear || !Array.isArray(latest.history) ? [] : latest.history.filter(entry=>
      entry && typeof entry==='object' && !Array.isArray(entry));
    const additions=packHistory(next.history.slice(index));
    changes.history=previous.concat(additions).slice(-200);
    for (const key of ['totalSolved','correctCount']) {
      changes[key]=clear ? after[key] : (latest[key]||0)+after[key]-before[key];
    }
  }
  if (Object.keys(changes).length) patch.st=changes;
  return patch;
}

// A tab can reload before Firestore acknowledges an answer. Keep only the
// outstanding attempts in that tab, encrypted with a key from the private
// user document. No profile, credentials or completed history go into storage.
const retrySlot='brainspark.pendingPractice.v1';
function clearPendingPractice() {
  try { sessionStorage.removeItem(retrySlot); } catch {}
}
function newPracticeKey() {
  if (!globalThis.crypto?.subtle) return null;
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
}
function practiceKey(secret) {
  const bytes=Uint8Array.from(atob(secret),c=>c.charCodeAt(0));
  return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt']);
}
function cipher(uid,iv) {
  return {name:'AES-GCM',iv,additionalData:new TextEncoder().encode('practice-v1/'+uid)};
}
async function keepPendingPractice(writer) {
  const revision=++writer.revision;
  if (!writer.items.length) { clearPendingPractice(); return; }
  try {
    const plain=new TextEncoder().encode(JSON.stringify({
      created:Date.now(),generation:writer.generation,items:writer.items
    }));
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const key=await practiceKey(writer.secret);
    const bytes=new Uint8Array(await crypto.subtle.encrypt(cipher(writer.account.uid,iv),key,plain));
    if (writer!==progressWriter || writer.revision!==revision) return;
    let raw=String.fromCharCode(...iv);
    for(let i=0;i<bytes.length;i+=8192) raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
    sessionStorage.setItem(retrySlot,btoa(raw));
  } catch { /* Storage is optional. The live save and its retry still work. */ }
}
function stagePractice(writer,next) {
  const prior=writer.staged || writer.base;
  writer.staged=next;
  if (!writer.secret || !globalThis.crypto?.subtle) return;
  if (prior.cleared!==next.cleared) {
    writer.items=[];
  } else {
    const start=next.history.lastIndexOf(prior.history.at(-1))+1;
    const entries=next.history.slice(start);
    // Keep receipts for saves that coalesce several queued answers.
    if (!entries.length && !writer.items.length) return;
    writer.items.push({id:next.id,entries,solved:entries.length,correct:entries.filter(e=>e.correct).length,
      score:next.st.score-prior.st.score,xp:totalXp(next.st)-totalXp(prior.st),
      streak:next.st.streak,best:next.st.maxStreak});
    // Match the server's 200-entry window even on a long outage. Retain
    // counts and receipt IDs for older answers without keeping the questions.
    let remaining=200;
    for(let i=writer.items.length-1;i>=0;i--) {
      const row=writer.items[i];
      if(row.entries.length>remaining) row.entries.splice(0,row.entries.length-remaining);
      remaining-=row.entries.length;
    }
  }
  keepPendingPractice(writer);
}
function acknowledgePractice(writer,next) {
  if (writer!==progressWriter) return;
  const index=writer.items.findIndex(item=>item.id===next.id);
  if (index<0) return;
  writer.items.splice(0,index+1);
  keepPendingPractice(writer);
}
async function restorePractice(snap,current) {
  const data=snap.data();
  let pending;
  try {
    const stored=sessionStorage.getItem(retrySlot);
    if (!stored) return data;
    const bytes=Uint8Array.from(atob(stored),c=>c.charCodeAt(0));
    const key=await practiceKey(data.st?.practiceKey);
    const plain=await crypto.subtle.decrypt(cipher(snap.id,bytes.slice(0,12)),key,bytes.slice(12));
    pending=JSON.parse(new TextDecoder().decode(plain));
  } catch {
    // Different account, unavailable storage or a damaged checkpoint.
    if (current()) clearPendingPractice();
    return data;
  }
  if (!current()) return data;
  if (!pending.items?.length || Date.now()-pending.created>86400000) {
    clearPendingPractice();
    return data;
  }
  const result=await runTransaction(db, async tx=>{
    const latest=await tx.get(snap.ref);
    if (!current() || !latest.exists()) throw Error('Account unavailable');
    const cloud=latest.data(), state=cloud.st || {};
    if (state.practiceKey!==data.st.practiceKey || (state.historyGeneration||'')!==pending.generation) return cloud;
    const ids=Array.isArray(state.recentSaves) ? state.recentSaves : [];
    // A later receipt includes the whole prefix of this tab's queue.
    let first=pending.items.length;
    while(first && !ids.includes(pending.items[first-1].id)) first--;
    const fresh=pending.items.slice(first);
    const entries=fresh.flatMap(row=>row.entries);
    if (!entries.length) return cloud;
    const add=(start,key)=>Math.max(0,fresh.reduce((n,row)=>n+row[key],start));
    const recovered={
      history:[...(Array.isArray(state.history)?state.history:[]),...packHistory(entries)].slice(-200),
      totalSolved:add(state.totalSolved||0,'solved'),
      correctCount:add(state.correctCount||0,'correct'),
      score:add(state.score||0,'score'),...levelForXp(add(totalXp(state),'xp')),
      streak:fresh.at(-1).streak || 0,
      maxStreak:Math.max(state.maxStreak||0,...fresh.map(r=>r.best||0)),
      recentSaves:[...ids.slice(-63),fresh.at(-1).id]
    };
    tx.set(snap.ref,{st:recovered},{merge:true});
    return {...cloud,st:{...state,...recovered}};
  });
  if (current()) clearPendingPractice();
  return result;
}

function saveId() {
  return globalThis.crypto?.randomUUID?.() || Date.now()+'-'+Math.random();
}
async function writeProgress(writer,next) {
  const {account}=writer;
  const id=next.id ??= saveId();
  const allowed=()=>auth.currentUser===account && (writer.ending || progressWriter===writer);
  if (!allowed()) return false;
  const ref=doc(db,'users',account.uid);
  const saved=await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    if (!allowed() || !snap.exists()) throw Error('Account unavailable');
    const cloud=snap.data();
    // The server may commit even if the acknowledgement never reaches us.
    // Remember recent transaction IDs so retries do not award points twice.
    const ids=Array.isArray(cloud.st?.recentSaves) ? cloud.st.recentSaves : [];
    if (writer.sent && ids.includes(writer.sent.id)) writer.base=writer.sent.snapshot;
    const patch=progressPatch(writer.base,next,cloud);
    if (patch.st) {
      patch.st.recentSaves=[...ids.slice(-63),id];
      // Existing learners receive a private recovery key on their next
      // successful progress write, with no extra read or write at startup.
      if (!cloud.st?.practiceKey && globalThis.crypto?.subtle) patch.st.practiceKey=newPracticeKey();
    }
    if (Object.keys(patch).length) {
      tx.set(ref,patch,{merge:true});
      if (patch.st) writer.sent={id,snapshot:next};
    }
    return {...cloud,...patch,st:{...cloud.st,...patch.st}};
  });
  // Only successful private commits advance the baseline or the leaderboard.
  writer.base=next;
  writer.sent=null;
  writer.confirmed=saved;
  writer.secret=saved.st.practiceKey;
  writer.generation=saved.st.historyGeneration||'';
  acknowledgePractice(writer,next);
  if (allowed()) syncDirectory(account.uid,saved,writer);
  return true;
}
function flushAccount(account) {
  const writer=progressWriter;
  if (!writer || writer.account!==account || !isCurrentAccount(account)) return;
  clearTimeout(_saveTimer);
  _saveTimer=null;
  clearTimeout(writer.backoff);
  document.getElementById('progressRetry')?.remove();
  const next=progressSnapshot(writer);
  next.id=saveId();
  stagePractice(writer,next);
  writer.latest=next;
  const previous=pendingSave;
  // If another answer arrives during a slow write, compute its delta only
  // after that write finishes. Failed writes leave their changes outstanding.
  const write=async()=>{
    if (previous) await previous;
    // Later snapshots already include every answer in a waiting snapshot.
    if (writer.latest!==next) return true;
    return writeProgress(writer,next);
  };
  let transient=false;
  const attempt=write().catch(error=>{
    transient=['unavailable','aborted','deadline-exceeded'].includes(error.code);
    console.warn('Progress save failed',error.code);
    return false;
  }).then(saved=>{
    if (pendingSave===attempt && progressWriter===writer && isCurrentAccount(account)) {
      pendingSave=null;
      clearTimeout(writer.notice);
      if (!_saveTimer) {
        writer.dirty=!saved;
        if (saved) {
          writer.retries=0;
          document.getElementById('progressWaiting')?.remove();
        } else {
          retryProgress(account);
          // Reconnection can happen before the failed transaction returns.
          // Retry temporary errors twice, keeping manual retry available.
          if (transient && writer.retries<2 && window.navigator?.onLine!==false) {
            const delay=[1500,5000][writer.retries++];
            writer.backoff=setTimeout(()=>{
              if (writer===progressWriter && writer.dirty && !pendingSave) flushAccount(account);
            },delay);
          }
        }
      }
    }
    return saved;
  });
  pendingSave=attempt;
  if (previous) return;
  clearTimeout(writer.notice);
  writer.notice=setTimeout(()=>{
    if (writer!==progressWriter || !writer.dirty || !pendingSave || !isCurrentAccount(account)) return;
    let notice=document.getElementById('progressWaiting');
    if (!notice) {
      notice=document.createElement('div');
      notice.id='progressWaiting';
      notice.className='toast';
      notice.setAttribute('role','status');
      document.body.append(notice);
    }
    notice.textContent=interfaceText('עדיין שומרים את ההתקדמות. השאירו את הדף פתוח.');
  },3000);
}
window.fbSave = function(reason) {
  const account=window._fbUser, writer=progressWriter;
  if (!writer || writer.account!==account || !isCurrentAccount(account)) return;
  if (reason==='clear-history' || reason==='reset') writer.cleared++;
  if (reason==='reset') writer.reset++;
  writer.dirty=true;
  clearTimeout(writer.backoff);
  clearTimeout(_saveTimer);
  _saveTimer=setTimeout(()=>flushAccount(account),reason==='answer' ? 0 : 650);
};
function saveBeforeLeaving() {
  if (_saveTimer) flushAccount(window._fbUser);
}
window.addEventListener('pagehide',saveBeforeLeaving);
window.addEventListener('beforeunload',event=>{
  if (!progressWriter?.dirty) return;
  saveBeforeLeaving();
  event.preventDefault();
  event.returnValue=true;
});
window.addEventListener('online',()=>{
  if (progressWriter?.dirty && !pendingSave) flushAccount(window._fbUser);
});
document.addEventListener('visibilitychange',()=>{
  if (document.visibilityState==='hidden') saveBeforeLeaving();
});

// ── REGISTER ──
function validMailbox(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(value) && !/@brainspark\.local$/i.test(value);
}
function contactAddress(account) {
  const email=account?.email?.trim().toLowerCase() || '';
  return validMailbox(email) ? email : '';
}
function authMessage(error,fallback) {
  if (error.code==='auth/network-request-failed') return 'אין חיבור כרגע. בדקו את החיבור ונסו שוב.';
  if (error.code==='auth/too-many-requests') return 'יותר מדי ניסיונות. נסו שוב מאוחר יותר.';
  if (error.code==='auth/invalid-email') return 'יש להזין כתובת דוא״ל תקינה.';
  return fallback;
}
window.fbRegister = async function() {
  if(registering || loggingIn || window._fbUser)return;
  const username    = document.getElementById('regUsername').value.trim();
  const pass        = document.getElementById('regPass').value;
  const pass2       = document.getElementById('regPass2').value;
  const role = document.getElementById('regRole').value;
  const grade = role==='child'?document.getElementById('regGrade').value:'';
  const displayName = document.getElementById('regDisplayName').value.trim();
  const gender      = role==='child' && window.getSelectedGender ? window.getSelectedGender('reg') : '';
  const contactEmail= document.getElementById('regEmail')?.value.trim().toLowerCase() || '';
  const remember=!!contactEmail && document.getElementById('regRemember')?.checked;
  const terms = document.getElementById('regTermsChk');
  const shareActivity = document.getElementById('regActivity').checked;
  const err = document.getElementById('authErr');
  err.style.display = 'none';

  if (!displayName || displayName.length < 2) { err.textContent='שם תצוגה חייב להיות לפחות 2 תווים'; err.style.display='block'; return; }
  if (!username    || username.length < 2)    { err.textContent='שם משתמש חייב להיות לפחות 2 תווים'; err.style.display='block'; return; }
  if (role==='child' && !grade)  { err.textContent='בחר כיתה'; err.style.display='block'; return; }
  if (pass.length < 12) { err.textContent='סיסמה חייבת להיות לפחות 12 תווים'; err.style.display='block'; return; }
  if (pass !== pass2)  { err.textContent='הסיסמאות לא תואמות'; err.style.display='block'; return; }
  if (!terms.checked) {
    const warning=document.getElementById('consentError');
    warning.textContent=interfaceText(role==='child'
      ? 'נדרש אישור של הורה או אפוטרופוס לפתיחת חשבון ילד.'
      : 'כדי ליצור חשבון יש לאשר את התנאים ואת השימוש במידע.');
    warning.hidden=false;
    terms.setAttribute('aria-invalid','true');
    terms.focus();
    return;
  }
  if (contactEmail && !validMailbox(contactEmail)) {
    err.textContent='כתובת מייל לא תקינה'; err.style.display='block'; return;
  }

  const cleanU    = cleanUsername(username);
  if (username.toLowerCase()!==cleanU || !/^[a-z0-9א-ת]{2,120}$/.test(cleanU)) {
    err.textContent=interfaceText('השתמשו ב־2 עד 120 אותיות בעברית או באנגלית וספרות בלבד.'); err.style.display='block'; return;
  }
  if (cleanU === 'asasin') {
    err.textContent='שם משתמש זה תפוס, נסה אחר'; err.style.display='block'; return;
  }
  const loginAddress = contactEmail || cleanU + '@brainspark.local';

  try {
    document.getElementById('authBtn').disabled = true;
    document.getElementById('authBtn').textContent = 'נרשם...';
    registering = true;
    const resume=unfinishedRegistration?.user===auth.currentUser && auth.currentUser?.email===loginAddress;
    const cred=resume ? unfinishedRegistration : await createUserWithEmailAndPassword(auth,loginAddress,pass);
    if(auth.currentUser!==cred.user)return;
    unfinishedRegistration=cred;
    const claimed = await getDoc(doc(db,'handles',cleanU));
    if(cred.user.uid!==auth.currentUser?.uid)return;
    if (claimed.exists() && claimed.data().uid !== cred.user.uid) {
      // Undo only this attempt's brand-new, empty Auth user. Never delete a returning account.
      if (!resume) await deleteUser(cred.user);
      else await signOut(auth);
      unfinishedRegistration=null;
      err.textContent='שם משתמש זה תפוס, נסה אחר'; err.style.display='block';
      document.getElementById('authBtn').disabled=false;
      document.getElementById('authBtn').textContent='הרשמה ✅';
      return;
    }
    const userData = { displayName, username: cleanU, grade, createdAt: Date.now(), friends: [], st:structuredClone(initialState), cfg:structuredClone(initialConfig), termsAccepted: true };
    if (globalThis.crypto?.subtle) userData.st.practiceKey=newPracticeKey();
    if (gender)       userData.gender       = gender;
    if (contactEmail) userData.contactEmail = contactEmail;
    const batch=writeBatch(db);
    batch.set(doc(db,'users',cred.user.uid),userData,{merge:true});
    batch.set(doc(db,'familyProfiles',cred.user.uid),role==='parent'?{role}:{role,grade});
    if(role==='child')batch.set(doc(db,'familyParentSlots',cred.user.uid),{first:'',second:'',approved:false});
    reserveProfile(batch,cred.user.uid,userData);
    await batch.commit();
    unfinishedRegistration=null;
    if(cred.user.uid!==auth.currentUser?.uid)return;
    resetRegForm();
    await enterAccount(cred.user,true,true,shareActivity,remember).catch(()=>{
      if (auth.currentUser?.uid===cred.user.uid) showLoadRetry();
    });
  } catch(e) {
    document.getElementById('authBtn').disabled = false;
    document.getElementById('authBtn').textContent = 'הרשמה ✅';
    err.textContent = interfaceText(authMessage(e,e.code==='auth/email-already-in-use' && !contactEmail
      ? 'שם משתמש זה כבר תפוס, בחר אחר' : 'לא הצלחנו להירשם. בדקו את הפרטים או נסו להיכנס לחשבון קיים.'));
    err.style.display = 'block';
  } finally {
    registering=false;
    // Auth observers are paused while a new profile is being created. Catch
    // a sign-in or sign-out from another tab that arrived during that write.
    const user=auth.currentUser;
    if ((user || null)!==(window._fbUser || null) && (!user || user!==unfinishedRegistration?.user)) {
      unfinishedRegistration=null;
      await followAuth(user);
    }
  }
};

// ── LOGIN ──
window.fbLogin = async function() {
  if (loggingIn || registering || window._fbUser || forgetButton.disabled) return;
  const username = document.getElementById('loginUsername').value.trim();
  const pass     = document.getElementById('loginPass').value;
  const err      = document.getElementById('loginErr');
  err.style.display = 'none';
  const email=username.includes('@') ? username.toLowerCase() : '';
  const clean=cleanUsername(username);
  if (!username || !pass || (!email && !clean)) {
    err.textContent=interfaceText('הזינו שם משתמש או דוא״ל וסיסמה.'); err.style.display='block'; return;
  }
  const attempt={saveEmail:document.getElementById('loginRemember').checked ? email : ''};
  loggingIn=attempt;
  let stop;
  try {
    document.getElementById('loginBtn').disabled = true;
    document.getElementById('loginBtn').textContent = interfaceText('מתחברים…');
    const saved=email ? null : await savedLogin(clean);
    if (loggingIn!==attempt || window._fbUser) return;
    // The previous address could have been reassigned. Reject a different
    // UID before Firebase publishes a session or we read a private profile.
    if (saved) stop=beforeAuthStateChanged(auth,user=>{
      if (user && user.uid!==saved.uid) throw new Error('Outdated device login');
    });
    await signInWithEmailAndPassword(auth,email || saved?.email || clean+'@brainspark.local',pass);
  } catch(e) {
    if (loggingIn!==attempt) return;
    document.getElementById('loginBtn').disabled = false;
    document.getElementById('loginBtn').textContent = interfaceText('🚀 כניסה');
    err.textContent = interfaceText(authMessage(e,email
      ? 'בדקו את כתובת הדוא״ל ואת הסיסמה.'
      : 'בדקו את שם המשתמש והסיסמה. נרשמתם עם דוא״ל? נסו להיכנס איתו.'));
    err.style.display = 'block';
    loggingIn = false;
  } finally { stop?.(); }
};

// ── LOGOUT ──
window.fbLogout = async function() {
  const account=window._fbUser;
  if (!isCurrentAccount(account) || !confirm('להתנתק?')) return;
  try { localStorage.setItem(signOutKey,account.uid); } catch {}
  coverAccount();
  if (_saveTimer || document.getElementById('progressRetry')) flushAccount(account);
  const save=pendingSave;
  if (progressWriter) {
    progressWriter.ending=true;
    progressWriter.best=accountBest;
  }
  const activity=window.BrainActivity?.flush();
  // Lock the UI and discard all in-memory player state immediately, even
  // on a slow connection. Never wait indefinitely to sign out a shared device.
  clearAccount();
  const version=sessionVersion;
  const waitFor=(work,ms)=>new Promise(resolve=>{
    const timeout=setTimeout(()=>resolve(false),ms);
    Promise.resolve(work).then(value=>{clearTimeout(timeout);resolve(value);},
      ()=>{clearTimeout(timeout);resolve(false);});
  });
  const [saved]=await Promise.all([waitFor(save,8000),waitFor(activity,1800)]);
  await finishSignOut(account,version,saved);
};
function forgetSignOut(uid) {
  try {
    if (localStorage.getItem(signOutKey)===uid) localStorage.removeItem(signOutKey);
  } catch {}
}
async function finishSignOut(account,version,saved) {
  if (auth.currentUser!==account || version!==sessionVersion) return;
  try {
    await signOut(auth);
    forgetSignOut(account.uid);
    if (saved===false && !auth.currentUser) showToast(interfaceText('ייתכן שהשינויים האחרונים לא נשמרו.'));
  } catch(error) {
    console.warn('Sign-out failed',error.code);
    if (version!==sessionVersion) return;
    const retry=loadingScreen.querySelector('button');
    loadingScreen.querySelector('[role=status]').textContent=interfaceText('ההתנתקות נכשלה. נסו שוב.');
    retry.hidden=false;
    retry.onclick=()=>{
      retry.hidden=true;
      finishSignOut(account,version,saved);
    };
  }
}

// ── SAVE USERNAME (setup screen) ──
window.fbSaveUsername = async function() {
  const account=window._fbUser;
  if (!isCurrentAccount(account)) return;
  const val  = document.getElementById('setupUsername').value.trim();
  const err  = document.getElementById('setupErr');
  const btn  = document.getElementById('setupBtn');
  err.style.display = 'none';
  const clean = cleanUsername(val);
  if (val.toLowerCase()!==clean || !/^[a-z0-9א-ת]{2,120}$/.test(clean)) {
    err.textContent=interfaceText('השתמשו ב־2 עד 120 אותיות בעברית או באנגלית וספרות בלבד.');
    err.style.display='block'; return;
  }
  btn.disabled = true; btn.textContent = 'שומר...';
  try {
    const snap = await getDoc(doc(db,'handles',clean));
    if (!isCurrentAccount(account)) return;
    if (snap.exists() && snap.data().uid !== account.uid) { err.textContent='שם משתמש זה תפוס, נסה אחר'; err.style.display='block'; btn.disabled=false; btn.textContent='✅ שמור והמשך'; return; }
    const uid=account.uid;
    const batch=writeBatch(db);
    batch.set(doc(db,'users',uid),{username:clean},{merge:true});
    reserveProfile(batch,uid,{username:clean,displayName:window._displayName,grade:window._grade,st:{...st,bestStreak:accountBest}});
    await batch.commit();
    if (!isCurrentAccount(account)) return;
    window._username = clean;
    if (rememberAfterSetup) {
      rememberAfterSetup=false;
      await syncDeviceLogin(account,true,()=>isCurrentAccount(account));
      if (!isCurrentAccount(account)) return;
    }
    document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
    if (!window._grade) {
      document.getElementById('grade-select-scr').classList.add('on');
    } else {
      await loadGradeConfig(window._grade);
      if (!isCurrentAccount(account)) return;
      document.getElementById('home').classList.add('on');
      updateHome();
    }
  } catch(e) {
    if (!isCurrentAccount(account)) return;
    err.textContent='שגיאה בשמירה'; err.style.display='block';
    btn.disabled=false; btn.textContent='✅ שמור והמשך';
  }
};

// ── PASSWORD RESET ──
const resetNotice='אם יש חשבון עם הכתובת הזו, נשלח אליה קישור לאיפוס הסיסמה.';
async function requestReset(email) {
  auth.languageCode=document.documentElement.lang || 'he';
  try { await sendPasswordResetEmail(auth,email); }
  catch (error) {
    // Give the same response for registered and unregistered mailboxes.
    if (error.code!=='auth/user-not-found' && error.code!=='auth/user-disabled') throw error;
  }
}
window.fbRequestReset = async function() {
  const panel=document.getElementById('resetPanel');
  const field=document.getElementById('resetEmail');
  const button=document.getElementById('resetSubmit');
  const output=document.getElementById('resetStatus');
  if (panel.hidden || button.disabled || window._fbUser || loggingIn || registering) return;
  const value=field.value, email=value.trim().toLowerCase();
  output.textContent='';
  delete output.dataset.error;
  if (!validMailbox(email)) {
    output.dataset.error='true';
    output.textContent=interfaceText('יש להזין כתובת דוא״ל תקינה.');
    field.setAttribute('aria-invalid','true');
    field.focus();
    return;
  }
  field.removeAttribute('aria-invalid');
  button.disabled=true;
  const version=sessionVersion;
  const current=()=>version===sessionVersion && !panel.hidden && !window._fbUser && field.value===value;
  try {
    await requestReset(email);
    if (current()) output.textContent=interfaceText(resetNotice);
  } catch (error) {
    if (!current()) return;
    output.dataset.error='true';
    output.textContent=interfaceText(authMessage(error,'לא הצלחנו לשלוח את הקישור. נסו שוב מאוחר יותר.'));
  } finally {
    if (version===sessionVersion) button.disabled=false;
  }
};
window.fbSendPasswordReset = async function() {
  const account=window._fbUser;
  if (!isCurrentAccount(account)) return;
  const contactEmail = contactAddress(account);
  const err = document.getElementById('passErr');
  err.style.display = 'none';
  if (!contactEmail) {
    err.textContent = 'לא קיים מייל מחובר לחשבון. הוסף מייל בהגדרות כדי לאפס סיסמה.';
    err.style.display = 'block'; return;
  }
  try {
    await requestReset(contactEmail);
    if (!isCurrentAccount(account)) return;
    showToast(interfaceText(resetNotice));
  } catch(e) {
    if (!isCurrentAccount(account)) return;
    err.textContent=interfaceText(authMessage(e,'לא הצלחנו לשלוח את הקישור. נסו שוב מאוחר יותר.'));
    err.style.display = 'block';
  }
};

// ── CHANGE PASSWORD ──
window.fbChangePassword = async function() {
  const account=window._fbUser;
  if (!isCurrentAccount(account)) return;
  const oldPass = document.getElementById('oldPass').value;
  const newPass = document.getElementById('newPass').value;
  const err     = document.getElementById('passErr');
  err.style.display = 'none';
  if (newPass.length < 12) { err.textContent='סיסמה חדשה לפחות 12 תווים'; err.style.display='block'; return; }
  try {
    const cred = EmailAuthProvider.credential(account.email, oldPass);
    await reauthenticateWithCredential(account, cred);
    if (!isCurrentAccount(account)) return;
    await updatePassword(account, newPass);
    if (!isCurrentAccount(account)) return;
    showToast('✅ סיסמה עודכנה!');
    document.getElementById('oldPass').value = '';
    document.getElementById('newPass').value  = '';
  } catch(e) {
    if (!isCurrentAccount(account)) return;
    err.textContent=interfaceText(authMessage(e,['auth/wrong-password','auth/invalid-credential'].includes(e.code)
      ? 'סיסמה ישנה שגויה' : 'שגיאה בשמירה'));
    err.style.display = 'block';
  }
};

// ── CHANGE DISPLAY NAME ──
window.fbChangeDisplayName = async function() {
  const account=window._fbUser;
  if (!isCurrentAccount(account)) return;
  const newName = document.getElementById('newDisplayName').value.trim();
  const err     = document.getElementById('nameErr');
  err.style.display = 'none';
  if (!newName || newName.length < 2) { err.textContent='שם חייב להיות לפחות 2 תווים'; err.style.display='block'; return; }
  window._displayName = newName;
  window.fbSave();
  updateHome();
  showToast('✅ שם עודכן!');
};

// ── SAVE PROFILE SETTINGS ──
window.fbSaveProfileSettings = async function(field='email') {
  const account=window._fbUser;
  if (!isCurrentAccount(account)) return;
  const err=document.getElementById('profileFieldsErr');
  err.style.display='none';
  if (field==='gender') {
    const gender=window.getSelectedGender('set');
    if (!gender) return;
    try {
      await updateDoc(doc(db,'users',account.uid),{gender});
      if (!isCurrentAccount(account)) return;
      window._gender=gender;
      showToast(interfaceText('✅ פרטים עודכנו!'));
    } catch {
      if (isCurrentAccount(account)) showToast(interfaceText('שגיאה בשמירה'));
    }
    return;
  }
  const button=document.getElementById('saveContactEmail');
  if (button.disabled) return;
  const input=document.getElementById('setContactEmail');
  const note=document.getElementById('emailChangeNote');
  const password=document.getElementById('emailConfirmPassword');
  const email=input.value.trim().toLowerCase();
  const fail=msg=>{err.textContent=interfaceText(msg); err.style.display='block';};
  note.textContent=interfaceText('אחרי האישור, היכנסו עם הדוא״ל החדש.');
  if (!validMailbox(email)) return fail('יש להזין כתובת דוא״ל תקינה.');
  if (email===contactAddress(account)) {
    note.textContent=interfaceText('זו כבר כתובת הכניסה שלכם.');
    password.value='';
    password.hidden=true;
    return;
  }
  button.disabled=true;
  input.readOnly=true;
  try {
    if (!password.hidden) {
      const pass=password.value;
      password.value='';
      await reauthenticateWithCredential(account,EmailAuthProvider.credential(account.email,pass));
      if (!isCurrentAccount(account)) return;
    }
    // Firebase keeps the old login until the recipient confirms the link.
    // Only fbLoad may mirror a verified change into the private profile.
    auth.languageCode=document.documentElement.lang || 'he';
    await verifyBeforeUpdateEmail(account,email);
    if (!isCurrentAccount(account)) return;
    password.hidden=true;
    input.value=contactAddress(account);
    note.textContent=interfaceText('בדקו את תיבת הדוא״ל החדשה. עד לאישור הקישור, המשיכו להיכנס כרגיל.');
  } catch (error) {
    if (!isCurrentAccount(account)) return;
    if (error.code==='auth/requires-recent-login') {
      password.hidden=false;
      password.focus();
      fail('הזינו את הסיסמה הנוכחית ולחצו שוב על שמירה.');
    } else {
      fail(authMessage(error,['auth/wrong-password','auth/invalid-credential'].includes(error.code)
        ? 'סיסמה ישנה שגויה' : 'לא הצלחנו לשלוח את הקישור. נסו שוב מאוחר יותר.'));
    }
  } finally {
    if (isCurrentAccount(account)) {
      button.disabled=false;
      input.readOnly=false;
    }
  }
};

// ── FRIENDS ──
window.fbSearchUser = async function() {
  const account=window._fbUser;
  if (!isCurrentAccount(account)) return;
  const q   = cleanUsername(document.getElementById('friendSearch').value);
  const res = document.getElementById('friendResults');
  res.innerHTML = '<div style="color:var(--txt2)">מחפש...</div>';
  try {
    const handle = q && await getDoc(doc(db,'handles',q));
    if (!isCurrentAccount(account) || q!==cleanUsername(document.getElementById('friendSearch').value)) return;
    const docSnap = handle && handle.exists() && await getDoc(doc(db,'publicProfiles',handle.data().uid));
    if (!isCurrentAccount(account) || q!==cleanUsername(document.getElementById('friendSearch').value)) return;
    if (!docSnap || !docSnap.exists() || docSnap.data().username !== q) { res.innerHTML='<div style="color:var(--txt2)">לא נמצא משתמש</div>'; return; }
    {
      const d = docSnap.data();
      if (docSnap.id === account.uid) { res.innerHTML='<div style="color:var(--txt2)">זה אתה 😄</div>'; return; }
      const alreadyFriend = (window._friends||[]).includes(docSnap.id);
      res.innerHTML = `<div class="friend-result-card"><div><div style="font-weight:700;color:var(--a2)">${profileText(d.displayName)}</div><div style="font-size:.8rem;color:var(--txt2)">@${d.username} • כיתה ${d.grade||'?'} • ${d.st?.score||0} נקודות</div></div>${alreadyFriend?'<span style="color:var(--a3);font-size:.85rem">✅ חבר</span>':`<button class="auth-btn" style="width:auto;padding:8px 16px;font-size:.85rem" data-add-friend>+ הוסף</button>`}</div>`;
      res.querySelector("[data-add-friend]")?.addEventListener("click",()=>{ if (isCurrentAccount(account)) fbAddFriend(docSnap.id,d.displayName); });
    }
  } catch(e) {
    if (!isCurrentAccount(account) || q!==cleanUsername(document.getElementById('friendSearch').value)) return;
    res.innerHTML='<div style="color:var(--a1)">שגיאה בחיפוש</div>';
  }
};

window.fbAddFriend = async function(uid, name) {
  if (!isCurrentAccount(window._fbUser)) return;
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
  const account=window._fbUser;
  if (!isCurrentAccount(account)) return;
  const board  = document.getElementById('leaderboardList');
  board.innerHTML = '<div style="color:var(--txt2);text-align:center">טוען...</div>';
  try {
    const myUid  = account.uid;
    const rows = await profiles;
    if (!rows || !isCurrentAccount(account)) return;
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
  } catch(e) {
    if (!isCurrentAccount(account)) return;
    board.innerHTML='<div style="color:var(--a1)">שגיאה בטעינה</div>';
  }
};
