// node tests/arcade-session.cjs — switch learners without reloading the page.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const noop = () => {};
const delays = new Set(), intervals = new Set(), frames = new Set();
const start = set => fn => { set.add(fn); return fn; };
const cancel = set => fn => set.delete(fn);
function tick() {
  for (const fn of [...delays]) {
    delays.delete(fn);
    fn();
  }
}
const screen = {
  style:{},classList:{add:noop},addEventListener:noop,
  replaceChildren(){ this.innerHTML=''; }
};
const canvas = new Proxy({createLinearGradient:()=>({addColorStop:noop})},{
  get:(ctx,key)=>ctx[key] ?? noop
});
const nodes = {
  minigameScreen:screen,minigamesBtn:{},fishingGameWrap:{},chefWrap:{},rocketWrap:{},dungeonWrap:{},builderWrap:{},
  fishLine:{style:{},isConnected:true},fishHook:{style:{}},fishAns:{value:'8'},
  rocketCanvas:{getContext:()=>canvas}
};
const storage = new Map([['brainspark.arcade.first.1.fishing','2']]);
const players = {
  first:{score:99,minigames:{fishing:{aquarium:[{nickname:'Sunny'}],casts:7,totalPts:45}}},
  second:{score:0}
};
const env = vm.createContext({
  addEventListener:noop,document:{documentElement:{dataset:{}},addEventListener:noop,
    querySelectorAll:()=>[],getElementById:id=>nodes[id]},
  localStorage:{getItem:key=>storage.get(key)},
  setTimeout:start(delays),clearTimeout:cancel(delays),
  setInterval:start(intervals),clearInterval:cancel(intervals),
  requestAnimationFrame:start(frames),cancelAnimationFrame:cancel(frames),
  Math:Object.assign(Object.create(Math),{random:()=>0.1}),
  uiTranslations:new Map(),translationLanguages:['en'],activeLanguage:'en',arcadeGradeId:()=>'א',
  minigameQuestion:diff=>({diff,answer:8}),questionPrompt:()=>'4 + 4',numericAnswer:Number,
  mountMinigameVisual:noop,SparkShop:{earn:noop},addPts:n=>{env.st.score+=n;}
});
env.window=env;
const load=file=>vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file});
function switchTo(uid) {
  env.clearArcadeSession();
  assert.equal(screen.innerHTML,'');
  assert.equal(delays.size,0,'delayed render or focus left over');
  assert.equal(intervals.size,0,'game timer left over');
  assert.equal(frames.size,0,'rocket animation left over');
  env._fbUser={uid};
  env.st=players[uid];
  env.refreshArcadeTile();
}

load('mushroom.js');
load('arcade.js');
switchTo('first'); // The optional classic scripts may not have loaded yet.
assert.match(nodes.minigamesBtn.innerHTML,/⭐ 2 \/ /);
load('minigames.js');
for(const game of ['fishing','chef','dungeon','rocket','builder','puzzles'])load('minigame-'+game+'.js');
const fish=env.FishingGame;
fish.open();
assert.match(nodes.fishingGameWrap.innerHTML,/⭐ 45</);
fish.cast();
tick();tick();
assert.equal(intervals.size,1);
switchTo('second');
assert.match(nodes.minigamesBtn.innerHTML,/⭐ 0 \/ /);
fish.open();
assert.match(nodes.fishingGameWrap.innerHTML,/⭐ 0</);
assert.doesNotMatch(nodes.fishingGameWrap.innerHTML,/showAquarium/);
fish.cast();
tick();tick();
fish.submitAns();
assert.equal(players.second.score,5);
assert.equal(players.second.minigames.fishing.aquarium.length,1);
assert.equal(players.second.minigames.fishing.casts,1);
assert.equal(players.second.minigames.fishing.totalPts,5);
assert.equal(players.first.minigames.fishing.aquarium.length,1);
fish.cast();
assert.ok(delays.size>0);
switchTo('first');
fish.open();
assert.match(nodes.fishingGameWrap.innerHTML,/⭐ 45</);

env.ChefGame.open();
tick();
assert.equal(intervals.size,2,'customer and bakery timers');
switchTo('second');
env.DungeonGame.open();
env.DungeonGame.enterRoom('monster');
assert.equal(intervals.size,1);
switchTo('first');
env.RocketGame.open();
tick();
assert.equal(frames.size,1);
env.RocketGame.fly('planet');
assert.equal(intervals.size,1);
switchTo('second');
env.BuilderGame.open();
env.BuilderGame.collectResources();
assert.ok(delays.size>0);
switchTo('first');
console.log('Arcade stars, saved catches, pending renders, game timers and animation cleanup passed');
