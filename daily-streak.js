// Daily challenge participation is independent of the correct-answer combo.
// Number local calendar dates in UTC so a DST change never adds or loses a day.
const DailyStreak = (() => {
  const dayNumber = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const key = day => new Date(day * 86400000).toISOString().slice(0, 10);
  let cacheKey, persist, timer, celebrateOnHome;
  const copy = {
    he: ['רצף ימים','משימה יומית','ענו על שתי השאלות','המשימה הושלמה!','חזרה למסך הבית','גם תשובות שגויות נחשבות. משימה חדשה בחצות.','המשיכו את הרצף!'],
    en: ['Day streak','Daily challenge','Answer both questions','Challenge complete!','Back home','Wrong answers count too. A new challenge starts at midnight.','Keep your streak going!'],
    ru: ['Дней подряд','Задание дня','Ответь на оба вопроса','Задание выполнено!','На главную','Ошибки тоже засчитываются. Новое задание появится в полночь.','Продолжи серию!'],
    ar: ['أيام متتالية','تحدي اليوم','أجب عن السؤالين','اكتمل التحدي!','العودة للرئيسية','تُحتسب الإجابات الخاطئة أيضًا. يبدأ تحدٍّ جديد عند منتصف الليل.','واصل سلسلة الأيام!'],
    fr: ['Jours de suite','Défi du jour','Réponds aux deux questions','Défi terminé !','Accueil','Les réponses fausses comptent aussi. Nouveau défi à minuit.','Continue ta série !'],
    uk: ['Днів поспіль','Завдання дня','Дай відповідь на обидва запитання','Завдання виконано!','На головну','Помилки теж зараховуються. Нове завдання з’явиться опівночі.','Продовж серію!']
  };
  function words() {
    const [label, title, prompt, complete, back, tip, reminder] = copy[document.documentElement.lang] || copy.he;
    return {label, title, prompt, complete, back, tip, reminder};
  }

  const iso = date => key(dayNumber(date));
  const between = (a, b) => (Date.parse(a) - Date.parse(b)) / 86400000;
  let run = null;
  function valid(value) {
    return Number.isSafeInteger(value?.count) && value.count > 0 &&
      /^\d{4}-\d\d-\d\d$/.test(value.lastDay) && Number.isFinite(Date.parse(value.lastDay));
  }
  // A run is an inclusive interval. Joining adjacent/overlapping intervals
  // lets two devices finish the same day without counting it twice.
  function merge(a, b) {
    if (!valid(a)) return valid(b) ? b : null;
    if (!valid(b)) return a;
    const [later, earlier] = a.lastDay >= b.lastDay ? [a,b] : [b,a];
    const gap = between(later.lastDay, earlier.lastDay);
    if (gap > later.count || gap + earlier.count <= later.count) return later;
    return {lastDay:later.lastDay, count:gap + earlier.count};
  }
  function status(now = new Date()) {
    const gap = run ? between(iso(now), run.lastDay) : Infinity;
    return {date:run?.lastDay, done:gap <= 0, canContinue:gap === 1, count:gap <= 1 ? run.count : 0};
  }
  function readLocal() {
    if (!cacheKey) return;
    try { run = merge(run, JSON.parse(localStorage.getItem(cacheKey))); } catch {}
  }
  function cache() {
    if (run && cacheKey) try { localStorage.setItem(cacheKey, JSON.stringify(run)); } catch {}
  }
  let pending = false;
  async function sync() {
    if (!persist || !run) return;
    const write = persist, submitted = run;
    pending = true;
    try {
      const confirmed = await write(submitted);
      if (write !== persist) return;
      if (submitted === run) pending = false;
      const merged = merge(run, confirmed);
      if (merged !== run) {
        run = merged;
        cache();
        refresh();
        if (qs.dailyResult?.date === run.lastDay) {
          qs.dailyResult.count = run.count;
          question(true);
        }
      }
    } catch (error) {
      // Retry from the per-account cache on reconnect or next sign-in.
      console.warn('Daily streak sync', error.code);
    }
  }
  function clear() {
    run = null;
    pending = false;
    clearTimeout(timer);
    cacheKey = persist = celebrateOnHome = null;
  }
  function restore(uid, saved, write) {
    clear();
    cacheKey = 'brainspark.daily.v1.' + uid;
    persist = write;
    run = merge(saved.dailyRun, null);
    const cloud = run;
    // Old accounts have at most one known completion.
    if (!run && saved.dailyDone && saved.dailyDate) {
      const legacy = new Date(saved.dailyDate);
      if (Number.isFinite(legacy.getTime())) run = {lastDay:iso(legacy),count:1};
    }
    readLocal();
    cache();
    if (run !== cloud) sync();
  }
  function record(now = new Date()) {
    readLocal();
    if (status(now).done) return false;
    const lastDay = iso(now);
    run = merge(run, {lastDay,count:1});
    cache();
    sync();
    celebrateOnHome = lastDay;
    return true;
  }
  window.addEventListener('online', () => { if (pending) sync(); });

  function badge(element, count, animate) {
    element.querySelector('bdi').textContent = count;
    element.querySelector('.day-label').textContent = words().label;
    element.classList.toggle('earned', animate);
  }
  function home() {
    const banner = document.getElementById('dailyBanner');
    const now = new Date();
    const {done, count, canContinue} = status(now);
    const {title, prompt, complete, tip, reminder} = words();
    banner.classList.toggle('done', done);
    banner.querySelector('.daily-title').textContent = title;
    banner.querySelector('.daily-icon').textContent = done ? '✅' : '🏆';
    const description = document.getElementById('dailyDesc');
    const message = done ? complete : canContinue ? reminder : prompt;
    description.classList.toggle('streak-reminder', canContinue);
    if (description.textContent !== message) description.textContent = message;
    banner.title = canContinue ? prompt + '. ' + tip : tip;
    badge(banner.querySelector('.day-badge'), count, celebrateOnHome === key(dayNumber(now)));
    celebrateOnHome = null;
    clearTimeout(timer);
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    timer = setTimeout(refresh, midnight - now + 50);
  }
  function question(finished = false, animate = false) {
    const {title, complete, back} = words();
    const result = document.getElementById('dailyResult');
    const daily = qs.isDaily;
    result.hidden = !finished;
    const heading = document.getElementById('dailyQLbl');
    heading.textContent = daily ? '🏆 ' + title : '';
    document.querySelector('#qBtns .bskip').style.display = daily ? 'none' : '';
    document.getElementById('nextQuestion').hidden = finished;
    const returnButton = document.getElementById('dailyReturn');
    returnButton.hidden = !finished;
    if (!finished) return;
    returnButton.textContent = back;
    result.querySelector('.day-complete').textContent = complete;
    badge(result.querySelector('.day-badge'), qs.dailyResult.count, animate);
    result.querySelector('.day-bonus').hidden = !qs.dailyResult.bonus;
  }
  function refresh() {
    if (document.getElementById('home')?.classList.contains('on')) home();
  }
  window.addEventListener('storage', event => {
    if (cacheKey && event.key === cacheKey) { readLocal(); refresh(); }
  });
  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  document.addEventListener('brainspark-language-change', () => {
    refresh();
    if (document.getElementById('q-scr')?.classList.contains('on') && qs.isDaily)
      question(Boolean(qs.dailyResult));
  });
  return {merge, clear, restore, record, status, home, question, words};
})();
