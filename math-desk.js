// One local workspace per question. No drawing data or working steps are saved.
const deskText={
  ten:'אסימונים|Counters|Фишки|قطع العدّ|Jetons|Фішки',
  grid:'לוח משבצות|Tile grid|Сетка|شبكة مربعات|Quadrillage|Сітка',
  line:'ישר המספרים|Number line|Числовая прямая|خط الأعداد|Droite graduée|Числова пряма',
  fraction:'פסי שברים|Fraction strips|Полоски дробей|شرائط الكسور|Bandes de fractions|Смужки дробів',
  sketch:'טיוטה|Sketch|Черновик|مسوّدة|Brouillon|Чернетка',
  mark:'סימון נתון|Highlight a clue|Выделить данные|تمييز معطى|Surligner un indice|Виділити дані',
  undo:'ביטול פעולה|Undo|Отменить|تراجع|Annuler|Скасувати',
  clear:'ניקוי הלוח|Clear board|Очистить поле|مسح اللوحة|Effacer|Очистити поле',
  use:'העברה לתשובה|Use as answer|Ввести как ответ|استخدم كإجابة|Saisir la réponse|Ввести як відповідь',
  parts:'מספר החלקים|Equal parts|Равные части|أجزاء متساوية|Parts égales|Рівні частини',
  drawHere:'ציירו או כתבו כאן|Draw or write here|Нарисуй или напиши здесь|ارسم أو اكتب هنا|Dessine ou écris ici|Малюй або пиши тут',
  order:'סדרו מהקטן לגדול בלחיצה על הכרטיסים. המשבצת המסומנת היא התשובה.|Tap the cards from smallest to largest. The marked spot gives your answer.|Нажимай по возрастанию. Число в отмеченной ячейке станет ответом.|اضغط على البطاقات من الأصغر إلى الأكبر. الخانة المحددة تعطي إجابتك.|Touche les cartes dans l’ordre croissant. La case marquée donne ta réponse.|Натискай від найменшого до найбільшого. Число в позначеній клітинці стане відповіддю.',
  correct:'נכון|Correct|Верно|صحيح|Vrai|Правильно',
  wrong:'שגוי|Incorrect|Неверно|خطأ|Faux|Неправильно',
  choices:'בחירת תשובה|Choose an answer|Выбери ответ|اختر إجابة|Choisis une réponse|Вибери відповідь',
  digits:'הרכיבו מספר בלחיצה על הספרות.|Tap the digits to build a number.|Нажимай на цифры, чтобы составить число.|اضغط على الأرقام لتكوين عدد.|Touche les chiffres pour former un nombre.|Натискай на цифри, щоб утворити число.'
};
for(const [key,line] of Object.entries(deskText)){
  const [he,...rest]=line.split('|');
  if((uiTranslations.get(he)?.length||0)<rest.length)uiTranslations.set(he,rest);
  deskText[key]=he;
}

function appendChoicePreview(host,q){
  if(!q.choices || q.choices.every(n=>q.text.includes(String(n))))return;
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

function deskBoard(q,grade){
  if(q.board)return q.board;
  if(q.fraction||/^(fractions.*|ratio|decimals|percent|probability)$/.test(q.cat))return 'fraction';
  if(/^(area|volume|circle|shapes|pythagoras|transforms|angles|data|mul|div|graphs|coordinates)$/.test(q.cat))return 'grid';
  return grade==='א'||grade==='ב' && ['word','add','sub'].includes(q.cat)?'ten':'line';
}

function mountMathDesk(q,prompt,visual,input){
  visual.parentElement.querySelector(':scope > .math-desk')?.remove();
  const grade=q.grade||window.GRADE_CONFIG?.gradeId;
  const node=(tag,cls,text)=>{
    const item=document.createElement(tag);
    if(cls)item.className=cls;
    if(text!=null)item.textContent=text;
    return item;
  };
  const button=(text,act,cls='')=>{
    const b=node('button',cls,text);b.type='button';b.onclick=act;return b;
  };
  const pressed=(b,active)=>b.setAttribute('aria-pressed',String(active));
  const host=node('div','math-desk');
  visual.after(host);
  const enter=value=>{
    if(input.disabled)return;
    input.value=String(value);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  input.setAttribute('aria-label',interfaceText('תשובה'));
  input.dir='ltr';
  // Decimal keypads on some phones have no minus key.
  const signed=grade==='ז' && /^(negatives|algebra|equations|coordinates|powers|transforms|graphs)$/.test(q.cat);
  input.inputMode=q.fraction||signed?'text':'decimal';
  input.oninput=null;

  // Let the learner mark the important numbers in a long prompt, including
  // fractions. Keep the operator and the negative sign with their number.
  for(const token of prompt.querySelectorAll('.math-token,.math-fraction')){
    if(token.querySelector('.math-token,.math-fraction') || !/\d/.test(token.textContent))continue;
    token.tabIndex=0;token.setAttribute('role','button');
    token.classList.add('desk-given');
    token.title=interfaceText(deskText.mark,token.closest("[data-language]")?.dataset.language);pressed(token,false);
    token.onclick=()=>pressed(token,token.getAttribute('aria-pressed')!=='true');
    token.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();token.click();}};
  }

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

  const answers=deskAnswers(q);
  // Lists are part of the saved question. Drop an exact duplicate when the
  // learner already has these same values on cards, keeping other data intact.
  const order=q.orderCards, digits=q.variantKey==='place:makeNumber';
  const cards=order?.values||(digits?(q.text.match(/\d/g)||[]).map(Number):q.choices);
  const degrees=q.variantKey?.endsWith(':lab-angle-size');
  if(cards){
    for(const copy of prompt.querySelectorAll('.question-language')){
      const list=copy.lastElementChild;
      if(!list?.matches('.math-token')||!/[·•]/.test(list.textContent))continue;
      const values=list.textContent.split(/[·•]/).map(s=>Number(s.trim().replace('−','-').replace(/°$/,'')));
      if(values.length===cards.length && values.every(n=>cards.includes(n)) && cards.every(n=>values.includes(n))){
        list.remove();
        copy.querySelector('br:last-child')?.remove();
      }
    }
  }
  if(answers.length){
    const row=node('div','desk-answers');
    row.setAttribute('role','group');row.setAttribute('aria-label',deskText.choices);
    row.dir='ltr';
    for(const n of answers){
      const label=q.workedCheck?(n?deskText.correct:deskText.wrong):null;
      const sign=q.variantKey==='place:sign'?['<','=','>'][n-1]:'';
      const card=button(null,()=>enter(n),'desk-option');
      card.append(node('bdi','',degrees?n+'°':n));
      if(label||sign)card.append(node('span','',label||sign));
      pressed(card,false);row.append(card);
    }
    input.oninput=()=>[...row.children].forEach((b,i)=>pressed(b,input.value!==''&&Number(input.value)===answers[i]));
    host.append(row);
  }

  if(order||digits){
    const values=cards;
    const tray=node('div','desk-sort'),bank=node('div','desk-bank'),slots=node('div','desk-slots');
    bank.dir=slots.dir='ltr';
    const placed=values.map(()=>null);
    const reset=button('↺',()=>{placed.fill(null);sync();},'desk-reset');
    reset.setAttribute('aria-label',deskText.clear);
    const help=node('div','desk-caption');
    help.append(node('span','',digits?deskText.digits:deskText.order),reset);
    tray.append(help,bank,slots);host.append(tray);
    const slotText=i=>order?.slot===i?'?':'·';
    function sync(){
      placed.forEach((index,i)=>{
        const cell=slots.children[i];
        cell.textContent=index==null?slotText(i):values[index];
        cell.disabled=index==null;
        bank.children[i].disabled=placed.includes(i);
      });
      const complete=!placed.includes(null);
      const value=digits ? placed.map(i=>values[i]).join('') : values[placed[order.slot]];
      enter(complete?value:'');
    }
    values.forEach((val,i)=>{
      const card=button(val,()=>{
        if(input.disabled)return;
        placed[placed.indexOf(null)]=i;sync();
      });
      bank.append(card);
      const slot=button(slotText(i),()=>{
        if(input.disabled)return;
        placed[i]=null;sync();
      });
      if(order?.slot===i)slot.classList.add('desk-target');
      slot.disabled=true;slots.append(slot);
    });
    input.oninput=()=>{
      if(!input.value && !placed.includes(null)){placed.fill(null);sync();}
    };
  }

  const bar=node('div','desk-tools'),panel=node('div','desk-panel');
  panel.hidden=true;host.append(bar,panel);
  const board=deskBoard(q,grade);
  const icons={
    sketch:'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3 M12 20h8',
    grid:'M3 3h18v18H3z M3 9h18M3 15h18M9 3v18M15 3v18',
    fraction:'M12 3a9 9 0 1 0 9 9h-9z M15 2v7h7a9 9 0 0 0-7-7z',
    line:'M2 12h20M5 7v10M12 9v6M19 7v10',
    ten:'M4 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0'
  };
  for(const kind of [board,'sketch']){
    const tool=button('',()=>{
      const open=tool.getAttribute('aria-expanded')!=='true';
      for(const b of bar.children)b.setAttribute('aria-expanded',String(open&&b===tool));
      panel.hidden=!open;
      if(!open)return;
      for(const child of panel.children)child.hidden=child.dataset.kind!==kind;
      if(panel.querySelector('[data-kind="'+kind+'"]'))return;
      const work=node('div','desk-work');work.dataset.kind=kind;panel.append(work);
      const footer=node('div','desk-footer');
      const readout=node('bdi','desk-output');readout.dir='ltr';readout.setAttribute('aria-live','polite');
      if(kind==='sketch')sketch(work,footer);
      else if(kind==='line')line(work,footer,readout);
      else if(kind==='fraction')fractions(work);
      else tiles(work,footer,readout,kind==='ten');
      work.append(footer);
    },'desk-tool');
    tool.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[kind]+'"/></svg>';
    tool.append(node('span','',deskText[kind]));
    tool.setAttribute('aria-expanded','false');bar.append(tool);
  }

  if(!host.querySelector('.desk-answers,.desk-sort') && matchMedia('(pointer:fine)').matches){
    input.focus({preventScroll:true});
  }

  function tiles(work,footer,out,ten){
    const grid=node('div','desk-grid'+(ten?' desk-ten':''));
    grid.dir='ltr';
    const clear=button(deskText.clear,()=>{for(const b of grid.children)pressed(b,false);out.textContent=0;});
    const use=button(deskText.use,()=>enter(out.textContent),'desk-use');
    for(let i=0;i<(ten?20:60);i++){
      const cell=button('',()=>{
        pressed(cell,cell.getAttribute('aria-pressed')!=='true');
        out.textContent=grid.querySelectorAll('[aria-pressed=true]').length;
      });
      cell.setAttribute('aria-label',String(i+1));
      pressed(cell,false);grid.append(cell);
    }
    out.textContent=0;
    work.append(grid);footer.append(clear,out,use);
  }


  function line(work,footer,out){
    // A sliding window, deliberately independent of the expected answer.
    const signed=grade==='ז'||/−\d|-\d/.test(q.text);
    const range=node('input','desk-range');
    range.type='range';range.min=0;range.max=10;range.step=1;
    range.setAttribute('aria-label',deskText.line);
    const track=node('div','desk-track');track.dir='ltr';
    const ticks=node('div','desk-ticks');
    const jumps=node('div','desk-jumps');jumps.dir='ltr';
    const decimals=q.cat==='decimals';
    let unit=decimals?0.1:1,base=signed?-5:0,pos=signed?5:0;
    const value=i=>Number(((base+i)*unit).toFixed(3));
    const back=button('−10',()=>shift(-10)),next=button('+10',()=>shift(10));
    const use=button(deskText.use,()=>enter(value(pos)),'desk-use');
    function shift(n){
      base+=n;
      if(!signed)base=Math.max(0,base);
      render();
    }
    function render(){
      range.value=pos;out.textContent=value(pos);
      range.setAttribute('aria-valuetext',out.textContent);
      ticks.replaceChildren();
      for(let i=0;i<=10;i++){
        const tick=node('span',i===pos?'is-here':'',i%2===0?value(i):'');
        ticks.append(tick);
      }
      back.disabled=!signed&&base===0;
      next.disabled=value(10)>=1000000;
      back.textContent='−'+Number((10*unit).toFixed(2));
      next.textContent='+'+Number((10*unit).toFixed(2));
    }
    range.oninput=()=>{pos=Number(range.value);render();};
    const steps=decimals?[0.01,0.1,1]:grade==='א'?[1]:grade==='ב'?[1,10]:[1,10,100];
    if(steps.length>1){
      for(const step of steps){
        const choice=button('×'+step,()=>{
          for(const b of jumps.children)pressed(b,b===choice);
          unit=step;base=signed?-5:0;render();
        });
        pressed(choice,unit===step);jumps.append(choice);
      }
      work.append(jumps);
    }
    track.append(range,ticks);work.append(track);
    const arrows=node('div','desk-shift');arrows.dir='ltr';arrows.append(back,next);
    footer.append(arrows,out,use);render();
  }

  function fractions(work){
    // Two independent bars let a child compare unlike denominators.
    for(const start of [2,4]){
      let count=0,parts=start;
      const strip=node('div','desk-strip'),cells=node('div','desk-pieces'),value=node('bdi','desk-output');
      strip.dir='ltr';value.setAttribute('aria-live','polite');
      const minus=button('−',()=>{parts--;draw();});
      const plus=button('+',()=>{parts++;draw();});
      minus.setAttribute('aria-label',deskText.parts+' −');plus.setAttribute('aria-label',deskText.parts+' +');
      function draw(){
        count=Math.min(count,parts);minus.disabled=parts===2;plus.disabled=parts===12;
        const update=()=>{
          value.textContent=count+'/'+parts;
          [...cells.children].forEach((c,i)=>pressed(c,i<count));
        };
        cells.replaceChildren();
        for(let i=1;i<=parts;i++){
          const cell=button('',()=>{count=i===count?0:i;update();});
          cell.setAttribute('aria-label',i+'/'+parts);cells.append(cell);
        }
        update();
      }
      strip.append(minus,cells,plus,value);work.append(strip);draw();
    }
  }

  function sketch(work,footer){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 480 190');
    svg.setAttribute('aria-label',deskText.drawHere);
    svg.classList.add('desk-paper');
    let stroke,pointer;
    const undo=button(deskText.undo,()=>{svg.lastElementChild?.remove();update();});
    const clear=button(deskText.clear,()=>{svg.replaceChildren();update();});
    function update(){undo.disabled=clear.disabled=!svg.childElementCount;}
    function point(e){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return Math.round(p.x)+' '+Math.round(p.y);
    }
    svg.onpointerdown=e=>{
      if(e.button!==0||stroke)return;
      pointer=e.pointerId;svg.setPointerCapture(pointer);
      stroke=document.createElementNS(svg.namespaceURI,'path');
      stroke.setAttribute('d','M'+point(e)+'l.1 .1');
      svg.append(stroke);update();
    };
    svg.onpointermove=e=>{
      if(pointer!==e.pointerId||!stroke)return;
      stroke.setAttribute('d',stroke.getAttribute('d')+'L'+point(e));
    };
    svg.onlostpointercapture=e=>{if(pointer===e.pointerId)stroke=null;};
    work.append(svg);footer.append(undo,clear);update();
  }
}
