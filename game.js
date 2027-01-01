// ══ GAMEPLAY ══

// ── Grade config loader ──
let gradeSelection = 0;
async function loadGradeConfig(grade) {
  const account = window._fbUser;
  if (!isCurrentAccount(account)) return;
  document.getElementById('gradeScript')?.remove();
  if (window.GRADE_CONFIG?.gradeId !== grade) window.GRADE_CONFIG = null;
  return new Promise((resolve) => {
    const file = GRADE_FILES[grade];
    if (!file) { resolve(); return; }
    const s   = document.createElement('script');
    s.id      = 'gradeScript';
    // A removed script can still execute. Each grade file writes to its own
    // script's target, so only the current request can publish a configuration.
    s.gradeTarget = {};
    const release = document.querySelector('meta[name="brainspark-release"]')?.content;
    s.src = release ? file + '?v=' + encodeURIComponent(release) : file;
    s.onload = s.onerror = () => {
      if (s.isConnected && isCurrentAccount(account)) {
        if (s.gradeTarget.GRADE_CONFIG?.gradeId === grade) {
          window.GRADE_CONFIG = s.gradeTarget.GRADE_CONFIG;
          applyGradeConfig();
        } else console.warn('Grade file not found, using defaults');
      }
      s.remove();
      resolve();
    };
    document.head.appendChild(s);
  });
}

function applyGradeConfig() {
  const gc = window.GRADE_CONFIG; if (!gc) return;
  const worksheet=worksheetGrades[gc.gradeId];
  const categories=worksheet ? Object.keys(worksheet) :
    [...new Set([...gc.availableCategories,...Object.keys(curriculum[gc.gradeId]||{})])];
  gc.availableCategories=categories;
  gc.availableExamTopics=categories.slice();
  if(worksheet) gc.availableLearnTopics=[...new Set([...gc.availableLearnTopics,...categories.map(cat=>LOCKED_TOPICS[cat]).filter(Boolean)])];
  (gc.availableLearnTopics||[]).forEach(t => { if(!st.learnedTopics.includes(t)) st.learnedTopics.push(t); });
  st.examTopics = st.examTopics.filter(t => (gc.availableExamTopics||[]).includes(t));
  if (st.examTopics.length===0) st.examTopics = (gc.availableExamTopics||['add']).slice(0,2);
  // Patch geometry generators so every shapes/measurement question gets rich SVG visuals
  if (window.patchGeometryGenerators) window.patchGeometryGenerators();
}

async function selectGrade(grade) {
  const account = window._fbUser;
  if (!isCurrentAccount(account)) return;
  const selection = ++gradeSelection;
  await window.familyAccounts?.syncGrade(grade);
  if (selection !== gradeSelection || !isCurrentAccount(account)) return;
  window._grade = grade; window.fbSave();
  await loadGradeConfig(grade);
  if (selection !== gradeSelection || !isCurrentAccount(account)) return;
  document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
  document.getElementById('home').classList.add('on');
  const gc = window.GRADE_CONFIG; if (gc?.welcome) showToast(gc.welcome);
  updateHome();
}

// ── Category ──
function openCat(cat) {
  if (window.BrainAssets?.defer('practice',()=>openCat(cat))) return;
  if (LOCKED_TOPICS[cat] && !st.learnedTopics.includes(LOCKED_TOPICS[cat])) { showToast('🔒 קודם למד את הנושא הזה!'); return; }
  const gc = window.GRADE_CONFIG;
  if (gc && !gc.availableCategories.includes(cat)) { showToast('🔒 נושא זה לא זמין בכיתה שלך'); return; }
  qs.cat = cat;
  const choices = practiceChoices(gc?.gradeId || window._grade, cat);
  if (choices.length === 1 && choices[0].make) {
    const [choice] = choices;
    startCat(choice.diff, choice.make);
    return;
  }
  document.getElementById('diffTitle').textContent = CAT_NAMES[cat] || cat;
  buildPracticeChoices(choices);
  show('diff-scr');
}

const recentPracticePools = new Map();
const practiceTimeouts = new Map();
function schedulePracticeEffect(name, delay, action) {
  clearTimeout(practiceTimeouts.get(name));
  const timer = setTimeout(() => {
    if (practiceTimeouts.get(name) !== timer) return;
    practiceTimeouts.delete(name);
    action();
  }, delay);
  practiceTimeouts.set(name, timer);
}

// clearAccountUI removes the main question and history. Also release callbacks
// and details on controls that are reused across sign-ins.
function clearPracticeAccount() {
  gradeSelection++;
  document.getElementById('gradeScript')?.remove();
  window.GRADE_CONFIG = null;
  window._shapeAnswer = window._rzD = null;
  clearInterval(qs.hintInterval);
  clearInterval(qs.examTimer);
  qs.hintInterval = qs.examTimer = null;
  recentPracticePools.clear();
  for (const timer of practiceTimeouts.values()) clearTimeout(timer);
  practiceTimeouts.clear();
  clearExpr();
  document.getElementById('exprOpPicker').style.display='flex';
  document.getElementById('mixedPractice').onclick=null;
  document.getElementById('examBar').style.width='0%';
  document.getElementById('examResults').style.display='none';
  document.getElementById('practiceMistakesBtn').style.display='none';
  document.querySelectorAll('#exDe,#exDm,#exDh,#exDx').forEach(button=>button.style.opacity='');
  document.getElementById('hintBtn').disabled=true;
  const input=document.getElementById('ansInp');
  input.disabled=true;
  input.classList.remove('ok','bad');
  delete input.dataset.instruction;
  delete document.getElementById('qCard').dataset.topic;
  const streak=document.getElementById('streakLive');
  streak.style.display='none';
  streak.innerHTML='🔥 <span id="streakLiveCnt">0</span>';
  document.querySelectorAll('#multiStepBadge,#attsRow .adot,#mixedPractice .practice-level,#exprWrap .ap-word-chips,#exprWrap .ap-ghost')
    .forEach(node=>node.remove());
  document.querySelector('#practiceGuide .practice-guide-body')?.replaceChildren();
  for (const id of [
    'diffTitle','practiceChoices','remind-scr','lessonContent','qCatLbl','qDiffBadge','qPtsPreview',
    'qGameLabel','questionProgress','mulGrps','mulTblWrap','hintTmr','fbTitle','examProg','examTmr',
    'lvupIcon','lvupTitle','lvupSub','ptsVal','sfVal','sfLbl'
  ]) document.getElementById(id)?.replaceChildren();
}

function startCat(diff,make) {
  qs.practiceGenerator=make;
  qs.diff=diff; qs.isDaily=false; qs.isExam=false; qs.isMistakes=false;
  const poolKey = [window.GRADE_CONFIG?.gradeId,qs.cat,diff].join('/');
  const recent = recentPracticePools.get(poolKey) || [];
  qs.pool=genPool(qs.cat,diff,10,recent,make);
  recentPracticePools.set(poolKey,[...recent,...qs.pool].slice(-24)); qs.idx=0; show('q-scr'); loadQ(qs.pool[0]);
}

// ── Load question ──
function loadQ(q) {
  if (!q) return;
  qs.current=q; qs.attempts=0; qs.hintUsed=false; qs.done=false;
  document.getElementById('qCatLbl').textContent = CAT_NAMES[q.cat]||q.cat;
  document.getElementById('qScore').textContent  = st.score;
  const db=document.getElementById('qDiffBadge');
  db.className='lbadge '+(q.diff==='easy'?'easy':q.diff==='medium'?'med':'hard');
  db.textContent=q.diff==='easy'?'🌱 קל':q.diff==='medium'?'⚡ בינוני':'🔥 קשה';
  document.getElementById('qPtsPreview').textContent = q.pts;
  document.getElementById('qGameLabel').textContent  = q.label || '';
  qs.dailyResult = null;
  DailyStreak.question();
  const qt = document.getElementById('qTxt');
  qt.inert=false;
  qt.innerHTML = questionPrompt(q,{playing:true});
  const answerInput=document.getElementById('ansInp');
  answerInput.type=q.fraction?'text':'number';
  answerInput.inputMode=q.fraction?'text':'decimal';
  const answerRow=document.querySelector('#numAnsWrap .ans-row');
  answerRow.classList.toggle('triangle-answer',usesTriangle(q));
  answerRow.querySelector('.ans-eq').textContent=usesTriangle(q)?'▲ =':'=';
  qt.dir = q.dir || 'auto';
  qt.classList.toggle('is-equation', q.dir === 'ltr');
  document.getElementById('qCard').dataset.topic = q.cat;
  const progress = document.getElementById('questionProgress');
  progress.textContent = `שאלה ${qs.idx+1} מתוך ${qs.pool.length}`;
  document.getElementById('shapeCanvas').inert=false;
  mountQuestionVisual(document.getElementById('shapeCanvas'), q);
  const attemptsRow = document.getElementById('attsRow');
  attemptsRow.querySelectorAll('.adot').forEach(dot => dot.remove());
  qs.attemptLimit = Math.max(1, Math.min(5, Math.trunc(cfg.maxAttempts) || 3));
  for (let i=0; i<qs.attemptLimit; i++) {
    const dot = document.createElement('div');
    dot.id = 'ad'+i;
    dot.className = 'adot';
    attemptsRow.append(dot);
  }
  document.getElementById('hintBox').classList.remove('on');
  document.getElementById('fbBox').classList.remove('on');
  document.getElementById('qBtns').style.display='flex';
  document.getElementById('nextBtns').style.display='none';
  document.getElementById('moreBtn').style.display='none';
  const mv=document.getElementById('mulVis');
  if (q.showMul) {
    const pictured = Boolean(arithmeticPictureData(q));
    mv.style.display = 'block';
    document.getElementById('mulGrps').style.display = pictured ? 'none' : '';
    if (!pictured) buildMulGroups(q.mulA,q.mulB,q.mulEmoji);
    buildMulTable(q.mulA,q.mulB);
  } else mv.style.display = 'none';
  window._shapeAnswer = function(v) { const el=document.getElementById('ansInp'); if(el && qs.current===q && !qs.done){el.value=Math.round(v);el.dispatchEvent(new Event('input'));} };
  const na=document.getElementById('numAnsWrap'),wa=document.getElementById('wordAnsWrap'),ew=document.getElementById('exprWrap');
  if (q.type==='word') {
    na.style.display='block'; wa.style.display='block'; ew.style.display='block';
    buildExpr(q.nums4expr||[],q.op4expr||'+');
    let ex=document.getElementById('multiStepBadge'); if(ex)ex.remove();
    if (q.multiStep) { const badge=document.createElement('div'); badge.id='multiStepBadge'; badge.className='multistep-badge'; badge.innerHTML='🔗 שאלה רב-שלבית!'; document.getElementById('qTxt').insertAdjacentElement('afterend',badge); }
    document.getElementById('wordInp').value='';
    answerInput.className='ans-inp';
    document.getElementById('ansInp').value=''; document.getElementById('ansInp').placeholder='תשובה סופית (מספר)';
  } else {
    let ex=document.getElementById('multiStepBadge'); if(ex)ex.remove();
    na.style.display='block'; wa.style.display='none'; ew.style.display='none';
    document.getElementById('ansInp').value=''; document.getElementById('ansInp').placeholder=q.fraction?'▲/▲':'?'; document.getElementById('ansInp').className='ans-inp';
  }
  const sl=document.getElementById('streakLive');
  if (st.streak>=3) { sl.style.display='inline-flex'; const spu=SPECIAL_USERS[(window._username||'').toLowerCase()]; if(spu?.streakDisplay)sl.innerHTML=spu.streakDisplay(st.streak); else sl.innerHTML=`🔥 <span id="streakLiveCnt">${st.streak}</span>`; } else sl.style.display='none';
  startHintTimer(q);
  const inp=document.getElementById('ansInp'); if(inp)inp.disabled=false;
  const sb=document.querySelector('.bsubmit'); if(sb)sb.disabled=false;
  mountMathDesk(q,qt,document.getElementById('shapeCanvas'),inp);
}

// ── Multiplication visual ──
function buildMulGroups(a,b,emoji) {
  const el=document.getElementById('mulGrps'); el.innerHTML='';
  for(let i=0;i<Math.min(a,8);i++){const g=document.createElement('div');g.className='mg';for(let j=0;j<Math.min(b,10);j++){const it=document.createElement('div');it.className='mi';it.textContent=emoji;g.appendChild(it);}el.appendChild(g);}
  if(a>8){const m=document.createElement('div');m.style.cssText='color:var(--txt2);font-size:.8rem;align-self:center;';m.textContent=`+${a-8} עוד`;el.appendChild(m);}
}
function buildMulTable(a,b) {
  const w=document.getElementById('mulTblWrap');let h='<table class="mul-table"><tr><td class="mth">×</td>';
  for(let j=1;j<=10;j++)h+=`<td class="${j===b?'mhl':'mth'}">${j}</td>`;h+='</tr>';
  for(let i=1;i<=10;i++){h+=`<tr><td class="${i===a?'mhl':'mth'}">${i}</td>`;for(let j=1;j<=10;j++)h+=`<td class="${i===a&&j===b?'mhl':''}">${i*j}</td>`;h+='</tr>';}
  h+='</table>';w.innerHTML=h;
}

// ── Expression builder ──
let exprState={op:null};
function buildExpr(nums4expr,op4expr){exprState={op:null};const inpA=document.getElementById('exprNumA'),inpB=document.getElementById('exprNumB');if(inpA)inpA.value='';if(inpB)inpB.value='';document.getElementById('exprOpDisplay').textContent='?';document.getElementById('exprOpDisplay').style.color='var(--txt2)';document.getElementById('exprResult').textContent='?';document.getElementById('exprResult').style.color='var(--txt2)';document.getElementById('exprFb').textContent='';['Plus','Minus','Times','Div'].forEach(n=>{const el=document.getElementById('op'+n);if(el)el.classList.remove('sel');});}
function pickOp(op){exprState.op=op;const display=document.getElementById('exprOpDisplay');const colors={'+':'var(--a3)','-':'var(--a1)','×':'var(--a2)','÷':'var(--a4)'};display.textContent=op;display.style.color=colors[op]||'var(--a2)';const map={'+':'Plus','-':'Minus','×':'Times','÷':'Div'};['Plus','Minus','Times','Div'].forEach(n=>{document.getElementById('op'+n)?.classList.remove('sel');});document.getElementById('op'+(map[op]))?.classList.add('sel');updateExprDisp();}
function clearExpr(){buildExpr([],null);}
function updateExprDisp(){const inpA=document.getElementById('exprNumA'),inpB=document.getElementById('exprNumB');if(!inpA||!inpB)return;const a=parseFloat(inpA.value),b=parseFloat(inpB.value),op=exprState.op;const resEl=document.getElementById('exprResult'),fbEl=document.getElementById('exprFb');if(isNaN(a)||isNaN(b)||!op){resEl.textContent='?';resEl.style.color='var(--txt2)';fbEl.textContent='';return;}let res;if(op==='+')res=a+b;else if(op==='-')res=a-b;else if(op==='×')res=a*b;else if(op==='÷'&&b!==0)res=a/b;if(res===undefined||!Number.isInteger(res)){resEl.textContent='?';fbEl.textContent='';return;}resEl.textContent=res;const q=qs.current;
if(q&&res===q.answer){resEl.style.color='var(--a3)';fbEl.textContent='';fbEl.style.color='var(--a3)';}
else{resEl.style.color='var(--txt2)';fbEl.textContent=a&&b?`= ${res}`:'';fbEl.style.color='var(--txt2)';}}

// ── Hint timer ──
function startHintTimer(q){
  qs.hintSecs=cfg.hintTime;
  const btn=document.getElementById('hintBtn');
  btn.disabled=true;
  clearInterval(qs.hintInterval);
  updateHintLbl();
  const timer=setInterval(()=>{
    if(qs.hintInterval!==timer || qs.current!==q)return;
    qs.hintSecs--;
    updateHintLbl();
    if(qs.hintSecs<=0){
      clearInterval(timer);
      qs.hintInterval=null;
      btn.disabled=false;
      document.getElementById('hintTmr').textContent='זמין!';
    }
  },1000);
  qs.hintInterval=timer;
}
function updateHintLbl(){const m=Math.floor(qs.hintSecs/60),s=qs.hintSecs%60;document.getElementById('hintTmr').textContent=`${m}:${s.toString().padStart(2,'0')}`;}

function useHint(){if(!qs.current || qs.done || qs.isExam || qs.hintUsed)return;qs.hintUsed=true;addPts(-cfg.ptsHint);const q=qs.current;const h=q.hint||{};const hb=document.getElementById('hintBox');const hc=document.getElementById('hintContent');let html='';if(h.type==='cubes'){html+=`<p style="margin-bottom:7px">🧊 ${h.total} קוביות, מסיר ${h.remove}...</p><div class="cubes-row">`;for(let i=1;i<=Math.min(h.total,30);i++)html+=`<div class="cube ${i>h.total-h.remove?'cr':'cf'}">${i}</div>`;if(h.total>30)html+=`<span style="color:var(--txt2);font-size:.75rem">...עד ${h.total}</span>`;html+=`</div><p>${h.total} - ${h.remove} = <strong style="color:var(--a3)">${h.total-h.remove}</strong></p>`;}else if(h.type==='groups'){html+=`<p style="margin-bottom:7px">👉 ${h.a} קבוצות של ${h.b} ${h.emoji}</p><div class="mulvis-row">`;for(let i=0;i<Math.min(h.a,6);i++){html+='<div class="mg">';for(let j=0;j<Math.min(h.b,8);j++)html+=`<div class="mi">${h.emoji}</div>`;html+='</div>';}html+=`</div><p style="font-size:.82rem;direction:ltr">${h.a} × ${h.b} = <strong style="color:var(--a3)">${h.a*h.b}</strong></p>`;}else if(h.type==='decompose'){const{a,b}=h;const aT=Math.floor(a/10)*10,aU=a%10,bT=Math.floor(b/10)*10,bU=b%10;html+=`<p style="white-space:pre-line">📦 פרק לעשרות:\n${a}=${aT}+${aU}\n${b}=${bT}+${bU}\nעשרות: ${aT+bT}\nאחדות: ${aU+bU}\nסה"כ: <strong style="color:var(--a3)">${a+b}</strong></p>`;}else if(h.type==='word'){const steps=h.steps||[];html+=`<p>"ביחד"→➕ | "נשארו"→➖ | "לכל אחד"→✖️ | "חלוקה"→➗</p>`;if(h.hint)html+=`<p style="margin-top:6px;color:var(--a2)">💡 ${h.hint}</p>`;if(steps.length){html+=`<p style="margin-top:8px;font-weight:700;color:var(--a4)">📋 שלבים:</p>`;steps.forEach(s=>html+=`<p>→ ${s}</p>`);}}else html+=`<p>${h.msg||'💡 חשוב טוב!'}</p>`;hc.innerHTML=html;hb.classList.add('on');document.getElementById('hintBtn').disabled=true;}

// ── Submit ──
function resetWrongAnswer(input) {
  input.value='';
  input.dispatchEvent(new Event('input'));
  schedulePracticeEffect('wrong',400,()=>input.classList.remove('bad'));
}

function hideFeedbackAfter(q,input,delay) {
  schedulePracticeEffect('feedback',delay,()=>{
    if(qs.done || qs.current!==q || !document.querySelector('#q-scr.on'))return;
    document.getElementById('fbBox').classList.remove('on');
    if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
  });
}

function submitAns() {
  const q = qs.current;
  if (!q || qs.done || qs.isExam) return;
  const ansInpEl = document.getElementById('ansInp');
  if (ansInpEl?.disabled) return;

  // ── Word questions: validate equation FIRST ──
  if (q.type === 'word') {
    const userAns = numericAnswer(ansInpEl.value,q.fraction);
    if (isNaN(userAns)) { showToast('✏️ הכנס מספר בתשובה הסופית!'); return; }
    const wordInp = document.getElementById('wordInp');

    const userA  = parseFloat(document.getElementById('exprNumA')?.value);
    const userB  = parseFloat(document.getElementById('exprNumB')?.value);
    const userOp = exprState.op;

    const eqResult = checkWordEquation(userA, userOp, userB, q);
    if (!qs.attempts) window.BrainActivity?.question(q);
    const inp = ansInpEl;

    if (eqResult === 'correct' && userAns === q.answer) {
      // ✅ Right equation AND right answer → full points
      inp.classList.add('ok'); inp.classList.remove('bad');
      document.getElementById('ad'+qs.attempts).classList.add('ok');
      const pts = Math.max(q.pts - (qs.hintUsed ? cfg.ptsHint : 0) - qs.attempts * 2, 1);
      addPts(pts); showPtsPop(pts); handleStreak(true);
      if(wordInp.value.trim())showWordFb(wordInp.value.trim(), q);
      else showFb('ok','🎉 נכון!',String(worksheetAnswerLabel(q)));
      recordHistory(q, userAns, true);
      spawnConf();
      endQ();

    } else if (eqResult === 'right-answer-wrong-equation') {
      // ❌ Right number but wrong equation → counts as wrong attempt, no points
      qs.attempts++;
      inp.classList.add('bad');
      document.getElementById('ad'+(qs.attempts-1)).classList.add('used');
      resetWrongAnswer(inp);
      handleStreak(false);
      addPts(-cfg.ptsWrong);

      const correctEq = q.validOps && q.validOps[0];
      const opNames = {'+':'חיבור', '-':'חיסור', '×':'כפל', '÷':'חילוק'};

      if (qs.attempts >= qs.attemptLimit) {
        const eqHint = correctEq
          ? `<br><br>💡 הפעולה הנכונה: <strong>${correctEq.a} ${correctEq.op} ${correctEq.b} = ${q.answer}</strong>`
          : '';
        showFb('bad', `❌ לא הצלחת`, `המספר ${q.answer} נכון — אבל המשוואה לא מתאימה לשאלה!${eqHint}<br><br>${q.steps?.map(s=>`→ ${s}`).join('<br>')||''}`);
        recordHistory(q, userAns, false);
        endQ();
      } else {
        const eqHint = correctEq
          ? `💡 רמז: הפעולה הנכונה היא <strong>${opNames[correctEq.op]||correctEq.op}</strong>`
          : '💡 חשוב שוב איזו פעולה מתאימה לשאלה';
        showFb('part', `⚠️ המספר נכון — אבל המשוואה שגויה!`, `${q.answer} נכון, אבל המשוואה שלך לא מתאימה לשאלה.<br>${eqHint}<br><br>נשארו ${qs.attemptLimit - qs.attempts} ניסיון/ות`);
        hideFeedbackAfter(q,inp,2800);
      }

    } else {
      // ❌ Fully wrong
      qs.attempts++;
      inp.classList.add('bad');
      document.getElementById('ad'+(qs.attempts-1)).classList.add('used');
      addPts(-cfg.ptsWrong);
      resetWrongAnswer(inp);
      handleStreak(false);

      if (qs.attempts >= qs.attemptLimit) {
        showFb('bad', '❌ הפעם לא...', buildExpl(q));
        recordHistory(q, userAns, false);
        endQ();
      } else {
        showFb('bad', `נסו שוב. ניסיונות שנשארו: ${qs.attemptLimit - qs.attempts}`, '');
        hideFeedbackAfter(q,inp,1600);
      }
    }
    return;
  }

  // ── All other question types: just check the number ──
  const userAns = numericAnswer(ansInpEl.value,q.fraction);
  if (isNaN(userAns)) { showToast(interfaceText(ansInpEl.dataset.instruction||'✏️ הכנס מספר!')); return; }
  if (!qs.attempts) window.BrainActivity?.question(q);
  const ok = userAns === q.answer;
  const inp = ansInpEl;
  if (ok) {
    inp.classList.add('ok'); inp.classList.remove('bad');
    document.getElementById('ad'+qs.attempts).classList.add('ok');
    const pts = Math.max(q.pts - (qs.hintUsed ? cfg.ptsHint : 0) - qs.attempts * 2, 1);
    addPts(pts); showPtsPop(pts); handleStreak(true);
    showFb('ok', `🎉 ${pick(['מדהים!','אלוף!','גאון!','נפלא!','💯'])}`, `${worksheetAnswerLabel(q)} — נכון מאוד!${q.explanation ? '<br>' + q.explanation : ''}`);
    recordHistory(q, userAns, true);
    spawnConf();
    endQ();
  } else {
    qs.attempts++;
    inp.classList.add('bad');
    document.getElementById('ad'+(qs.attempts-1)).classList.add('used');
    addPts(-cfg.ptsWrong);
    resetWrongAnswer(inp);
    handleStreak(false);
    if (qs.attempts >= qs.attemptLimit) {
      showFb('bad', '❌ הפעם לא...', buildExpl(q));
      recordHistory(q, userAns, false);
      endQ();
    } else {
      showFb('bad', `נסו שוב. ניסיונות שנשארו: ${qs.attemptLimit - qs.attempts}`, '');
      hideFeedbackAfter(q,inp,1600);
    }
  }
}

function showWordFb(writtenText, q) {
  // Sentence practice stays on this device. The numeric exercise was already checked.
  const numbers = writtenText.match(/[-−]?\d+(?:[.,]\d+)?/gu) || [];
  const includesAnswer = numbers.some(token => Number(token.replace('−','-').replace(',','.')) === q.answer);
  const tip = includesAnswer ? '✅ המשפט כולל את המספר הנכון' : `⚠️ כדאי לכלול את המספר ${q.answer} במשפט`;
  const example = profileText(q.exampleAnswer || String(q.answer));
  showFb('ok', `🎉 נכון! (${q.answer})`, `${tip}<br><br>🌟 דוגמה: "${example}"`);
}

function worksheetResponseLabel(q,value){
  if(!q.fullSet)return value;
  // A saved question may come from history. Escape its text before rendering.
  const label=document.createElement('bdi');
  label.dir='ltr';label.className='ap-response';
  label.textContent=cardAnswerText(q,value);
  return label.outerHTML;
}
function worksheetAnswerLabel(q){
  if(q.fullSet)return worksheetResponseLabel(q,q.answer);
  if(!Array.isArray(q.fraction)||!q.fraction.every(Number.isSafeInteger))return q.answer;
  const [numerator,denominator]=q.fraction;
  return denominator===1?numerator:fractionMarkup(numerator,denominator);
}
function buildExpl(q){if(q.fullSet||q.fraction)return `התשובה: ${worksheetAnswerLabel(q)}`;if(q.explanation)return `התשובה: <strong>${q.answer}</strong><br>${q.explanation}`;if(q.cat==='word'){let s=`התשובה: <strong>${q.answer}</strong>`;if(q.steps?.length)s+=`<br><br>${q.steps.map(st=>`→ ${st}`).join('<br>')}`;s+=`<br><br>🌟 "${q.exampleAnswer||q.answer}"`;return s;}if(q.cat==='mul'&&q.mulA!=null&&q.mulB!=null)return`התשובה: ${q.answer}<br>${q.mulA} × ${q.mulB} = ${q.answer}`;if(q.cat==='div'&&q.mulB!=null)return`התשובה: ${q.answer}<br>${q.mulB} × ${q.answer} = ${q.mulB*q.answer}`;return`התשובה: ${q.answer}`;}

function showFb(type,title,txt){
  const box = document.getElementById('fbBox');
  box.className = 'fb-box on fb-'+type;
  document.getElementById('fbTitle').textContent=title;
  document.getElementById('fbText').innerHTML=(txt||'').replace(/\n/g,'<br>');
  localizeSubtree(box);
}

function endQ() {
  if (qs.done) return;
  qs.done = true;
  const inp = document.getElementById('ansInp');
  if (inp) { inp.disabled = true; inp.blur(); }
  document.querySelector('#qCard .math-desk').inert=true;
  document.getElementById('shapeCanvas').inert=true;
  document.getElementById('qTxt').inert=true;
  document.querySelector('#qBtns .bsubmit').disabled = true;
  document.getElementById('qBtns').style.display = 'none';
  document.getElementById('nextBtns').style.display = 'flex';
  clearInterval(qs.hintInterval);
  qs.hintInterval = null;
  const last = qs.idx === qs.pool.length - 1;
  document.getElementById('moreBtn').style.display = last && !qs.isDaily ? 'inline-flex' : 'none';
  if (qs.isDaily && last) finishDaily();
}

function nextQ() {
  if (!qs.current || qs.isExam) return;
  if (qs.isDaily && (!qs.done || qs.dailyResult)) return;
  qs.idx++;
  if (qs.idx >= qs.pool.length) { genMore(); return; }
  loadQ(qs.pool[qs.idx]);
}
function skipQ() {
  if (!qs.current || qs.isExam || qs.isDaily || qs.done) return;
  addPts(-1);
  nextQ();
}
function genMore(){if(!qs.current || qs.isExam || qs.isDaily)return;const firstNew = qs.pool.length; qs.pool.push(...genPool(qs.cat,qs.diff,10,qs.pool,qs.isMistakes?undefined:qs.practiceGenerator)); qs.idx=firstNew; loadQ(qs.pool[qs.idx]);}
function exitToHome(){if(qs.hintInterval)clearInterval(qs.hintInterval);show('home');}

// ── Streak ──
function handleStreak(correct){if(correct){st.streak++;if(st.streak>st.maxStreak)st.maxStreak=st.streak;let bonus=0,msg='';if(st.streak===3){bonus=cfg.streakBonus3;msg=`🔥 רצף 3! +${bonus}`;}else if(st.streak===5){bonus=cfg.streakBonus5;msg=`⚡ רצף 5! +${bonus}`;}else if(st.streak===10||st.streak%10===0){bonus=cfg.streakBonus10;msg=`💥 רצף ${st.streak}!! +${bonus}`;}if(bonus>0){addPts(bonus);const sf=document.getElementById('strkFire');document.getElementById('sfVal').textContent=`🔥 ${st.streak}`;document.getElementById('sfLbl').textContent=msg;sf.classList.add('show');schedulePracticeEffect('streak',2000,()=>sf.classList.remove('show'));}const slEl=document.getElementById('streakLive');if(slEl)slEl.style.display='inline-flex';const spu=SPECIAL_USERS[(window._username||'').toLowerCase()];if(spu?.streakDisplay){if(slEl)slEl.innerHTML=spu.streakDisplay(st.streak);}else{const sc=document.getElementById('streakLiveCnt');if(sc)sc.textContent=st.streak;}}else{st.streak=0;document.getElementById('streakLive').style.display='none';}save();}

// ── Points & levels ──
function addPts(n) {
  st.score=Math.max(0,st.score+n);
  st.xp=Math.max(0,st.xp+n);
  const previous=st.level;
  // A large game reward can cross more than one threshold in a single save.
  while(st.level<LEVELS.length-1 && st.xp>=LEVELS[st.level].xp) {
    st.xp-=LEVELS[st.level].xp;
    st.level++;
  }
  save();
  if(st.level!==previous) showLvup();
  const el=document.getElementById('qScore');
  if(el) el.textContent=st.score;
}
function showPtsPop(n){const p=document.getElementById('ptsPop'),v=document.getElementById('ptsVal');v.textContent=(n>0?'+':'')+n;v.style.color=n>0?'var(--a2)':'var(--a1)';p.classList.add('on');schedulePracticeEffect('points',1300,()=>p.classList.remove('on'));}
function showLvup(){const lv=LEVELS[Math.min(st.level,LEVELS.length-1)];document.getElementById('lvupIcon').textContent=lv.e;document.getElementById('lvupTitle').textContent=`עלית לרמה ${st.level+1}! ${lv.e}`;document.getElementById('lvupSub').textContent=`עכשיו אתה: ${lv.n}! 🎉`;document.getElementById('lvupOv').classList.add('on');spawnConf(40);}
function closeLvup(){document.getElementById('lvupOv').classList.remove('on');}
function spawnConf(n=20){const cols=['#ffd32a','#ff4757','#2ed573','#1e90ff','#9b59b6','#ff6348','#ff9f43'];for(let i=0;i<n;i++){const p=document.createElement('div');p.className='cf-p';p.style.cssText=`left:${rnd(10,90)}vw;top:0;background:${pick(cols)};border-radius:${rnd(0,50)}%;width:${rnd(6,14)}px;height:${rnd(6,14)}px;animation-delay:${rnd(0,10)/10}s;`;document.body.appendChild(p);schedulePracticeEffect(p,2200,()=>p.remove());}}

// ── History ──
function recordHistory(q,userAns,correct){st.totalSolved++;if(correct)st.correctCount++;st.history.push({q:q.text,answer:q.answer,userAns,correct,cat:q.cat,diff:q.diff,ts:Date.now(),qObj:{...q,grade:q.grade||window.GRADE_CONFIG?.gradeId}});if(st.history.length>200)st.history.shift();save('answer');}

function openHistory() {
  if (window.BrainAssets?.defer('practice',()=>openHistory())) return;
  show('history-scr');filterHist('all');const total=st.history.length,ok=st.history.filter(h=>h.correct).length;document.getElementById('histStats').innerHTML=`<div style="background:var(--card);border-radius:13px;padding:12px;text-align:center;border:1px solid rgba(255,255,255,.07)"><div style="font-size:1.6rem;font-weight:900;color:var(--a2)">${total}</div><div style="font-size:.77rem;color:var(--txt2)">סה"כ</div></div><div style="background:var(--card);border-radius:13px;padding:12px;text-align:center;border:1px solid rgba(46,213,115,.2)"><div style="font-size:1.6rem;font-weight:900;color:var(--a3)">${ok}</div><div style="font-size:.77rem;color:var(--txt2)">נכון</div></div><div style="background:var(--card);border-radius:13px;padding:12px;text-align:center;border:1px solid rgba(255,71,87,.2)"><div style="font-size:1.6rem;font-weight:900;color:var(--a1)">${total-ok}</div><div style="font-size:.77rem;color:var(--txt2)">שגוי</div></div>`;}

function filterHist(type){['all','ok','bad'].forEach(t=>document.getElementById('hf'+t.charAt(0).toUpperCase()+t.slice(1)).style.background=t===type?'rgba(30,144,255,.2)':'rgba(255,255,255,.06)');renderHistory(type);}

function renderHistory(filter){const list=document.getElementById('histList');list.innerHTML='';const items=[...st.history].reverse().slice(0,50);const filtered=filter==='all'?items:items.filter(h=>filter==='ok'?h.correct:!h.correct);if(filtered.length===0){list.innerHTML='<div style="color:var(--txt2);text-align:center;padding:20px">אין פריטים להציג</div>';return;}const catNames={add:'חיבור',sub:'חיסור',mul:'כפל',div:'חילוק',word:'מילוליות',shapes:'גיאומטריה',fractions:'שברים'};filtered.forEach(h=>{const d=new Date(h.ts);const timeStr=`${d.getDate()}/${d.getMonth()+1} ${d.getHours()}:${d.getMinutes().toString().padStart(2,'0')}`;const el=document.createElement('div');el.className='hist-entry';el.innerHTML=`<div class="hist-icon">${h.correct?'✅':'❌'}</div><div class="hist-info"><div class="hist-q">${questionPrompt(h.qObj || {text:h.q,cat:h.cat})}</div><div class="hist-meta">${catNames[h.cat]||CAT_NAMES[h.cat]||h.cat} • ${h.diff==='easy'?'קל':h.diff==='medium'?'בינוני':'קשה'} • ${timeStr}</div>${!h.correct?`<div style="font-size:.78rem;color:var(--a1)">תשובה נכונה: ${worksheetAnswerLabel(h.qObj||h)}</div>`:''}</div><span class="hist-status ${h.correct?'hs-ok':'hs-bad'}">${h.correct?'✓':'✗'}</span>`;el.onclick=()=>retryFromHistory(h);list.appendChild(el);});}

function retryFromHistory(h){if(!h?.qObj || !st.history.includes(h))return;qs.practiceGenerator=undefined;qs.pool=[h.qObj];qs.idx=0;qs.isDaily=false;qs.isMistakes=false;qs.isExam=false;qs.cat=h.cat;qs.diff=h.diff;show('q-scr');loadQ(h.qObj);}

// ── Mistakes ──
function openMistakes() {
  if (window.BrainAssets?.defer('practice',()=>openMistakes())) return;
  show('mistakes-scr');const list=document.getElementById('mistakesList');list.innerHTML='';const mistakes=st.history.filter(h=>!h.correct&&h.qObj).slice(-20).reverse();document.getElementById('practiceMistakesBtn').style.display=mistakes.length>0?'block':'none';if(mistakes.length===0){list.innerHTML='<div style="color:var(--txt2);text-align:center;padding:24px">🌟 אין טעויות! כל הכבוד!</div>';return;}const catNames={add:'חיבור',sub:'חיסור',mul:'כפל',div:'חילוק',word:'מילוליות'};mistakes.forEach(h=>{const el=document.createElement('div');el.className='hist-entry';el.innerHTML=`<div class="hist-icon">🔄</div><div class="hist-info"><div class="hist-q">${questionPrompt(h.qObj || {text:h.q,cat:h.cat})}</div><div class="hist-meta">${catNames[h.cat]||CAT_NAMES[h.cat]||h.cat} • תשובה: <strong style="color:var(--a3)">${worksheetAnswerLabel(h.qObj||h)}</strong></div></div><button style="padding:6px 12px;background:rgba(255,159,67,.2);border:1px solid var(--streak);color:var(--streak);border-radius:8px;cursor:pointer;font-family:'Rubik',sans-serif;font-size:.8rem;white-space:nowrap;">תרגל</button>`;el.querySelector('button').onclick=(e)=>{e.stopPropagation();retryFromHistory(h);};list.appendChild(el);});}
function startMistakesPractice(){const mistakes=st.history.filter(h=>!h.correct&&h.qObj).slice(-20);if(mistakes.length===0){showToast('אין טעויות לתרגל!');return;}qs.pool=mistakes.map(h=>h.qObj);qs.idx=0;qs.isMistakes=true;qs.isDaily=false;qs.isExam=false;qs.cat=qs.pool[0].cat;qs.diff=qs.pool[0].diff;show('q-scr');loadQ(qs.pool[0]);}

// ── Daily ──
function startDaily() {
  if (window.BrainAssets?.defer('practice',()=>startDaily())) return;
  if (DailyStreak.status().done) {
    showToast('✅ ' + DailyStreak.words().complete);
    return;
  }
  const gc = window.GRADE_CONFIG;
  const available = (gc?.availableCategories || ['add','sub','mul']).filter(c => ['add','sub','mul'].includes(c));
  const cats = available.length ? available : gc?.availableCategories || ['add','sub'];
  qs.pool = Array.from({length:2}, () => genQ(pick(cats), gc?.gradeId === 'א' ? 'easy' : 'medium'));
  qs.idx = 0;
  qs.isDaily = true;
  qs.isMistakes = qs.isExam = false;
  qs.cat = qs.pool[0].cat;
  show('q-scr');
  loadQ(qs.pool[0]);
}

// Credit the last resolved answer, even if it was wrong. Reading feedback
// or returning home after midnight must never claim a second day.
function finishDaily() {
  if (!qs.isDaily || !qs.done || qs.idx !== qs.pool.length - 1 || qs.dailyResult) return;
  const now = new Date();
  const bonus = DailyStreak.record(now);
  qs.dailyResult = {...DailyStreak.status(now), bonus};
  if (bonus) addPts(20);
  DailyStreak.question(true, bonus);
  document.getElementById('dailyReturn').scrollIntoView({block:'nearest'});
}

// ── Exam ──
const EXAM_CATS = ALL_CATS.filter(cat => !cat.special).map(({id}) => ({id, n:CAT_NAMES[id], needs:LOCKED_TOPICS[id]}));

function openExamPre() {
  if (window.BrainAssets?.defer('practice',()=>openExamPre())) return;
  const gc=window.GRADE_CONFIG;
  const available=gc?.availableExamTopics||['add','sub','mul','word'];
  const g=document.getElementById('examTopicsGrid');
  g.innerHTML='';
  available.map(id => EXAM_CATS.find(cat => cat.id === id)).filter(Boolean).forEach(cat=>{
    const locked=cat.needs&&!st.learnedTopics.includes(cat.needs);
    const sel=st.examTopics.includes(cat.id);
    const b=document.createElement('button');
    b.className='etopic-btn'+(sel&&!locked?' sel':'')+(locked?' locked':'');
    b.textContent=cat.n+(locked?' 🔒':'');
    b.disabled=locked;
    b.onclick=()=>{if(locked || !b.isConnected)return;const i=st.examTopics.indexOf(cat.id);if(i>=0)st.examTopics.splice(i,1);else st.examTopics.push(cat.id);save();openExamPre();};
    g.appendChild(b);
  });
  ['easy','medium','hard','mix'].forEach(d=>{const btn=document.getElementById('exD'+{easy:'e',medium:'m',hard:'h',mix:'x'}[d]);if(btn)btn.style.opacity=st.examDiff===d?1:.4;});
  document.getElementById('examPreInfo').textContent=`נושאים: ${st.examTopics.length} | 10 שאלות | ניסיון אחד בלבד`;
  show('exam-pre-scr');
}

function setExamDiff(d){st.examDiff=d;save();openExamPre();}

function startExam(){
  if(st.examTopics.length===0){showToast('בחר לפחות נושא אחד!');return;}
  qs.isExam=true;qs.isDaily=false;qs.isMistakes=false;
  qs.examPool=[];
  for(let i=0;i<10;i++){
    const cat=pick(st.examTopics);
    const diff=st.examDiff==='mix'?pick(['easy','medium','hard']):st.examDiff;
    qs.examPool.push(genVariedQ(cat,diff,qs.examPool));
  }
  qs.examIdx=0;
  qs.examScore=0;
  qs.examSecs=600;
  qs.examAnswers=[];  // [{q, userAns, correct}]
  show('exam-scr');
  document.getElementById('examResults').style.display='none';
  document.getElementById('examQArea').style.display='block';
  loadExamQ();
  startExamTimer();
}

function loadExamQ(){
  if(qs.examIdx>=qs.examPool.length){finishExam();return;}
  const q=qs.examPool[qs.examIdx];
  qs.current=q;qs.done=false;
  const isLast=qs.examIdx===qs.examPool.length-1;
  document.getElementById('examProg').textContent=`שאלה ${qs.examIdx+1}/10`;
  document.getElementById('examBar').style.width=((qs.examIdx+1)/10*100)+'%';
  const diffLabel=q.diff==='easy'?'🌱 קל':q.diff==='medium'?'⚡ בינוני':'🔥 קשה';
  const diffCls=q.diff==='easy'?'easy':q.diff==='medium'?'med':'hard';
  const area=document.getElementById('examQArea');
  area.innerHTML=`
    <div class="gcard exam-question" data-topic="${q.cat}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <span class="lbadge ${diffCls}">${diffLabel}</span>
        <span style="color:var(--txt2);font-size:.78rem">${qs.examIdx+1} / 10</span>
      </div>
      <div style="font-size:.78rem;color:var(--a6);text-align:center;margin-bottom:5px">${q.label||''}</div>
      <div class="qtxt ${q.dir==='ltr'?'is-equation':''}" dir="${q.dir||'auto'}">${questionPrompt(q,{playing:true})}</div>
      <div class="question-visual" id="examVisual" hidden></div>
      ${q.showMul&&!arithmeticPictureData(q)?'<div id="emv" style="margin-bottom:10px"></div>':''}
      <div style="background:rgba(255,71,87,.07);border:1.5px solid rgba(255,71,87,.28);border-radius:12px;padding:8px 14px;margin-bottom:16px;font-size:.8rem;color:#ff8090;text-align:center;font-weight:600">
        ⚠️ ניסיון אחד בלבד — חשוב לפני שאתה מגיש!
      </div>
      <div class="ans-row ${usesTriangle(q)?'triangle-answer':''}">
        <input type="${q.fraction?'text':'number'}" step="any" id="eInp" class="ans-inp" placeholder="${q.fraction?'▲/▲':'?'}" onkeydown="if(event.key==='Enter')submitExamAns()">
        <div class="ans-eq">${usesTriangle(q)?'▲ =':'='}</div>
      </div>
      <div class="fb-box" id="eFb"></div>
      <div class="qbtns" id="eBtns">
        <button class="qbtn bsubmit" onclick="submitExamAns()">✅ הגש תשובה</button>
      </div>
      <div class="qbtns" id="eNext" style="display:none">
        <button class="qbtn bnext" onclick="nextExamQ()">${isLast?'🏁 סיים וראה תוצאות':'➡️ שאלה הבאה'}</button>
      </div>
    </div>`;
  mountQuestionVisual(document.getElementById('examVisual'), q);
  if(q.showMul){
    const emv=document.getElementById('emv');
    if(emv){let h='<div class="mulvis-row">';for(let i=0;i<Math.min(q.mulA,6);i++){h+='<div class="mg">';for(let j=0;j<Math.min(q.mulB,8);j++)h+=`<div class="mi">${q.mulEmoji}</div>`;h+='</div>';}h+='</div>';emv.innerHTML=h;}
  }
  mountMathDesk(q,area.querySelector('.qtxt'),document.getElementById('examVisual'),document.getElementById('eInp'));
}

function submitExamAns(){
  const q=qs.current;
  if(!qs.isExam || !q || qs.done)return;
  const inp=document.getElementById('eInp');
  if(inp?.disabled)return;
  const ua=numericAnswer(inp.value,q.fraction);
  if(isNaN(ua)){showToast(interfaceText(inp.dataset.instruction||'✏️ הכנס מספר!'));return;}
  const ok=ua===q.answer;
  qs.done=true;
  window.BrainActivity?.question(q);
  qs.examAnswers.push({q,userAns:ua,correct:ok});
  recordHistory(q,ua,ok);
  if(inp){inp.disabled=true;inp.blur();}
  inp.closest('.exam-question').querySelector('.math-desk').inert=true;
  document.getElementById('examVisual').inert=true;
  inp.closest('.exam-question').querySelector('.qtxt').inert=true;
  if(ok){
    qs.examScore+=q.pts;
    inp.classList.add('ok');
    const fb=document.getElementById('eFb');
    fb.className='fb-box on fb-ok';
    fb.innerHTML='<div class="fb-title">🎉 נכון!</div>';
  } else {
    inp.classList.add('bad');
    const fb=document.getElementById('eFb');
    fb.className='fb-box on fb-bad';
    fb.innerHTML=`<div class="fb-title">❌ לא נכון</div><div>הגשת: <strong style="color:#ff8090">${worksheetResponseLabel(q,ua)}</strong> &nbsp;|&nbsp; נכון: <strong style="color:#68ffaa">${worksheetAnswerLabel(q)}</strong></div>`;
  }
  localizeSubtree(document.getElementById('eFb'));
  document.getElementById('eBtns').style.display='none';
  document.getElementById('eNext').style.display='flex';
}

function nextExamQ(){if(!qs.isExam || !qs.done)return;qs.examIdx++;loadExamQ();}

function startExamTimer(){
  function render(){
    const m=Math.floor(qs.examSecs/60),s=qs.examSecs%60;
    document.getElementById('examTmr').textContent=`⏱️ ${m}:${s.toString().padStart(2,'0')}`;
  }
  clearInterval(qs.examTimer);
  render();
  const timer=setInterval(()=>{
    if(qs.examTimer!==timer || !qs.isExam)return;
    qs.examSecs--;
    render();
    if(qs.examSecs<=0)finishExam();
  },1000);
  qs.examTimer=timer;
}

function finishExam(){
  if(!qs.isExam)return;
  clearInterval(qs.examTimer);
  qs.examTimer=null;
  qs.isExam=false;
  qs.done=true;
  qs.current=null;

  const answers=qs.examAnswers||[];
  const correct=answers.filter(a=>a.correct).length;
  const wrong=answers.length-correct;
  const total=qs.examPool.reduce((s,q)=>s+q.pts,0);
  const pct=answers.length?Math.round(correct/answers.length*100):0;

  // Numeric grade (Israeli scale 0-100)
  const numericGrade = Math.round(pct);
  let grade,gradeColor,gradeEmoji,msg;
  if(pct>=95){grade=numericGrade;gradeColor='#68ffaa';gradeEmoji='🏆';msg='מדהים! גאון מתמטיקה!';}
  else if(pct>=85){grade=numericGrade;gradeColor='#2ed573';gradeEmoji='🌟';msg='מצוין מאוד! עבודה יפה!';}
  else if(pct>=75){grade=numericGrade;gradeColor='#a8e063';gradeEmoji='⭐';msg='טוב מאוד! כמעט מושלם!';}
  else if(pct>=65){grade=numericGrade;gradeColor='#ffd32a';gradeEmoji='⚡';msg='טוב! עוד קצת ותהיה מושלם!';}
  else if(pct>=55){grade=numericGrade;gradeColor='#ff9f43';gradeEmoji='📚';msg='עוד קצת תרגול ותשתפר!';}
  else{grade=numericGrade;gradeColor='#ff6348';gradeEmoji='💪';msg='אל תתייאש — תרגל ונסה שוב!';}

  addPts(Math.round(qs.examScore/10));

  const catNames={add:'חיבור',sub:'חיסור',mul:'כפל',div:'חילוק',word:'מילוליות',shapes:'גיאומטריה',fractions:'שברים',measurement:'מדידה',data:'נתונים',decimals:'עשרוניים',percent:'אחוזים',negatives:'שליליים',ratio:'יחס'};

  const breakdown=answers.map((a,i)=>{
    const ok=a.correct;
    return `<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:${ok?'rgba(46,213,115,.08)':'rgba(255,71,87,.08)'};border:1px solid ${ok?'rgba(46,213,115,.22)':'rgba(255,71,87,.22)'};border-radius:12px;margin-bottom:7px">
      <span style="font-size:1.3rem;flex-shrink:0">${ok?'✅':'❌'}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:.85rem;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i+1}. ${questionPrompt(a.q,{inline:true})}</div>
        <div style="font-size:.72rem;color:var(--txt2);margin-top:1px">${catNames[a.q.cat]||a.q.cat} · ${a.q.diff==='easy'?'קל':a.q.diff==='medium'?'בינוני':'קשה'}</div>
        ${!ok?`<div style="font-size:.78rem;margin-top:3px">הגשת <strong style="color:#ff8090">${worksheetResponseLabel(a.q,a.userAns)}</strong> · נכון: <strong style="color:#68ffaa">${worksheetAnswerLabel(a.q)}</strong></div>`:''}
      </div>
      <span style="font-weight:800;font-size:.85rem;color:${ok?'#68ffaa':'#ff8090'};flex-shrink:0">${ok?'+'+a.q.pts:'0'}</span>
    </div>`;
  }).join('');

  document.getElementById('examQArea').style.display='none';
  const r=document.getElementById('examResults');
  r.style.display='block';
  r.innerHTML=`<div class="gcard">
    <div style="text-align:center;padding:18px 0 22px">
      <div style="font-size:4rem;margin-bottom:6px">${gradeEmoji}</div>
      <div style="font-family:'Fredoka',sans-serif;font-size:3.5rem;font-weight:700;color:${gradeColor};line-height:1">${grade}</div>
      <div style="font-size:1rem;color:#fff;margin:8px 0 3px;font-weight:600">${msg}</div>
      <div style="font-size:.85rem;color:var(--txt2)">${correct} מתוך ${answers.length} נכון · ${qs.examScore} נקודות</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:20px">
      <div style="background:rgba(46,213,115,.1);border:1.5px solid rgba(46,213,115,.3);border-radius:14px;padding:13px;text-align:center">
        <div style="font-size:2rem;font-weight:900;color:#68ffaa">${correct}</div>
        <div style="font-size:.72rem;color:var(--txt2);margin-top:2px">✅ נכון</div>
      </div>
      <div style="background:rgba(255,71,87,.1);border:1.5px solid rgba(255,71,87,.3);border-radius:14px;padding:13px;text-align:center">
        <div style="font-size:2rem;font-weight:900;color:#ff8090">${wrong}</div>
        <div style="font-size:.72rem;color:var(--txt2);margin-top:2px">❌ שגוי</div>
      </div>
      <div style="background:rgba(255,211,42,.1);border:1.5px solid rgba(255,211,42,.3);border-radius:14px;padding:13px;text-align:center">
        <div style="font-size:2rem;font-weight:900;color:#ffd32a">${pct}%</div>
        <div style="font-size:.72rem;color:var(--txt2);margin-top:2px">📊 ציון</div>
      </div>
    </div>
    <div style="background:rgba(255,255,255,.08);border-radius:99px;height:10px;overflow:hidden;margin-bottom:22px">
      <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,${gradeColor},#ffd32a);border-radius:99px"></div>
    </div>
    <div style="font-family:'Fredoka',sans-serif;font-size:1rem;color:var(--a4);margin-bottom:10px">📋 פירוט השאלות</div>
    <div style="max-height:360px;overflow-y:auto;margin-bottom:18px">${breakdown}</div>
    ${wrong>0?`<button onclick="practiceExamMistakes()" style="width:100%;padding:14px;background:linear-gradient(135deg,rgba(255,159,67,.18),rgba(255,99,72,.18));border:2px solid var(--streak);color:var(--streak);border-radius:14px;font-family:'Fredoka',sans-serif;font-size:1rem;font-weight:700;cursor:pointer;margin-bottom:10px;transition:transform .2s">🔄 תרגל את הטעויות (${wrong} שאלות)</button>`:`<div style="background:rgba(46,213,115,.1);border:1.5px solid rgba(46,213,115,.3);border-radius:14px;padding:12px;text-align:center;margin-bottom:10px;color:#68ffaa;font-weight:700">🎉 מושלם! אפס טעויות!</div>`}
    <button onclick="startExam()" style="width:100%;padding:12px;background:linear-gradient(135deg,var(--a4),var(--a5));border:none;color:#fff;border-radius:14px;font-family:'Fredoka',sans-serif;font-size:.95rem;font-weight:700;cursor:pointer;margin-bottom:8px;transition:transform .2s">🔁 מבחן חדש</button>
    <button onclick="show('home')" style="width:100%;padding:11px;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.14);color:var(--txt2);border-radius:14px;font-family:'Fredoka',sans-serif;font-size:.9rem;cursor:pointer">🏠 חזרה לבית</button>
  </div>`;
  if(pct>=75)spawnConf(30);
}

function practiceExamMistakes(){
  const mistakes=(qs.examAnswers||[]).filter(a=>!a.correct).map(a=>a.q);
  if(!mistakes.length){showToast('אין טעויות לתרגל! 🎉');return;}
  qs.pool=mistakes;qs.idx=0;
  qs.isMistakes=true;qs.isDaily=false;qs.isExam=false;
  qs.cat=qs.pool[0].cat;qs.diff=qs.pool[0].diff;
  show('q-scr');loadQ(qs.pool[0]);
}


// ── Expose to ES module (firebase.js) ──
window.loadGradeConfig = loadGradeConfig;
