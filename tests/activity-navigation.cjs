// Run with node tests/activity-navigation.cjs. Exercise the real arcade and page navigation.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const noop = () => {};
let now = 0, active, onClick, saved;
const screens = ['home', 'minigameScreen'].map(id => ({
  id, style: {removeProperty: noop}, querySelector: () => null,
  addEventListener(type, fn) { if (type === 'click') onClick = fn; },
  classList: {
    add(name) { if (name === 'on') active = id; },
    remove(name) { if (name === 'on' && active === id) active = null; }
  }
}));
const document = {
  documentElement: {dataset: {}}, addEventListener: noop,
  createElement: () => ({}), head: {append: el=>el.onload()},
  getElementById: id => screens.find(s => s.id === id),
  querySelectorAll: selector => selector === '.scr' ? screens : [],
  querySelector: selector => selector.startsWith('meta') ? {content:'test'} : selector === '.scr.on' || selector === '#' + active + '.on'
    ? document.getElementById(active) : null
};
const env = vm.createContext({
  document, navigator: {}, addEventListener: noop, matchMedia: () => ({addEventListener: noop}),
  setTimeout: noop, setInterval: noop, clearInterval: noop, scrollTo: noop,
  Date: class extends Date { static now() { return now; } }, crypto: require('node:crypto').webcrypto,
  qs: {}, ALL_CATS: [], _fbUser: {}, _username: 'player', _grade: 'א', arcadeGradeId: () => 'א',
  translationLanguages: [], activeLanguage: 'he', interfaceText: s => s, SparkShop: {banner: noop}
});
env.window = env;

// Keep inline scripts in page order so a late window.show override affects these clicks.
const files = ['ui.js', 'activity-tracker.js', 'mushroom.js', 'arcade.js'];
for (const [,attrs,inline] of read('index.html').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  const file = attrs.match(/\bsrc=["']([^"'?]+)/i)?.[1];
  if (file && !files.includes(file)) continue;
  vm.runInContext(file ? read(file) : inline, env, {filename: file || 'index.html'});
  if (file === 'ui.js') env.updateHome = noop;
}
for (const file of ['arcade-art.js','arcade-rounds.js','mushroom-art.js'])
  vm.runInContext(read(file),env,{filename:file});

const click = dataset => onClick({target: {closest: () => ({dataset})}});
for (const destination of ['hub', 'home']) {
  env.BrainActivity.connect({uid: destination, grade: env.arcadeGradeId, save: (_, data) => saved = data});
  env.openMinigames();
  click({game: 'fishing'});
  click({move: '0'});
  now += 10000;
  if (destination === 'hub') {
    click({action: 'hub'});
    assert.match(document.getElementById('minigameScreen').innerHTML, /spark-hub/);
  } else {
    env.goToMainScreen();
    assert.equal(active, 'home');
  }
  now += 20000;
  env.BrainActivity.flush();
  assert.equal(saved.activeSeconds, 30, destination);
  assert.deepEqual(JSON.parse(saved.stats).games.fishing, {starts: 1, finishes: 0, seconds: 10}, destination);
  env.BrainActivity.disconnect();
}
console.log('Arcade hub and home navigation stop game timing while active timing continues');
