// One cumulative snapshot per visit. No text, answers, names or device identifiers.
window.BrainActivity = (() => {
  const idle = 90000, gap = 1800000, checkpoint = 120000;
  const grades = ['א','ב','ג','ד','ה','ו','ז','parent','unknown'];
  const games = ['fishing','rocket','chef','dungeon','builder','trail','lights','vault','mushroom'];
  const topics = new Set(ALL_CATS.map(c => c.id));
  let account, visit, currentGame, timer, denied, lastQuestion;

  // Combine instances with different operands under their worksheet template.
  function skill(q) {
    const key = q.skillKey || q.variantKey;
    if (typeof key === 'string' && /^[אבגדהוזa-zA-Z0-9][אבגדהוזa-zA-Z0-9:_-]{0,89}$/.test(key)
        && !Object.hasOwn(Object.prototype,key)) return key;
    return ['easy','medium','hard'].includes(q.diff) ? q.diff : 'base';
  }
  function gameStats(v, key) {
    return v.stats.games[key] ??= {starts:0,finishes:0,seconds:0};
  }
  function accumulate(now) {
    const v = visit;
    if (!v) return;
    const elapsed = Math.max(0, Math.min(now, v.input + idle) - v.tick);
    v.tick = now;
    if (!v.visible || elapsed === 0) return;
    v.time += elapsed;
    if (currentGame) {
      v.play[currentGame] = (v.play[currentGame] || 0) + elapsed;
      gameStats(v,currentGame).seconds = Math.floor(v.play[currentGame] / 1000);
    }
    v.dirty = true;
  }
  // Save the first result promptly, including on short rounds where the browser
  // may close before the periodic checkpoint can run.
  function result() {
    visit.dirty = true;
    if (!visit.hasResult) {
      visit.hasResult = true;
      flush();
    }
  }
  function flush() {
    const v = visit, client = account;
    if (!client || denied || !v) return;
    accumulate(Date.now());
    if (!v.dirty) return v.pending;
    v.dirty = false;
    v.saved = Date.now();
    const data = {uid:client.uid,grade:v.grade,signIn:v.signIn,isNew:v.isNew,
      activeSeconds:Math.min(86400,Math.floor(v.time / 1000)),stats:JSON.stringify(v.stats)};
    // Queue directly in the SDK, including when visibility changes before the first ack.
    const first = !v.sent;
    const fail = error => {
      if (client !== account) return;
      if (['permission-denied','resource-exhausted','unauthenticated'].includes(error?.code)) {
        denied = true;
        clearInterval(timer);
      } else {
        if (first) v.sent = false;
        v.dirty = true;
      }
    };
    try {
      v.sent = true;
      v.pending = Promise.resolve(client.save(v.id,data,first)).catch(fail);
      return v.pending;
    } catch (error) { fail(error); }
  }
  function interact() {
    if (!account || denied || document.hidden) return false;
    const now = Date.now(), raw = account.grade();
    const grade = grades.includes(raw) ? raw : 'unknown';
    accumulate(now);
    if (!visit || visit.grade !== grade || now-visit.input >= gap || now-visit.start >= 86400000) {
      const first = !visit;
      if (visit && visit.grade !== grade) currentGame = null;
      flush();
      const bytes = crypto.getRandomValues(new Uint8Array(15));
      visit = {
        id:Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join(''), grade,
        signIn:first && !!account.signIn, isNew:first && !!account.isNew,
        start:now, input:now, tick:now, time:0, dirty:true, visible:true,
        play:{},stats:{games:{},questions:{}}
      };
      flush();
    }
    visit.visible = true;
    visit.input = now;
    return true;
  }
  function pause() {
    if (!visit || denied || !visit.visible) return;
    accumulate(Date.now());
    visit.visible = false;
    flush();
  }
  function disconnect() {
    clearInterval(timer);
    account = visit = currentGame = lastQuestion = null;
    denied = false;
  }
  function connect(options) {
    if (account?.uid === options.uid || !window.crypto?.getRandomValues) return;
    disconnect();
    account = options;
    interact();
    timer = setInterval(()=>{
      if (!account || !visit || denied || !visit.visible) return;
      accumulate(Date.now());
      if (visit.dirty && Date.now()-visit.saved >= checkpoint) flush();
    },15000);
  }
  for (const name of ['pointerdown','keydown','scroll','touchstart','input']) {
    document.addEventListener(name,interact,{passive:true,capture:true});
  }
  document.addEventListener('pointermove',()=>{
    if (visit && Date.now()-visit.input > 5000) interact();
  },{passive:true});
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',interact);
  document.addEventListener('visibilitychange',()=>document.hidden ? pause() : interact());

  return {connect,disconnect,flush,games,grades,topics,skill,
    resumeGame(id) {
      if (currentGame !== id) this.startGame(id);
    },
    startGame(id) {
      if (!games.includes(id) || !interact()) return;
      currentGame = id;
      gameStats(visit,id).starts++;
      visit.dirty = true;
    },
    finishGame(id) {
      if (!visit || currentGame !== id || denied) return;
      accumulate(Date.now());
      gameStats(visit,id).finishes++;
      currentGame = null;
      result();
    },
    stopGame() {
      accumulate(Date.now());
      currentGame = null;
    },
    question(q) {
      if (!q || !topics.has(q.cat) || q === lastQuestion || !interact()) return;
      lastQuestion = q;
      const counts = visit.stats.questions[q.cat] ??= Object.create(null);
      let key = skill(q);
      // Keep space for remaining topics and game counters on very long visits.
      if (!counts[key] && JSON.stringify(visit.stats).length > 17000) key = 'base';
      counts[key] = (counts[key] || 0) + 1;
      result();
    }
  };
})();
