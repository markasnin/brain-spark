// Load classic scripts in declaration order, sharing in-flight requests between
// a warm-up, a language switch and a player's first tap. Failed files can retry.
window.BrainAssets = (() => {
  const release = document.querySelector('meta[name="brainspark-release"]').content;
  const files = new Map();
  const packs = {
    practice: ['question-variants.js','worksheet-extensions.js','practice-skills.js',
      'labs-early.js','labs-upper.js','labs-middle.js','practice-labs.js','math-desk.js',
      'answer-play.js','questions.js','lessons.js','geometry.js','math-desk.css','answer-play.css'],
    arcade: ['arcade-art.js','arcade-rounds.js','shop-art.js','mushroom-art.js','mushroom.css','shop.css'],
    classic: ['minigames.js','minigame-fishing.js','minigame-dungeon.js','minigame-rocket.js',
      'minigame-chef.js','minigame-builder.js','minigame-puzzles.js']
  };
  function load(name) {
    if (files.has(name)) return files.get(name);
    const pending = new Promise((resolve,reject) => {
      const css = name.endsWith('.css');
      const el = document.createElement(css ? 'link' : 'script');
      const url = name+'?v='+encodeURIComponent(release);
      if (css) {
        el.rel='stylesheet';
        el.href=url;
      } else {
        el.async=name==='translations.js';
        el.src=url;
      }
      el.onload=()=>resolve();
      el.onerror=()=>{
        el.remove();
        files.delete(name);
        reject(new Error('Could not load '+name));
      };
      document.head.appendChild(el);
    });
    files.set(name,pending);
    return pending;
  }
  const language = () => load('translations.js');
  const ready = new Set();
  async function prepare(pack) {
    if (ready.has(pack)) return;
    const requests = packs[pack].map(load);
    if (pack==='practice') requests.push(language());
    if (pack==='classic') requests.push(prepare('practice'));
    await Promise.all(requests);
    if (pack==='practice') window.patchGeometryGenerators?.();
    ready.add(pack);
  }

  // Ignore a slow navigation after logout, another tap or changing screens.
  let ticket = 0;
  function defer(pack,action) {
    const current = ++ticket;
    if (ready.has(pack)) return false;
    const screen=document.querySelector('.scr.on');
    const user=window._fbUser;
    const valid=()=>current===ticket && user===window._fbUser &&
      screen===document.querySelector('.scr.on');
    const status=document.createElement('div');
    status.className='toast';
    status.setAttribute('role','status');
    const timer=setTimeout(()=>{
      if(valid()){
        status.textContent=interfaceText('טוענים…');
        document.body.append(status);
      }
    },180);
    prepare(pack).then(()=>{
      if(valid())action();
    },()=>{
      if(valid())showToast(interfaceText('נסו שוב'));
    }).finally(()=>{clearTimeout(timer);status.remove();});
    return true;
  }

  // Keep the first screen and profile reads ahead of optional downloads.
  let scheduled = false;
  function warmPractice() {
    const connection=navigator.connection;
    if(scheduled || ready.has('practice') || connection?.saveData ||
       /2g/.test(connection?.effectiveType))return;
    scheduled=true;
    const warm=()=>{
      scheduled=false;
      if(document.hidden || !document.querySelector('#home.on') || !window._fbUser)return;
      prepare('practice').catch(()=>{}); // A tap retries any unavailable files.
    };
    setTimeout(()=>window.requestIdleCallback ? requestIdleCallback(warm,{timeout:2000}) : warm(),1200);
  }
  return {prepare,language,defer,warmPractice};
})();
