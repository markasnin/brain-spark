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

const arcadeGames = [
    {id:'lights', name:'שמונת האורות', emoji:'🕎', color:'#d5a74e', desc:'פתרו תרגיל והדליקו נר בכל סיבוב.'},
    {
      id:'fishing', name:'דיג מתמטי', emoji:'🎣',
      color:'#1982c4',
      desc:'הטל חכה, פתור תרגיל, תפוס דגים נדירים!',

    },
    {
      id:'dungeon', name:'מבוך המתמטיקה', emoji:'⚔️',
      color:'#ff595e',
      desc:'לחם במפלצות, פתח ארגזי אוצר, צבור זהב!',

    },
    {
      id:'rocket', name:'מרוץ החלל', emoji:'🚀',
      color:'#aed4eb',
      desc:'עוף לכוכבות, התחמק מאסטרואידים, נצח בוס!',

    },
    {
      id:'chef', name:'מאפיית המתמטיקה', emoji:'🍪',
      color:'#ffca3a',
      desc:'נהל מאפייה — פתור תרגיל, אפה, הגש ללקוחות!',

    },
    {
      id:'builder', name:'בנאי העיר', emoji:'🏗️',
      color:'#8ac926',
      desc:'פתור תרגילים, אסוף חומרים, בנה עיר שלמה!',

    },
    {id:'trail',name:'שביל המספרים',emoji:'🧭',color:'#8ac926',desc:'בחרו תשובות והתקדמו לאורך השביל עד האוצר.'},
    {id:'vault',name:'כספת המספרים',emoji:'🔐',color:'#d9c4ed',desc:'פתרו ארבעה תרגילים כדי לפצח את הקוד ולפתוח את הכספת.'},
  ];


const arcadeLaunchers = {
  lights:'HanukkahGame', fishing:'FishingGame', dungeon:'DungeonGame', rocket:'RocketGame', chef:'ChefGame',
  builder:'BuilderGame', trail:'TrailGame', vault:'VaultGame',
};

window._launchGame = id => window[arcadeLaunchers[id]]?.open();

window.openMinigames = function () {
  show('minigameScreen');
  const screen = document.getElementById('minigameScreen');
  screen.innerHTML = `<section class="arcade" aria-labelledby="arcade-title">
    <header class="arcade-heading">
      <h1 id="arcade-title">🎮 מיני-משחקים</h1>
      <button type="button" class="back" data-arcade-home>← חזרה לבית</button>
    </header>
    <div class="arcade-grid">
      ${arcadeGames.map(game=>`<button type="button" class="minigame-menu-card" data-game="${game.id}" style="--arcade-accent:${game.color}">
        <span class="arcade-art" aria-hidden="true"><span>${game.emoji}</span></span>
        <span class="arcade-title">${game.name}</span>
        <span class="arcade-description">${game.desc}</span>
        <span class="arcade-play">שחקו <span aria-hidden="true">›</span></span>
      </button>`).join('')}
    </div>
  </section>`;
  for (const card of screen.querySelectorAll('[data-game]')) {
    card.addEventListener('click',()=>window._launchGame(card.dataset.game));
  }
  screen.querySelector('[data-arcade-home]').addEventListener('click',()=>show('home'));
};

window.HanukkahGame = {
  open() {
    let lit = 0;
    const screen = document.getElementById('minigameScreen');
    show('minigameScreen');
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
        if (numericAnswer(input.value,question.fraction) !== question.answer) {
          screen.querySelector('.puzzle-card output').textContent = interfaceText('לא נכון, נסה שוב');
          input.select();
          return;
        }
        lit++;
        render();
        screen.querySelector('input,[data-replay]')?.focus({preventScroll:true});
      };
      localizeSubtree(screen);
    }
    render();
  }
};
