// ══════════════════════════════════════════════════════════════
// minigame-chef.js  —  &#x1F36A; Math Chef: Cookie Bakery
// (emoji-safe version: all emojis replaced with HTML entities)
// ══════════════════════════════════════════════════════════════

window.ChefGame = (function () {
  'use strict';

  function mgSave(data) {
    if (!window.st) return;
    if (!window.st.minigames) window.st.minigames = {};
    window.st.minigames['chef'] = data;
    if (window.save) window.save();
    else if (window.fbSave) window.fbSave();
  }
  function mgLoad() {
    return (window.st && window.st.minigames && window.st.minigames['chef']) || null;
  }

  const _rnd = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
  const _pick = arr => arr[Math.floor(Math.random()*arr.length)];

  const makeQ = minigameQuestion;



  const RECIPES = [
    {name:'\u05e2\u05d5\u05d2\u05d9\u05d5\u05ea \u05e9\u05d5\u05e7\u05d5\u05dc\u05d3', emoji:'&#x1F36A;', color:'#c47b2b', base:5,  diff:'easy'},
    {name:'\u05e2\u05d5\u05d2\u05ea \u05ea\u05d5\u05ea',     emoji:'&#x1F370;', color:'#ff9397', base:8,  diff:'easy'},
    {name:'\u05e7\u05d0\u05e4\u05e7\u05d9\u05d9\u05e7',      emoji:'&#x1F9C1;', color:'#ff9ff3', base:10, diff:'medium'},
    {name:'\u05de\u05d0\u05e4\u05d4 \u05de\u05e7\u05e8\u05d5\u05df', emoji:'&#x1F36C;', color:'#cc5de8', base:12, diff:'medium'},
    {name:'\u05e2\u05d5\u05d2\u05ea \u05e9\u05d5\u05e7\u05d5\u05dc\u05d3', emoji:'&#x1F382;', color:'#854d0e', base:15, diff:'hard'},
    {name:'\u05e4\u05e8\u05dc\u05d9\u05e0\u05d9\u05dd', emoji:'&#x1F36B;', color:'#78350f', base:20, diff:'hard'},
  ];

  const CUSTOMERS = [
    {name:'\u05d9\u05dc\u05d3 \u05e7\u05d8\u05df',    emoji:'&#x1F466;', patience:18, tip:2,  color:'#1982c4'},
    {name:'\u05d0\u05de\u05d0',          emoji:'&#x1F469;', patience:15, tip:5,  color:'#f783ac'},
    {name:'\u05de\u05d5\u05e8\u05d4',         emoji:'&#x1F469;&#x200D;&#x1F3EB;', patience:12, tip:8,  color:'#8ac926'},
    {name:'\u05d1\u05d5\u05e1',         emoji:'&#x1F454;', patience:8,  tip:15, color:'#ffca3a'},
    {name:'\u05e9\u05e3 \u05de\u05e4\u05d5\u05e8\u05e1\u05dd', emoji:'&#x1F468;&#x200D;&#x1F373;', patience:6,  tip:25, color:'#ff595e'},
  ];

  const MAX_COINS = 999, OVEN_SLOTS = 3;

  const newBakery = () => ({
    phase: 'bakery',
    coins: 0, day: 1, served: 0, failed: 0,
    customers: [], nextId: 0,
    activeOrder: null, ovenLevel: 1, activeQ: null, spawnTimer: null,
  });
  let st = newBakery();

  function saveBakery() {
    const { coins, day, served, failed } = st;
    mgSave({ coins, day, served, failed });
  }
  const dayBonus = () => Math.max(0, st.served - st.failed) * 5;

  function render() {
    const el = document.getElementById('chefWrap');
    if (!el) return;
    if (st.phase === 'bakery')        renderBakery(el);
    else if (st.phase === 'question') renderQuestion(el);
    else if (st.phase === 'dayend')   renderDayEnd(el);
    mountMinigameVisual(el, st.activeQ);
  }

  function renderBakery(el) {
    const qLen = st.customers.length;
    el.innerHTML = `
      <div style="font-family:'Fredoka',sans-serif;font-size:1.6rem;color:#ffca3a;text-align:center;margin-bottom:4px">&#x1F36A; \u05d4\u05de\u05d0\u05e4\u05d9\u05d9\u05d4 \u05e9\u05dc \u05d4\u05de\u05ea\u05de\u05d8\u05d9\u05e7\u05d4</div>
      ${arcadeHelpButton('לחצו על לקוח לקבלת הזמנה ופתרו תרגיל כדי לאפות. שרתו 10 לקוחות לפני שייגמר זמן ההמתנה שלהם.')}
      <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,.06);border-radius:14px;padding:8px 14px;margin-bottom:10px">
        <span style="color:#ffca3a;font-family:'Fredoka',sans-serif;font-size:1rem">&#x1FA99; ${st.coins}</span>
        <span style="color:#ffca3a;font-family:'Fredoka',sans-serif;font-size:1rem">\u05d9\u05d5\u05dd ${st.day}</span>
        <span style="color:#8ac926;font-family:'Fredoka',sans-serif;font-size:.9rem">&#x2714; ${st.served} | &#x274C; ${st.failed}</span>
      </div>
      <div style="background:linear-gradient(180deg,#3d1a00,#5d2d00);border-radius:18px;padding:12px;margin-bottom:10px;border:2px solid #c47b2b44;min-height:160px">
        <div style="color:#ffca3a;font-family:'Fredoka',sans-serif;font-size:.95rem;margin-bottom:8px;text-align:center">&#x1F3EA; \u05ea\u05d5\u05e8 \u05dc\u05e7\u05d5\u05d7\u05d5\u05ea (${qLen}/3 \u05de\u05e7\u05e1\u05d9\u05de\u05d5\u05dd)</div>
        ${qLen === 0
          ? '<div style="text-align:center;padding:20px;color:#8b5e3c;font-family:Rubik,sans-serif;font-size:.85rem">&#x23F3; \u05de\u05d7\u05db\u05d9\u05dd \u05dc\u05dc\u05e7\u05d5\u05d7\u05d5\u05ea...</div>'
          : st.customers.map(c => renderCustomer(c)).join('')}
      </div>
      <div style="text-align:center;color:#8b5e3c;font-size:.75rem;font-family:Rubik,sans-serif">\u05dc\u05d7\u05e5 \u05e2\u05dc \u05dc\u05e7\u05d5\u05d7 \u05db\u05d3\u05d9 \u05dc\u05e7\u05d7\u05ea \u05d4\u05d6\u05de\u05e0\u05d4!</div>
      <button onclick="window.ChefGame.endDay()" style="width:100%;padding:10px;background:rgba(255,169,77,.1);border:1px solid #ffca3a55;color:#ffca3a;border-radius:12px;font-family:'Rubik',sans-serif;font-size:.82rem;cursor:pointer;margin-top:8px">&#x1F319; \u05e1\u05d9\u05d9\u05dd \u05d9\u05d5\u05dd</button>
      <button onclick="window.ChefGame.exit()" style="width:100%;padding:8px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);color:#ddd1f3;border-radius:12px;font-family:'Rubik',sans-serif;font-size:.78rem;cursor:pointer;margin-top:4px">&#x2190; \u05d7\u05d6\u05e8\u05d4 \u05dc\u05d1\u05d9\u05ea</button>
    `;
  }

  function renderCustomer(c) {
    const pct = Math.max(0, (c.patienceLeft / c.patienceMax) * 100);
    const barColor = pct > 60 ? '#8ac926' : pct > 30 ? '#ffca3a' : '#ff9397';
    return `<div onclick="window.ChefGame.takeOrder(${c.id})" style="background:${c.color}18;border:1.5px solid ${c.color}44;border-radius:14px;padding:10px;margin-bottom:7px;cursor:pointer;display:flex;align-items:center;gap:10px;transition:transform .12s" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform=''">
      <div style="font-size:2.2rem">${c.emoji}</div>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
          <span style="color:${c.color};font-family:'Fredoka',sans-serif;font-size:.95rem">${c.name}</span>
          <span style="color:#ffca3a;font-size:.8rem">+${c.tip}&#x1FA99;</span>
        </div>
        <div style="color:#e2e8f0;font-size:.82rem;font-family:Rubik,sans-serif;margin-bottom:4px"><span aria-hidden="true">${c.recipe.emoji}</span> <bdi>${c.amount}</bdi> <span>${c.recipe.name}</span></div>
        <div style="background:rgba(255,255,255,.1);border-radius:4px;height:6px"><div style="width:${pct}%;height:100%;background:${barColor};border-radius:4px;transition:width .5s"></div></div>
      </div>
    </div>`;
  }

  function renderQuestion(el) {
    const c = st.activeOrder, q = st.activeQ;
    el.innerHTML = `
      <div style="font-family:'Fredoka',sans-serif;font-size:1.5rem;color:#ffca3a;text-align:center;margin-bottom:8px">&#x1F468;&#x200D;&#x1F373; \u05d0\u05ea\u05d4 \u05d0\u05d5\u05e4\u05d4!</div>
      <div style="background:linear-gradient(135deg,${c.color}22,rgba(255,255,255,.04));border:2px solid ${c.color}66;border-radius:18px;padding:18px;text-align:center;margin-bottom:10px">
        <div style="font-size:3rem;margin-bottom:6px">${c.emoji}</div>
        <div style="font-family:'Fredoka',sans-serif;font-size:1rem;color:${c.color};margin-bottom:2px">${c.name} \u05de\u05d6\u05de\u05d9\u05df:</div>
        <div style="font-size:2rem;margin-bottom:6px">${c.recipe.emoji}</div>
        <div style="color:#fff;font-family:'Rubik',sans-serif;font-size:.95rem;margin-bottom:14px">${c.amount} \u05d9\u05d7\u05d9\u05d3\u05d5\u05ea \u05e9\u05dc ${c.recipe.name}</div>
        <div style="background:rgba(255,255,255,.08);border-radius:14px;padding:14px;margin-bottom:4px">
          <div style="color:#ffca3a;font-family:'Fredoka',sans-serif;font-size:.9rem;margin-bottom:8px">&#x1F9EE; \u05e4\u05ea\u05d5\u05e8 \u05d0\u05ea \u05d4\u05ea\u05e8\u05d2\u05d9\u05dc:</div>
          <div style="color:#fff;font-family:'Rubik',sans-serif;font-size:1.4rem;font-weight:900;direction:${q.dir || 'inherit'};margin-bottom:12px" class="minigame-prompt">${questionPrompt(q)}</div>
          <div style="display:flex;gap:8px">
            <input id="chefAns" type="number" step="any" placeholder="?" onkeydown="if(event.key==='Enter')window.ChefGame.submit()"
              style="flex:1;padding:13px;background:rgba(255,255,255,.12);border:2px solid ${c.color}88;color:#fff;border-radius:12px;font-size:1.3rem;font-family:'Rubik',sans-serif;text-align:center;outline:none">
            <button onclick="window.ChefGame.submit()" style="padding:13px 22px;background:${c.color};border:none;border-radius:12px;font-size:1.4rem;cursor:pointer;font-weight:900">&#x1F373;</button>
          </div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button onclick="window.ChefGame.cancelOrder()" style="padding:10px;background:rgba(255,107,107,.15);border:1px solid #ff939766;color:#ff9397;border-radius:12px;font-family:'Rubik',sans-serif;font-size:.85rem;cursor:pointer">&#x274C; \u05d1\u05d9\u05d8\u05d5\u05dc (-1&#x1FA99;)</button>
        <button onclick="window.ChefGame.hint()" style="padding:10px;background:rgba(255,211,42,.1);border:1px solid #ffca3a55;color:#ffca3a;border-radius:12px;font-family:'Rubik',sans-serif;font-size:.85rem;cursor:pointer">&#x1F4A1; \u05e8\u05de\u05d6 (-2&#x1FA99;)</button>
      </div>
    `;
    scheduleMinigame(()=>{const i=document.getElementById('chefAns');if(i && matchMedia('(pointer:fine)').matches)i.focus({preventScroll:true});},80);
  }

  function renderDayEnd(el) {
    const bonus = dayBonus();
    el.innerHTML = `
      <div style="text-align:center;padding:16px">
        <div style="font-size:3.5rem;margin-bottom:8px">${st.failed>st.served?'&#x1F613;':'&#x1F389;'}</div>
        <div style="font-family:'Fredoka',sans-serif;font-size:1.6rem;color:#ffca3a;margin-bottom:10px">\u05e1\u05d5\u05e3 \u05d9\u05d5\u05dd ${st.day}!</div>
        <div style="background:rgba(255,255,255,.06);border-radius:14px;padding:14px;margin-bottom:14px">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center">
            <div><div style="font-size:1.8rem;color:#8ac926;font-weight:900">${st.served}</div><div style="color:#adb5bd;font-size:.8rem;font-family:Rubik,sans-serif">\u05d4\u05d5\u05d2\u05e9\u05d5</div></div>
            <div><div style="font-size:1.8rem;color:#ff9397;font-weight:900">${st.failed}</div><div style="color:#adb5bd;font-size:.8rem;font-family:Rubik,sans-serif">\u05e0\u05db\u05e9\u05dc\u05d5</div></div>
          </div>
          ${bonus>0?`<div style="margin-top:10px;color:#ffca3a;font-family:'Fredoka',sans-serif;font-size:1rem">&#x1F3C5; \u05d1\u05d5\u05e0\u05d5\u05e1 \u05d9\u05d5\u05dd: +${bonus}&#x1FA99;</div>`:''}
          <div style="margin-top:6px;color:#8ac926;font-family:'Fredoka',sans-serif;font-size:1.1rem">\u05e1\u05d4"כ: ${st.coins}&#x1FA99;</div>
        </div>
        <button onclick="window.ChefGame.nextDay()" style="width:100%;padding:14px;background:linear-gradient(135deg,#7c3500,#c47b2b);border:2px solid #ffca3a;color:#fff;border-radius:14px;font-family:'Fredoka',sans-serif;font-size:1.1rem;cursor:pointer;margin-bottom:8px">&#x2600;&#xFE0F; \u05d9\u05d5\u05dd ${st.day+1} &#x2190;</button>
        <button onclick="window.ChefGame.exit()" style="width:100%;padding:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#ddd1f3;border-radius:12px;font-family:'Rubik',sans-serif;font-size:.85rem;cursor:pointer">&#x2190; \u05e6\u05d0 \u05de\u05d4\u05de\u05d0\u05e4\u05d9\u05d9\u05d4</button>
      </div>`;
    if(bonus > 0 && window.spawnConf) window.spawnConf(20);
  }

  function spawnCustomer() {
    if (st.customers.length >= OVEN_SLOTS || st.phase !== 'bakery') return;
    const recipe = _pick(RECIPES), cust = _pick(CUSTOMERS);
    const amount = _rnd(1, 8 + st.day * 2), q = makeQ(recipe.diff);
    const pat = cust.patience + (st.ovenLevel * 2);
    const entry = {
      id: st.nextId++, recipe, amount,
      name: cust.name, emoji: cust.emoji, color: cust.color,
      tip: cust.tip + st.day, patienceLeft: pat, patienceMax: pat, q,
    };
    st.customers.push(entry);
    render();

    entry.timer = setInterval(() => {
      const c = st.customers.find(x=>x===entry);
      if (!c) { clearInterval(entry.timer); return; }
      if(st.phase==="question") return;
      c.patienceLeft--;
      if (c.patienceLeft <= 0) {
        clearInterval(entry.timer);
        st.customers = st.customers.filter(x=>x!==entry);
        st.failed++;
        if(window.showToast) window.showToast('\u05d4\u05dc\u05e7\u05d5\u05d7 \u05e2\u05d6\u05d1! \u05d0\u05d9\u05df \u05d6\u05de\u05df \u05dc\u05d4\u05d9\u05d5\u05ea \u05d0\u05d9\u05d8\u05d9\u05d9\u05dd!');
        if(st.phase==='bakery') render();
      } else {
        if(st.phase==='bakery') render();
      }
    }, 1000);
  }

  function startSpawning() {
    if(st.phase!=='bakery'||!document.getElementById('chefWrap'))return;
    if (st.spawnTimer) clearInterval(st.spawnTimer);
    const interval = Math.max(4000, 9000 - st.day * 500);
    spawnCustomer();
    st.spawnTimer = setInterval(() => { if(st.phase==='bakery') spawnCustomer(); }, interval);
  }

  function takeOrder(id) {
    const c = st.customers.find(x=>x.id===id);
    if (!c || st.phase !== 'bakery') return;
    st.activeOrder = c; st.activeQ = c.q; st.phase = 'question'; render();
  }

  function submit() {
    if (st.phase !== 'question') return;
    const inp = document.getElementById('chefAns'); if (!inp) return;
    const ua = numericAnswer(inp.value), c = st.activeOrder;
    if (isNaN(ua)) { inp.style.borderColor='#ff9397'; scheduleMinigame(()=>inp.style.borderColor=c.color+'88',500); return; }
    window.BrainActivity?.question(st.activeQ);
    if (ua === st.activeQ.answer) {
      clearInterval(c.timer);
      st.customers = st.customers.filter(x=>x.id!==c.id);
      const earn = c.tip + Math.ceil(c.patienceLeft / 3);
      st.coins += earn; st.served++;
      SparkShop.earn(2);
      if(window.addPts) window.addPts(earn);
      if(window.showToast) window.showToast(c.emoji + ' \u05e9\u05d5\u05dc\u05dd! +' + earn + '&#x1FA99;');
      if(st.served >= 10) { endDay(); return; }
      saveBakery();
      st.phase = 'bakery';
    } else {
      inp.value = ''; inp.dispatchEvent(new Event('input')); inp.style.borderColor = '#ff9397';
      scheduleMinigame(()=>{ inp.style.borderColor = c.color+'88'; if(matchMedia('(pointer:fine)').matches)inp.focus({preventScroll:true}); }, 500);
      if(window.showToast) window.showToast('&#x274C; \u05dc\u05d0 \u05e0\u05db\u05d5\u05df \u2014 \u05e0\u05e1\u05d4 \u05e9\u05d5\u05d1!');
      return;
    }
    render();
  }

  function cancelOrder() {
    if (!st.activeOrder) return;
    clearInterval(st.activeOrder.timer);
    st.customers = st.customers.filter(x=>x.id!==st.activeOrder.id);
    st.coins = Math.max(0, st.coins - 1); st.failed++;
    saveBakery();
    st.activeOrder = null; st.phase = 'bakery'; render();
  }

  function hint() {
    if (st.coins < 2) { window.showToast&&window.showToast('\u05d0\u05d9\u05df \u05de\u05e1\u05e4\u05d9\u05e7 \u05de\u05d8\u05d1\u05e2\u05d5\u05ea \u05dc\u05e8\u05de\u05d6!'); return; }
    st.coins -= 2;
    saveBakery();
    const a = st.activeQ.answer;
    window.showToast && window.showToast('&#x1F4A1; \u05d4\u05ea\u05e9\u05d5\u05d1\u05d4 \u05d1\u05d9\u05df ' + Math.max(0,a-3) + ' \u05dc-' + (a+3));
  }

  function stopTimers() {
    if (st.spawnTimer) { clearInterval(st.spawnTimer); st.spawnTimer = null; }
    for (const c of st.customers) clearInterval(c.timer);
  }

  function clear() {
    stopTimers();
    st = newBakery();
  }

  function endDay() {
    if (st.phase !== 'bakery' && st.phase !== 'question') return;
    stopTimers();
    st.customers = []; st.activeOrder = null; st.phase = 'dayend';
    // Orders already award points. Only the day's bonus is still due.
    const bonus = dayBonus();
    if (bonus) {
      window.addPts?.(bonus);
      window.showPtsPop?.(bonus);
    }
    mgSave({ coins: st.coins, day: st.day + 1, served: 0, failed: 0 });
    window.BrainActivity?.finishGame('chef');
    render();
  }

  function nextDay() {
    window.BrainActivity?.startGame('chef');
    st.day++; st.served = 0; st.failed = 0; st.phase = 'bakery'; render();
    scheduleMinigame(startSpawning, 500);
  }

  function restart() {
    window.BrainActivity?.startGame('chef');
    clear();
    render(); scheduleMinigame(startSpawning, 800);
  }

  function exit(toArcade=false) {
    if (st.phase === 'bakery' || st.phase === 'question') saveBakery();
    stopTimers();
    st.customers=[];st.phase='closed';
    if(toArcade) window.openMinigames(); else window.show('home');
  }

  function open() {
    const wrap = document.getElementById('minigameScreen'); if (!wrap) return;
    wrap.innerHTML = `<div id="chefWrap" class="arcade-stage"></div>`;
    document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
    wrap.classList.add('on');
    const saved = mgLoad();
    if (!saved || !saved.day) { restart(); return; }
    clear();
    st.coins = saved.coins ?? 0;
    // Older saves were only written when the displayed day had finished.
    st.day = saved.served == null ? saved.day + 1 : saved.day;
    st.served = saved.served ?? 0;
    st.failed = saved.failed ?? 0;
    render(); scheduleMinigame(startSpawning, 800);
  }

  return { open, takeOrder, submit, cancelOrder, hint, endDay, nextDay, restart, exit, clear };
})();
