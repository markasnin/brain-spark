// Interactive answer paths. The existing input and submit handler own grading,
// attempts and points. None of the objects below is saved to the question bank.
const AnswerPlay = (() => {
  const copy = {
    wipe:'צבעו את המשבצות.|Shade the squares.|Закрась клетки.|لوّن المربعات.|Colorie les cases.|Зафарбуй клітинки.',
    hour:'הזיזו את המחוג הקצר או לחצו על השעה.|Move the short hand or tap an hour.|Передвинь короткую стрелку или нажми на час.|حرّك العقرب القصير أو اضغط على الساعة المطلوبة.|Déplace la petite aiguille ou touche une heure.|Пересунь коротку стрілку або натисни на годину.',
    line:'ישר המספרים|Number line|Числовая прямая|خط الأعداد|Droite graduée|Числова пряма',
    fixOrder:'שנו את הסדר בגרירה או החזירו כרטיס בלחיצה.|Drag to swap cards or tap a card to return it.|Поменяй карточки перетаскиванием или нажми, чтобы вернуть карточку.|اسحب لتبديل البطاقات أو اضغط على بطاقة لإعادتها.|Fais glisser les cartes pour les échanger ou touche une carte pour la retirer.|Перетягни картки, щоб поміняти їх місцями, або натисни на картку, щоб повернути її.',
    fixLinks:'בדקו כל זוג. חברו מחדש כדי לתקן.|Check each pair. Reconnect any that need fixing.|Проверь пары. Соедини заново те, где есть ошибка.|تحقّق من كل زوج وأعِد توصيل ما يحتاج إلى تصحيح.|Vérifie les paires. Refais les liens à corriger.|Перевір кожну пару. Виправ помилкові з’єднання.',
    move:'גררו את הכרטיסים למשבצות או לחצו עליהם לפי הסדר.|Drag the cards into the boxes or tap them in order.|Перетащи карточки в ячейки или нажимай их по порядку.|اسحب البطاقات إلى الخانات أو اضغط عليها بالترتيب.|Glisse les cartes dans les cases ou touche-les dans l’ordre.|Перетягни картки в клітинки або натискай їх по черзі.',
    low:'הכי קטן|Smallest|Наименьшее|الأصغر|Le plus petit|Найменше',
    high:'הכי גדול|Largest|Наибольшее|الأكبر|Le plus grand|Найбільше',
    link:'גררו קו או לחצו על כרטיס מכל צד.|Drag a line or tap a card on each side.|Проведи линию или выбери по карточке с каждой стороны.|ارسم خطًا أو اضغط على بطاقة من كل جانب.|Trace un trait ou touche une carte de chaque côté.|Проведи лінію або вибери по картці з кожного боку.',
    arrange:'סדרו מהקטן לגדול בגרירה או בלחיצה. המשבצת המסומנת נותנת את התשובה.|Drag or tap from smallest to largest. The marked spot gives your answer.|Расположи по возрастанию перетаскиванием или нажатием. Ответ в отмеченной ячейке.|اسحب أو اضغط للترتيب تصاعديًا. الخانة المميّزة تعطي الإجابة.|Glisse ou touche dans l’ordre croissant. La case marquée donne la réponse.|Перетягни або натисни за зростанням. Відповідь у позначеній клітинці.',
    arrangeDigits:'גררו ספרות למשבצות או לחצו עליהן.|Drag digits to the slots or tap them.|Перетащи цифры в ячейки или нажми на них.|اسحب الأرقام إلى الخانات أو اضغط عليها.|Glisse les chiffres dans les cases ou touche-les.|Перетягни цифри в клітинки або натисни на них.',
    checkOrder:'בדקו שכל המספרים מסודרים מהקטן לגדול.|Check that all numbers go from smallest to largest.|Проверь, что все числа идут по возрастанию.|تأكّد من ترتيب كل الأعداد تصاعديًا.|Vérifie que tous les nombres sont dans l’ordre croissant.|Перевір, чи всі числа розташовані за зростанням.',
    slot:'מקום|Slot|Ячейка|خانة|Case|Клітинка',
    sentence:'אפשר גם לכתוב משפט תשובה|You can also write a sentence|Можно также записать ответ предложением|يمكنك أيضًا كتابة جملة للإجابة|Tu peux aussi rédiger une phrase|Можна також написати відповідь реченням',
    chips:'גררו מספרים מהסיפור לתרגיל או לחצו עליהם.|Drag numbers from the story into the equation or tap them.|Перетащи числа из задачи в пример или нажми на них.|اسحب الأعداد من المسألة إلى العملية أو اضغط عليها.|Glisse les nombres de l’énoncé dans le calcul ou touche-les.|Перетягни числа із задачі у вираз або натисни на них.',
    ones:'יחידות|Ones|Единицы|آحاد|Unités|Одиниці',
    tens:'עשרות|Tens|Десятки|عشرات|Dizaines|Десятки',
    hundreds:'מאות|Hundreds|Сотни|مئات|Centaines|Сотні',
    thousands:'אלפים|Thousands|Тысячи|آلاف|Milliers|Тисячі',
    pick:'בחרו תשובה.|Choose an answer.|Выбери ответ.|اختر إجابة.|Choisis une réponse.|Обери відповідь.',
    slide:'סמנו את התוצאה על הישר בגרירה או בלחיצה.|Drag or tap to mark your result on the line.|Поставь точку на прямой касанием или перетаскиванием.|اسحب أو اضغط لتحديد الناتج على المستقيم.|Glisse ou touche la droite pour placer le résultat.|Перетягни точку на результат або торкнись прямої.',
    connect:'גררו חוט בין שני מספרים או לחצו עליהם בזה אחר זה.|Drag a wire or tap two numbers to pair them.|Протяни провод или нажми по очереди на два числа.|اسحب سلكًا أو اضغط على عددين بالتتابع لوصلهما.|Relie deux nombres en glissant ou en les touchant tour à tour.|З’єднай два числа дротом або торкнись їх по черзі.',
    pairError:'בדקו את הסכום בכל זוג.|Check the sum of each pair.|Проверь сумму каждой пары.|تحقق من مجموع كل زوج.|Vérifie la somme de chaque paire.|Перевір суму кожної пари.',
    remaining:'נשאר|Left over|Осталось|المتبقي|Il reste|Залишилось',
    unfinished:'השלימו את הפעילות ואז בדקו.|Finish the activity before checking.|Сначала закончи задание.|أكمل النشاط قبل التحقق.|Termine l’activité avant de vérifier.|Спочатку заверши завдання.'
  };
  for(const [key,row] of Object.entries(copy)){
    const [he,...words]=row.split('|');
    uiTranslations.set(he,words);
    copy[key]=he;
  }
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!=null)n.textContent=text;
    return n;
  };
  function button(text,cls,action,label){
    const b=el('button',cls,text);
    b.type='button';
    if(label){b.setAttribute('aria-label',label);b.title=label;}
    if(action)b.onclick=action;
    return b;
  }
  const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
  const number=v=>String(v).replace('-','−');
  // Choose one response from the task itself. A numeric result alone says
  // nothing about the skill being practised (e.g. x=3 is not place value).
  function plan(q){
    const key=q.variantKey||'';
    if(q.workedCheck || q.visual?.kind==='worksheetPair')return deskAnswers(q).length?'choice':'number';
    if(solvesForX(q))return 'number';
    if(q.wirePairs)return 'pairs';
    if(q.placeBuild || key==='place:makeNumber')return 'places';
    if(q.orderCards)return 'sort';
    if(q.visual?.kind==='shadeCells')return 'wipe';
    if(q.clockStart)return 'clock';
    if(/:lab-early-[123]-(add|sub)-trail$/.test(key) || key==='negatives:variant:0')return 'line';
    if(deskAnswers(q).length>1)return 'choice';
    return 'number';
  }

  // Keep motion local to the board. Pointer capture supports mouse, touch and
  // pen without global listeners. A stationary press uses the native click.
  function drag(area,selector,handlers){
    let held,blocked=false;
    area.addEventListener('pointerdown',e=>{
      const item=e.target.closest(selector);
      if(!item || item.disabled || e.button!==0 || !e.isPrimary || held)return;
      blocked=false;
      held={item,id:e.pointerId,x:e.clientX,y:e.clientY,moving:false};
      item.setPointerCapture(e.pointerId);
    });
    function hit(e){
      const node=document.elementFromPoint(e.clientX,e.clientY);
      return node && area.contains(node)?node:null;
    }
    area.addEventListener('pointermove',e=>{
      if(held?.id!==e.pointerId)return;
      if(!held.moving){
        if(Math.hypot(e.clientX-held.x,e.clientY-held.y)<4)return;
        held.moving=true;
        held.item.classList.add('ap-held');
        handlers.start?.(held.item);
      }
      handlers.move?.(held.item,hit(e),e);
    });
    function finish(e){
      if(held?.id!==e.pointerId)return;
      const {item,moving}=held;
      held=null;
      if(!moving)return;
      blocked=true;
      item.classList.remove('ap-held');
      handlers.end?.(item,e.type==='pointerup'?hit(e):null,e);
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(name,finish);
    area.addEventListener('click',e=>{
      if(blocked && e.detail){e.preventDefault();e.stopImmediatePropagation();}
      blocked=false;
    },true);
  }

  function carry(area,source,target,drop){
    let ghost,over;
    drag(area,source,{
      start(item){
        ghost=el('span','ap-ghost',item.textContent);
        ghost.setAttribute('aria-hidden','true');area.append(ghost);
      },
      move(item,hit,e){
        const rect=area.getBoundingClientRect();
        ghost.style.left=(e.clientX-rect.left)+'px';
        ghost.style.top=(e.clientY-rect.top)+'px';
        over?.classList.remove('ap-over');
        over=hit?.closest(target);
        over?.classList.add('ap-over');
      },
      end(item,hit){
        ghost?.remove();over?.classList.remove('ap-over');
        const dest=hit?.closest(target);
        if(dest && dest!==item)drop(item,dest);
      }
    });
  }

  // Persistent leads use local socket centres, so they follow text, zoom and
  // RTL changes. Only the loose end follows the pointer during a drag.
  function cables(stage,connect){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');
    stage.prepend(svg);
    let pairs=[],loose,over;
    function point(item,rect){
      const r=(item.querySelector('i:not([hidden])')||item).getBoundingClientRect();
      return [r.left+r.width/2-rect.left,r.top+r.height/2-rect.top];
    }
    function draw(){
      const rect=stage.getBoundingClientRect();
      svg.replaceChildren();
      function curve([x,y],[a,b],tone){
        const path=document.createElementNS(svg.namespaceURI,'path');
        const m=(a+x)/2;
        path.setAttribute('d','M'+x+','+y+' C'+m+','+y+' '+m+','+b+' '+a+','+b);
        path.setAttribute('class','ap-hue'+tone);
        svg.append(path);
      }
      for(const [a,b,tone] of pairs)curve(point(a,rect),point(b,rect),tone);
      if(loose)curve(point(loose.item,rect),[loose.x-rect.left,loose.y-rect.top],loose.item.dataset.tone||0);
    }
    function destination(item,hit){
      const dest=hit?.closest('[data-end]');
      return dest && dest.dataset.end!==item.dataset.end ? dest : null;
    }
    drag(stage,'[data-end]',{
      move(item,hit,e){
        over?.classList.remove('ap-over');
        over=destination(item,hit);over?.classList.add('ap-over');
        loose={item,x:e.clientX,y:e.clientY};draw();
      },
      end(item,hit){
        loose=null;over?.classList.remove('ap-over');
        const dest=destination(item,hit);
        if(dest)connect(...(item.dataset.end==='source'?[item,dest]:[dest,item]));
        draw();
      }
    });
    const observer=new ResizeObserver(draw);
    observer.observe(stage);
    return connections=>{pairs=connections;draw();};
  }
  function port(text,cls,end,side,click,tone=0){
    const b=button('',cls+' ap-port ap-hue'+tone,click);
    b.dataset.end=end;b.dataset.tone=tone;
    b.append(el('bdi','',text),el('i','ap-'+side));
    return b;
  }

  // Match complements. Each socket accepts one wire. The same connection
  // can be made with a tap at either end, in either order.
  function pairs({q,body,send}){
    const {left,right,total,expressions}=q.wirePairs;
    const stage=el('div','ap-stage');
    const sources=el('div','ap-pins'),targets=el('div','ap-pins');
    const note=el('div','ap-order-note',copy.pairError);
    const leftover=el('span','ap-leftover',copy.remaining+' ');
    leftover.dir=note.dir='auto';
    leftover.setAttribute('role','status');note.setAttribute('role','status');
    if(expressions)stage.classList.add('ap-expressions');
    stage.append(sources,targets);body.append(stage);
    if(!q.fullSet)body.append(note,leftover);
    const links=new Map();
    let selected=null;
    function tap(b){
      if(selected && b.dataset.end!==selected.dataset.end){
        if(b.dataset.end==='source')connect(b,selected);
        else connect(selected,b);
        return;
      }
      if(selected===b){unlink(b);selected=null;}
      else selected=b;
      draw();
    }
    for(const [values,holder,end,side] of [[left,sources,'source','right'],[right,targets,'target','left']]){
      values.forEach((n,i)=>{
        const b=port(number(n),'',end,side,()=>tap(b),holder===sources?i:3);
        b.dataset.value=n;b.dataset.index=i;holder.append(b);
      });
    }
    const link=cables(stage,connect);
    function unlink(b){
      for(const [from,to] of links)if(from===b || to===b)links.delete(from);
    }
    function connect(a,b){
      unlink(a);unlink(b);links.set(a,b);selected=null;draw();
    }
    function draw(){
      const connected=new Set([...links.values()]);
      for(const b of stage.querySelectorAll('button')){
        press(b,b===selected);
        b.classList.toggle('ap-connected',links.has(b)||connected.has(b));
      }
      for(const b of targets.children)b.style.removeProperty('--lead');
      for(const [a,b] of links)b.style.setProperty('--lead',getComputedStyle(a).getPropertyValue('--lead'));
      link([...links].map(([a,b])=>[a,b,a.dataset.tone]));
      const complete=links.size===left.length;
      if(q.fullSet){
        const indices=complete && [...sources.children].map(b=>Number(links.get(b).dataset.index));
        send(complete?cardSequence(indices):'',copy.link);
        return;
      }
      const valid=complete && [...links].every(([a,b])=>Number(a.dataset.value)+Number(b.dataset.value)===total);
      note.hidden=!complete||valid;
      const last=valid && [...targets.children].find(b=>!connected.has(b));
      leftover.hidden=!last;
      leftover.querySelector('bdi')?.remove();
      if(last)leftover.append(el('bdi','',last.textContent));
      send(last?last.dataset.value:'',complete&&!valid?copy.pairError:copy.connect);
    }
    return ()=>{links.clear();selected=null;draw();};
  }

  // Choose the exercise itself instead of repeating the same pair as two
  // diagrams and then asking for a separate numeric choice.
  function chooseRows(q,prompt,visual,send){
    const compare=/:(compareFractions|fractionBenchmark|compareEstimate|lab-early-3-fractions-larger)$/.test(q.variantKey);
    const paired=/:pair:(match|greater)$/.test(q.variantKey) && visual.hidden;
    if(!compare && !paired)return null;
    const groups=[...prompt.querySelectorAll('.question-language')];
    if(!groups.length || !groups.every(g=>g.querySelectorAll('.exercise-row').length===2))return null;
    const bars=visual.querySelectorAll('.fraction-tiles');
    const buttons=[];
    function select(index){
      for(const b of buttons)press(b,b.value===String(index));
      send(index,copy.pick);
    }
    for(const group of groups){
      const list=group.querySelector('.exercise-list');
      list.setAttribute('role','group');
      list.setAttribute('aria-label',interfaceText(copy.pick,group.dataset.language));
      const head=group.querySelector('.exercise-copy');
      // Retain the question and omit the old “enter 1 or 2” instruction.
      if(head)keepQuestion(head);
      list.querySelectorAll('.exercise-row').forEach((row,i)=>{
        const b=button('','exercise-row ap-answer-row',()=>select(i+1));
        b.value=String(i+1);
        b.append(...row.childNodes);
        if(bars.length===2){
          const bar=bars[i].cloneNode(true);
          bar.setAttribute('aria-hidden','true');bar.removeAttribute('aria-label');
          const content=b.querySelector('.exercise-content');
          content.classList.add('ap-fraction');content.append(bar);
        }
        buttons.push(b);row.replaceWith(b);
      });
    }
    if(bars.length===2){visual.replaceChildren();visual.hidden=true;}
    return ()=>select('');
  }

  function keepQuestion(head){
    // A target number in the question can be a separate math token.
    const end=[...head.childNodes].find(n=>n.nodeType===3 && /[?؟.]\s/.test(n.data));
    if(end){
      end.data=end.data.split(/(?<=[?؟.])\s/)[0];
      while(end.nextSibling)end.nextSibling.remove();
    }
  }

  function choice({q,body,send,visual,prompt}){
    const options=deskAnswers(q);
    const figures=visual.querySelectorAll(':scope > svg > [data-choice-view]');
    const reference=/:(transform|congruent)$/.test(q.variantKey);
    const pictures=figures.length===options.length+Number(reference) && !q.workedCheck;
    function picture(group){
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox',group.dataset.choiceView);
      svg.setAttribute('aria-hidden','true');
      svg.append(group);
      return svg;
    }
    if(pictures || q.variantKey==='place:sign'){
      for(const group of prompt.querySelectorAll('.question-language')){
        keepQuestion(group.querySelector('.exercise-copy')||group);
        if(!pictures){
          const token=group.querySelector('.exercise-math');
          if(token)token.textContent=token.textContent.split('(1)')[0].trim();
        }
      }
    }
    const choices=el('div','ap-options');
    choices.setAttribute('role','group');choices.setAttribute('aria-label',copy.pick);
    choices.style.setProperty('--size',options.length===4?2:Math.min(options.length,3));
    if(pictures){
      // Lab answers can arrive shuffled, while the drawings are numbered.
      choices.classList.add('ap-pictures');
      choices.style.setProperty('--size',figures.length);
      if(reference)choices.append(picture(figures[0]));
      visual.replaceChildren();visual.hidden=true;
    }
    body.append(choices);
    const list=options.map((value,i)=>{
      const label=q.workedCheck?(value?deskText.correct:deskText.wrong):
        q.variantKey==='place:sign'?['<','=','>'][value-1]:'';
      const b=button('','ap-option',()=>{
        list.forEach((node,index)=>press(node,index===i));
        send(value);
      });
      const unit=/:(lab-angle-size|lab-vertical-opposite)$/.test(q.variantKey)?'°':'';
      if(pictures)b.append(picture(figures[value-1+Number(reference)]),el('span','ap-code',value));
      else if(q.unitChoices)b.innerHTML=fractionMarkup(1,1/value);
      else if(q.variantKey==='place:sign')b.textContent=label;
      else if(label)b.append(el('span','ap-code',value),el('bdi','',label));
      else b.textContent=number(value)+unit;
      choices.append(b);
      return b;
    });
    return ()=>{for(const b of list)press(b,false);};
  }

  function sort({q,body,send}){
    const order=q.orderCards;
    const values=order?.values || q.placeBuild?.digits || (q.text.match(/\d/g)||[]).map(Number);
    const bank=el('div','ap-bank'),slots=el('div','ap-slots');
    const placed=values.map(()=>null);
    const note=el('span','ap-order-note',copy.checkOrder);
    note.dir='auto';note.setAttribute('role','status');
    body.style.setProperty('--size',values.length);
    body.append(bank);
    if(order && values.every(n=>String(n).length<=3))body.classList.add('ap-short');
    const names={1000:copy.thousands,100:copy.hundreds,10:copy.tens,1:copy.ones};
    const weights=q.placeBuild?.weights||values.map((_,i)=>10**(values.length-i-1));
    if(!order){
      const labels=el('div','ap-labels');
      for(const w of weights)labels.append(el('bdi','',names[w]));
      body.append(labels);
    }
    body.append(slots);
    if(order){
      const ends=el('div','ap-ends');
      ends.append(el('bdi','',copy.low),el('span','ap-arrow'),el('bdi','',copy.high));
      body.append(ends);
    }
    body.append(note);
    let selected=-1;
    const card=values.map((value,i)=>{
      const b=button(number(value),'ap-tile',()=>place(i,selected>=0?selected:placed.indexOf(null)));
      bank.append(b);
      const slot=button('','ap-slot',()=>{
        if(placed[i]!=null)placed[i]=null;
        selected=selected===i?-1:i;
        update();
      });
      if(order?.slot===i)slot.classList.add('ap-target');
      slots.append(slot);
      return b;
    });
    function place(i,to){
      if(to<0)return;
      const from=placed.indexOf(i);
      if(from>=0)placed[from]=placed[to];
      placed[to]=i;selected=-1;update();
    }
    function update(){
      placed.forEach((n,i)=>{
        const cell=slots.children[i];
        cell.textContent=n==null?(order?.slot===i?'?':'·'):number(values[n]);
        cell.classList.toggle('ap-filled',n!=null);
        press(cell,selected===i);
        const edge=i===0?copy.low:i===values.length-1?copy.high:null;
        const label=order?(edge?interfaceText(edge):interfaceText(copy.slot)+' '+(i+1)):interfaceText(names[weights[i]]);
        cell.setAttribute('aria-label',label+' '+cell.textContent);
        card[i].disabled=placed.includes(i);
      });
      const ready=!placed.includes(null);
      if(q.fullSet){
        note.hidden=true;
        send(ready?cardSequence(placed):'',copy.move);
        return;
      }
      const ordered=placed.map(n=>values[n]);
      const badOrder=ready && order && ordered.some((v,i)=>i>0 && v<ordered[i-1]);
      note.hidden=!badOrder;
      send(!ready||badOrder?'':order?ordered[order.slot]:ordered.join(''),badOrder?copy.checkOrder:copy.unfinished);
    }
    carry(body,'.ap-tile,.ap-slot.ap-filled','.ap-slot,.ap-bank',(src,dest)=>{
      const from=Array.from(slots.children).indexOf(src);
      const to=Array.from(slots.children).indexOf(dest);
      if(to>=0)place(from<0?card.indexOf(src):placed[from],to);
      else if(from>=0){placed[from]=null;selected=-1;update();}
    });
    return ()=>{placed.fill(null);selected=-1;update();};
  }

  // The given jumps define the entire scale. No scrolling, scale selector
  // or answer-dependent endpoints. Negative addition spans both sides of 0.
  function line({q,body,send}){
    const signed=q.cat==='negatives';
    const unit=signed?1:10**(Number(q.variantKey.match(/early-(\d)/)[1])-1);
    const low=signed?-8:0,high=signed?8:10;
    const range=el('input','ap-range'),ticks=el('div','ap-ticks'),output=el('bdi','ap-result');
    output.setAttribute('role','status');
    range.type='range';range.step=unit;range.min=low*unit;range.max=high*unit;
    range.setAttribute('aria-label',copy.line);
    for(let i=low;i<=high;i++){
      const label=i%2===0?number(i*unit):'';
      const tick=el('bdi',i===0?'ap-zero':'',label);
      tick.style.left=(100*(i-low)/(high-low))+'%';
      ticks.append(tick);
    }
    function choose(){
      const n=Number(range.value);
      output.textContent=number(n);range.setAttribute('aria-valuetext',number(n));
      send(n);
    }
    range.oninput=choose;range.onclick=choose;
    range.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}};
    body.append(output,range,ticks);
    return ()=>{range.value=0;range.setAttribute('aria-valuetext','?');output.textContent='?';send('');};
  }

  function paintCells(area,cells,change){
    let fill;
    const paint=b=>{
      if(!cells.includes(b) || (b.getAttribute('aria-pressed')==='true')===fill)return;
      press(b,fill);change();
    };
    for(const cell of cells){
      cell.onclick=()=>{fill=cell.getAttribute('aria-pressed')!=='true';paint(cell);};
    }
    drag(area,'button',{
      start:b=>{fill=b.getAttribute('aria-pressed')!=='true';paint(b);},
      move:(_,hit)=>paint(hit?.closest('button')),
      end:(_,hit)=>paint(hit?.closest('button'))
    });
  }
  function wipe({visual,send}){
    const grid=visual.querySelector('.fraction-cell-grid');
    const cells=Array.from(grid.children);
    grid.classList.add('ap-paint');
    paintCells(grid,cells,()=>send(grid.querySelectorAll('[aria-pressed=true]').length));
    return ()=>{cells.forEach(b=>press(b,false));send('');};
  }
  function wordChips(q,input){
    if(input.id!=='ansInp'||q.type!=='word')return;
    const wrap=document.getElementById('exprWrap');
    const chips=el('div','ap-word-chips');
    const a=document.getElementById('exprNumA'),b=document.getElementById('exprNumB');
    const nums=[...new Set(q.text.match(/\d+(?:\.\d+)?/g)||[])];
    wrap.querySelector('.ap-word-chips')?.remove();
    if(!nums.length)return;
    let next=a;
    const fill=(field,val)=>{
      if(input.disabled || !chips.isConnected)return;
      field.value=val;next=field===a?b:a;
      field.dispatchEvent(new Event('input'));
    };
    for(const n of nums)chips.append(button(n,'ap-tile',()=>fill(!a.value?a:!b.value?b:next,n)));
    wrap.firstElementChild.textContent=copy.chips;
    wrap.firstElementChild.after(chips);
    if(!wrap.dataset.apReady){
      wrap.dataset.apReady='true';
      carry(wrap,'.ap-tile','.expr-num-inp',(src,dest)=>{
        if(input.disabled || !src.isConnected)return;
        dest.value=src.textContent;
        dest.dispatchEvent(new Event('input'));
      });
    }
  }

  // The starting time is part of the question. Move the hand on that same
  // clock, keeping the start visible even after the answer changes.
  function clock({q,body,send}){
    const start=q.clockStart;
    const face=el('div','ap-dial');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 240 240');
    svg.setAttribute('aria-hidden','true');
    face.append(svg);
    function shape(name,attrs){
      const item=document.createElementNS(svg.namespaceURI,name);
      for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v);
      svg.append(item);
      return item;
    }
    const point=(hour,r)=>[120+r*Math.sin(Math.PI*hour/6),120-r*Math.cos(Math.PI*hour/6)];
    shape('circle',{cx:120,cy:120,r:117,class:'ap-rim'});
    for(let h=1;h<=12;h++){
      const [x,y]=point(h,92);
      shape('text',{x,y:y+6,'text-anchor':'middle'}).textContent=h;
      const [x1,y1]=point(h,106),[x2,y2]=point(h,112);
      shape('line',{x1,y1,x2,y2,class:'ap-major'});
    }
    shape('line',{x1:120,y1:120,x2:120,y2:43,class:'ap-base'});
    const hand=shape('line',{x1:120,y1:120,class:'ap-hand'});
    const knob=shape('circle',{r:9,class:'ap-knob'});
    shape('circle',{cx:120,cy:120,r:6,class:'ap-pivot'});
    let hour;
    function show(h){
      hour=h;
      const [x,y]=point(h,61);
      hand.setAttribute('x2',x);hand.setAttribute('y2',y);
      knob.setAttribute('cx',x);knob.setAttribute('cy',y);
    }
    const controls=el('div','ap-controls'),value=el('bdi','ap-result');
    value.setAttribute('role','status');
    const pickHour=h=>{
      show((h+11)%12+1);value.textContent=start+':00 → '+hour+':00';send(hour);
    };
    controls.append(button('−1','',()=>pickHour(hour-1)),value,button('+1','',()=>pickHour(hour+1)));
    body.append(face,controls);
    function adjust(e){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      if(Math.hypot(p.x-120,p.y-120)<10)return;
      pickHour(Math.round(Math.atan2(p.x-120,120-p.y)*6/Math.PI));
    }
    face.onclick=adjust;
    drag(face,'.ap-dial',{move:(_,hit,e)=>adjust(e),end:(_,hit,e)=>{if(hit)adjust(e);}});
    return ()=>{show(start);value.textContent=start+':00 → ?';send('');};
  }

  const tools={clock,pairs,choice,sort,places:sort,line,wipe};
  const prompts={clock:'hour',pairs:'connect',sort:'arrange',places:'arrangeDigits',line:'slide'};

  function mount(mode,q,input,host,visual,prompt){
    const board=el('div','ap-board'),body=el('div','ap-body');
    board.dataset.mode=mode;
    body.dir='ltr';
    const cue=q.fullSet?(mode==='sort'?'move':'link'):prompts[mode];
    if(cue){
      const top=el('div','ap-top');
      top.append(el('span','ap-help',copy[cue]),button('↺','ap-reset',()=>reset(),deskText.clear));
      board.append(top);
    }
    board.append(body);
    host.append(board);
    // Keep a submitted row in place so a child can fix just one move.
    // Tapping an already linked card must not consume a second attempt.
    const fix=mode==='sort'?copy.fixOrder:copy.fixLinks;
    const retry=el('div','ap-order-note',fix);
    retry.dir='auto';retry.hidden=true;retry.setAttribute('role','status');
    if(q.fullSet)board.append(retry);
    let submitted='',current='';
    function send(value,message){
      if(input.disabled || !host.isConnected)return;
      current=String(value);
      if(q.fullSet && current && current===submitted){
        input.value='';input.dataset.instruction=fix;retry.hidden=false;
        return;
      }
      retry.hidden=true;
      input.value=current;
      input.dataset.instruction=message||(mode==='choice'?copy.pick:copy[prompts[mode]])||copy.unfinished;
    }
    const rows=mode==='choice' && chooseRows(q,prompt,visual,send);
    const reset=rows || tools[mode]({q,body,send,visual,prompt});
    reset();
    input.oninput=()=>{
      if(input.value!=='')return;
      if(!q.fullSet){reset();return;}
      submitted=current;
      input.dataset.instruction=fix;
      retry.hidden=false;
    };
    if(rows||mode==='wipe')board.remove(); // The prompt or grid itself is the answer.
  }
  return {mount,plan,wordChips};
})();
