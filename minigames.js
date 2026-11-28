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

const arcadeGames = [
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
  fishing:'FishingGame', dungeon:'DungeonGame', rocket:'RocketGame', chef:'ChefGame',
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
