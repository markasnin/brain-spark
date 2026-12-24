// Interactive answer paths. The existing input and submit handler own grading,
// attempts and points. None of the objects below is saved to the question bank.
const AnswerPlay = (() => {
  const copy = {
    clock:'שעון|Clock|Часы|ساعة|Horloge|Годинник',
    dial:'מד זווית|Protractor|Транспортир|منقلة|Rapporteur|Транспортир',
    turn:'סובבו את הקרן או לחצו על המעלות. דייקו בעזרת הכפתורים.|Drag the ray or tap a degree mark. Fine-tune with the buttons.|Поверни луч или нажми на деление. Уточни угол кнопками.|حرّك الشعاع أو اضغط على التدريج. استخدم الأزرار لضبط الزاوية.|Fais pivoter le rayon ou touche une graduation. Ajuste avec les boutons.|Повертай промінь або натисни на поділку. Уточни кут кнопками.',
    hour:'הזיזו את המחוג הקצר או לחצו על השעה.|Move the short hand or tap an hour.|Передвинь короткую стрелку или нажми на час.|حرّك العقرب القصير أو اضغط على الساعة المطلوبة.|Déplace la petite aiguille ou touche une heure.|Пересунь коротку стрілку або натисни на годину.',
    bundles:'קבוצות|Bundles|Разряды|مجموعات|Groupes|Групи',
    group:'גררו ללוח או לחצו כדי להוסיף. לחצו על קבוצה בלוח כדי להוריד יחידה אחת.|Drag to the tray or tap to add. Tap a stack to take one away.|Перетащи на поле или нажми, чтобы добавить. Нажми на стопку, чтобы убрать одну единицу.|اسحب إلى اللوحة أو اضغط للإضافة. اضغط على مجموعة لإزالة وحدة.|Glisse ou touche pour ajouter. Touche une pile pour retirer une unité.|Перетягни або натисни, щоб додати. Натисни на стос, щоб забрати одну одиницю.',
    wires:'חוטים|Wires|Провода|أسلاك|Fils|Дроти',
    connect:'חברו את הברק לתשובה או לחצו עליה.|Wire the bolt to your answer or tap it.|Соедини молнию с ответом или нажми на ответ.|صِل البرق بالإجابة أو اضغط عليها.|Relie l’éclair à ta réponse ou touche-la.|З’єднай блискавку з відповіддю або натисни на неї.',
    places:'ערך הספרה|Place value|Разряды|القيمة المنزلية|Rangs|Розряди',
    link:'גררו חוט מכל ספרה למקום שלה. אפשר גם ללחוץ על המקום ואז על הספרה.|Wire digits to their places, or tap a place then a digit.|Соедини цифры с разрядами или нажми на разряд, а затем на цифру.|صِل كل رقم بمنزلته أو اضغط على المنزلة ثم على الرقم.|Relie chaque chiffre à son rang ou touche un rang puis un chiffre.|З’єднай цифри з розрядами або натисни на розряд, а потім на цифру.',
    tiles:'כרטיסים|Tiles|Карточки|بطاقات|Cartes|Картки',
    build:'גררו ספרות למסגרת או לחצו עליהן.|Drag digits into the frame or tap them.|Перетащи цифры в рамку или нажми на них.|اسحب الأرقام إلى الإطار أو اضغط عليها.|Glisse les chiffres dans le cadre ou touche-les.|Перетягни цифри в рамку або натисни на них.',
    count:'אסימונים|Counters|Фишки|قطع العدّ|Jetons|Фішки',
    paint:'גררו או לחצו כדי להוסיף ולהסיר אסימונים.|Swipe or tap to add or remove counters.|Проведи пальцем или нажми, чтобы добавить или убрать фишки.|اسحب أو اضغط لإضافة قطع العدّ أو إزالتها.|Glisse ou touche pour ajouter ou retirer des jetons.|Проведи пальцем або натисни, щоб додати чи прибрати фішки.',
    array:'מלבן|Rectangle|Прямоугольник|مستطيل|Rectangle|Прямокутник',
    grow:'גררו פינה או לחצו על משבצת כדי לבנות מלבן.|Drag a corner or tap a square to build a rectangle.|Потяни за угол или нажми на клетку, чтобы построить прямоугольник.|اسحب الزاوية أو اضغط على مربّع لبناء مستطيل.|Tire un coin ou touche une case pour créer un rectangle.|Потягни за кут або натисни на клітинку, щоб утворити прямокутник.',
    line:'ישר המספרים|Number line|Числовая прямая|خط الأعداد|Droite graduée|Числова пряма',
    slide:'גררו את הסמן לתשובה. החצים מזיזים את הישר.|Drag the marker to your answer. Use the arrows to shift the line.|Передвинь метку к ответу. Стрелки сдвигают прямую.|اسحب المؤشر إلى الإجابة. حرّك الخط بالسهمين.|Fais glisser le repère sur ta réponse. Les flèches déplacent la droite.|Пересунь позначку до відповіді. Стрілки зміщують пряму.',
    strip:'שברים|Fractions|Дроби|كسور|Fractions|Дроби',
    shade:'בחרו מכנה וגררו על הפס לצביעת חלקים.|Set the denominator, then drag to shade the strip.|Выбери знаменатель и проведи пальцем по полоске.|اختر المقام ثم اسحب لتلوين الشريط.|Choisis le dénominateur puis glisse pour colorier la bande.|Вибери знаменник і проведи пальцем по смужці.',
    whole:'שלמים|Wholes|Целые|وحدات كاملة|Entiers|Цілі',
    numerator:'חלקים צבועים|Shaded parts|Закрашено|الأجزاء الملوّنة|Parts coloriées|Зафарбовано',
    denominator:'מכנה|Denominator|Знаменатель|المقام|Dénominateur|Знаменник',
    sort:'סידור|Ordering|Порядок|ترتيب|Ordre|Порядок',
    arrange:'סדרו מהקטן לגדול בגרירה או בלחיצה. המשבצת המסומנת נותנת את התשובה.|Drag or tap from smallest to largest. The marked spot gives your answer.|Расположи по возрастанию перетаскиванием или нажатием. Ответ в отмеченной ячейке.|اسحب أو اضغط للترتيب تصاعديًا. الخانة المميّزة تعطي الإجابة.|Glisse ou touche dans l’ordre croissant. La case marquée donne la réponse.|Перетягни або натисни за зростанням. Відповідь у позначеній клітинці.',
    arrangeDigits:'גררו ספרות למשבצות או לחצו עליהן.|Drag digits to the slots or tap them.|Перетащи цифры в ячейки или нажми на них.|اسحب الأرقام إلى الخانات أو اضغط عليها.|Glisse les chiffres dans les cases ou touche-les.|Перетягни цифри в клітинки або натисни на них.',
    checkOrder:'בדקו שכל המספרים מסודרים מהקטן לגדול.|Check that all numbers go from smallest to largest.|Проверь, что все числа идут по возрастанию.|تأكّد من ترتيب كل الأعداد تصاعديًا.|Vérifie que tous les nombres sont dans l’ordre croissant.|Перевір, чи всі числа розташовані за зростанням.',
    wipe:'גררו על המשבצות או לחצו כדי לצבוע או למחוק.|Swipe or tap squares to shade or erase.|Проведи по клеткам или нажми, чтобы закрасить или стереть.|اسحب أو اضغط على المربّعات لتلوينها أو مسحها.|Glisse ou touche les cases pour les colorier ou les effacer.|Проведи по клітинках або натисни, щоб зафарбувати чи стерти.',
    erase:'מחיקת ספרה|Delete digit|Удалить цифру|حذف رقم|Effacer un chiffre|Видалити цифру',
    sign:'שינוי סימן|Change sign|Сменить знак|تغيير الإشارة|Changer de signe|Змінити знак',
    mode:'דרך פתרון|Answer tool|Способ ответа|أداة الإجابة|Outil de réponse|Спосіб відповіді',
    slot:'מקום|Slot|Ячейка|خانة|Case|Клітинка',
    step:'גודל צעד|Step size|Шаг|حجم الخطوة|Pas|Крок',
    sentence:'אפשר גם לכתוב משפט תשובה|You can also write a sentence|Можно также записать ответ предложением|يمكنك أيضًا كتابة جملة للإجابة|Tu peux aussi rédiger une phrase|Можна також написати відповідь реченням',
    chips:'גררו מספרים מהסיפור לתרגיל או לחצו עליהם.|Drag numbers from the story into the equation or tap them.|Перетащи числа из задачи в пример или нажми на них.|اسحب الأعداد من المسألة إلى العملية أو اضغط عليها.|Glisse les nombres de l’énoncé dans le calcul ou touche-les.|Перетягни числа із задачі у вираз або натисни на них.'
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
  const gradeOf=q=>q.grade||window.GRADE_CONFIG?.gradeId||window._grade;
  // Route by curriculum and representation. Never invent answer choices for
  // an open exercise. A tool with a finite range must fit the whole answer.
  function plan(q){
    const grade=gradeOf(q),cat=q.cat,answer=q.answer;
    const options=deskAnswers(q);
    if(options.length>1 && options.includes(answer))return ['wires'];
    if(q.orderCards || q.variantKey==='place:makeNumber')return ['sort'];
    if(q.visual?.kind==='shadeCells')return ['wipe'];
    if(q.fraction)return ['strip','tiles'];
    const modes=[];
    const integer=Number.isInteger(answer);
    const basic=grade==='א'||grade==='ב';
    const decimal=cat==='decimals'||!integer;
    if(cat==='clock' && /^(clock:clock|.*:lab-early-1-clock-(next|previous))$/.test(q.variantKey) &&
      integer && answer>=1 && answer<=12)modes.push('clock');
    if(cat==='angles' && (grade==='ז'||grade==='ה') && !q.visual?.parts && integer && answer>=0 && answer<=180)modes.push('dial');
    if(basic && integer && answer>=0 && answer<=20)modes.push('count');
    if(['mul','area','powers'].includes(cat) && integer && answer>0 && answer<=100 &&
      Array.from({length:10},(_,i)=>i+1).some(n=>answer%n===0 && answer/n<=10))modes.push('array');
    if(['negatives','coordinates','graphs','transforms','equations','measurement','clock','data','angles','rounding','unknown'].includes(cat)
        && integer && Math.abs(answer)<=180)modes.push('line');
    if(grade!=='א' && Number(answer.toFixed(2))===answer){
      const stackable=answer>=0 && answer<=(decimal?1500:grade==='ב'?1000:150000);
      const byGroups=['word','ratio','volume','div','decimals','sub'].includes(cat);
      if(stackable && byGroups)modes.push('bundles');
      if(Math.abs(answer)<(decimal||grade==='ב'?1000:10000))modes.push('places');
      if(stackable && !byGroups)modes.push('bundles');
    }
    modes.push('tiles');
    if(integer && Math.abs(answer)<=200 && !modes.includes('line'))modes.push('line');
    return modes;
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

  function wires({q,body,send}){
    const stage=el('div','ap-stage ap-choices'),targets=el('div','ap-targets');
    const source=port('⚡','ap-bolt','source','right',()=>targets.firstElementChild.focus());
    source.setAttribute('aria-label',copy.connect);
    stage.append(source,targets);body.append(stage);
    const answers=deskAnswers(q);
    function choose(i){send(answers[i]);sync(String(answers[i]));}
    const list=answers.map((value,i)=>{
      const label=q.workedCheck?(value?deskText.correct:deskText.wrong):
        q.variantKey==='place:sign'?['<','=','>'][value-1]:'';
      const b=port(number(value)+(q.variantKey?.endsWith(':lab-angle-size')?'°':''),'ap-option','target','left',()=>choose(i),i%5);
      if(label)b.append(el('span','',label));
      targets.append(b);
      return b;
    });
    const link=cables(stage,(_,b)=>choose(list.indexOf(b)));
    function sync(raw){
      const selected=raw===''?-1:answers.indexOf(Number(raw));
      list.forEach((b,i)=>press(b,i===selected));
      source.classList.toggle('ap-live',selected!==-1);
      link(selected<0?[]:[[source,list[selected],selected%5]]);
    }
    return sync;
  }

  function places({q,body,send}){
    const stage=el('div','ap-stage ap-circuit');
    const left=el('div','ap-pins'),right=el('div','ap-pins'),center=el('div','ap-places');
    const decimal=q.cat==='decimals'||!Number.isInteger(q.answer);
    const weights=decimal?[100,10,1,0.1,0.01]:['ג','ד','ה','ו','ז'].includes(gradeOf(q))?[1000,100,10,1]:[100,10,1];
    const digits=weights.map(()=>null);
    let cursor=weights.indexOf(1),negative=false;
    const sign=button('±','ap-sign',()=>{negative=!negative;update();},copy.sign);
    if(gradeOf(q)==='ז'||q.answer<0)body.append(sign);
    stage.append(left,center,right);body.append(stage);
    const pins=Array.from({length:10},(_,n)=>{
      const b=port(n,'ap-pin','source',n<5?'right':'left',()=>set(n,cursor));
      (n<5?left:right).append(b);
      return b;
    });
    const sockets=weights.map((w,i)=>{
      const b=port('·','ap-socket','target','left',()=>{cursor=i;render();},i);
      b.append(el('small','','× '+w),el('i','ap-right'));
      center.append(b);
      return b;
    });
    const link=cables(stage,(a,b)=>set(pins.indexOf(a),sockets.indexOf(b)));
    function set(n,i){
      digits[i]=n;
      cursor=(i-1+weights.length)%weights.length;
      update();
    }
    function update(){
      const total=digits.reduce((v,n,i)=>v+n*weights[i],0);
      send(digits.every(n=>n==null)?'':Number(total.toFixed(2))*(negative?-1:1));
      render();
    }
    function render(){
      const pairs=[];
      sockets.forEach((b,i)=>{
        const n=digits[i];
        b.querySelector('bdi').textContent=n==null?'·':n;
        b.querySelector('.ap-left').hidden=n>=5;
        b.querySelector('.ap-right').hidden=n!=null && n<5;
        b.classList.toggle('ap-connected',n!==null);
        press(b,cursor===i);
        if(n!=null)pairs.push([pins[n],b,i]);
      });
      pins.forEach((b,n)=>b.classList.toggle('ap-live',digits.includes(n)));
      press(sign,negative);
      link(pairs);
    }
    return raw=>{
      const v=Math.abs(Number(raw));
      negative=Number(raw)<0;
      cursor=weights.indexOf(1);
      const valid=raw!=='' && v<weights[0]*10 && (decimal?Number(v.toFixed(2))===v:Number.isInteger(v));
      const scaled=Math.round(v*100);
      weights.forEach((w,i)=>{
        const n=Math.floor(scaled/Math.round(100*w))%10;
        digits[i]=valid && (n || (v===0 && w===1))?n:null;
      });
      render();
    };
  }

  // Numeric, signed, decimal and fractional answers share one unrestricted
  // tile tray. Keep incomplete strings like "0." local to the tray.
  function tiles({q,body,send}){
    const tray=el('div','ap-frame'),bank=el('div','ap-bank');
    const value=el('bdi','ap-chain');
    const back=button('⌫','ap-delete',()=>change('back'),copy.erase);
    tray.append(value,back);body.append(bank,tray);
    let raw='';
    const keys=['1','2','3','4','5','6','7','8','9','0'];
    if(gradeOf(q)==='ז'||q.answer<0)keys.push('-');
    if(q.fraction)keys.push('/');
    if(!Number.isInteger(q.answer)||!['א','ב','ג'].includes(gradeOf(q)))keys.push('.');
    function paint(){
      value.replaceChildren();
      if(!raw)value.append(el('span','ap-empty','?'));
      for(const ch of raw)value.append(el('span','ap-char',number(ch)));
      back.disabled=!raw;
    }
    function change(key){
      if(key==='back')raw=raw.slice(0,-1);
      else if(key==='-')raw=raw.startsWith('-')?raw.slice(1):'-'+raw;
      else if(key==='.' || key==='/'){
        if(/[./]/.test(raw))return;
        raw+=(raw===''||raw==='-'?'0':'')+key;
      }else if(raw.length<24)raw=raw.replace(/^(-?)0$/,'$1')+key;
      paint();
      send(Number.isFinite(numericAnswer(raw,q.fraction))?raw:'');
    }
    for(const key of keys){
      const b=button(number(key),'ap-tile',()=>change(key));
      b.dataset.key=key;bank.append(b);
    }
    carry(body,'.ap-tile','.ap-frame',b=>change(b.dataset.key));
    return text=>{raw=text;paint();};
  }

  function sort({q,body,send}){
    const order=q.orderCards;
    const values=order?.values||(q.text.match(/\d/g)||[]).map(Number);
    const bank=el('div','ap-bank'),slots=el('div','ap-slots');
    const placed=values.map(()=>null);
    const note=el('span','ap-order-note',copy.checkOrder);
    note.dir='auto';note.setAttribute('role','status');
    body.style.setProperty('--size',values.length);
    body.append(bank,slots,note);
    const card=values.map((value,i)=>{
      const b=button(number(value),'ap-tile',()=>place(i,placed.indexOf(null)));
      bank.append(b);
      const slot=button('','ap-slot',()=>{placed[i]=null;update();});
      if(order?.slot===i)slot.classList.add('ap-target');
      slots.append(slot);
      return b;
    });
    function place(i,to){
      if(to<0)return;
      const from=placed.indexOf(i);
      if(from>=0)placed[from]=placed[to];
      placed[to]=i;
      update();
    }
    function update(){
      placed.forEach((n,i)=>{
        const cell=slots.children[i];
        cell.textContent=n==null?(order?.slot===i?'?':'·'):number(values[n]);
        cell.classList.toggle('ap-filled',n!=null);
        cell.setAttribute('aria-label',interfaceText(copy.slot)+' '+(i+1)+' '+cell.textContent);
        card[i].disabled=placed.includes(i);
      });
      const ready=!placed.includes(null);
      const ordered=placed.map(n=>values[n]);
      const badOrder=ready && order && ordered.some((v,i)=>i>0 && v<ordered[i-1]);
      note.hidden=!badOrder;
      send(!ready||badOrder?'':order?ordered[order.slot]:ordered.join(''));
    }
    carry(body,'.ap-tile,.ap-slot.ap-filled','.ap-slot,.ap-bank',(src,dest)=>{
      const from=Array.from(slots.children).indexOf(src);
      const to=Array.from(slots.children).indexOf(dest);
      if(to>=0)place(from<0?card.indexOf(src):placed[from],to);
      else if(from>=0){placed[from]=null;update();}
    });
    return ()=>{placed.fill(null);update();};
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
  function count({body,send}){
    const grid=el('div','ap-counters');
    const cells=Array.from({length:20},(_,i)=>{
      const b=button('','ap-counter',null,String(i+1));grid.append(b);return b;
    });
    const bar=el('div','ap-controls');
    function set(n){sync(String(n));send(n);}
    const zero=button('0','',()=>set(0));
    const add=n=>button('+'+n,'',()=>set(Math.min(20,total()+n)));
    const total=()=>grid.querySelectorAll('[aria-pressed=true]').length;
    bar.append(zero,add(1),add(5),add(10));
    body.append(grid,bar);
    paintCells(grid,cells,()=>send(total()));
    function sync(raw){
      const n=Number(raw);
      cells.forEach((b,i)=>press(b,Number.isInteger(n)&&n<=20&&i<n));
    }
    return sync;
  }

  function array({body,send}){
    const grid=el('div','ap-array'),size=el('bdi','ap-size');
    body.append(grid,size);
    const cells=Array.from({length:100},(_,i)=>{
      const b=button('','',()=>select(b),Math.floor(i/10+1)+' × '+(i%10+1));
      grid.append(b);return b;
    });
    function shade(rows,cols){
      cells.forEach((b,i)=>b.classList.toggle('ap-lit',Math.floor(i/10)<rows && i%10<cols));
      size.textContent=rows?rows+' × '+cols:'? × ?';
    }
    function select(b){
      const i=cells.indexOf(b);if(i<0)return;
      const rows=Math.floor(i/10)+1,cols=i%10+1;
      shade(rows,cols);send(rows*cols);
    }
    drag(grid,'button',{start:select,move:(_,hit)=>select(hit),end:(_,hit)=>select(hit)});
    return raw=>{
      const n=Number(raw);
      for(let i=1;i<=10;i++)if(n>0 && n%i===0 && n/i<=10){shade(i,n/i);return;}
      shade(0,0);
    };
  }

  function line({q,body,send}){
    const signed=gradeOf(q)==='ז'||q.answer<0;
    const track=el('div','ap-track');
    const range=el('input','ap-range'),ticks=el('div','ap-ticks');
    let step=1,base=signed?-5:0,pos=-base,chosen=false;
    range.type='range';range.step=1;range.min=0;range.max=10;
    range.setAttribute('aria-label',copy.line);
    const left=button('','',()=>shift(-1)),right=button('','',()=>shift(1));
    const bar=el('div','ap-controls'),scales=el('div','ap-scales');
    let steps=gradeOf(q)==='א'?[1]:[1,10];
    function paint(){
      ticks.replaceChildren();
      for(let i=0;i<=10;i++){
        const val=base+i*step;
        ticks.append(el('bdi',chosen && i===pos?'ap-picked':'',i%2===0?number(val):''));
      }
      range.value=pos;
      range.setAttribute('aria-valuetext',number(base+pos*step));
      left.disabled=!signed && base===0;
      left.textContent='−'+step*10;right.textContent='+'+step*10;
      for(const b of scales.children)press(b,Number(b.value)===step);
    }
    function shift(dir){
      base+=dir*step*10;
      if(!signed)base=Math.max(0,base);
      choose();
    }
    function choose(){pos=Number(range.value);chosen=true;paint();send(base+pos*step);}
    function sync(raw){
      const n=Number(raw);
      chosen=raw!=='' && Number.isInteger(n) && (signed||n>=0);
      if(chosen && n%step)step=1;
      base=signed?-5*step:0;
      if(chosen && (n<base || n>base+step*10))base=Math.floor(n/(step*10))*step*10;
      pos=((chosen?n:0)-base)/step;
      paint();
    }
    for(const k of steps){
      const b=button('×'+k,'',()=>{step=k;sync('');send('');},copy.step+' × '+k);
      b.value=k;scales.append(b);
    }
    range.oninput=choose;range.onclick=choose;
    track.append(range,ticks);bar.append(left);
    if(steps.length>1)bar.append(scales);
    bar.append(right);body.append(track,bar);
    return sync;
  }
  function strip({body,send}){
    let whole=0,den=2,num=0;
    const bar=el('div','ap-strip'),controls=el('div','ap-parts');
    function stepper(title,adjust){
      const item=el('div'),value=el('bdi');
      const dec=button('−','',()=>adjust(-1),title+' −');
      const inc=button('+','',()=>adjust(1),title+' +');
      item.append(el('span','',title),dec,value,inc);controls.append(item);
      return (n,min,max)=>{value.textContent=n;dec.disabled=n<=min;inc.disabled=n>=max;};
    }
    const wholes=stepper(copy.whole,d=>{whole+=d;update();});
    const colored=stepper(copy.numerator,d=>{num+=d;update();});
    const parts=stepper(copy.denominator,d=>{den+=d;num=Math.min(num,den);update();});
    function draw(){
      wholes(whole,0,99);colored(num,0,den);parts(den,1,100);
      if(bar.childElementCount!==den){
        bar.replaceChildren();
        for(let i=1;i<=den;i++)bar.append(button('','',()=>{num=num===i?0:i;update();},i+'/'+den));
      }
      Array.from(bar.children).forEach((b,i)=>press(b,i<num));
    }
    function update(){draw();send((whole*den+num)+'/'+den);}
    function select(b){if(b?.parentElement===bar){num=Array.from(bar.children).indexOf(b)+1;update();}}
    drag(bar,'button',{start:select,move:(_,hit)=>select(hit),end:(_,hit)=>select(hit)});
    body.append(bar,controls);
    return raw=>{
      const [a,b]=raw.split('/').map(Number);
      whole=0;den=2;num=0;
      if(Number.isInteger(a) && a>=0 && b>0 && b<=100 && Number.isInteger(b) && a/b<=100){
        den=b;whole=Math.max(0,Math.ceil(a/b)-1);num=a-whole*b;
      }
      draw();
    };
  }

  function wipe({visual,send,body}){
    const grid=visual.querySelector('.fraction-cell-grid');
    const cells=Array.from(grid.children);
    grid.classList.add('ap-paint');
    paintCells(grid,cells,()=>send(grid.querySelectorAll('[aria-pressed=true]').length));
    body.hidden=true;
    return raw=>cells.forEach((b,i)=>press(b,i<Number(raw)));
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
      if(input.disabled)return;
      field.value=val;next=field===a?b:a;
      field.dispatchEvent(new Event('input'));
    };
    for(const n of nums)chips.append(button(n,'ap-tile',()=>fill(!a.value?a:!b.value?b:next,n)));
    wrap.firstElementChild.textContent=copy.chips;
    wrap.firstElementChild.after(chips);
    if(!wrap.dataset.apReady){
      wrap.dataset.apReady='true';
      carry(wrap,'.ap-tile','.expr-num-inp',(src,dest)=>{
        if(input.disabled)return;
        dest.value=src.textContent;
        dest.dispatchEvent(new Event('input'));
      });
    }
  }

  // Read a turn from the pointer relative to the pivot. Clockwise from noon
  // for hours, counterclockwise from the baseline for angle measurements.
  function dial({q,body,send}){
    const clock=q.cat==='clock',cx=140,cy=clock?120:128;
    const width=280,height=clock?240:146;
    const face=el('div','ap-dial'+(clock?' ap-clock':''));
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox',[0,0,width,height].join(' '));
    svg.setAttribute('aria-hidden','true');
    face.append(svg);
    function shape(name,attrs){
      const item=document.createElementNS(svg.namespaceURI,name);
      for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v);
      svg.append(item);
      return item;
    }
    const pt=(angle,r)=>[cx+r*Math.cos(angle*Math.PI/180),cy-r*Math.sin(angle*Math.PI/180)];
    const angle=n=>clock?90-30*n:n;
    if(clock)shape('circle',{cx,cy,r:117,class:'ap-rim'});
    else shape('path',{d:'M18 128 A122 122 0 0 1 262 128 Z',class:'ap-rim'});
    const wedge=shape('path',{class:'ap-wedge'});
    for(let i=0;i<=(clock?59:36);i++){
      const a=clock?90-6*i:5*i;
      const major=i%(clock?5:6)===0;
      const [x1,y1]=pt(a,clock?112:116),[x2,y2]=pt(a,major?102:108);
      shape('line',{x1,y1,x2,y2,class:major?'ap-major':'ap-minor'});
      if(major){
        const [x,y]=pt(a,87);
        shape('text',{x,y:!clock && (i===0||i===36)?y+15:y+5,'text-anchor':'middle'}).textContent=clock?(i/5||12):(i*5+'°');
      }
    }
    const [x2,y2]=pt(clock?90:0,clock?74:115);
    shape('line',{x1:cx,y1:cy,x2,y2,class:'ap-base'});
    const hand=shape('line',{x1:cx,y1:cy,class:'ap-hand'});
    const knob=shape('circle',{r:10,class:'ap-knob'});
    shape('circle',{cx,cy,r:6,class:'ap-pivot'});
    let n=clock?12:0;
    const min=clock?1:0,max=clock?12:180;
    const controls=el('div','ap-controls'),value=el('bdi','ap-size');
    function step(k){
      const b=button((k<0?'−':'+')+Math.abs(k),'',()=>set(n+k));
      controls.append(b);
    }
    if(!clock)step(-10);
    step(-1);controls.append(value);step(1);
    if(!clock)step(10);
    body.append(face,controls);
    function paint(v){
      const valid=Number.isInteger(v)&&v>=min&&v<=max;
      n=valid?v:(clock?12:0);
      const a=valid?angle(n):clock?30:55,[x,y]=pt(a,clock?63:70);
      for(const part of [hand,knob,wedge])part.style.opacity=valid?'1':'.35';
      hand.setAttribute('x2',x);hand.setAttribute('y2',y);
      knob.setAttribute('cx',x);knob.setAttribute('cy',y);
      if(!clock)wedge.setAttribute('d','M140 128 L211 128 A71 71 0 0 0 '+pt(a,71).join(' ')+' Z');
      value.textContent=valid?n+(clock?':00':'°'):'?';
    }
    function set(v){
      paint(clock?(v+11)%12+1:Math.max(0,Math.min(v,180)));
      send(n);
    }
    function point(e){
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      if(Math.hypot(p.x-cx,p.y-cy)<10)return;
      const a=Math.atan2(clock?p.x-cx:Math.max(0,cy-p.y),clock?cy-p.y:p.x-cx);
      set(Math.round(a*180/Math.PI/(clock?30:1)));
    }
    face.onclick=point;
    drag(face,'.ap-dial',{move:(_,hit,e)=>point(e),end:(_,hit,e)=>{if(hit)point(e);}});
    return raw=>paint(raw===''?NaN:Number(raw));
  }

  // A tray of exchangeable units. Work in hundredths to avoid accumulated
  // floating point error when repeatedly combining decimal quantities.
  function bundles({q,body,send}){
    const decimal=q.cat==='decimals'||!Number.isInteger(q.answer);
    const weights=decimal?[100,10,1,.1,.01]:['א','ב'].includes(gradeOf(q))?[100,10,1]:[10000,1000,100,10,1];
    const bank=el('div','ap-bank'),tray=el('div','ap-frame ap-totals');
    body.style.setProperty('--size',weights.length);
    body.append(bank,tray);
    let scaled=0;
    function change(w){
      scaled=Math.max(0,scaled+Math.round(100*w));
      paint();send(scaled/100);
    }
    for(const [i,w] of weights.entries()){
      const chip=button('+'+w,'ap-tile ap-hue'+i,()=>change(w));
      chip.dataset.value=w;
      bank.append(chip);
    }
    const stacks=weights.map((w,i)=>{
      const b=button('','ap-stack ap-hue'+i,()=>change(-w),'−'+w);
      b.dataset.value=w;
      b.append(el('span',''),el('small','', '× '+w));
      tray.append(b);
      return b;
    });
    function paint(){
      weights.forEach((w,i)=>{
        const total=Math.floor(scaled/Math.round(100*w));
        const count=i?total%10:total;
        const stack=stacks[i];
        stack.disabled=!count;
        stack.firstChild.textContent=count;
        stack.style.setProperty('--level',Math.min(100,count*10)+'%');
      });
    }
    carry(body,'.ap-tile,.ap-stack','.ap-totals,.ap-bank',(src,dest)=>{
      if(src.parentElement!==dest)change(Number(src.dataset.value)*(src.parentElement===bank?1:-1));
    });
    return raw=>{scaled=Math.max(0,Math.round(Number(raw)*100))||0;paint();};
  }

  const tools={clock:dial,dial,bundles,tiles,sort,places,wires,array,count,line,strip,wipe};
  const prompts={clock:'hour',dial:'turn',bundles:'group',tiles:'build',sort:'arrange',places:'link',wires:'connect',array:'grow',count:'paint',line:'slide',strip:'shade',wipe:'wipe'};
  function mount(q,input,host,visual,compact=false){
    const modes=plan(q);
    // Some game rounds omit the visual hint, so there is no grid to paint.
    if(modes[0]==='wipe' && !visual?.querySelector('.fraction-cell-grid'))modes[0]='tiles';
    if(compact && modes.includes('tiles'))modes.unshift(...modes.splice(modes.indexOf('tiles'),1));
    const board=el('div','ap-board');
    const top=el('div','ap-top'),help=el('div','ap-help');
    const body=el('div','ap-body'),out=el('bdi','ap-out','?');
    out.setAttribute('role','status');out.setAttribute('aria-live','polite');
    body.dir=out.dir='ltr';
    const menu=el('select','ap-mode');
    menu.setAttribute('aria-label',copy.mode);
    for(const mode of modes){
      const opt=el('option','',copy[mode]);opt.value=mode;menu.append(opt);
    }
    const reset=button('↺','ap-reset',()=>{send('');sync('');},deskText.clear);
    if(modes.length>1)top.append(menu);
    else if(modes[0]!=='wipe')top.append(el('strong','',copy[modes[0]]));
    // Keep a single editable answer visible while manipulating the board.
    const field=input.id==='ansInp' && q.type!=='word' ? input.closest('#numAnsWrap') :
      input.id==='eInp' ? input.closest('.ans-row') : null;
    top.append(field||out,reset);
    board.append(top,help,body);host.prepend(board);
    let writing=false,sync;
    function display(raw){
      out.textContent=raw===''?'?':number(raw);
      out.classList.toggle('ap-set',raw!=='');
    }
    function send(value){
      if(input.disabled)return;
      const text=String(value);
      display(text);
      if(input.value===text)return;
      input.value=text;
      writing=true;
      try{input.dispatchEvent(new Event('input',{bubbles:true}));}
      finally{writing=false;}
    }
    input.oninput=()=>{
      if(writing)return;
      display(input.value);
      if(menu.value==='sort' && input.value)return;
      sync(input.value);
    };
    function render(){
      body.replaceChildren();
      const mode=menu.value;
      board.dataset.mode=mode;
      help.textContent=copy[mode==='sort'&&!q.orderCards?'arrangeDigits':prompts[mode]];
      sync=tools[mode]({q,body,send,visual});
      sync(input.value);
      display(input.value);
    }
    menu.onchange=render;
    render();
    wordChips(q,input);
    return board;
  }
  function game(q,input,visual){
    if(!input || !q)return;
    const host=el('div','math-desk ap-compact');
    input.parentElement.before(host);
    mount(q,input,host,visual,true);
  }
  return {mount,game,plan};
})();
