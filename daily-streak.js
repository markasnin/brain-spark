// Daily challenge participation is independent of the correct-answer combo.
// Number local calendar dates in UTC so a DST change never adds or loses a day.
const DailyStreak = (() => {
  const dayNumber = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const key = day => new Date(day * 86400000).toISOString().slice(0, 10);
  let account, timer, celebrateOnHome;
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
  const prices = Object.freeze({freeze:8, restore:12});
  const ordinal = value => Date.parse(value) / 86400000;
  const positive = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  const validDay = n => Number.isInteger(n) && n > 0 && n < 2932897;
  let run = null;
  function bestOf(profile) {
    const stats = profile?.st;
    return Math.max(positive(stats?.bestStreak), positive(stats?.dailyRun?.best),
      positive(stats?.dailyRun?.count), stats?.dailyDone && stats.dailyDate ? 1 : 0);
  }

  // Calendar ranges contain only completed challenges. A protected gap
  // connects ranges without contributing a day, points or another reward.
  function ranges(data) {
    if (Array.isArray(data?.ranges)) return data.ranges.filter(r =>
      validDay(r?.start) && validDay(r.end) && r.start <= r.end);
    const end = typeof data?.lastDay === 'string' ? ordinal(data.lastDay) : NaN;
    const start = end - positive(data?.count) + 1;
    return validDay(start) && validDay(end) && start <= end ? [{start,end}] : [];
  }
  function union(a,b) {
    const result = [];
    for (const {start,end} of ranges(a).concat(ranges(b)).sort((x,y)=>x.start-y.start)) {
      const prev = result.at(-1);
      if (prev && start <= prev.end + 1) prev.end = Math.max(prev.end,end);
      else result.push({start,end});
    }
    return result;
  }
  function dates(a,b) {
    const list = v => Array.isArray(v) ? v.filter(validDay) : [];
    return [...new Set(list(a).concat(list(b)))].sort((x,y)=>x-y);
  }
  // One date per purchase day, even for a large stack. Older saves only
  // contain freezeDays, so a listed date without a quantity grants one.
  const quantity = (data,day) => positive(data?.freezeCounts?.[day]) || 1;
  // A freeze is eligible only from the date it was bought. Replaying its use
  // here lets midnight, sign-in, and concurrent tabs agree without a nightly job.
  function evaluate(data,today,archive) {
    const spans = data?.ranges || [];
    const grants = data?.freezeDays || [];
    const restores = new Set(data?.restoredDays);
    let count = 0, best = positive(data?.best), restorable = 0, protection = '';
    let grantIndex = 0, freezes = 0;
    function collectThrough(day) {
      while (grants[grantIndex] <= day) freezes += quantity(data,grants[grantIndex++]);
    }
    let last = null;
    function bridge(next) {
      if (last === null) return;
      for (let missed = last + 1; missed < next; missed++) {
        collectThrough(missed);
        const restored = restores.has(missed);
        if (!restored && !freezes) {
          // A restore still applies only to a single missed challenge.
          if (last === today - 2 && missed === today - 1) restorable = count;
          // All grants through this first unprotected day are exhausted.
          // Later purchases belong to the next streak and must survive pruning.
          if (archive && next <= today - 7) archive(missed + 1);
          count = 0;
          return;
        }
        if (!restored) freezes--;
        if (missed === today - 1) protection = restored ? 'restore' : 'freeze';
      }
    }
    for (const span of spans) {
      bridge(span.start);
      count += span.end - span.start + 1;
      best = Math.max(best,count);
      last = span.end;
    }
    bridge(today);
    collectThrough(Infinity);
    const done = last !== null && last >= today;
    return {date:data?.lastDay || undefined, done, canContinue:!done && count > 0, count,
      best, freezes, restorable, protected:!!protection, protection};
  }
  function merge(a,b) {
    const since = Math.max(positive(a?.since),positive(b?.since));
    const spans = union(a,b).filter(s=>s.end >= since);
    if (spans.length) spans[0].start = Math.max(spans[0].start,since);
    const last = spans.at(-1)?.end;
    const freezeDays = dates(a?.freezeDays,b?.freezeDays).filter(d=>d>=since);
    const restoredDays = dates(a?.restoredDays,b?.restoredDays).filter(d=>d>=since);
    const best = Math.max(positive(a?.best),positive(b?.best));
    if (!last && !freezeDays.length && !best) return null;
    const merged = {lastDay:last ? key(last) : null, count:0, best, ranges:spans, freezeDays, restoredDays};
    // Purchases increment the transaction's latest total. Replaying a cached
    // snapshot therefore takes the larger quantity, never the sum of copies.
    for (const day of freezeDays) {
      const n = Math.max(quantity(a,day),quantity(b,day));
      if (n > 1) (merged.freezeCounts ??= {})[day] = n;
    }
    let cutoff = since;
    const result = evaluate(merged,last || 0, day=>{cutoff=day;});
    if (cutoff) merged.since = cutoff;
    if (cutoff > since) {
      merged.ranges = spans.filter(s=>s.start>=cutoff);
      merged.freezeDays = freezeDays.filter(d=>d>=cutoff);
      if (merged.freezeCounts) {
        for (const day of Object.keys(merged.freezeCounts)) if (+day < cutoff) delete merged.freezeCounts[day];
        if (!Object.keys(merged.freezeCounts).length) delete merged.freezeCounts;
      }
      merged.restoredDays = restoredDays.filter(d=>d>=cutoff);
    }
    merged.best = result.best;
    merged.count = result.count;
    // Firestore can return object keys in a different order.
    if (a && a.since === merged.since && a.lastDay === merged.lastDay && a.count === merged.count && a.best === merged.best &&
        a.ranges?.length === spans.length && spans.every((s,i)=>s.start===a.ranges[i].start && s.end===a.ranges[i].end) &&
        JSON.stringify(a.freezeDays) === JSON.stringify(freezeDays) &&
        JSON.stringify(a.freezeCounts) === JSON.stringify(merged.freezeCounts) &&
        JSON.stringify(a.restoredDays) === JSON.stringify(restoredDays)) return a;
    return merged;
  }
  function status(now = new Date()) {
    return evaluate(run,dayNumber(now));
  }
  // Protection purchases are authoritative in the transaction snapshot.
  // Only completion dates and the known record can come from an offline tab.
  function reconcile(cloud,local) {
    return merge(cloud,{ranges:ranges(local),best:local?.best});
  }
  async function purchase(id,commit) {
    const cost = prices[id];
    if (!account || !Number.isInteger(cost) || typeof commit !== 'function') return;
    const owner = account, local = run, today = dayNumber(new Date());
    const result = await commit((wallet,cloud) => {
      if (owner !== account || today !== dayNumber(new Date()) ||
          !Number.isSafeInteger(wallet?.balance) || wallet.balance < cost) return;
      const latest = reconcile(cloud,local);
      const info = evaluate(latest,today);
      if (id === 'restore' && !info.restorable) return;
      const grant = id === 'freeze' ? {freezeDays:[today]} : {restoredDays:[today-1]};
      if (id === 'freeze' && latest?.freezeDays.includes(today)) {
        const n = quantity(latest,today) + 1;
        if (!Number.isSafeInteger(n)) return;
        grant.freezeCounts = {[today]:n};
      }
      return {wallet:{...wallet,balance:wallet.balance-cost},run:merge(latest,grant)};
    });
    if (!result || owner !== account) return;
    run = merge(result.run,run);
    cache();
    refresh();
    return result.wallet;
  }
  function readLocal() {
    if (!account) return;
    try { run = merge(run, JSON.parse(localStorage.getItem(account.cacheKey))); } catch {}
  }
  function cache() {
    if (run && account) try { localStorage.setItem(account.cacheKey, JSON.stringify(run)); } catch {}
  }
  let pending = false;
  async function sync() {
    if (!account?.write || !run) return;
    const owner = account, submitted = run;
    pending = true;
    try {
      const confirmed = await owner.write(submitted);
      if (owner !== account) return;
      if (submitted === run) pending = false;
      const merged = merge(run, confirmed);
      if (merged !== run) {
        run = merged;
        cache();
        refresh();
        if (typeof qs !== 'undefined' && qs.dailyResult?.date === run.lastDay) {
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
    account = celebrateOnHome = null;
  }
  function restore(uid, saved, write) {
    clear();
    // Each sign-in has a unique identity even when the writer is reused.
    account = {cacheKey:'brainspark.daily.v1.' + uid, write};
    const cloud = saved.dailyRun;
    run = merge(cloud,null);
    // Old accounts have at most one known completion.
    if (!run && saved.dailyDone && saved.dailyDate) {
      const legacy = new Date(saved.dailyDate);
      if (Number.isFinite(legacy.getTime())) run = merge({lastDay:iso(legacy),count:1},null);
    }
    readLocal();
    cache();
    if (run && run !== cloud) sync();
  }
  function record(now = new Date()) {
    if (!account) return false;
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
    const info = status(now);
    const {done, count, canContinue} = info;
    const {title, prompt, complete, tip, reminder} = words();
    banner.classList.toggle('done', done);
    banner.classList.toggle('keep-streak', canContinue);
    window.renderStreakStats?.(info);
    banner.querySelector('.daily-title').textContent = title;
    banner.querySelector('.daily-icon').textContent = done ? '✅' : '🏆';
    const description = document.getElementById('dailyDesc');
    const message = done ? complete : canContinue ? reminder : prompt;
    description.classList.toggle('streak-reminder', canContinue);
    if (description.textContent !== message) description.textContent = message;
    banner.title = canContinue ? prompt + '. ' + tip : tip;
    badge(banner.querySelector('.day-badge'), count, celebrateOnHome === key(dayNumber(now)));
    celebrateOnHome = null;
    scheduleMidnight(now);
  }
  function scheduleMidnight(now) {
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
    if (document.getElementById?.('home')?.classList.contains('on')) home();
    else if (account && document.getElementById) {
      scheduleMidnight(new Date());
      if (document.getElementById('minigameScreen')?.classList.contains('on') && typeof SparkShop !== 'undefined')
        SparkShop.refreshStreak();
    }
  }
  window.addEventListener('storage', event => {
    if (account && event.key === account.cacheKey) { readLocal(); refresh(); }
  });
  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  document.addEventListener('brainspark-language-change', () => {
    refresh();
    if (document.getElementById('q-scr')?.classList.contains('on') && qs.isDaily)
      question(Boolean(qs.dailyResult));
  });
  return {merge, reconcile, clear, restore, record, status, home, question, words, bestOf, prices, purchase};
})();
