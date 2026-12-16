// Order follows translationLanguages after Hebrew. The game state survives language switches.
(() => {
  const text = {
    fishing:'דיג בזוגות|Pair fishing|Парная рыбалка|صيد الأزواج|Pêche en duo|Парна риболовля',
    rocket:'מרוץ החלל|Space race|Космическая гонка|سباق الفضاء|Course spatiale|Космічні перегони',
    chef:'מאפיית הקסם|Magic bakery|Волшебная пекарня|المخبز السحري|Boulangerie magique|Чарівна пекарня',
    dungeon:'מבוך הטירה|Castle maze|Лабиринт замка|متاهة القلعة|Labyrinthe du château|Лабіринт замку',
    builder:'בוני העיר|City builders|Строители города|بناة المدينة|Bâtisseurs de ville|Будівельники міста',
    trail:'שביל המספרים|Number trail|Тропа чисел|درب الأعداد|Sentier des nombres|Стежка чисел',
    lights:'שמונת האורות|Eight lights|Восемь огней|ثمانية أنوار|Huit lumières|Вісім вогників',
    vault:'כספת המספרים|Number vault|Числовой сейф|خزنة الأعداد|Coffre à nombres|Числовий сейф',
    fishingGoal:'מצאו זוגות דגים שסכומם שווה למטרה.|Catch pairs that add up to the target.|Лови пары рыб с нужной суммой.|اصطد أزواجًا مجموعها يساوي الهدف.|Attrape les paires qui donnent la somme visée.|Лови пари риб із потрібною сумою.',
    rocketGoal:'בחרו דחיפה אחת מכל עמודה כדי לנחות בדיוק על היעד.|Pick one boost per column to land exactly on target.|Выбери ускорение в каждом столбце, чтобы попасть в цель.|اختر دفعة من كل عمود للوصول إلى الهدف بدقة.|Choisis une poussée par colonne pour atteindre la cible.|Вибери прискорення в кожному стовпці, щоб влучити в ціль.',
    trailGoal:'פתרו וסדרו את האבנים מהערך הקטן לגדול.|Tap the stones from smallest result to largest.|Нажимай на камни от меньшего результата к большему.|اختر الحجارة من أصغر ناتج إلى أكبر ناتج.|Touche les pierres du plus petit résultat au plus grand.|Натискай на камені від найменшого результату до найбільшого.',
    builderGoal:'בנו כל מגדל לגובה המסומן. השתמשו בכל החלקים.|Build each tower to its marked height. Use every block.|Дострой башни до отметок. Используй все блоки.|ابنِ كل برج إلى الارتفاع المحدد واستعمل كل القطع.|Atteins la hauteur indiquée de chaque tour avec tous les blocs.|Добудуй вежі до позначок. Використай усі блоки.',
    lightsGoal:'הדליקו את כל הנרות. כל לחיצה מחליפה את מצב הנר ושכניו.|Light all eight. Each tap flips a candle and its neighbors.|Зажги все свечи. Нажатие переключает свечу и её соседей.|أضئ الشموع الثماني. كل ضغطة تعكس حال الشمعة وجارتيها.|Allume les huit bougies. Chaque touche inverse une bougie et ses voisines.|Запали всі свічки. Натискання перемикає свічку та її сусідів.',
    vaultGoal:'נחשו את המספר הסודי. כל ניחוש מצמצם את הטווח.|Find the secret number. Each guess narrows the range.|Угадай число. Каждая попытка сужает диапазон.|خمّن العدد السري. كل محاولة تضيّق النطاق.|Devine le nombre secret. Chaque essai réduit l’intervalle.|Вгадай число. Кожна спроба звужує діапазон.',
    dungeonGoal:'עברו ממשבצת למשבצת לפי גודל הצעד עד לדלת.|Follow the step size to reach the castle door.|Иди к двери замка, прибавляя указанный шаг.|أضف مقدار الخطوة للوصول إلى باب القلعة.|Ajoute le pas indiqué pour atteindre la porte du château.|Іди до дверей замку, додаючи вказаний крок.',
    chefGoal:'כאן המתכון למגש אחד. כמה צריך לכל המגשים?|This recipe makes one tray. How much for all the trays?|Рецепт на один противень. Сколько нужно на все?|هذه وصفة صينية واحدة. كم نحتاج لكل الصواني؟|Voici la recette pour une plaque. Combien pour toutes les plaques ?|Рецепт на одне деко. Скільки потрібно на всі?',
    arcade:'משחקים|Games|Игры|الألعاب|Jeux|Ігри',
    home:'חזרה לבית|Home|На главную|الرئيسية|Accueil|На головну',
    classic:'המשחק המקורי|Classic mode|Классический режим|الوضع الأصلي|Mode classique|Класичний режим',
    hint:'רמז|Hint|Подсказка|تلميح|Indice|Підказка',
    reset:'מהתחלה|Reset|Сначала|إعادة|Recommencer|Спочатку',
    check:'בדיקה|Check|Проверить|تحقق|Vérifier|Перевірити',
    low:'צריך יותר|Go higher|Нужно больше|جرّب أكبر|Plus haut|Потрібно більше',
    high:'צריך פחות|Go lower|Нужно меньше|جرّب أصغر|Plus bas|Потрібно менше',
    range:'בחרו מספר שלם בטווח|Pick a whole number in range|Выбери целое число в диапазоне|اختر عددًا صحيحًا ضمن النطاق|Choisis un entier dans l’intervalle|Вибери ціле число в діапазоні',
    smaller:'יש תוצאה קטנה יותר|There’s a smaller result|Есть результат меньше|هناك ناتج أصغر|Il y a un résultat plus petit|Є менший результат',
    step:'הוסיפו את הצעד למספר הנוכחי|Add the step to your number|Прибавь шаг к своему числу|أضف الخطوة إلى عددك|Ajoute le pas à ton nombre|Додай крок до свого числа',
    route:'הדרך הזו מובילה למבוי סתום. נסו שוב!|That leads to a dead end. Try again!|Тут тупик. Попробуй ещё!|هذا طريق مسدود. حاول مجددًا!|C’est une impasse. Réessaie !|Тут глухий кут. Спробуй ще!',
    good:'כל הכבוד!|Nice work!|Молодец!|أحسنت!|Bravo !|Молодець!',
    next:'לשלב הבא|Next stage|Дальше|المرحلة التالية|Étape suivante|Наступний етап',
    replay:'משחק חדש|Play again|Играть снова|العب مجددًا|Rejouer|Грати знову',
    complete:'השלמתם את כל השלבים!|All stages complete!|Все этапы пройдены!|أكملت كل المراحل!|Toutes les étapes terminées !|Усі етапи пройдено!',
    stage:'שלב|Stage|Этап|مرحلة|Étape|Етап',
    tray:'מגשים|Trays|Противни|صوانٍ|Plaques|Дека',
    prize:'הפרס שלכם|Your reward|Твоя награда|جائزتك|Ta récompense|Твоя нагорода',
    pick:'בחרו משחק ואספו כוכבים|Choose a game and collect stars|Выбери игру и собирай звёзды|اختر لعبة واجمع النجوم|Choisis un jeu et gagne des étoiles|Обери гру та збирай зірки',
    on:'דולק|Lit|Горит|مضيئة|Allumée|Горить',
    off:'כבוי|Unlit|Не горит|مطفأة|Éteinte|Не горить'
  };
  const t=key=>text[key].split('|')[translationLanguages.indexOf(activeLanguage)+1];
  const colors={fishing:'#42bbd0',rocket:'#363466',chef:'#ffa884',dungeon:'#7965a4',builder:'#8cd9ec',trail:'#8ad9c4',vault:'#456697',lights:'#37346c'};
  const ids=Object.keys(colors);
  const prizes={
    fishing:['🐚','🐡','🐬'], rocket:['☄️','🛰️','🪐'], chef:['🍪','🧁','🎂'], dungeon:['🗝️','🛡️','👑'],
    builder:['🏠','🏫','🏰'], trail:['🥾','🧭','🏔️'], vault:['🪙','💎','🏆'], lights:['🕯️','🌀','🕎']
  };
  const earned=key=>prizes[key].slice(0,stars(key)).join('');
  const screen=document.getElementById('minigameScreen');
  const {signed}=SparkRounds;
  const grade=()=>('אבגדהוז'.indexOf(window.GRADE_CONFIG?.gradeId||'ב')+1)||2;
  const storageKey=()=>`brainspark.arcade.${window._fbUser?.uid||'guest'}.${grade()}`;
  function stars(id){
    try{return Math.min(3,Math.max(0,parseInt(localStorage.getItem(storageKey()+'.'+id),10)||0))}catch{return 0}
  }
  const medal=n=>`<span class="spark-stars" dir="ltr" aria-label="${n}/3">${[1,2,3].map(i=>`<span class="${i<=n?'earned':''}">${i<=n?'★':'☆'}</span>`).join('')}</span>`;
  const art=(id,progress)=>`<span class="spark-scene" style="--sky:${colors[id]}">${arcadeArt(id,progress)}</span>`;
  const score=()=>ids.reduce((n,id)=>n+stars(id),0);
  function homeTile(){
    const b=document.getElementById('minigamesBtn');
    if(b)b.innerHTML=`<span class="spark-pad" aria-hidden="true">🎮</span><strong>${t('arcade')}</strong><bdi dir="ltr">⭐ ${score()} / 24</bdi>`;
  }
  let id,stage,board,hint,message,won;
  function hub(){
    id=null;
    screen.style.removeProperty('padding');
    screen.style.removeProperty('overflow-y');
    screen.style.removeProperty('align-items');
    show('minigameScreen');
    screen.innerHTML=`<section class="spark spark-hub" data-no-translate>
      <header><div><h1>${t('arcade')} <bdi dir="ltr">⭐ ${score()} / 24</bdi></h1><p>${t('pick')}</p></div>
      <button data-action="home">${t('home')}</button></header>
      <div class="spark-grid">${ids.map(key=>`<button data-game="${key}">
        ${art(key)}<strong>${t(key)}</strong><span class="spark-desc">${t(key+'Goal')}</span>
        <span class="spark-foot">${medal(stars(key))}<span class="stickers" aria-hidden="true">${earned(key)}</span><span class="spark-play" aria-hidden="true">▶</span></span></button>`).join('')}</div></section>`;
    window.scrollTo(0,0);
  }
  function start(key,level){
    id=key;stage=level;
    board=SparkRounds[id](grade(),stage);
    won=false;hint=null;message='';
    render();
    window.scrollTo(0,0);
  }
  const action=(i,label,disabled=false,selected=false,active=true)=>`<button data-move="${i}" class="${active&&i===hint?'suggested':''} ${selected?'chosen':''}" ${disabled?'disabled':''}>${label}</button>`;
  const row=html=>`<div class="spark-row">${html}</div>`;
  const goal=html=>`<div class="spark-goal">${html}</div>`;
  const views={
    fishing:b=>goal(`🎯 ${b.target} &nbsp; · &nbsp; ${b.first===null?'?':b.fish[b.first]} + ? = ${b.target}`)+
      `<div class="shoal">${b.fish.map((n,i)=>action(i,b.caught.has(i)?'✓':`<span>${['🐠','🐟','🐡'][i%3]}</span> ${n}`,b.caught.has(i),i===b.first)).join('')}</div>`,
    trail:b=>goal('🥾 '+b.tiles.map((_,i)=>b.path.length>i?'●':'○').join(' ')+' 🏁')+
      row(b.tiles.map(({label},i)=>action(i,b.path.includes(i)?'✓ '+label:label,b.path.includes(i))).join('')),
    dungeon:b=>goal(`🗝️ ${b.tiles[b.route.at(-1)]} + ${b.step} = ?`)+
      `<div class="castle" style="--cols:${b.side}">${b.tiles.map((n,i)=>action(i,(b.route.at(-1)===i?'🗝️':i===b.end?'🚪':b.route.includes(i)?'✓':'')+n,b.route.includes(i),b.route.at(-1)===i)).join('')}</div>`,
    rocket:b=>goal(`🚀 ${b.current()} &nbsp; → &nbsp; 🪐 ${b.target}`)+
      `<div class="boosts">${b.lanes.map((lane,j)=>`<div>${j===b.moves.length?'🚀':j<b.moves.length?'✓':'·'}${lane.map((n,i)=>action(i,signed(n),j!==b.moves.length,b.moves[j]===n,j===b.moves.length)).join('')}</div>`).join('')}</div>`,
    builder:b=>`<div class="skyline">${b.built.map((v,i)=>`<div class="${i===b.tower()?'building':''}"><b>${i===b.tower()?'🏗️ ':''}${v}/${b.heights[i]}</b><div style="height:${100*b.heights[i]/Math.max(...b.heights)}px"><i style="height:${100*v/b.heights[i]}%"></i></div></div>`).join('')}</div>`+
      row(b.pieces.map((n,i)=>action(i,'+'+n,b.used.includes(i))).join('')),
    chef:b=>{
      const food=['🥚','🍓','🍫'],i=b.served.length;
      return goal(b.orders.map((o,j)=>o.x+' '+food[j]).join(' + '))+
        `<div dir="auto" class="trays">${t('tray')}: ${b.trays}</div>`+
        goal(b.orders.map((o,j)=>`${food[j]} × ${b.served[j]??(j===i?'?':'…')}`).join(' &nbsp; '))+
        row(b.orders[i].choices.map((n,k)=>action(k,food[i]+' '+n)).join(''));
    },
    lights:b=>goal('🕎 '+b.on.filter(Boolean).length+' / 8')+
      `<div class="candlestand">${b.on.map((lit,i)=>action(i,`<span role="img" aria-label="${t(lit?'on':'off')}" class="wax ${lit?'burning':''}"></span>${i+1}`)).join('')}</div>`,
    vault:b=>goal(`${b.lo} ≤ 🔐 ≤ ${b.hi}`)+
      `<form class="dial"><input dir="ltr" type="number" inputmode="${b.lo<0?'text':'numeric'}" required aria-label="${t('vault')}" value="${hint??''}"><button>${t('check')}</button></form>
       <div class="guesses">${b.guesses.slice(-5).map(n=>`<b>${n} ${n<b.lo?'↑':'↓'}</b>`).join('')}</div>`
  };
  // Recap the player's actual solution, including any alternative route.
  function recap(b){
    switch(id){
      case 'fishing':{
        const values=[...b.caught].map(i=>b.fish[i]);
        return values.flatMap((v,i)=>i%2?[]:[`${v} + ${values[i+1]} = ${b.target}`]);
      }
      case 'chef':return b.orders.map(o=>`${o.x} × ${b.trays} = ${o.correct}`);
      case 'dungeon':return [b.route.map(i=>b.tiles[i]).join(' → ')];
      case 'trail':return [b.path.map(i=>b.tiles[i].label).join(' < ')];
      case 'rocket':return [`${b.target-b.moves.reduce((a,v)=>a+v,0)} ${b.moves.map(signed).join(' ')} = ${b.target}`];
      case 'vault':return ['🔓 '+b.guesses.at(-1)];
      case 'lights':return ['🕎 8 / 8'];
      case 'builder':{
        const pieces=b.used.map(i=>b.pieces[i]);
        return b.heights.map(h=>{
          let rest=h;
          const tower=[];
          while(rest>0){const n=pieces.shift();tower.push(n);rest-=n}
          return tower.join(' + ')+' = '+h;
        });
      }
    }
  }
  function render(){
    const selected=document.activeElement?.dataset.move;
    const raw=screen.querySelector('.dial input')?.value;
    screen.innerHTML=`<section class="spark spark-game" data-no-translate>
      <header><button data-action="hub">🎮 ${t('arcade')}</button><h1>${t(id)}</h1>${medal(won?stage+1:stage)}</header>
      <div class="spark-frame" data-world="${id}">
        ${art(id,board)}
        ${won?`<div class="spark-won"><div aria-label="${t('prize')}">${prizes[id][stage]}</div><h2>${t(stage===2?'complete':'good')}</h2>
          <div dir="ltr" class="spark-recap">${recap(board).map(line=>`<b>${line}</b>`).join('')}</div>
          ${medal(stage+1)}<button data-action="next">${t(stage===2?'replay':'next')}</button></div>`:
        `<div class="spark-task"><b>${t('stage')} <bdi dir="ltr">${stage+1} / 3</bdi> · ${prizes[id][stage]}</b><p>${t(id+'Goal')}</p></div>
        <div dir="ltr" class="spark-board">${views[id](board)}</div>
        <output role="status" class="${message==='good'?'positive':''}">${message?t(message):hint!==null?'💡 '+t('hint'):''}</output>
        <div class="spark-tools"><button data-action="hint">💡 ${t('hint')}</button><button data-action="reset">↻ ${t('reset')}</button></div>`}
      </div><div class="spark-modes">${stars(id)>0?`<div class="spark-levels"><span>${t('stage')}</span>${[0,1,2].map(n=>n<=stars(id)?`<button data-stage="${n}" aria-pressed="${stage===n}">${n+1}</button>`:'').join('')}</div>`:''}<button data-action="classic">${t('classic')}</button></div></section>`;
    const input=screen.querySelector('.dial input');
    if(input&&hint===null&&raw&&message==='range') input.value=raw;
    if(won && !matchMedia('(prefers-reduced-motion:reduce)').matches){
      for(let i=0;i<16;i++){
        const dot=document.createElement('i');
        dot.className='spark-confetti';
        dot.style.background=['#f68864','#fbbd30','#65c7c4','#9f89e3'][i%4];
        screen.querySelector('.spark-won').append(dot);
        const angle=2*Math.PI*i/16;
        dot.animate([{transform:'scale(0)'},{opacity:1,offset:.3},{transform:`translate(${Math.cos(angle)*128}px,${Math.sin(angle)*88}px) rotate(200deg)`,opacity:0}],{duration:850,easing:'ease-out'}).onfinish=()=>dot.remove();
      }
    }
    const focus=won?screen.querySelector('[data-action=next]'):screen.querySelector('.suggested:enabled')||
      screen.querySelector(`[data-move="${selected}"]:enabled`);
    if(focus&&!focus.disabled)focus.focus({preventScroll:true});
    else if(selected!==undefined) screen.querySelector('[data-move]:enabled')?.focus({preventScroll:true});
  }
  function move(i){
    if(won)return;
    hint=null;
    message=board.play(i)||'';
    if(message==='win'){
      won=true;
      try{localStorage.setItem(storageKey()+'.'+id,Math.max(stage+1,stars(id)))}catch{}
      homeTile();
    }
    render();
  }
  screen.addEventListener('submit',e=>{
    if(!e.target.matches('.dial'))return;
    e.preventDefault();
    move(e.target.querySelector('input').valueAsNumber);
    screen.querySelector('.dial input')?.focus({preventScroll:true});
  });
  screen.addEventListener('click',e=>{
    const btn=e.target.closest('.spark button');
    if(!btn||btn.disabled)return;
    const data=btn.dataset;
    if(data.stage!==undefined)return start(id,Number(data.stage));
    if(data.game)return start(data.game,stars(data.game)%3);
    if(data.move!==undefined)return move(Number(data.move));
    switch(data.action){
      case 'home':show('home');break;
      case 'hub':hub();break;
      case 'next':start(id,(stage+1)%3);break;
      case 'reset':board.reset();hint=null;message='';render();break;
      case 'hint':
        hint=board.hint();message='';render();
        screen.querySelector('.dial input')?.focus({preventScroll:true});
        break;
      case 'classic':{
        window._launchGame(id);
        if(!screen.querySelector('[data-menu]')){
          const nav=document.createElement('button');
          nav.className='spark-return';
          nav.textContent='🎮 '+t('arcade');
          nav.onclick=()=>{window[arcadeLaunchers[id]].exit(true);};
          screen.prepend(nav);
        }
        window.scrollTo(0,0);break;
      }
    }
  });
  document.addEventListener('brainspark-language-change',()=>{
    homeTile();
    if(screen.classList.contains('on')&&screen.querySelector('.spark'))id?render():hub();
  });
  window.openMinigames=hub;
  window.refreshArcadeTile=homeTile;
  homeTile();
})();
