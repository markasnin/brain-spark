// Order follows translationLanguages after Hebrew. The game state survives language switches.
(() => {
  const text = {
    ...MushroomMemory.words,
    quest:'הרפתקת ספארק|Spark Quest|Квест «Искра»|مغامرة سبارك|Aventure Spark|Квест «Іскра»',
    questIntro:'שלושה משחקים שונים בהרפתקה אחת!|Play three different games on one adventure.|Три разные игры в одном приключении!|ثلاث ألعاب مختلفة في مغامرة واحدة!|Trois jeux différents en une seule aventure !|Три різні гри в одній пригоді!',
    resume:'המשך|Continue|Продолжить|متابعة|Continuer|Продовжити',
    begin:'התחלה|Start|Начать|ابدأ|Commencer|Почати',
    questDone:'השלמתם את ההרפתקה!|Quest complete!|Квест пройден!|أكملت المغامرة!|Aventure terminée !|Квест пройдено!',
    newQuest:'הרפתקה חדשה|New quest|Новый квест|مغامرة جديدة|Nouvelle aventure|Новий квест',
    nextGame:'למשחק הבא|Next game|Следующая игра|اللعبة التالية|Jeu suivant|Наступна гра',
    stopLabel:'תחנה|Stop|Остановка|محطة|Étape|Зупинка',
    recap:'הצגת הפתרונות|See solutions|Показать решения|عرض الحلول|Voir les solutions|Показати розв’язки',
    undo:'ביטול צעד|Undo|Отменить ход|تراجع|Annuler le coup|Скасувати хід',
    sound:'אפקטים קוליים|Sound effects|Звуковые эффекты|المؤثرات الصوتية|Effets sonores|Звукові ефекти',
    needed:'עוד צריך|Still needed|Ещё нужно|ما زال ينقصك|Il manque encore|Ще потрібно',
    progressLabel:'התקדמות|Progress|Прогресс|التقدم|Progression|Поступ',
    fishingSkill:'מצאו זוגות|Match pairs|Найди пары|ابحث عن أزواج|Forme des paires|Знайди пари',
    rocketSkill:'תכננו טיסה|Plan a flight|Спланируй полёт|خطط لرحلة|Prépare ton vol|Сплануй політ',
    chefSkill:'ערבבו מרכיבים|Mix ingredients|Смешай ингредиенты|اخلط المكونات|Mélange les ingrédients|Змішай інгредієнти',
    dungeonSkill:'מצאו דרך|Find a path|Найди путь|ابحث عن طريق|Trouve un chemin|Знайди шлях',
    builderSkill:'ערמו קוביות|Stack blocks|Сложи блоки|رصّ المكعبات|Empile les blocs|Склади блоки',
    trailSkill:'סדרו מספרים|Order numbers|Расставь числа по порядку|رتّب الأعداد|Range les nombres|Упорядкуй числа',
    lightsSkill:'הדליקו נרות|Light candles|Зажги свечи|أشعل الشموع|Allume les bougies|Запали свічки',
    vaultSkill:'פצחו את הקוד|Crack the code|Разгадай код|فكّ الرمز|Déchiffre le code|Розгадай код',
    arrowHint:'הזיזו את המחוון או הקלידו מספר.|Use the slider or type a number.|Передвинь ползунок или введи число.|حرّك شريط التمرير أو اكتب عددًا.|Déplace le curseur ou tape un nombre.|Посунь повзунок або введи число.',
    solved:'פתרתם את זה!|You solved it!|Задача решена!|أحسنت الحل!|Tu as trouvé !|Розв’язано!',
    soundOff:'הצליל כבוי|Sound off|Звук выключен|الصوت متوقف|Son désactivé|Звук вимкнено',
    soundOn:'הצליל מופעל|Sound on|Звук включён|الصوت مفعّل|Son activé|Звук увімкнено',
    fishing:'דיג בזוגות|Pair fishing|Парная рыбалка|صيد الأزواج|Pêche en duo|Парна риболовля',
    rocket:'מרוץ החלל|Space race|Космическая гонка|سباق الفضاء|Course spatiale|Космічні перегони',
    chef:'מאפיית הקסם|Magic bakery|Волшебная пекарня|المخبز السحري|Boulangerie magique|Чарівна пекарня',
    dungeon:'מבוך הטירה|Castle maze|Лабиринт замка|متاهة القلعة|Labyrinthe du château|Лабіринт замку',
    builder:'בוני העיר|City builders|Строители города|بناة المدينة|Bâtisseurs de ville|Будівельники міста',
    trail:'שביל המספרים|Number trail|Тропа чисел|درب الأعداد|Sentier des nombres|Стежка чисел',
    lights:'שמונת האורות|Eight lights|Восемь огней|ثمانية أنوار|Huit lumières|Вісім вогників',
    vault:'כספת המספרים|Number vault|Числовой сейф|خزنة الأعداد|Coffre à nombres|Числовий сейф',
    fishingGoal:'מצאו זוגות דגים שסכומם שווה למטרה.|Catch pairs that add up to the target.|Лови пары рыб с нужной суммой.|اصطد أزواجًا مجموعها يساوي الهدف.|Attrape les paires qui donnent la somme visée.|Лови пари риб із потрібною сумою.',
    rocketGoal:'בחרו דחיפה אחת בכל צעד כדי לנחות בדיוק על היעד.|Choose one boost at each step to land exactly on target.|Выбери одно ускорение на каждом шаге, чтобы попасть в цель.|اختر دفعة في كل خطوة للوصول إلى الهدف بدقة.|Choisis une poussée à chaque étape pour atteindre la cible.|Обери одне прискорення на кожному кроці, щоб влучити в ціль.',
    builderGoal:'בנו כל מגדל לגובה המסומן. השתמשו בכל החלקים.|Build each tower to its marked height. Use every block.|Дострой башни до отметок. Используй все блоки.|ابنِ كل برج إلى الارتفاع المحدد واستعمل كل القطع.|Atteins la hauteur indiquée de chaque tour avec tous les blocs.|Добудуй вежі до позначок. Використай усі блоки.',
    trailGoal:'גררו או הקישו על האבנים לפי סדר התוצאות, מהקטנה לגדולה.|Drag or tap the stones in order from the smallest result to the largest.|Перетащи или нажми на камни по порядку от меньшего результата к большему.|اسحب الحجارة أو اضغط عليها بالترتيب من أصغر ناتج إلى أكبر ناتج.|Glisse ou touche les pierres du plus petit résultat au plus grand.|Перетягни або натисни на камені від найменшого результату до найбільшого.',
    bank:'בנק התרגילים|Stone bank|Камни|بنك الحجارة|Réserve de pierres|Камені',
    position:'מקום|Position|Место|الموضع|Position|Місце',
    smallest:'הכי קטן|Smallest|Меньше|الأصغر|Plus petit|Найменше',
    largest:'הכי גדול|Largest|Больше|الأكبر|Plus grand|Найбільше',
    reorder:'בדקו את שתי האבנים המסומנות. אפשר לגרור כדי להחליף ביניהן.|Check the marked pair. Drag one onto the other to swap.|Проверь отмеченную пару. Перетащи один камень на другой, чтобы поменять их местами.|راجع الحجرين المحددين. اسحب أحدهما فوق الآخر لتبديلهما.|Vérifie la paire indiquée. Glisse une pierre sur l’autre pour les échanger.|Перевір позначену пару. Перетягни один камінь на інший, щоб поміняти їх місцями.',
    retry:'כמעט! נסו שוב.|Almost! Try again.|Почти! Попробуй ещё.|اقتربت! حاول مجددًا.|Presque ! Réessaie.|Майже! Спробуй ще.',
    lightsGoal:'פתרו את החידה והדליקו את הנר עם מספר התשובה.|Solve the clue and light the candle with that number.|Реши задачу и зажги свечу с номером ответа.|حل اللغز وأضئ الشمعة التي تحمل رقم الإجابة.|Trouve la réponse et allume la bougie qui porte ce nombre.|Розв’яжи завдання й запали свічку з номером відповіді.',
    dungeonGoal:'פתרו כל חידה ועברו לחדר הסמוך עם התשובה עד שתגיעו לדלת.|Solve each clue and step into the neighboring room with the answer to reach the door.|Решай задачи и переходи в соседнюю комнату с ответом, чтобы дойти до двери.|حلّ كل لغز وانتقل إلى الغرفة المجاورة التي تحمل الإجابة حتى تصل إلى الباب.|Résous chaque énigme et avance dans la case voisine avec la réponse pour atteindre la porte.|Розв’язуй завдання й переходь до сусідньої кімнати з відповіддю, щоб дістатися дверей.',
    vaultGoal:'פתרו את הרמז כדי לפתוח את הכספת. כל ניחוש מצמצם את הטווח.|Solve the clue to unlock the vault. Each guess narrows the range.|Реши задачу, чтобы открыть сейф. Каждая попытка сужает диапазон.|حل اللغز لفتح الخزنة. كل محاولة تضيّق النطاق.|Résous l’énigme pour ouvrir le coffre. Chaque essai réduit l’intervalle.|Розв’яжи завдання, щоб відкрити сейф. Кожна спроба звужує діапазон.',
    chefGoal:'השלימו את המתכון. כמה צריך מכל מרכיב?|Complete the recipe. How much of each ingredient do you need?|Дополни рецепт. Сколько нужно каждого ингредиента?|أكمل الوصفة. ما الكمية اللازمة من كل مكوّن؟|Complète la recette. Quelle quantité faut-il de chaque ingrédient ?|Доповни рецепт. Скільки потрібно кожного інгредієнта?',
    chefOne:'כמה עוד צריך להוסיף כדי למלא את המגש?|How many more do you need to fill the tray?|Сколько ещё нужно, чтобы заполнить противень?|كم تحتاج لإكمال الصينية؟|Combien faut-il en ajouter pour remplir la plaque ?|Скільки ще треба, щоб заповнити деко?',
    chefSix:'ביחס בין מספר המגשים לכמות המרכיב, מצאו את הכמות החסרה.|Each ratio is trays to ingredient quantity. Find the missing quantity.|В каждой паре сначала число противней, затем количество ингредиента. Найди пропуск.|كل نسبة هي عدد الصواني إلى كمية المكوّن. أوجد الكمية الناقصة.|Chaque rapport indique les plaques puis la quantité. Trouve la quantité manquante.|У кожній парі спершу кількість дек, потім кількість інгредієнта. Знайди пропуск.',
    chefSeven:'בכל מגש יש כמות שווה ועוד כמה נשארו בצד. מצאו כמה יש במגש אחד (x).|Each tray holds the same amount, with a few left over. Find the amount per tray (x).|На каждом противне поровну, ещё несколько штук осталось. Найди количество на одном противне (x).|في كل صينية نفس الكمية مع بضع قطع متبقية. أوجد الكمية في الصينية الواحدة (x).|Chaque plaque en contient autant, avec quelques pièces en plus. Trouve la quantité par plaque (x).|На кожному деку порівну, ще кілька штук залишилося. Знайди кількість на одному деку (x).',
    arcade:'משחקים|Games|Игры|الألعاب|Jeux|Ігри',
    home:'חזרה לבית|Home|На главную|الرئيسية|Accueil|На головну',
    classic:'המשחק המקורי|Classic mode|Классический режим|الوضع الأصلي|Mode classique|Класичний режим',
    hint:'רמז|Hint|Подсказка|تلميح|Indice|Підказка',
    reset:'מהתחלה|Reset|Сначала|إعادة|Recommencer|Спочатку',
    check:'בדיקה|Check|Проверить|تحقق|Vérifier|Перевірити',
    low:'צריך יותר|Go higher|Нужно больше|جرّب أكبر|Plus haut|Потрібно більше',
    high:'צריך פחות|Go lower|Нужно меньше|جرّب أصغر|Plus bas|Потрібно менше',
    range:'בחרו מספר שלם בטווח|Pick a whole number in range|Выбери целое число в диапазоне|اختر عددًا صحيحًا ضمن النطاق|Choisis un entier dans l’intervalle|Вибери ціле число в діапазоні',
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
  const colors={mushroom:'#87d6ed',fishing:'#42bbd0',rocket:'#363466',chef:'#ffa884',dungeon:'#7965a4',builder:'#8cd9ec',trail:'#8ad9c4',vault:'#456697',lights:'#37346c'};
  const ids=Object.keys(colors);
  const prizes={
    mushroom:['🍄','🌼','👑'],
    fishing:['🐚','🐡','🐬'], rocket:['☄️','🛰️','🪐'], chef:['🍪','🧁','🎂'], dungeon:['🗝️','🛡️','👑'],
    builder:['🏠','🏫','🏰'], trail:['🥾','🧭','🏔️'], vault:['🪙','💎','🏆'], lights:['🕯️','🌀','🕎']
  };
  const earned=key=>prizes[key].slice(0,stars(key)).join('');
  const screen=document.getElementById('minigameScreen');

  const grade=()=>'אבגדהוז'.indexOf(arcadeGradeId()||'-')+1;
  const gradeLabel=()=>interfaceText('כיתה '+arcadeGradeId());
  const storageKey=()=>`brainspark.arcade.${window._fbUser?.uid||'guest'}.${grade()}`;
  function stars(id){
    try{return Math.min(3,Math.max(0,parseInt(localStorage.getItem(storageKey()+'.'+id),10)||0))}catch{return 0}
  }
  const medal=n=>`<span class="spark-stars" dir="ltr" aria-label="${n}/3">${[1,2,3].map(i=>`<span class="${i<=n?'earned':''}">${i<=n?'★':'☆'}</span>`).join('')}</span>`;
  const art=(id,progress)=>id==='mushroom'?MushroomMemory.thumbnail(!!progress):`<span class="spark-scene" style="--sky:${colors[id]}">${arcadeArt(id,progress)}</span>`;
  const score=()=>ids.reduce((n,id)=>n+stars(id),0);
  function homeTile(){
    const b=document.getElementById('minigamesBtn');
    if(!b)return;
    b.disabled=!grade();
    b.innerHTML=`<span class="spark-pad" aria-hidden="true">🎮</span><strong>${t('arcade')}</strong><bdi dir="ltr">⭐ ${score()} / ${ids.length*3}</bdi>`;
  }
  let id,stage,board,hint,message,won,payout;
  async function awardStage(){
    const round=board;
    payout='saving';
    const result=screen.querySelector('.ss-result');
    if(result)result.innerHTML=SparkShop.result(2*(stage+1),payout);
    const saved=await SparkShop.earn(2*(stage+1),true);
    if(round!==board||!won)return;
    payout=saved?'saved':'failed';
    const current=screen.querySelector('.ss-result');
    if(current)current.innerHTML=SparkShop.result(2*(stage+1),payout);
  }
  // Save completed stops per player and grade, never a partly solved round.
  const symbols={mushroom:'🍄',fishing:'🐠',rocket:'🚀',chef:'🧁',builder:'🏗️',dungeon:'🏰',lights:'🕯️',vault:'🔐',trail:'🥾'};
  let trip,inQuest=false,trailHistory=[],feedback='';
  function saveTrip(){
    try{localStorage.setItem(trip.key,JSON.stringify({games:trip.games,done:trip.done}))}catch{}
  }
  function loadTrip(){
    const key=storageKey()+'.quest';
    let saved;
    try{saved=JSON.parse(localStorage.getItem(key))}catch{}
    if(Array.isArray(saved?.games)&&saved.games.length===3&&new Set(saved.games).size===3&&
      saved.games.every(game=>ids.includes(game))&&Number.isInteger(saved.done)&&saved.done>=0&&saved.done<=3){
      trip={key,games:saved.games,done:saved.done};
    }else if(trip?.key!==key){
      trip={key,done:0,games:[]};
      planTrip();
    }
  }
  function planTrip(){
    const bag=ids.filter(k=>!trip.games.includes(k));
    trip.games=[];
    while(trip.games.length<3)trip.games.push(bag.splice(Math.floor(Math.random()*bag.length),1)[0]);
    trip.done=0;
    saveTrip();
  }
  function nextStop(){
    loadTrip();
    if(trip.done===3)planTrip();
    const key=trip.games[trip.done];
    const unlocked=stars(key);
    start(key,unlocked===3?trip.done:unlocked,true);
  }
  function routeMap(){
    return `<span class="spark-stops">${trip.games.map((key,i)=>
      `<span class="${i<trip.done?'passed':i===trip.done?'here':''}" title="${t(key)}" role="img" aria-label="${t(key)}">${symbols[key]}</span>`).join('')}</span>`;
  }
  function questCard(){
    const {done}=trip;
    const cta=done===3?'newQuest':done?'resume':'begin';
    return `<button data-action="quest" class="spark-quest">
      <span class="quest-label"><strong>${t('quest')}</strong><small>${done===3?t('questDone'):done?t('stopLabel')+' '+(done+1)+' · '+t(trip.games[done]):t('questIntro')}</small></span>
      ${routeMap()}<span class="quest-go">${t(cta)} <span aria-hidden="true">▶</span></span>
    </button>`;
  }
  let audio,sound=false;
  try{sound=localStorage.getItem('brainspark.arcade.sound')==='on'}catch{}
  function playCue(event){
    if(!sound||!window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const notes=event==='win'?[523,659,784,1047]:event==='good'?[523,784]:event==='tap'?[660]:[349,294];
      notes.forEach((hz,i)=>{
        const tone=audio.createOscillator(),volume=audio.createGain();
        const start=audio.currentTime+i*.095;
        tone.frequency.value=hz;
        tone.connect(volume).connect(audio.destination);
        volume.gain.setValueAtTime(0,start);
        volume.gain.linearRampToValueAtTime(.045,start+.012);
        volume.gain.exponentialRampToValueAtTime(.0001,start+.26);
        tone.start(start);tone.stop(start+.28);
      });
    }catch{} // Audio is optional.
  }
  function soundButton(){
    return `<button data-action="sound" title="${t(sound?'soundOn':'soundOff')}" aria-label="${t('sound')}" aria-pressed="${sound}">${sound?'🔊':'🔇'}</button>`;
  }
  function hub(){
    if(window.BrainAssets?.defer('arcade',hub))return;
    if(!grade())return;
    stopDrag();
    id=null;inQuest=false;loadTrip();
    screen.style.removeProperty('padding');
    screen.style.removeProperty('overflow-y');
    screen.style.removeProperty('align-items');
    show('minigameScreen');
    screen.innerHTML=`<section class="spark spark-hub" data-no-translate>
      <header><div><h1>${t('arcade')} <bdi dir="ltr">⭐ ${score()} / ${ids.length*3}</bdi></h1><p>${gradeLabel()} · ${t('pick')}</p></div>
      <button data-action="home">${t('home')}</button></header>
      <div class="spark-features">${questCard()}${SparkShop.banner()}</div>
      <div class="spark-grid">${ids.map(key=>`<button data-game="${key}">
        ${art(key)}<strong>${t(key)}</strong><span class="spark-desc">${t(key+'Skill')}</span>
        <span class="spark-foot">${medal(stars(key))}<span class="stickers" aria-hidden="true">${earned(key)}</span><span class="spark-play" aria-hidden="true">▶</span></span></button>`).join('')}</div></section>`;
    window.scrollTo(0,0);
  }
  // Count actual rounds, excluding a board previewed on the way to classic mode.
  let played;
  function beginPlay(){
    if(played===board)return;
    played=board;
    window.BrainActivity?.startGame(id);
  }
  function start(key,level,quest=false){
    window.BrainActivity?.stopGame();
    if(!grade())return;
    id=key;stage=level;
    if(id==='mushroom')MushroomMemory.reset();
    inQuest=quest;feedback='';trailHistory=[];
    board=SparkRounds[id](grade(),stage);
    won=false;hint=null;message='';
    render();
    window.scrollTo(0,0);
  }
  const action=(i,label,disabled=false,selected=false,active=true)=>`<button data-move="${i}" class="${active&&i===hint?'suggested':''} ${selected?'chosen':''}" ${disabled?'disabled':''}>${label}</button>`;
  const row=html=>`<div class="spark-row">${html}</div>`;
  const goal=html=>`<div class="spark-goal">${html}</div>`;
  // The bank keeps fixed positions while tiles move, so a drop never shifts
  // the next target under the player's finger. Math runs left to right in RTL too.
  function renderTrail(b){
    const count=b.tiles.length;
    const mismatch=message==='reorder'?b.slots.findIndex((v,j)=>j>0&&b.tiles[b.slots[j-1]].n>b.tiles[v].n):-1;
    const selected=hint===null?-1:b.hintSlot();
    const tile=(i,slot)=>{
      const inBank=slot===undefined;
      const filled=i!==null;
      const marked=!inBank&&mismatch>0&&(slot===mismatch||slot===mismatch-1);
      const name=filled?b.tiles[i].label:'';
      const label=inBank?name:`${t('position')} ${slot+1} ${name}`;
      return `<button type="button" class="trail-tile ${filled?'stone':'open-slot'} ${filled&&i===hint?'suggested':''} ${slot===selected?'destination':''} ${marked?'inverted':''}"
        ${inBank?'':`data-slot="${slot}"`} ${filled?`data-stone="${i}"`:'disabled'} aria-label="${label}">
        ${inBank?'':`<small aria-hidden="true">${slot+1}</small>`}${name}</button>`;
    };
    return `<div class="trail-activity" data-count="${count}">
      ${b.x!==null?goal('x = '+mathNumber(b.x)):''}
      <div class="trail-label"><span dir="auto">${t('bank')}</span><span>${count-b.path.length} / ${count}</span></div>
      <div class="trail-list trail-bank" data-bank>${b.tiles.map((_,i)=>b.slots.includes(i)?'<span class="trail-shadow" aria-hidden="true"></span>':tile(i)).join('')}</div>
      <div class="trail-label"><span dir="auto">🥾 ${t('smallest')}</span><span class="trail-line"></span><span dir="auto">${t('largest')} 🏁</span></div>
      <div class="trail-list trail-slots">${b.slots.map((v,i)=>tile(v,i)).join('')}</div>
      <button class="trail-check" data-action="check" ${b.slots.includes(null)?'disabled':''}>${t('check')} ✓</button>
    </div>`;
  }
  function placeTile(i,to){
    const old=board.slots.slice();
    board.place(i,to);
    if(old.some((v,k)=>board.slots[k]!==v)){
      beginPlay();
      trailHistory.push(old);
      if(trailHistory.length>50)trailHistory.shift();
      playCue('tap');
    }
    message='';hint=null;
    render();
    const landed=screen.querySelector(`[data-stone="${i}"]`);
    if(landed&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      landed.animate([{transform:'scale(.93)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:225,easing:'ease-out'});
    }
    const focus=screen.querySelector('.trail-bank [data-stone]')||screen.querySelector('.trail-check');
    focus?.focus({preventScroll:true});
  }
  let drag=null;
  function stopDrag(){
    if(!drag)return;
    drag.preview?.remove();
    drag.tile.classList.remove('lifting');
    drag.over?.classList.remove('over');
    drag=null;
  }
  function dropTarget(e){
    return document.elementFromPoint(e.clientX,e.clientY)?.closest('.trail-list [data-slot],.trail-list[data-bank]');
  }
  screen.addEventListener('pointerdown',e=>{
    const tile=e.target.closest('[data-stone]');
    if(!tile||drag||!e.isPrimary||e.button!==0)return;
    tile.setPointerCapture(e.pointerId);
    drag={tile,pointer:e.pointerId,x:e.clientX,y:e.clientY};
  });
  screen.addEventListener('pointermove',e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    if(!drag.preview){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      const preview=document.createElement('span');
      preview.dir='ltr';
      preview.className='trail-preview';
      preview.textContent=board.tiles[Number(drag.tile.dataset.stone)].label;
      document.body.append(preview);
      drag.preview=preview;
      drag.tile.classList.add('lifting');
    }
    drag.preview.style.left=e.clientX+'px';
    drag.preview.style.top=e.clientY+'px';
    drag.over?.classList.remove('over');
    drag.over=dropTarget(e);
    drag.over?.classList.add('over');
  });
  screen.addEventListener('pointerup',e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const {tile,preview}=drag;
    const target=dropTarget(e);
    stopDrag();
    if(!preview)return; // Ordinary taps use the same click path as the keyboard.
    // Re-render even on a cancelled drop so the old button cannot also fire a click.
    if(!target){render();return}
    placeTile(Number(tile.dataset.stone),target.hasAttribute('data-bank')?null:Number(target.dataset.slot));
  });
  for(const type of ['lostpointercapture','pointercancel']){
    screen.addEventListener(type,e=>{if(drag?.pointer===e.pointerId) stopDrag()});
  }
  screen.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&drag){stopDrag();render()}
  });
  window.addEventListener('blur',stopDrag);
  const mathNumber=n=>String(n).replace('-','−');
  const solve=label=>label.includes('x')?`${label} <span class="spark-unknown">x = ?</span>`:`${label} = ?`;
  const targetLabel=label=>label.startsWith('−')?'('+label+')':label;
  const instruction=key=>t(key==='chef'?({1:'chefOne',6:'chefSix',7:'chefSeven'}[grade()]||'chefGoal'):key+'Goal');
  function trayPicture(order,food){
    if(!order.groups)return '';
    return `<div class="tray-picture" aria-hidden="true">${order.groups.map(({have,total})=>
      `<span>${Array.from({length:total},(_,i)=>i<have?food:'<i></i>').join('')}</span>`).join('')}</div>`;
  }
  function fishIcon(i){
    const fill=['#ff8454','#639bea','#f4c347','#a892f2'][i%4];
    return `<svg viewBox="0 0 46 32" width="40" height="28" aria-hidden="true">
      <path fill="${fill}" d="M13 16 2 6Q-2 16 2 26ZM15 8 22 1 29 8ZM17 26 24 31 30 25Z"/>
      <ellipse cx="26" cy="16" rx="18" ry="12" fill="${fill}"/>
      <path fill="none" stroke="#fff6d7" stroke-width="4" d="M21 5Q15 16 21 27M29 5Q23 16 29 27"/>
      <circle cx="36" cy="13" r="3.2" fill="#243553"/><circle cx="37" cy="12" r="1" fill="white"/>
      <path d="M34 20q2 3 5 0" fill="none" stroke="#243553" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }
  function castle(b){
    const last=b.route.at(-1);
    const distance=i=>Math.abs(i%b.side-last%b.side)+Math.abs(Math.floor(i/b.side)-Math.floor(last/b.side));
    return goal('🗝️ '+solve(b.clue()))+
      `<div class="castle" style="--cols:${b.side}">${b.tiles.map((n,i)=>{
        const visited=b.route.includes(i);
        const icon=last===i?'🗝️':i===b.end?'🚪':visited?'✓':'';
        return action(i,icon+mathNumber(n),visited||distance(i)!==1,last===i);
      }).join('')}</div>`;
  }
  function flight(b){
    return goal(`🚀 ${b.format(b.current())} &nbsp;→&nbsp; 🪐 ${b.format(b.target)}`)+
      `<div class="boosts">${b.cards.map((lane,j)=>{
        const active=j===b.moves.length;
        return `<div class="${active?'launching':''}"><span>${active?'🚀':j<b.moves.length?'✓':j+1}</span>
          ${lane.map(({n,label},i)=>action(i,label.replaceAll('×',' × ').replace(/ +/g,' '),!active,b.moves[j]===n,active)).join('')}</div>`;
      }).join('')}</div>`;
  }
  function skyline(b){
    const active=b.tower();
    return `<div class="blueprint">${b.x?`<b>x = ${b.x}</b>`:''}
      <span dir="auto">${t('needed')} <bdi dir="ltr">${b.format(b.heights[active]-b.built[active])}</bdi></span></div>
      <div class="skyline">${b.built.map((v,i)=>`<div class="${i===active?'building':v===b.heights[i]?'built':''}">
        <b>${i===active?'🏗️ ':i<active?'✓ ':''}${b.format(v)} → ${b.format(b.heights[i])}</b>
        <div style="height:${22+76*b.heights[i]/Math.max(...b.heights)}px"><i style="height:${100*v/b.heights[i]}%"></i></div></div>`).join('')}</div>`+
      row(b.blocks.map(({label},i)=>action(i,label,b.used.includes(i))).join(''));
  }
  function vault(b){
    const value=hint??Math.floor((b.lo+b.hi)/2);
    return goal(solve(b.label))+`<form class="dial">
      <div class="vault-range">
        <b>${mathNumber(b.lo)}</b>
        <input class="vault-slider" type="range" min="${b.lo}" max="${b.hi}" value="${value}" aria-label="${t('vault')}">
        <b>${mathNumber(b.hi)}</b>
      </div>
      <small dir="auto">${t('arrowHint')}</small>
      <div class="spark-row">
        <input dir="ltr" type="number" inputmode="${b.lo<0?'text':'numeric'}" required aria-label="${t('vault')}" value="${value}">
        <button>${t('check')}</button>
      </div>
    </form>
    <div class="guesses">${b.guesses.slice(-5).map(n=>`<b>${mathNumber(n)} ${n<b.lo?'↑':'↓'}</b>`).join('')}</div>`;
  }
  screen.addEventListener('input',e=>{
    if(!e.target.closest('.dial'))return;
    const range=screen.querySelector('.vault-slider');
    const number=screen.querySelector('.dial input[type=number]');
    if(e.target===range)number.value=range.value;
    else if(number.value!=='')range.value=number.value;
  });
  const views={
    fishing:b=>goal(`🎯 ${b.first===null?'?':targetLabel(b.cards[b.first].label)} + ? = ${b.format(b.target)}`)+
      `<div class="shoal" data-size="${b.cards.length}">${b.cards.map(({label},i)=>action(i,b.caught.has(i)?'✓':`<span>${fishIcon(i)}</span> ${label}`,b.caught.has(i),i===b.first)).join('')}</div>`,
    trail:renderTrail,dungeon:castle,rocket:flight,builder:skyline,vault,
    chef:b=>{
      const food=['🥚','🍓','🍫'],i=b.served.length;
      return `<div class="spark-order">${b.orders.map((o,j)=>`<span class="${j===i?'needed':''}">${food[j]} ${b.served[j]??'?'}${j<i?' ✓':''}</span>`).join('')}</div>`+
        (grade()===1?'':`<div dir="auto" class="trays">${t('tray')}: ${b.trays}</div>`)+
        trayPicture(b.orders[i],food[i])+goal(food[i]+' '+b.orders[i].label)+
        row(b.orders[i].choices.map((n,k)=>action(k,food[i]+' '+n)).join(''));
    },
    lights:b=>goal(solve(b.clue()))+
      `<div class="candlestand">${b.on.map((lit,i)=>action(i,`<span role="img" aria-label="${t(lit?'on':'off')}" class="wax ${lit?'burning':''}"></span>${i+1}`,lit)).join('')}</div>`,
  };
  function recap(b){
    switch(id){
      case 'mushroom':return b.order.map((i,j)=>solution(b.clues[j],b.values[i]));
      case 'fishing':{
        const values=[...b.caught].map(i=>targetLabel(b.cards[i].label));
        return values.flatMap((v,i)=>i%2?[]:[`${v} + ${values[i+1]} = ${b.format(b.target)}`]);
      }
      case 'chef':return b.orders.map(o=>o.recap);
      case 'dungeon':return b.route.slice(1).map(i=>solution(b.clues[i],b.tiles[i]));
      case 'trail':return [b.path.map(i=>b.format(b.tiles[i].n)).join(' < '),
        ...b.path.map(i=>b.tiles[i].label+' = '+b.format(b.tiles[i].n))];
      case 'rocket':return [b.format(b.start)+b.moves.map(v=>(v<0?' − ':' + ')+b.format(Math.abs(v))).join('')+' = '+b.format(b.target)];
      case 'vault':return ['🔓 '+solution(b.label,b.guesses.at(-1))];
      case 'lights':return b.order.map((v,i)=>solution(b.clues[i],v+1));
      case 'builder':{
        let used=0;
        return b.heights.map(h=>{
          const tower=[];
          let total=0;
          while(total<h){
            const i=b.used[used++];
            tower.push(b.blocks[i].label);
            total+=b.pieces[i];
          }
          return tower.join(' + ')+' = '+b.format(h);
        });
      }
    }
  }
  function solution(label,n){
    return label+(label.includes('x')?' → x = ':' = ')+mathNumber(n);
  }
  function progress(){
    let done,total;
    switch(id){
      case 'mushroom':done=board.step;total=board.values.length;break;
      case 'trail':done=board.path.length;total=board.tiles.length;break;
      case 'rocket':done=board.moves.length;total=board.lanes.length;break;
      case 'builder':done=board.used.length;total=board.blocks.length;break;
      case 'lights':total=board.order.length;done=total-board.on.filter(v=>!v).length;break;
      case 'fishing':done=board.caught.size/2;total=board.cards.length/2;break;
      case 'chef':done=board.served.length;total=board.orders.length;break;
      case 'dungeon':done=board.route.length-1;total=board.steps;break;
      case 'vault':total=board.max-board.min+1;done=won?total:total-(board.hi-board.lo+1);break;
    }
    return `<div class="spark-meter" role="progressbar" aria-label="${t('progressLabel')}" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${100*done/total}%"></i></div>`;
  }
  function victory(){
    const finish=inQuest&&trip.done===3;
    const next=inQuest?(finish?'newQuest':'nextGame'):(stage===2?'replay':'next');
    return `<div class="spark-won">
      <div aria-label="${t('prize')}">${finish?'🏆':prizes[id][stage]}</div>
      <h2>${t(finish?'questDone':stage===2?'complete':'solved')}</h2>
      ${id==='mushroom'?MushroomMemory.report(board,t):''}
      ${inQuest?routeMap():medal(stage+1)}
      <span role="status" class="ss-result">${SparkShop.result(2*(stage+1),payout)}</span>
      <button data-action="next">${t(next)}${inQuest&&!finish?' · '+t(trip.games[trip.done]):''}</button>
      <details><summary>${t('recap')}</summary><div dir="ltr" class="spark-recap">${board.x?`<b>x = ${mathNumber(board.x)}</b>`:''}${recap(board).map(line=>`<b>${line}</b>`).join('')}</div></details>
    </div>`;
  }
  function task(){
    const stop=inQuest?`<span>${t('quest')} · ${t('stopLabel')} ${trip.done+1}/3</span>`:gradeLabel();
    if(id==='mushroom')return MushroomMemory.garden({b:board,t,stage,solve,mathNumber,soundButton,stop,message,feedback});
    return `<div class="spark-task"><b>${stop} · ${t('stage')} ${stage+1} ${prizes[id][stage]}</b>
      <p>${instruction(id)}</p></div>
      <div dir="ltr" class="spark-board">${views[id](board)}</div>
      <output role="status" class="${message==='good'?'positive':''}">${feedback?`<bdi dir="ltr">${feedback}</bdi> · `:''}${message?t(message):hint!==null?'💡 '+t('hint'):''}</output>
      <div class="spark-tools"><button data-action="hint">💡 ${t('hint')}</button>
        ${id==='trail'?`<button data-action="undo" ${trailHistory.length?'':'disabled'}>↶ ${t('undo')}</button>`:''}
        <button data-action="reset">↻ ${t('reset')}</button>${soundButton()}</div>`;
  }
  function render(){
    stopDrag();
    const selected=document.activeElement?.dataset.move;
    const raw=screen.querySelector('.dial input[type=number]')?.value;
    screen.innerHTML=`<section class="spark spark-game" data-no-translate>
      <header><button data-action="hub">🎮 ${t('arcade')}</button><h1>${t(id)}</h1>${medal(won?stage+1:stage)}</header>
      <div class="spark-frame" data-world="${id}">
        ${id==='mushroom'&&!won?'':art(id,board)}${progress()}${won?victory():task()}
      </div>${inQuest?'':`<div class="spark-modes">${stars(id)>0?`<div class="spark-levels"><span>${t('stage')}</span>${[0,1,2].map(n=>n<=stars(id)?`<button data-stage="${n}" aria-pressed="${stage===n}">${n+1}</button>`:'').join('')}</div>`:''}${id==='mushroom'?'':`<button data-action="classic">${t('classic')}</button>`}</div>`}</section>`;
    const input=screen.querySelector('.dial input[type=number]');
    if(input&&hint===null&&raw&&message==='range')input.value=raw;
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
    feedback='';
    const first=board.first;
    if(id==='mushroom'){
      if(!MushroomMemory.playing())return;
      feedback=board.hint()===i?solution(board.clue(),board.values[i]):mathNumber(board.values[i]);
    }
    beginPlay();
    message=(id==='trail'?board.check():board.play(i))||'';
    if(id==='fishing'&&first!==null&&first!==i){
      const total=board.fish[first]+board.fish[i];
      feedback=targetLabel(board.cards[first].label)+' + '+targetLabel(board.cards[i].label)+' = '+board.format(total);
    }
    playCue(message||'tap');
    if(message==='win'){
      won=true;
      window.BrainActivity?.finishGame(id);
      if(inQuest){trip.done++;saveTrip()}
      awardStage();
      try{localStorage.setItem(storageKey()+'.'+id,Math.max(stage+1,stars(id)))}catch{}
      homeTile();
    }
    render();
  }
  screen.addEventListener('submit',e=>{
    if(!e.target.matches('.dial'))return;
    e.preventDefault();
    move(e.target.querySelector('input[type=number]').valueAsNumber);
    const field=screen.querySelector('.dial input[type=number]');
    field?.focus({preventScroll:true});
    field?.select();
  });
  // Use physical left and right even in RTL, as the blocks stay put.
  screen.addEventListener('keydown',e=>{
    if(id!=='mushroom'||!e.target.matches('.mm-block'))return;
    const blocks=[...screen.querySelectorAll('.mm-block')];
    const columns=blocks.length===8?4:3;
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
    if(!delta)return;
    e.preventDefault();
    let next=blocks.indexOf(e.target)+delta;
    while(blocks[next]?.disabled)next+=delta;
    blocks[next]?.focus({preventScroll:true});
  });
  screen.addEventListener('click',e=>{
    const btn=e.target.closest('.spark button');
    if(!btn||btn.disabled)return;
    const data=btn.dataset;
    if(data.stone!==undefined){
      const i=Number(data.stone);
      const dest=i===hint?board.hintSlot():board.slots.includes(i)?null:board.slots.indexOf(null);
      if(dest!==-1)placeTile(i,dest);
      return;
    }
    if(data.stage!==undefined)return start(id,Number(data.stage));
    if(data.game)return start(data.game,stars(data.game)%3);
    if(data.move!==undefined)return move(Number(data.move));
    switch(data.action){
      case 'remember':{
        if(id!=='mushroom'||won)return;
        beginPlay();
        MushroomMemory.toggle();
        feedback='';message='';playCue('tap');render();
        const target=MushroomMemory.playing()?'.mm-block:enabled':'[data-action=remember]';
        screen.querySelector(target)?.focus({preventScroll:true});
        break;
      }
      case 'check':move();break;
      case 'retry-coins':if(won && payout==='failed')awardStage();break;
      case 'home':show('home');break;
      case 'hub':hub();break;
      case 'next':if(inQuest)nextStop();else start(id,(stage+1)%3);break;
      case 'quest':nextStop();break;
      case 'undo':
        if(trailHistory.length){board.slots.splice(0,board.slots.length,...trailHistory.pop());message='';hint=null;render()}
        break;
      case 'sound':
        sound=!sound;
        try{localStorage.setItem('brainspark.arcade.sound',sound?'on':'off')}catch{}
        btn.outerHTML=soundButton();
        screen.querySelector('[data-action=sound]').focus({preventScroll:true});
        playCue('good');
        break;
      case 'reset':
        if(id==='mushroom')MushroomMemory.reset();
        trailHistory=[];feedback='';board.reset();hint=null;message='';render();break;
      case 'hint':
        if(id==='trail'&&board.hintSlot()===-1){
          screen.querySelector('.trail-check').focus();return;
        }
        hint=board.hint();feedback='';message='';render();
        screen.querySelector('.dial input[type=number]')?.focus({preventScroll:true});
        break;
      case 'classic':{
        const game=id;
        if(window.BrainAssets?.defer('classic',()=>{if(game===id && btn.isConnected)btn.click();}))return;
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
  // A sign-out in another tab can interrupt a drag, a round or a reward save.
  window.clearArcadeSession=()=>{
    stopDrag();
    id=board=played=trip=hint=payout=null;
    stage=0;
    won=inQuest=false;
    message=feedback='';
    trailHistory=[];
    MushroomMemory.reset();
    window.clearClassicGames?.();
    screen.replaceChildren();
  };
  window.arcadeGameName=(id,lang)=>ids.includes(id) ? text[id].split('|')[translationLanguages.indexOf(lang)+1] : '';
  window.openMinigames=hub;
  window.refreshArcadeTile=homeTile;
  homeTile();
})();
