// Pixel blocks adapted from Uiverse.io by barisdogansutcu - https://uiverse.io/barisdogansutcu/plastic-dolphin-67
// MIT License, Copyright (c) barisdogansutcu (Barış Doğan Sütçü)
const MushroomMemory=(()=>{
  const words={
    mushroom:'זיכרון הפטריות|Mushroom Memory|Грибная память|ذاكرة الفطر|Mémo champignons|Грибна пам’ять',
    mushroomSkill:'זכרו את המספרים, פתרו תרגילים ואספו פטריות.|Remember the numbers, solve clues and collect mushrooms.|Запоминай числа, решай примеры и собирай грибы.|تذكّر الأعداد وحلّ المسائل واجمع الفطر.|Mémorise les nombres, calcule et cueille les champignons.|Запам’ятовуй числа, розв’язуй приклади та збирай гриби.',
    study:'זכרו איפה כל מספר מסתתר.|Remember where each number is.|Запомни, где какое число.|تذكّر مكان كل عدد.|Retiens la place de chaque nombre.|Запам’ятай, де яке число.',
    ready:'הסתירו את המספרים והתחילו|Hide numbers & play|Скрыть числа и начать|أخفِ الأعداد وابدأ|Cacher les nombres et jouer|Сховати числа й почати',
    find:'פתרו ולחצו על הקובייה שמסתירה את התשובה.|Solve and tap the block hiding the answer.|Реши пример и нажми на блок с ответом.|حلّ المسألة واضغط على المربع الذي يخفي الإجابة.|Calcule et touche le bloc qui cache la réponse.|Розв’яжи приклад і натисни на блок із відповіддю.',
    last:'סיבוב הזהב! בחרו את התשובה הנכונה.|Gold round! Pick the correct answer.|Золотой раунд! Выбери верный ответ.|الجولة الذهبية! اختر الإجابة الصحيحة.|Manche en or ! Choisis la bonne réponse.|Золотий раунд! Вибери правильну відповідь.',
    block:'קובייה|Block|Блок|مربع|Bloc|Блок',
    larger:'חפשו מספר גדול יותר.|Look for a larger number.|Ищи число побольше.|ابحث عن عدد أكبر.|Cherche un nombre plus grand.|Шукай більше число.',
    smaller:'חפשו מספר קטן יותר.|Look for a smaller number.|Ищи число поменьше.|ابحث عن عدد أصغر.|Cherche un nombre plus petit.|Шукай менше число.',
    combo:'ברצף|In a row|Подряд|على التوالي|À la suite|Поспіль',
    bestCombo:'שיא הרצף|Best streak|Лучшая серия|أفضل سلسلة|Meilleure série|Найкраща серія',
    harvest:'פטריות|Mushrooms|Грибы|الفطر|Champignons|Гриби',
    peek:'הצצה|Peek|Подсмотреть|نظرة|Aperçu|Підглянути',
    hideNumbers:'הסתרת המספרים|Hide numbers|Скрыть числа|إخفاء الأعداد|Cacher les nombres|Сховати числа',
    perfect:'זיכרון מושלם!|Perfect memory!|Отличная память!|ذاكرة رائعة!|Mémoire parfaite !|Чудова пам’ять!',
    collected:'מצאתם פטרייה!|Mushroom found!|Гриб найден!|وجدت فطرًا!|Champignon trouvé !|Гриб знайдено!',
  };

  // A single platform has its own stacking context. The side bricks remain
  // still while the mystery block bounces and the mushroom springs out.
  function platform(){
    return '<span class="mm-platform" aria-hidden="true"><i class="mm-brick"></i><i class="mm-box"></i><i class="mm-brick"></i><i class="mm-mush"></i></span>';
  }
  function thumbnail(won=false){
    return `<span class="spark-scene mm-cover ${won?'mm-gold':''}" aria-hidden="true">
      ${mushroomGrove(won?2:0)}${platform()}<i>✦</i><i>✦</i></span>`;
  }
  // The preview can be read at the child's own pace. No timers survive
  // leaving a game, resetting the board or switching interface languages.
  let mode,peeks;
  function reset(){mode='study';peeks=0;}
  function toggle(){
    if(mode==='play'){mode='peek';peeks++;}
    else mode='play';
  }
  const playing=()=>mode==='play';
  function report(b,t){
    return `<p class="mm-record">${!peeks&&!b.misses?t('perfect'):t('bestCombo')+' · '+b.best}</p>`;
  }
  function garden({b,t,stage,solve,mathNumber,soundButton,stop,message,feedback}){
    const preview=mode==='study',peek=mode==='peek';
    const n=b.values.length,last=b.step===n-1;
    const hit=message==='good',miss=message==='low'||message==='high';
    const tiles=(last?b.golden:b.values.map((_,i)=>i)).map(i=>{
      const v=b.values[i];
      const picked=!last&&b.order.indexOf(i)<b.step;
      const fresh=hit&&i===b.order[b.step-1];
      const wrong=b.revealed.includes(i);
      const open=last||(!picked&&(!playing()||wrong));
      const label=t('block')+' '+(i+1)+(picked?' ✓':open?' · '+mathNumber(v):'');
      return `<button type="button" class="mm-block ${picked?'mm-picked':''} ${fresh?'mm-fresh':''} ${wrong?'mm-wrong':''} ${last&&!picked?'mm-gold':''}"
        data-move="${i}" aria-label="${label}" ${wrong||picked||!playing()?'disabled':''}>
        ${platform()}${open?`<bdi class="mm-value" dir="ltr">${mathNumber(v)}</bdi>`:''}
      </button>`;
    }).join('');
    const line=miss?(message==='low'?'larger':'smaller'):hit?'collected':null;
    return `<div class="mm-hud">
        <span>${stop} · ${t('stage')} ${stage+1}</span>
        <span aria-label="${t('harvest')}"><span aria-hidden="true">🍄</span> <bdi dir="ltr">${b.step} / ${n}</bdi></span>
        <span class="${b.combo>1?'mm-hot':''}">⚡ ${b.combo} ${t('combo')}</span>
      </div>
      <div class="mm-prompt" role="status">
        ${preview?`<b>${t('study')}</b>`:`<span>${t(last?'last':'find')}</span><strong dir="ltr">${solve(b.clue())}</strong>`}
      </div>
      <div class="mm-garden ${last?'mm-finale':''}" dir="ltr" data-size="${n}" data-mode="${mode}">
        ${mushroomGrove(stage)}
        <div class="mm-tiles" role="group" aria-label="${t('mushroom')}">${tiles}</div>
      </div>
      ${preview?'':`<output role="status" class="${hit?'positive':''}">${line?`<bdi dir="ltr">${feedback}</bdi> · ${t(line)}`:''}</output>`}
      <div class="spark-tools mm-tools">
        ${last?'':`<button type="button" data-action="remember" class="mm-toggle" aria-pressed="${peek}">
          ${preview?'▶ '+t('ready'):peek?'✓ '+t('hideNumbers'):'👀 '+t('peek')}
        </button>`}
        ${preview?'':`<button data-action="reset">↻ ${t('reset')}</button>`}
        ${soundButton()}
      </div>`;
  }
  return {words,thumbnail,reset,toggle,playing,report,garden};
})();
