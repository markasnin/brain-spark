/* First-visit dashboard tours. Each row follows the same step order. */
(() => {
  const copy = {
    en: ['Quick tour','Skip','Next','Done','Pick a topic here to practise maths.','Play a game and use your maths skills.','Open Settings here.','Forgot a rule? Find examples in the Study Guide.','Grades 2–7 also have a multiplication table here.','Show your child this QR code or share the code. Approve their request here.','Choose a linked child here to assign practice at their grade level.','Open the child’s assignment to see progress and review their answers.'],
    he: ['סיור קצר','דילוג','הבא','סיום','כאן בוחרים נושא ומתרגלים חשבון.','כאן משחקים ולומדים חשבון תוך כדי משחק.','כאן פותחים את ההגדרות.','שכחתם כלל? במדריך הלימוד יש הסברים ודוגמאות.','בכיתות ב׳–ז׳ יש כאן גם לוח כפל.','הציגו לילד את קוד ה־QR או שתפו את הקוד. כאן מאשרים את הבקשה שלו.','כאן בוחרים ילד מקושר ושולחים לו תרגול שמתאים לכיתה שלו.','פתחו את המשימה של הילד כדי לראות את ההתקדמות ואת התשובות שלו.'],
    ar: ['جولة سريعة','تخطّي','التالي','إنهاء','اختر موضوعًا هنا وتدرّب على الرياضيات.','العب هنا واستخدم مهاراتك في الحساب.','افتح الإعدادات من هنا.','نسيت قاعدة؟ ستجد أمثلة في دليل التعلّم.','للصفوف من الثاني إلى السابع جدول ضرب هنا أيضًا.','اعرض رمز QR لطفلك أو شارك الرمز معه. وافق على طلبه هنا.','اختر طفلك المرتبط هنا وأرسل له تمارين تناسب صفّه.','افتح مهمة طفلك لترى تقدّمه وتراجع إجاباته.'],
    ru: ['Краткий обзор','Пропустить','Далее','Готово','Выбери тему и решай задачи.','Здесь можно поиграть и потренироваться в счёте.','Здесь открываются настройки.','Забыл правило? В справочнике есть примеры.','Для 2–7 классов здесь есть и таблица умножения.','Покажите ребёнку QR-код или передайте код. Здесь можно принять запрос.','Выберите ребёнка и задайте упражнения для его класса.','Откройте задание ребёнка, чтобы посмотреть его успехи и ответы.'],
    fr: ['Visite guidée','Passer','Suivant','Terminer','Choisis un sujet pour t’entraîner en maths.','Ici, tu peux faire des maths en jouant.','Ouvre les réglages ici.','Tu as oublié une règle ? Le guide te montre des exemples.','De la 2ᵉ à la 7ᵉ année, tu y trouveras aussi la table de multiplication.','Montrez le QR code à votre enfant ou partagez le code. Acceptez sa demande ici.','Choisissez un enfant associé et donnez-lui des exercices adaptés à sa classe.','Ouvrez son devoir pour suivre ses progrès et consulter ses réponses.'],
    uk: ['Короткий огляд','Пропустити','Далі','Готово','Обери тему й розв’язуй задачі.','Тут можна пограти й потренуватися в лічбі.','Тут відкриваються налаштування.','Забув правило? У довіднику є приклади.','Для 2–7 класів тут також є таблиця множення.','Покажіть дитині QR-код або поділіться кодом. Тут можна схвалити її запит.','Оберіть дитину й призначте вправи для її класу.','Відкрийте завдання дитини, щоб побачити її успіхи та відповіді.']
  };
  let dialog, ring, index, steps, replay;
  const words = () => copy[document.documentElement.lang] || copy.he;
  function labelReplay(button) {
    const icon=document.createElement('span');
    icon.setAttribute('aria-hidden','true');
    icon.textContent='ⓘ';
    button.title=words()[0];
    button.replaceChildren(icon,' '+button.title);
  }
  function position() {
    if (!dialog?.open) return;
    const target = document.querySelector(steps[index][0]);
    if (!target?.getClientRects().length) { dialog.close(); return; }
    const r = target.getBoundingClientRect();
    Object.assign(ring.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    const h=dialog.offsetHeight, w=dialog.offsetWidth;
    dialog.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2))+'px';
    dialog.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom+h+16<innerHeight?r.bottom+8:r.top-h-8))+'px';
  }
  function display() {
    const [selector,message]=steps[index];
    const t=words();
    dialog.querySelector('p').textContent=t[message]+(message===7 && window._grade!=='א'?' '+t[8]:'');
    dialog.querySelector('small').textContent=(index+1)+' / '+steps.length;
    dialog.querySelector('.tour-next').textContent=t[index===steps.length-1?3:2];
    document.querySelector(selector).scrollIntoView({block:'center',behavior:'instant'});
    position();
  }
  function setup(parent) {
    const screen=document.querySelector(parent?'#familyScreen.on':'#home.on');
    if(!screen)return;
    const host=screen.querySelector(parent?'.family-heading':'.home-sidebar');
    if(!host)return;
    let button=screen.querySelector('.tour-replay');
    if(!button){
      button=document.createElement('button');button.type='button';button.className='tour-replay';
      host.append(button);
    }
    button.dataset.noTranslate='';
    labelReplay(button);
    const key='brainspark.tour.v1.'+(window._fbUser?.uid||'guest')+(parent?'.parent':'.child');
    function start(){
      if(dialog?.open || !screen.classList.contains('on'))return;
      const invite=parent && screen.querySelector('.parent-invitation');
      const expandInvite=invite && !invite.open;
      if(expandInvite)invite.open=true;
      replay=button;
      steps=(parent?[['.family-invite',9],['.family-people',10],['.family-people',11]]:
        [['#mainGrid .cg-section .cg-pill',4],['#minigamesBtn',5],['.sidebar-links button:last-child',6],['[data-group="study"] .cg-pill',7]])
        .map(([s,m])=>[m===6 && mobileHome.matches ? '.mobile-home-nav' : '#'+screen.id+' '+s,m]).filter(([s])=>document.querySelector(s)?.getClientRects().length);
      if(!steps.length)return;
      const oldY=scrollY;
      dialog=document.createElement('dialog');dialog.className='tour-bubble';dialog.dataset.noTranslate='';
      dialog.setAttribute('aria-label',words()[0]);
      dialog.innerHTML='<small></small><p></p><footer><button type="button" class="tour-skip"></button><button type="button" class="tour-next"></button></footer>';
      ring=document.createElement('div');ring.className='tour-ring';document.body.append(ring,dialog);
      const skip=dialog.querySelector('.tour-skip');skip.textContent=words()[1];skip.onclick=()=>dialog.close();
      dialog.querySelector('.tour-next').onclick=()=>{if(++index===steps.length)dialog.close();else display();};
      dialog.onclose=()=>{if(expandInvite)invite.open=false;ring.remove();dialog.remove();dialog=null;scrollTo({top:oldY,behavior:'instant'});replay.focus({preventScroll:true});};
      index=0;dialog.showModal();display();dialog.querySelector('.tour-next').focus({preventScroll:true});
      try{localStorage.setItem(key,'1');}catch{}
    }
    button.onclick=start;
    if (!parent) layoutHomeTools();
    try{if(location.hash!=='#activity' && !localStorage.getItem(key))requestAnimationFrame(start);}catch{}
  }
  document.addEventListener('brainspark-language-change',()=>{
    document.querySelectorAll('.tour-replay').forEach(button=>{labelReplay(button);});
    if(dialog?.open){
      dialog.setAttribute('aria-label',words()[0]);
      dialog.querySelector('.tour-skip').textContent=words()[1];
      display();
    }
  });
  const mobileHome = matchMedia('(max-width: 700px)');
  const drawer = () => document.getElementById('mobileHomeDrawer');
  document.addEventListener('DOMContentLoaded', () => {
    const panel = drawer();
    document.querySelector('.mobile-home-nav').onclick = () => panel.showModal();
    panel.addEventListener('click', event => {
      if (event.target.closest('button')) panel.close();
      else if (event.target === panel) {
        const bounds = panel.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right) panel.close();
      }
    }, true);
  });
  let originalLinksPosition;
  function layoutHomeTools() {
    const sidebar = document.querySelector('#home .home-sidebar');
    const tools = document.querySelector('#home .home-tools');
    const links = document.querySelector('#home .sidebar-links');
    if (!sidebar || !tools || !links) return;
    if (!originalLinksPosition) {
      originalLinksPosition = document.createComment('Home navigation');
      links.before(originalLinksPosition);
    }
    const tour = document.querySelector('#home .tour-replay');
    const family = document.getElementById('familyBanner');
    const friends = document.getElementById('homeLbCard');
    let row = document.querySelector('.mobile-social-row');
    if (mobileHome.matches) {
      if (!row) {
        row = document.createElement('div');
        row.className = 'mobile-social-row';
        friends.before(row);
        row.append(family, friends);
      }
      tools.prepend(links);
      if (tour) tools.append(tour);
    } else {
      if (drawer().open) drawer().close();
      if (row) {
        tools.prepend(family);
        row.replaceWith(friends);
      }
      originalLinksPosition.after(links);
      if (tour) links.after(tour);
    }
  }
  document.addEventListener('DOMContentLoaded',layoutHomeTools);
  mobileHome.addEventListener('change',layoutHomeTools);
  window.dashboardTour=setup;
  addEventListener('resize',position);
  addEventListener('scroll',position,true);
})();
