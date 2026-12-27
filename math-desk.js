// The same numeric grading field backs both plain and hands-on questions.
const deskText={
  ten:'אסימונים|Counters|Фишки|قطع العدّ|Jetons|Фішки',
  clear:'ניקוי הלוח|Clear board|Очистить поле|مسح اللوحة|Effacer|Очистити поле',
  correct:'נכון|Correct|Верно|صحيح|Vrai|Правильно',
  wrong:'שגוי|Incorrect|Неверно|خطأ|Faux|Неправильно',
};
for(const [key,line] of Object.entries(deskText)){
  const [he,...rest]=line.split('|');
  if((uiTranslations.get(he)?.length||0)<rest.length)uiTranslations.set(he,rest);
  deskText[key]=he;
}

function appendChoicePreview(host,q){
  if(q.unitChoices || q.clockStart || solvesForX(q) || !q.choices || q.choices.every(n=>q.text.includes(String(n))))return;
  const line=document.createElement('bdi');
  line.dir='ltr';line.className='desk-preview';line.textContent=q.choices.join('  ·  ');
  host.append(line);
}

function deskAnswers(q){
  // Show only alternatives already specified in the problem. Free responses
  // stay open-ended in practice and in tests.
  if(q.workedCheck)return [1,0];
  if(q.choices)return q.choices;
  const id=q.variantKey||'';
  if(/:pair:(match|greater)$|:(compareFractions|compareEstimate|fractionBenchmark|transform|congruent)$/.test(id))return [1,2];
  if(/:(triangleType|pairLines|rightAngles|classifyAngle|height|sign)$/.test(id))return [1,2,3];
  if(/^place:(largest|even)$/.test(id))return [...new Set((q.text.match(/\d+/g)||[]).map(Number))];
  return [];
}
function solvesForX(q){
  return q.cat==='equations' && !q.workedCheck && q.visual?.kind!=='worksheetPair' &&
    q.text.includes('x') && q.text.includes('=');
}

function mountMathDesk(q,prompt,visual,input){
  visual.parentElement.querySelector(':scope > .math-desk')?.remove();
  const host=document.createElement('div');
  host.className='math-desk';
  visual.after(host);
  const mode=AnswerPlay.plan(q),interactive=mode!=='number';
  const grade=q.grade||window.GRADE_CONFIG?.gradeId;
  input.oninput=null;
  delete input.dataset.instruction;
  input.dir='ltr';
  const signed=grade==='ז' && /^(negatives|algebra|equations|coordinates|powers|transforms|graphs)$/.test(q.cat);
  // Some phone number keypads omit the minus key.
  if(signed && !interactive)input.type='text';
  input.inputMode=q.fraction||signed?'text':'decimal';
  const field=input.closest('.ans-row');
  const solve=solvesForX(q);
  const label=solve?'x =':usesTriangle(q)?'▲ =':'=';
  input.setAttribute('aria-label',solve?'x':interfaceText('תשובה'));
  // Never show a second answer control beneath the selected activity.
  if(field){
    field.classList.toggle('desk-hidden',interactive);
    field.classList.toggle('solve-x',solve);
    field.querySelector('.ans-eq').textContent=label;
  }else{
    input.classList.toggle('desk-hidden',interactive);
    const caption=input.labels?.[0];
    if(caption){
      caption.classList.toggle('desk-hidden',interactive);
      if(solve){caption.dir='ltr';caption.textContent=label;}
    }
  }
  if(mode==='clock'||(solve && q.visual?.kind==='algebra')){
    // The new clock replaces its static preview. An explicit x equation
    // already appears in full above the input, so omit its duplicate model.
    visual.replaceChildren();visual.hidden=true;
  }
  if(!interactive){
    AnswerPlay.wordChips(q,input);
    if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
    const pressed=(b,active)=>b.setAttribute('aria-pressed',String(active));
    // Counting dots can be marked one at a time. Crossed-out dots stay fixed.
    const dots=visual.querySelectorAll('circle[data-counter]');
    if(dots.length){
      dots[0].ownerSVGElement.setAttribute('role','group');
      dots.forEach((dot,i)=>{
        dot.setAttribute('role','button');dot.setAttribute('tabindex','0');
        dot.setAttribute('aria-label',interfaceText(deskText.ten)+' '+(i+1));
        pressed(dot,false);
        const mark=()=>pressed(dot,dot.getAttribute('aria-pressed')!=='true');
        dot.onclick=mark;
        dot.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();mark();}};
      });
    }
    return;
  }
  // Lists are part of the saved question. Drop an exact duplicate when the
  // learner already has these same values on cards, keeping other data intact.
  const order=q.orderCards, digits=q.variantKey==='place:makeNumber';
  const cards=order?.values||(digits?(q.text.match(/\d/g)||[]).map(Number):mode==='choice'?deskAnswers(q):null);
  const rows=q.wirePairs?[q.wirePairs.right,q.wirePairs.left]:[cards];
  for(const row of rows){
    if(!row)continue;
    for(const copy of prompt.querySelectorAll('.question-language')){
      const list=copy.lastElementChild;
      if(!list?.matches('.math-token')||!/[·•]/.test(list.textContent))continue;
      const values=list.textContent.split(/[·•]/).map(s=>Number(s.trim().replace('−','-').replace(/°$/,'')));
      if(values.length===row.length && values.every(n=>row.includes(n)) && row.every(n=>values.includes(n))){
        list.remove();
        copy.querySelector('br:last-child')?.remove();
      }
    }
  }

  AnswerPlay.mount(mode,q,input,host,visual,prompt);
}
