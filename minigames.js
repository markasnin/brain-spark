function arcadeHelpButton(message) {
  const attribute = message.replaceAll('&','&amp;').replaceAll('"','&quot;');
  return `<div class="arcade-help"><button type="button" class="game-help-dismiss" data-msg="${attribute}" onclick="window._showHelp(this)">💡 איך משחקים?</button></div>`;
}

window._showHelp = function(elOrMsg) {
  const msg = typeof elOrMsg === 'string' ? elOrMsg
    : (elOrMsg && elOrMsg.dataset ? elOrMsg.dataset.msg : String(elOrMsg||''));
  const old = document.getElementById('_hp');
  if (old) { old.remove(); return; }
  const d = document.createElement('div');
  d.id = '_hp';
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.78)';
  const clean = decodeTranslationEntities(msg).replace(/\\n/g,'\n');
  d.innerHTML = '<div class="game-help-panel">'
    + '<div style="font-family:Fredoka,sans-serif;font-size:1.4rem;color:#ffca3a;margin-bottom:10px;text-align:center">💡 איך משחקים?</div>'
    + '<div style="color:#e2e8f0;font-size:.93rem;line-height:1.8;white-space:pre-line" class="game-help-copy"></div>'
    + '<button onclick="document.getElementById(\'_hp\').remove()" class="game-help-dismiss">הבנתי! ✅</button>'
    + '</div>';
  d.querySelector('.game-help-panel').children[1].textContent = clean;
  d.onclick = e => { if(e.target===d) d.remove(); };
  document.body.appendChild(d);
};

uiTranslations.set('שמונת האורות',['Eight Lights','Восемь огней','ثمانية أنوار','Huit lumières','Вісім вогників']);
uiTranslations.set('פתרו תרגיל והדליקו נר בכל סיבוב.',['Solve a puzzle to light a Hanukkah candle each round.','Решай задачи и зажигай ханукальные свечи.','حلّ مسألة في كل جولة لتضيء شمعة حانوكا.','Résous un calcul pour allumer une bougie de Hanoucca à chaque tour.','Розв’язуй задачі й запалюй ханукальні свічки.']);
uiTranslations.set('כל שמונת הנרות דולקים!',['All eight candles are lit!','Все восемь свечей горят!','أضأت الشمعات الثماني!','Les huit bougies sont allumées !','Усі вісім свічок горять!']);

const arcadeLaunchers = {
  lights:'HanukkahGame', fishing:'FishingGame', dungeon:'DungeonGame', rocket:'RocketGame', chef:'ChefGame',
  builder:'BuilderGame', trail:'TrailGame', vault:'VaultGame',
};

// A delayed render or focus can otherwise target another player's new screen.
const minigameDelays = new Set();
function scheduleMinigame(action, delay) {
  const timer = setTimeout(() => {
    minigameDelays.delete(timer);
    action();
  }, delay);
  minigameDelays.add(timer);
}
window.clearClassicGames = () => {
  for (const timer of minigameDelays) clearTimeout(timer);
  minigameDelays.clear();
  for (const game of Object.values(arcadeLaunchers)) window[game]?.clear?.();
  document.getElementById('_hp')?.remove();
};

window._launchGame = id => {
  window.BrainActivity?.stopGame();
  window[arcadeLaunchers[id]]?.open();
  if (!['trail','vault','lights','fishing'].includes(id)) window.BrainActivity?.resumeGame(id);
};

window.HanukkahGame = {
  open() {
    let lit = 0;
    const screen = document.getElementById('minigameScreen');
    show('minigameScreen');
    window.BrainActivity?.startGame('lights');
    function render() {
      const done = lit === 8;
      const question = done ? null : minigameQuestion(lit < 3 ? 'easy' : lit < 6 ? 'medium' : 'hard');
      const candles = Array.from({length:9},(_,i)=>{
        const helper = i === 4;
        const on = helper || (i < 4 ? i : i - 1) >= 8 - lit;
        return `<i class="festival-candle ${helper?'helper':''} ${on?'lit':''}"></i>`;
      }).join('');
      screen.innerHTML = `<section class="arcade-stage festival">
        <header class="arcade-heading"><h1>שמונת האורות</h1><button class="back" data-menu>← מיני-משחקים</button></header>
        <div class="festival-scene"><div class="festival-lights" aria-hidden="true">${candles}</div>
          <output dir="ltr" aria-live="polite">${lit} / 8</output></div>
        <div class="puzzle-card">${done ? '<h2>כל שמונת הנרות דולקים!</h2><button class="auth-btn" data-replay>שחק שוב</button>' :
        `<p>פתרו תרגיל והדליקו נר בכל סיבוב.</p><div class="puzzle-prompt" dir="${question.dir||'auto'}">${questionPrompt(question)}</div>
        <form class="puzzle-form"><input dir="ltr" aria-label="תשובה" inputmode="${question.fraction?'text':'decimal'}" maxlength="32" required><button class="auth-btn">בדוק</button></form>
        <output aria-live="polite"></output>`}</div></section>`;
      screen.querySelector('[data-menu]').onclick = window.openMinigames;
      if (done) screen.querySelector('[data-replay]').onclick = () => window.HanukkahGame.open();
      else screen.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const input = event.currentTarget.querySelector('input');
        const value = numericAnswer(input.value,question.fraction);
        if (Number.isFinite(value)) window.BrainActivity?.question(question);
        if (value !== question.answer) {
          screen.querySelector('.puzzle-card output').textContent = interfaceText('לא נכון, נסה שוב');
          input.select();
          return;
        }
        lit++;
        if (lit === 8) { window.BrainActivity?.finishGame('lights'); SparkShop.earn(2); }
        render();
        if (lit===8 || matchMedia('(pointer:fine)').matches) screen.querySelector('input,[data-replay]')?.focus({preventScroll:true});
      };
      localizeSubtree(screen);
    }
    render();
  }
};
