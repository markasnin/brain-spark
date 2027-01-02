function profileText(value) {
  const span = document.createElement('span');
  span.textContent = String(value ?? '');
  return span.innerHTML;
}
// ══ UI HELPERS ══

let practiceRandom=()=>Math.random();
function seededPractice(key,generate){
  let state=2166136261;
  for(const char of key)state=Math.imul(state^char.charCodeAt(0),16777619);
  const previous=practiceRandom;
  practiceRandom=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  try{return generate();}finally{practiceRandom=previous;}
}
const rnd  = (a,b) => Math.floor(practiceRandom()*(b-a+1))+a;
const pick = arr => arr[Math.floor(practiceRandom()*arr.length)];

function cleanUsername(val) {
  return val.trim().toLowerCase().replace(/[^\u05d0-\u05eaa-z0-9]/g, '');
}

function show(id) {
  if (document.querySelector('#minigameScreen.on')) window.BrainActivity?.stopGame();
  document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
  document.getElementById(id).classList.add('on');
  if (id === 'home') updateHome();
  if (qs.hintInterval)  { clearInterval(qs.hintInterval);  qs.hintInterval  = null; }
  if (qs.examTimer)     { clearInterval(qs.examTimer);     qs.examTimer     = null; }
}

function goToMainScreen() {
  const current = document.querySelector('.scr.on');
  if (!window._fbUser || current?.id === 'auth-scr') {
    if (current?.id !== 'auth-scr') show('auth-scr');
    return;
  }
  if (window.familyAccounts?.parentHomeOnly()) { window.familyAccounts.open(); return; }
  if (!window._username) { show('username-setup-scr'); return; }
  if (!window._grade) { show('grade-select-scr'); return; }
  if (current?.id === 'home') return;
  if (current?.id === 'minigameScreen') {
    const games = {builderWrap:'BuilderGame', chefWrap:'ChefGame', dungeonWrap:'DungeonGame',
      rocketWrap:'RocketGame', fishingGameWrap:'FishingGame', trailWrap:'TrailGame', vaultWrap:'VaultGame'};
    for (const [id,game] of Object.entries(games)) {
      if (current.querySelector('#'+id) && window[game]?.exit) {
        window[game].exit();
        return;
      }
    }
  }
  show('home');
}

function showToast(msg) {
  const t = document.createElement('div');
  t.className   = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

function load() {
  // This legacy cache contains answers but no account ID. Never import it.
  try { localStorage.removeItem('yanMath2'); } catch {}
}

function save(reason) {
  st._savedAt = Date.now();
  if (window.fbSave) window.fbSave(reason);
}
window.save = save;

// Called before replacing the current account, including changes in another tab.
function clearAccountUI() {
  resetRememberOptions();
  document.getElementById('emailChangeNote').textContent=interfaceText('אחרי האישור, היכנסו עם הדוא״ל החדש.');
  document.getElementById('saveContactEmail').disabled=false;
  document.getElementById('setContactEmail').readOnly=false;
  document.getElementById('emailConfirmPassword').hidden=true;
  document.getElementById('emailConfirmPassword').value='';
  window.clearPracticeAccount?.();
  window.clearArcadeSession?.();
  profileReads.delete(window._fbUser);
  document.querySelectorAll('.scr.on').forEach(screen => screen.classList.remove('on'));
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  document.querySelectorAll('.toast,.cf-p,.streak-record,.streak-recovery,#specialScoreLbl,#qCard .math-desk')
    .forEach(node => node.remove());
  document.querySelectorAll('#lvupOv,#ptsPop,#strkFire,#hintBox,#fbBox')
    .forEach(node => node.classList.remove('on','show'));
  document.querySelectorAll('.auth-err').forEach(error => {
    error.style.display = 'none';
    error.replaceChildren();
  });
  document.querySelectorAll('#oldPass,#newPass,#newDisplayName,#setContactEmail,#pgateInp,#setupUsername,#friendSearch,#ansInp,#wordInp,#exprNumA,#exprNumB')
    .forEach(input => { input.value = ''; });
  if (window._fbUser || window._fb?.auth?.currentUser) {
    resetRegForm();
    switchAuthTab('login');
    document.getElementById('loginPass').value = '';
    document.getElementById('loginUsername').value = '';
  }
  document.getElementById('newDisplayName').placeholder = '';
  document.querySelectorAll('#settingsContent input[type=number]').forEach(input => { input.value = ''; });
  document.querySelectorAll('#mainGrid,#desktopGuideSlot').forEach(el => el.replaceChildren());
  document.getElementById('ansInp').oninput = null;
  document.getElementById('setupBtn').disabled=false;
  document.getElementById('setupBtn').textContent=interfaceText('✅ שמור והמשך');
  document.getElementById('settingsContent').style.display = 'none';
  document.getElementById('savePracticeSettings').disabled = false;
  document.getElementById('activityPrefs').open = false;
  document.querySelector('#activityPrefs input').checked = false;
  selectGender('set','');
  selectSetGrade('');
  for (const id of [
    'playerName','levelDisplay','gradeBadgeWrap','xpTxt','streakBadge','recommendText','glowPreview','badgePreview',
    'homeLbList','leaderboardList','friendResults','friendsList','fprofileContent',
    'histStats','histList','mistakesList','examQArea','examResults','examTopicsGrid','examPreInfo',
    'qTxt','qScore','shapeCanvas','hintContent','fbText','exprResult','exprFb','minigameScreen'
  ]) document.getElementById(id)?.replaceChildren();
  document.querySelectorAll('.day-total bdi').forEach(total => { total.textContent = '0'; });
  document.getElementById('xpBar').style.width = '0%';
}

function sortLeaderboard(results) {
  return results.sort((a, b) => {
    const aPin = !!(SPECIAL_USERS[(a.username||'').toLowerCase()]?.pinTop);
    const bPin = !!(SPECIAL_USERS[(b.username||'').toLowerCase()]?.pinTop);
    if (aPin && !bPin) return -1;
    if (!aPin && bPin) return 1;
    return b.score - a.score;
  });
}

// Daily participation has its own record, separate from the correct-answer combo.
const streakRecordCopy = {
  he: ['שיא הרצף', 'יום', 'ימים'],
  en: ['Best streak', 'day', 'days'],
  fr: ['Meilleure série', 'jour', 'jours'],
  ar: ['أطول سلسلة', 'يوم', 'يومًا', 'أيام'],
  ru: ['Лучшая серия', 'день', 'дней', 'дня'],
  uk: ['Найдовша серія', 'день', 'днів', 'дні']
};

function showStreakRecord(card, best) {
  const lang = document.documentElement.lang || 'he';
  const [label, singular, plural, few] = streakRecordCopy[lang] || streakRecordCopy.en;
  const count = Number.isSafeInteger(best) && best >= 0 ? best : 0;
  const form = new Intl.PluralRules(lang).select(count);
  const unit = form === 'one' ? singular : form === 'few' && few ? few : plural;
  let record = card.querySelector('.streak-record');
  if (!record) {
    record = document.createElement('div');
    record.className = 'streak-record';
    record.setAttribute('data-no-translate','');
    record.innerHTML = `<svg aria-hidden="true" width="24" height="26" viewBox="0 0 24 26">
      <path fill="#dd573d" d="m6 14-3 11 4-2 3 3 2-10 2 10 3-3 4 2-3-11Z"/>
      <circle cx="12" cy="10" r="9.2" fill="#ffdc75" stroke="#b97417" stroke-width="1.3"/>
      <circle cx="12" cy="10" r="7" fill="#f5a324"/>
      <path fill="#fff8cc" d="m12 4.5 1.7 3.6 4 .55-2.9 2.8.7 4L12 13.6l-3.5 1.85.7-4-2.9-2.8 4-.55Z"/>
    </svg><span></span><strong><bdi></bdi> <small></small></strong>`;
    card.append(record);
  }
  record.dataset.days = String(count);
  record.querySelector('span').textContent = label;
  record.querySelector('bdi').textContent = count;
  record.querySelector('small').textContent = unit;
}

window.renderStreakStats = ({best,restorable,protection}) => {
  const card = document.querySelector('#hcr .pcard');
  showStreakRecord(card,best);
  let hint = card.querySelector('.streak-recovery');
  if (!restorable && !protection) { hint?.remove(); return; }
  const lang = document.documentElement.lang;
  const copy = {
    he:['שחזור הרצף בחנות','ההקפאה שמרה על הרצף','הרצף שוחזר'],
    en:['Restore in the shop','Freeze used · Streak saved','Streak restored'],
    ar:['استعد السلسلة من المتجر','حافظ التجميد على سلسلتك','تمت استعادة السلسلة'],
    ru:['Вернуть серию в магазине','Заморозка спасла серию','Серия восстановлена'],
    uk:['Відновити серію в крамниці','Замороження зберегло серію','Серію відновлено'],
    fr:['Rétablir dans la boutique','Série protégée par le gel','Série rétablie']
  }[lang] || ['Restore in the shop','Freeze used · Streak saved','Streak restored'];
  const tag = restorable ? 'button' : 'div';
  if (hint?.localName !== tag) {
    hint?.remove();
    hint = document.createElement(tag);
    hint.className = 'streak-recovery';
    hint.setAttribute('data-no-translate','');
    if (restorable) {
      hint.type = 'button';
      hint.onclick = () => {
        if(window.BrainAssets?.defer('arcade',hint.onclick))return;
        window.openMinigames();
        SparkShop.open();
        document.querySelector('.ss-offer[data-art="restore"]')?.scrollIntoView({block:'center'});
      };
    }
    card.append(hint);
  }
  hint.textContent = restorable ? '🔥 '+restorable+' · '+copy[0] :
    protection === 'freeze' ? '❄️ '+copy[1] : '✓ '+copy[2];
};
document.addEventListener('brainspark-language-change', () => {
  const record = document.querySelector('#fprofileContent .streak-record');
  if (record) showStreakRecord(record.parentElement, Number(record.dataset.days));
});

// ══ HOME ══
function updateHome() {
  const lv = LEVELS[Math.min(st.level, LEVELS.length-1)];
  const playerDisplayName = window._displayName || window._username || 'שחקן';
  const uname   = (window._username||'').toLowerCase();
  const special = SPECIAL_USERS[uname];
  const gc      = window.GRADE_CONFIG;

  if (special) {
    const glowColor  = /^#[\da-f]{6}$/i.test(st.specialGlowColor) ? st.specialGlowColor : special.glowColor  || '#00d362';
    const badgeColor = /^#[\da-f]{6}$/i.test(st.specialBadgeColor) ? st.specialBadgeColor : special.badgeColor || special.color;
    document.getElementById('playerName').innerHTML = `<span class="name-glow-blue" data-no-translate dir="auto" style="color:${glowColor};animation:none;text-shadow:0 0 8px ${glowColor},0 0 20px ${glowColor}99,0 0 40px ${glowColor}66">${profileText(playerDisplayName)}</span><span class="special-badge" style="--sc:${badgeColor}">${special.badge} ${special.title}</span>`;
    document.getElementById('levelDisplay').textContent = `${special.badge} ${special.title}`;
  } else {
    document.getElementById('playerName').innerHTML = `⭐ <bdi data-no-translate>${profileText(playerDisplayName)}</bdi>${st.level>0?`<span class="nickname-badge">${lv.n}</span>`:''}`;
    document.getElementById('levelDisplay').textContent = `${lv.e} רמה ${st.level+1} — ${lv.n}`;
  }

  const gbw = document.getElementById('gradeBadgeWrap');
  if (special) {
    const glowColor  = /^#[\da-f]{6}$/i.test(st.specialGlowColor) ? st.specialGlowColor : special.glowColor || '#00d362';
    const gradeLabel = st.specialGradeLabel != null ? st.specialGradeLabel : (special.defaultGradeLabel||'');
    gbw.innerHTML = gradeLabel ? `<div class="grade-chip" style="color:${glowColor};border-color:${glowColor}40;background:${glowColor}15;font-family:'Fredoka',sans-serif;">${profileText(gradeLabel)}</div>` : '';
  } else if (gc) {
    gbw.innerHTML = `<div class="grade-chip" style="color:${gc.gradeColor};border-color:${gc.gradeColor}40;background:${gc.gradeColor}15;">${gc.gradeEmoji} ${gc.gradeName}</div>${gc.tip?`<div style="font-size:.78rem;color:var(--txt2);margin-top:5px;">${gc.tip}</div>`:''}`;
  } else gbw.innerHTML = '';

  const pct = st.level >= LEVELS.length-1 ? 100 : Math.round(st.xp/lv.xp*100);
  document.getElementById('xpBar').style.width = pct + '%';
  document.getElementById('xpTxt').textContent = st.level >= LEVELS.length-1 ? `${st.xp} נקודות 🔥` : `${st.xp} / ${lv.xp} לרמה ${st.level+2}`;

  const existingScoreLbl = document.getElementById('specialScoreLbl');
  if (existingScoreLbl) existingScoreLbl.remove();
  if (special?.scoreDisplay) {
    const lbl = document.createElement('div');
    lbl.id = 'specialScoreLbl';
    lbl.style.cssText = 'font-family:"Fredoka",sans-serif;font-size:1.1rem;font-weight:700;margin-top:6px;';
    lbl.style.color = st.specialGlowColor || special.glowColor || '#00d362';
    lbl.textContent = special.scoreDisplay(st.score);
    document.getElementById('xpTxt').insertAdjacentElement('afterend', lbl);
  }

  if (st.streak >= 3) {
    document.getElementById('streakBadge').style.display = 'inline-flex';
    if (special?.streakDisplay) document.getElementById('streakBadge').innerHTML = special.streakDisplay(st.streak);
    else {
      const combo = {he:'נכונות ברצף',en:'correct in a row',fr:'bonnes réponses de suite',ru:'верно подряд',uk:'правильно поспіль',ar:'إجابات صحيحة متتالية'};
      const badge = document.getElementById('streakBadge');
      badge.setAttribute('data-no-translate','');
      badge.innerHTML = '<span aria-hidden="true">✓</span> <bdi id="streakCount"></bdi> ';
      badge.querySelector('bdi').textContent = st.streak;
      badge.append(combo[document.documentElement.lang] || combo.en);
    }
  } else document.getElementById('streakBadge').style.display = 'none';

  const streakBadge = document.getElementById('streakBadge');
  const scoreLabel = document.getElementById('specialScoreLbl');
  streakBadge.classList.toggle('duplicate-streak', scoreLabel?.textContent === streakBadge.textContent);

  DailyStreak.home();

  buildRecommendation();
  buildGrid();
  window.BrainAssets?.warmPractice();
  window.dashboardTour(false);
  loadMiniLeaderboard();

  const dn = document.getElementById('newDisplayName'); if (dn) dn.placeholder = playerDisplayName;

  if(document.getElementById('home').classList.contains('on'))window.familyAccounts?.openPendingInvite();
}

// ══ GROUPED CATEGORY GRID ══
const CAT_GROUPS = [
  { id:'ops',       label:'פעולות חשבון',  emoji:'🔢', color:'#2ed573', colorRgb:'46,213,115',  cats:['add','sub','mul','div','unknown','order','word'] },
  { id:'fractions', label:'שברים ומספרים', emoji:'½',  color:'#54a0ff', colorRgb:'84,160,255',  cats:['place','rounding','divisibility','fractions_half','fractions_unit','fractions','decimals','percent','negatives','ratio','powers'] },
  { id:'algebra', label:'אלגברה', emoji:'𝑥', color:'#69dbad', colorRgb:'105,219,173', cats:['algebra','equations'] },
  { id:'geometry',  label:'הנדסה ומדידה',  emoji:'📐', color:'#c77dff', colorRgb:'199,125,255', cats:['shapes','measurement','clock','angles','area','circle','volume','transforms','coordinates','pythagoras'] },
  { id:'data',      label:'נתונים',         emoji:'📊', color:'#ffd32a', colorRgb:'255,211,42',  cats:['data','probability','graphs'] },
  { id:'exam',      label:'מבחן ותרגול',   emoji:'📝', color:'#00d2d3', colorRgb:'0,210,211',   cats:['exam','mistakes'] },
  { id:'study', label:'מדריך הלימוד', emoji:'📚', cats:['learn'] },
];

function openStudyGuide() {
  if(!BrainAssets.defer('practice',openStudyGuide)) openLearn();
}
function _catOnclick(cat) {
  const m = {minigames:'openMinigames()',learn:'openStudyGuide()',exam:'openExamPre()',history:'openHistory()',mistakes:'openMistakes()',friends:'openFriends()',settings:'openSettings()'};
  if (cat.special && m[cat.special]) return m[cat.special];
  return `openCat('${cat.id}')`;
}

const desktopGuideLayout = window.matchMedia('(min-width:900px)');
function placeHomeGuide() {
  const section = document.querySelector('#home .cg-section[data-group="study"]');
  if (section) {
    const target = document.getElementById(desktopGuideLayout.matches ? 'desktopGuideSlot' : 'mainGrid');
    target.appendChild(section);
  }
}
desktopGuideLayout.addEventListener('change', placeHomeGuide);

function buildGrid() {
  window.refreshArcadeTile?.();
  document.getElementById('desktopGuideSlot').replaceChildren();
  const gc       = window.GRADE_CONFIG;
  const available= gc ? gc.availableCategories : ['add','sub','mul','word'];
  const grid     = document.getElementById('mainGrid');
  grid.innerHTML = '';
  const catMap   = {};
  ALL_CATS.forEach(c => { catMap[c.id] = c; });

  CAT_GROUPS.forEach(group => {
    const cats = group.cats.map(id => catMap[id]).filter(c => {
      if (!c) return false;
      if (c.special) return true;
      return available.includes(c.id);
    });
    if (!cats.length) return;

    const section = document.createElement('div');
    section.className = 'cg-section';
    section.dataset.group = group.id;

    const head = document.createElement('div');
    head.className = 'cg-head';
    head.innerHTML = `<span class="cg-emoji">${group.emoji}</span><h2 class="cg-label">${group.label}</h2>`;
    section.appendChild(head);

    const row = document.createElement('div');
    row.className = 'cg-row';

    cats.forEach(cat => {
      const isLocked = !cat.special && LOCKED_TOPICS[cat.id] && !st.learnedTopics.includes(LOCKED_TOPICS[cat.id]);
      const pill = document.createElement('button');
      pill.className = 'cg-pill' + (isLocked ? ' cg-locked' : '');
      pill.id = cat.id + 'Btn';
      if (cat.borderColor) pill.style.setProperty('--pc', cat.borderColor);
      pill.setAttribute('onclick', _catOnclick(cat));
      pill.innerHTML = `<span class="cg-picon">${cat.icon}</span><span class="cg-copy"><span class="cg-pname">${cat.name}</span>${cat.sub ? `<small class="cg-description">${cat.sub}</small>` : ''}</span>${isLocked ? '<span class="cg-plock">🔒</span>' : ''}`;
      row.appendChild(pill);
    });

    section.appendChild(row);
    grid.appendChild(section);
  });

  placeHomeGuide();
  Object.entries(LOCKED_TOPICS).forEach(([catId, topicKey]) => {
    lockCat(catId + 'Btn', !st.learnedTopics.includes(topicKey));
  });
}
function lockCat(id, locked) {
  const el = document.getElementById(id);
  if (!el) return;
  if (locked) el.classList.add('locked'); else el.classList.remove('locked');
}

function buildRecommendation() {
  const box = document.getElementById('recommendBox');
  const txt = document.getElementById('recommendText');
  if (st.history.length < 5) { box.style.display='none'; return; }
  const cats = {};
  st.history.slice(-30).forEach(h => {
    if (!cats[h.cat]) cats[h.cat]={ok:0,bad:0};
    if (h.correct) cats[h.cat].ok++; else cats[h.cat].bad++;
  });
  let worstCat=null, worstRatio=0;
  for (const [c,v] of Object.entries(cats)) {
    const total = v.ok+v.bad; if (total<2) continue;
    const ratio = v.bad/total; if (ratio>worstRatio) { worstRatio=ratio; worstCat=c; }
  }
  if (!worstCat || worstRatio<0.3) { box.style.display='none'; return; }
  const catNames = {
    add:'חיבור', sub:'חיסור', mul:'כפל', div:'חילוק', word:'מילוליות',
    fractions:'שברים', decimals:'עשרוניים', percent:'אחוזים',
    negatives:'שליליים', ratio:'יחס', measurement:'מדידה',
    shapes:'גיאומטריה', data:'נתונים'
  };
  const hebrewName = ALL_CATS.find(cat => cat.id === worstCat)?.name || catNames[worstCat] || worstCat;
  box.style.display='flex';
  txt.innerHTML = `ממליץ לתרגל: <strong>${hebrewName}</strong> — טועה ${Math.round(worstRatio*100)}% מהפעמים!`;
}

// ══ FRIENDS ══
// Use one snapshot per player for both parts of Friends. Keep concurrent
// reads bounded and share only pending requests from the same login.
const profileReads = new WeakMap();
function isCurrentAccount(account) {
  return !!account?.uid && account === window._fbUser && account.uid === window._fb?.auth?.currentUser?.uid;
}
async function playerProfiles(limit) {
  const account = window._fbUser;
  if (!isCurrentAccount(account)) return;
  const {db,doc,getDoc} = window._fb;
  const ids = [...new Set([account.uid,...(window._friends||[])].filter(Boolean))].slice(0,limit);
  if(!profileReads.has(account))profileReads.set(account,new Map());
  const pending=profileReads.get(account);
  const results=new Map();
  for(let i=0;i<ids.length;i+=8) {
    const rows=await Promise.all(ids.slice(i,i+8).map(uid=>{
      if(!pending.has(uid)) {
        const read=getDoc(doc(db,'publicProfiles',uid)).then(snap=>snap.exists()?snap.data():null)
          .catch(()=>null).finally(()=>pending.delete(uid));
        pending.set(uid,read);
      }
      return pending.get(uid);
    }));
    if(!isCurrentAccount(account))return;
    rows.forEach((data,j)=>{if(data)results.set(ids[i+j],data);});
  }
  return results;
}
async function openFriends() {
  if (!isCurrentAccount(window._fbUser)) return;
  show('friends-scr');
  const profiles = playerProfiles();
  await Promise.all([window.fbLoadLeaderboard?.(profiles),renderFriendsList(profiles)]);
}

async function loadMiniLeaderboard() {
  const el = document.getElementById('homeLbList');
  const account = window._fbUser;
  if (!el || !isCurrentAccount(account)) return;
  try {
    const myUid = account.uid;
    const rows = await playerProfiles(5);
    if(!rows || !isCurrentAccount(account))return;
    const results=[];
    for (const [uid,d] of rows) {
      results.push({ profile:d, name:d.displayName, score:Number(d.st?.score)||0, uid, username:d.username||'', glowColor:d.st?.specialGlowColor||null, badgeColor:d.st?.specialBadgeColor||null });
    }
    sortLeaderboard(results);
    const medals = ['🥇','🥈','🥉'];
    el.innerHTML = results.slice(0,3).map((r,i) => {
      const isMe       = r.uid === myUid;
      const special    = SPECIAL_USERS[(r.username||'').toLowerCase()];
      const glowColor  = /^#[\da-f]{6}$/i.test(r.glowColor) ? r.glowColor : special?.glowColor || '#00d362';
      const badgeColor = /^#[\da-f]{6}$/i.test(r.badgeColor) ? r.badgeColor : special?.badgeColor || special?.color || '#00d362';
      const nameHtml   = special
        ? `<span style="color:${glowColor};font-family:'Fredoka',sans-serif;font-weight:700;text-shadow:0 0 8px ${glowColor},0 0 16px ${glowColor}99;"><span class="lb-name"></span>${isMe?' 👤':''}</span><span class="special-badge" style="--sc:${badgeColor};font-size:.65rem;padding:1px 6px;">${special.badge}</span>`
        : `<span style="color:${isMe?'var(--a2)':'var(--txt)'};"><span class="lb-name"></span>${isMe?' 👤':''}</span>`;
      return `<div class="lb-row" style="padding:7px 8px;${isMe?'background:rgba(255,211,42,.08);border-radius:10px;':''}"><div class="lb-rank" style="font-size:1rem">${medals[i]||`#${i+1}`}</div><div style="flex:1;font-size:.88rem;font-weight:700;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">${nameHtml}</div><div style="font-weight:900;color:var(--a3);font-size:.9rem">${special?.scoreDisplay?special.scoreDisplay(r.score):r.score.toLocaleString()}</div></div>`;
    }).join('') || '<div style="color:var(--txt2);font-size:.85rem;text-align:center">הוסף חברים לראות לוח!</div>';
    el.querySelectorAll('.lb-row').forEach((row,index)=>{
      const friend=results[index];
      const name=row.querySelector('.lb-name');
      name.textContent=friend.name || friend.username;
      if(friend.uid===myUid)return;
      const button=document.createElement('button');
      button.type='button';
      button.className='lb-profile-link';
      name.replaceWith(button);
      button.append(name);
      button.onclick=()=>{ if(isCurrentAccount(account))openFriendProfile(friend.profile,friend.uid); };
    });
  } catch(e) { if(isCurrentAccount(account))el.innerHTML='<div style="color:var(--txt2);font-size:.85rem">—</div>'; }
}

async function renderFriendsList(profiles=playerProfiles()) {
  const el = document.getElementById('friendsList');
  const account = window._fbUser;
  if (!el || !isCurrentAccount(account)) return;
  el.innerHTML = '';
  if (!window._friends || window._friends.length===0) {
    el.innerHTML='<div style="color:var(--txt2);text-align:center;padding:16px">אין חברים עדיין!</div>'; return;
  }
  const rows=await profiles;
  if(!rows || !el.isConnected || !isCurrentAccount(account))return;
  el.replaceChildren();
  for (const uid of window._friends) {
    try {
      const d=rows.get(uid);
      if(!d)continue;
      const lv  = LEVELS[Math.min(d.st?.level||0, LEVELS.length-1)];
      const card= document.createElement('div');
      card.className = 'friend-card';
      card.innerHTML = `<div class="friend-avatar">${profileText((d.displayName||'?')[0].toUpperCase())}</div><div style="flex:1"><div style="font-weight:700;color:var(--a2)">${profileText(d.displayName)}</div><div style="font-size:.8rem;color:var(--txt2)">כיתה ${profileText(d.grade||'?')} • רמה ${(Number(d.st?.level)||0)+1} • ${Number(d.st?.totalSolved)||0} תרגילים</div></div><div style="display:flex;align-items:center;gap:8px;"><div style="font-weight:900;color:var(--a3)">${(Number(d.st?.score)||0).toLocaleString()} ⭐</div><button data-remove-friend style="padding:5px 10px;background:rgba(255,71,87,.15);border:1px solid var(--a1);color:var(--a1);border-radius:8px;cursor:pointer;font-size:.75rem;font-family:'Rubik',sans-serif;white-space:nowrap;">הסר</button></div>`;
      card.querySelector("[data-remove-friend]").onclick = event => { event.stopPropagation(); if(isCurrentAccount(account))fbRemoveFriend(uid,d.displayName); };
      card.onclick = () => { if(isCurrentAccount(account))openFriendProfile(d, uid); };
      el.appendChild(card);
    } catch(e) {}
  }
}

function openFriendProfile(d, uid) {
  const lv = LEVELS[Math.min(d.st?.level||0, LEVELS.length-1)];
  document.getElementById('fprofileContent').innerHTML = `<div class="profile-avatar">${profileText((d.displayName||'?')[0].toUpperCase())}</div><div style="font-family:'Fredoka',sans-serif;font-size:1.8rem;color:var(--a2);margin-bottom:4px">${profileText(d.displayName)}</div><div style="color:var(--txt2);font-size:.9rem;margin-bottom:20px">@${profileText(d.username)} • כיתה ${profileText(d.grade||'?')} • ${lv.e} ${lv.n}</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%"><div class="profile-stat"><div class="profile-stat-val" style="color:var(--a2)">${(Number(d.st?.score)||0).toLocaleString()}</div><div class="profile-stat-lbl">נקודות</div></div><div class="profile-stat"><div class="profile-stat-val" style="color:var(--a4)">${(Number(d.st?.level)||0)+1}</div><div class="profile-stat-lbl">רמה</div></div><div class="profile-stat"><div class="profile-stat-val" style="color:var(--a3)">${Number(d.st?.totalSolved)||0}</div><div class="profile-stat-lbl">תרגילים</div></div></div>`;
  showStreakRecord(document.getElementById('fprofileContent'), DailyStreak.bestOf(d));
  show('fprofile-scr');
}

// ══ SETTINGS ══
let gateA, gateB;
function openSettings() {
  const isSpecial = window.isBrainSparkOwner?.() === true;
  document.getElementById('settingsTopTabs').style.display = isSpecial ? 'flex' : 'none';

  const opts = [
    () => { const n=pick([4,9,16,25,36,49,64]); gateA=n; gateB=Math.sqrt(n); return `√${n} = ?`; },
    () => { const a=rnd(20,99),b=rnd(2,9),r=a%b; gateA=a; gateB=r; return `שארית של ${a} ÷ ${b} = ?`; },
    () => { const a=rnd(11,25),b=rnd(11,25); gateA=a*b; gateB=a*b; return `${a} × ${b} = ?`; }
  ];
  const gen = pick(opts);
  document.getElementById('pgateQ').textContent = gen();
  document.getElementById('pgateInp').value  = '';
  document.getElementById('pgateErr').style.display = 'none';
  switchSettingsTab('parents');

  document.getElementById('setPtsEasy').value      = cfg.ptsEasy;
  document.getElementById('setPtsMed').value       = cfg.ptsMed;
  document.getElementById('setPtsHard').value      = cfg.ptsHard;
  document.getElementById('setPtsWordBonus').value = cfg.ptsWordBonus;
  document.getElementById('setPtsWrong').value     = cfg.ptsWrong;
  document.getElementById('setPtsHint').value      = cfg.ptsHint;
  document.getElementById('setMaxAttempts').value  = cfg.maxAttempts;
  document.getElementById('setHintTime').value     = cfg.hintTime;
  document.getElementById('setStreakBonus3').value = cfg.streakBonus3;
  document.getElementById('setStreakBonus5').value = cfg.streakBonus5;
  document.getElementById('setStreakBonus10').value= cfg.streakBonus10;

  document.getElementById('newDisplayName').placeholder = window._displayName || 'שם חדש';
  for (const id of ['newDisplayName','oldPass','newPass','emailConfirmPassword']) document.getElementById(id).value = '';
  document.getElementById('emailConfirmPassword').hidden=true;
  window.selectGender('set', window._gender || '');
  document.getElementById('setContactEmail').value = window._contactEmail || '';
  selectSetGrade(window._grade || '');
  show('settings-scr');
}

function checkGate() {
  const v = parseInt(document.getElementById('pgateInp').value);
  if (v === gateB) {
    document.getElementById('pgateWrap').style.display    = 'none';
    document.getElementById('settingsContent').style.display = 'block';
  } else {
    document.getElementById('pgateErr').style.display = 'block';
    document.getElementById('pgateInp').value = '';
    document.getElementById('pgateInp').focus();
  }
}

async function saveSettings() {
  const button = document.getElementById('savePracticeSettings');
  if (button.disabled) return;
  const account = window._fbUser;
  if (!isCurrentAccount(account)) return;
  const selected = document.getElementById('setGrade').value;
  const grade = selected && selected !== window._grade ? selected : null;
  const next = {...cfg};
  next.ptsEasy      = parseInt(document.getElementById('setPtsEasy').value)      || 5;
  next.ptsMed       = parseInt(document.getElementById('setPtsMed').value)       || 10;
  next.ptsHard      = parseInt(document.getElementById('setPtsHard').value)      || 18;
  next.ptsWordBonus = parseInt(document.getElementById('setPtsWordBonus').value) || 8;
  next.ptsWrong     = parseInt(document.getElementById('setPtsWrong').value)     || 1;
  next.ptsHint      = parseInt(document.getElementById('setPtsHint').value)      || 2;
  next.maxAttempts  = parseInt(document.getElementById('setMaxAttempts').value)  || 3;
  next.hintTime     = parseInt(document.getElementById('setHintTime').value)     || 180;
  next.streakBonus3 = parseInt(document.getElementById('setStreakBonus3').value) || 5;
  next.streakBonus5 = parseInt(document.getElementById('setStreakBonus5').value) || 10;
  next.streakBonus10= parseInt(document.getElementById('setStreakBonus10').value)|| 20;
  button.disabled = true;
  try {
    await window.familyAccounts.savePracticeSettings(next,grade);
    if (!isCurrentAccount(account)) return;
    Object.assign(cfg,next);
    if (grade) {
      window._grade = grade;
      await loadGradeConfig(grade);
      if (!isCurrentAccount(account)) return;
    }
    save();
    showToast('💾 הגדרות נשמרו!');
    show('home');
  } catch {
    if (isCurrentAccount(account)) showToast(interfaceText('שגיאה בשמירה'));
  } finally {
    if (isCurrentAccount(account)) button.disabled = false;
  }
}

function clearHistory() {
  if (!confirm('בטוח למחוק?')) return;
  st.history=[]; st.totalSolved=0; st.correctCount=0;
  save('clear-history'); showToast('🗑️ היסטוריה נמחקה');
}

function resetAll() {
  if (!confirm('בטוח לאפס הכל?')) return;
  st.score=0; st.level=0; st.xp=0; st.streak=0; st.maxStreak=0;
  st.history=[]; st.learnedTopics=[]; st.totalSolved=0; st.correctCount=0;
  save('reset'); showToast('🔄 הכל אופס'); show('home');
}

// ── Admin Settings ──
function switchSettingsTab(tab) {
  if (tab !== 'parents' && !window.isBrainSparkOwner?.()) return;
  const ps = document.getElementById('settingsParentsSection');
  const as = document.getElementById('settingsAdminSection');
  const pb = document.getElementById('parentsTabBtn');
  const ab = document.getElementById('adminTabBtn');
  if (tab==='parents') {
    ps.style.display='block'; as.style.display='none';
    document.getElementById('pgateWrap').style.display    = 'block';
    document.getElementById('settingsContent').style.display = 'none';
    pb?.classList.add('active'); ab?.classList.remove('active');
  } else {
    ps.style.display='none'; as.style.display='block';
    pb?.classList.remove('active'); ab?.classList.add('active');
    const gc2=st.specialGlowColor||'#00d362', bc2=st.specialBadgeColor||'#00d362';
    document.getElementById('glowColorCustom').value  = gc2;
    document.getElementById('badgeColorCustom').value = bc2;
    updateGlowPreview(gc2); updateBadgePreview(bc2);
    highlightSelected('glowColorPicker', gc2); highlightSelected('badgeColorPicker', bc2);
  }
}

function highlightSelected(pickerId, color) {
  const picker = document.getElementById(pickerId);
  if (!picker) return;
  picker.querySelectorAll('div[data-color]').forEach(el => {
    el.style.border     = el.dataset.color.toLowerCase()===color.toLowerCase() ? '3px solid #fff' : '3px solid transparent';
    el.style.transform  = el.dataset.color.toLowerCase()===color.toLowerCase() ? 'scale(1.2)' : 'scale(1)';
  });
}
function pickGlowColor(color)  { st.specialGlowColor=color;  document.getElementById('glowColorCustom').value=color;  updateGlowPreview(color);  highlightSelected('glowColorPicker',color); }
function pickBadgeColor(color) { st.specialBadgeColor=color; document.getElementById('badgeColorCustom').value=color; updateBadgePreview(color); highlightSelected('badgeColorPicker',color); }
function updateGlowPreview(color)  { const el=document.getElementById('glowPreview');  if(!el)return; el.textContent=window._displayName||'השם שלך'; el.style.color=color; el.style.animation='none'; el.style.textShadow=`0 0 8px ${color},0 0 20px ${color}99,0 0 40px ${color}66,0 0 60px ${color}33`; }
function updateBadgePreview(color) { const el=document.getElementById('badgePreview'); if(!el)return; const uname=(window._username||'').toLowerCase(); const special=SPECIAL_USERS[uname]; el.textContent=(special?.badge||'⚡')+' '+(special?.title||'מיוחד'); el.style.setProperty('--sc',color); el.style.color=color; el.style.borderColor=color; el.style.boxShadow=`0 0 12px ${color}40`; }
function saveAdminSettings()   { save(); updateHome(); showToast('✨ המראה שלך עודכן!'); }
function resetAdminSettings()  { const uname=(window._username||'').toLowerCase(); const special=SPECIAL_USERS[uname]; if(special){st.specialGlowColor=special.glowColor||'#00d362';st.specialBadgeColor=special.badgeColor||special.color;save();updateHome();switchSettingsTab('admin');showToast('↩️ אופס לברירת מחדל!');} }

// ── Registration helpers ──
window.selectGender = function(idPrefix, value) {
  const picker = document.getElementById(idPrefix+'GenderPicker');
  if (!picker) return;
  picker.querySelectorAll('.gender-btn').forEach(btn => {
    const isSel = btn.dataset.value === value;
    btn.classList.toggle('selected', isSel);
    btn.setAttribute('aria-pressed', isSel);
  });
};
window.getSelectedGender = function(idPrefix) {
  const picker = document.getElementById(idPrefix+'GenderPicker');
  if (!picker) return '';
  const sel = picker.querySelector('.gender-btn.selected');
  return sel ? sel.dataset.value : '';
};

function showTermsModal() {
  const dialog=document.getElementById('termsModal');
  dialog.showModal();
  dialog.querySelector('.privacy-copy').scrollTop=0;
}
function closeTermsModal() { document.getElementById('termsModal').close(); }

function resetSignUpChecks() {
  const terms=document.getElementById('regTermsChk');
  terms.checked=false;
  terms.removeAttribute('aria-invalid');
  document.getElementById('consentError').hidden=true;
  document.getElementById('regActivity').checked=false;
}
function syncRegistrationRole() {
  const parent=document.getElementById('regRole').value==='parent';
  document.getElementById('learnerFields').hidden=parent;
  document.getElementById('guardianConsent').hidden=parent;
  document.getElementById('adultConsent').hidden=!parent;
  resetSignUpChecks();
}
document.getElementById('regTermsChk')?.addEventListener('change',event=>{
  if(!event.target.checked)return;
  event.target.removeAttribute('aria-invalid');
  document.getElementById('consentError').hidden=true;
});

// ── Multi-step registration ──
let _regCurrentStep = 1;
function regGoStep(step) {
  const err = document.getElementById('authErr');
  err.style.display = 'none';
  if (step > _regCurrentStep) {
    if (_regCurrentStep===1) {
      const name = document.getElementById('regDisplayName').value.trim();
      const user = document.getElementById('regUsername').value.trim();
      if (!name||name.length<2) { err.textContent='שם תצוגה חייב להיות לפחות 2 תווים'; err.style.display='block'; document.getElementById('regDisplayName').focus(); return; }
      if (!user||user.length<2) { err.textContent='שם משתמש חייב להיות לפחות 2 תווים'; err.style.display='block'; document.getElementById('regUsername').focus(); return; }
      if (user.toLowerCase()!==cleanUsername(user) || user.length>120) {
        err.textContent=interfaceText('השתמשו ב־2 עד 120 אותיות בעברית או באנגלית וספרות בלבד.');
        err.style.display='block';
        document.getElementById('regUsername').focus();
        return;
      }
    }
    if (_regCurrentStep===2) {
      if (document.getElementById('regRole').value==='child' && !document.getElementById('regGrade').value) { err.textContent='בחר כיתה להמשיך'; err.style.display='block'; return; }
    }
  }
  document.querySelectorAll('.reg-step-panel').forEach(p => p.classList.remove('on'));
  document.getElementById('regStep'+step).classList.add('on');
  for (let i=1;i<=3;i++) {
    const dot=document.getElementById('rdot'+i);
    dot.classList.remove('active','done');
    if (i<step) { dot.classList.add('done'); dot.textContent='✓'; }
    else if (i===step) { dot.classList.add('active'); dot.textContent=i; }
    else dot.textContent=i;
  }
  for (let i=1;i<=2;i++) document.getElementById('rline'+i).classList.toggle('done',step>i);
  if (_regCurrentStep===3 && step!==3) resetSignUpChecks();
  _regCurrentStep = step;
}

function selectSetGrade(grade) {
  document.getElementById('setGrade').value = grade;
  document.querySelectorAll('#setGradeGrid .reg-grade-card').forEach(card => {
    const selected = card.dataset.grade === grade;
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-pressed', String(selected));
  });
}
function selectRegGrade(grade) {
  document.getElementById('regGrade').value = grade;
  document.querySelectorAll('#regForm .reg-grade-card').forEach(card=>{
    const selected=card.dataset.grade===grade;
    card.classList.toggle('selected',selected);
    card.setAttribute('aria-pressed',String(selected));
  });
}

function resetRegForm() {
  regGoStep(1);
  resetRememberOptions();
  ['regDisplayName','regUsername','regEmail','regPass','regPass2'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  document.getElementById('regRole').value='child';
  syncRegistrationRole();
  selectRegGrade('');
  document.querySelectorAll('#regGenderPicker .gender-btn').forEach(b=>{b.classList.remove('selected');b.setAttribute('aria-pressed','false');});
  document.getElementById('authErr').style.display='none';
}

function updateRememberOption(field,checkbox) {
  const visible=field.value.includes('@');
  checkbox.closest('label').hidden=!visible;
  if(!visible)checkbox.checked=false;
}
function resetRememberOptions() {
  for(const id of ['regRemember','loginRemember']){
    const checkbox=document.getElementById(id);
    checkbox.checked=false;
    checkbox.closest('label').hidden=true;
  }
}
for(const [id,option] of [['loginUsername','loginRemember'],['regEmail','regRemember']]){
  const field=document.getElementById(id);
  const check=()=>updateRememberOption(field,document.getElementById(option));
  field?.addEventListener('input',()=>{
    document.getElementById(option).checked=false;
    check();
  });
  field?.addEventListener('change',check);
  field?.addEventListener('focus',check);
  document.getElementById(option==='loginRemember'?'loginPass':'regPass')?.addEventListener('focus',check);
}
function openResetPanel() {
  const login=document.getElementById('loginUsername').value.trim();
  const email=document.getElementById('resetEmail');
  document.getElementById('loginPass').value='';
  document.getElementById('loginErr').style.display='none';
  document.getElementById('loginForm').classList.add('reset-open');
  document.getElementById('resetPanel').hidden=false;
  email.value=login.includes('@') ? login : '';
  email.focus();
}
function closeResetPanel(restoreFocus=false) {
  const panel=document.getElementById('resetPanel');
  const email=document.getElementById('resetEmail');
  document.getElementById('loginForm').classList.remove('reset-open');
  panel.hidden=true;
  email.value='';
  email.removeAttribute('aria-invalid');
  document.getElementById('resetSubmit').disabled=false;
  const status=document.getElementById('resetStatus');
  status.textContent='';
  delete status.dataset.error;
  if(restoreFocus)document.getElementById('resetOpen').focus();
}
document.getElementById('resetPanel')?.addEventListener('keydown',event=>{
  if(event.key==='Escape')closeResetPanel(true);
});

function switchAuthTab(tab) {
  closeResetPanel();
  document.getElementById('loginErr').style.display='none';
  if(tab==='reg') {
    document.getElementById('loginPass').value='';
    document.getElementById('loginUsername').value='';
  } else {
    document.getElementById('regPass').value='';
    document.getElementById('regPass2').value='';
  }
  document.getElementById('loginForm').classList.toggle('on', tab==='login');
  document.getElementById('regForm').classList.toggle('on',   tab==='reg');
  document.getElementById('tabLogin').classList.toggle('active', tab==='login');
  document.getElementById('tabReg').classList.toggle('active',   tab==='reg');
  if (tab==='reg') resetRegForm();
}


// ══ GENDER THEME ══
window.applyGenderTheme = function(gender) {
  document.body.classList.remove("theme-boy", "theme-girl");
  if (gender === "boy")  document.body.classList.add("theme-boy");
  if (gender === "girl") document.body.classList.add("theme-girl");
};

// ══ STARS ══
function createStars() {
  const bg = document.getElementById('bg');
  const stars=document.createDocumentFragment();
  for (let i=0; i<90; i++) {
    const s    = document.createElement('div');
    s.className= 'star';
    const size = rnd(1,3);
    s.style.cssText = `left:${rnd(0,100)}%;top:${rnd(0,100)}%;width:${size}px;height:${size}px;--d:${2+rnd(0,30)/10}s;animation-delay:${rnd(0,30)/10}s;`;
    stars.appendChild(s);
  }
  bg.append(stars);
}
// ── Expose to ES module (firebase.js) ──
window.cleanUsername = cleanUsername;
window.showToast = showToast;
window.updateHome = updateHome;

;(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  try {
    const saved = localStorage.getItem('brainspark-appearance');
    if (['light','dark'].includes(saved)) preference = saved;
  } catch {}
  function refresh() {
    const dark = preference === 'dark' || (preference === 'system' && system.matches);
    document.documentElement.dataset.appearance = dark ? 'dark' : 'light';
    const toggle = document.getElementById('appearanceToggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed',String(dark));
      toggle.querySelector('.appearance-icon').textContent = dark ? '☾' : '☀';
      document.querySelectorAll('.theme-options input').forEach(input => {
        input.checked = input.value === preference;
      });
    }
  }
  function choose(value) {
    preference = value;
    try { localStorage.setItem('brainspark-appearance',value); } catch {}
    refresh();
  }
  refresh();
  system.addEventListener('change',refresh);
  document.addEventListener('DOMContentLoaded',()=>{
    refresh();
    document.getElementById('appearanceToggle').onclick = () =>
      choose(document.documentElement.dataset.appearance === 'dark' ? 'light' : 'dark');
    document.querySelector('.theme-options').onchange = event => choose(event.target.value);
  });
})();
