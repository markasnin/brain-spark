// node tests/minigame-progress.cjs — no browser, account or network required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const noop = () => {};
function play(name, saved, random = 0.5) {
  const screen = {style:{}, classList:{add:noop}};
  const fishLabel = {dataset:{}};
  const nodes = {minigameScreen:screen, [name+'Wrap']:{}, chefAns:{value:8}, bldAns:{value:8},
    fishingGameWrap:{querySelectorAll:()=>[fishLabel]},
    rktAns:{value:8}, treasAns:{value:8}, dungAns:{value:8}};
  const payments = [];
  let checkpoint = saved;
  const env = vm.createContext({
    Math:Object.assign(Object.create(Math),{random:()=>random}),
    document:{documentElement:{dataset:{}}, querySelectorAll:()=>[], getElementById:id=>nodes[id]},
    setInterval:noop, clearInterval:noop, matchMedia:()=>({matches:false}),
    scheduleMinigame(fn) { if(fn.name==='startSpawning')fn(); },
    minigameQuestion:diff=>({diff,answer:8}), questionPrompt:()=>'4 + 4',
    mountMinigameVisual:noop, arcadeHelpButton:()=>'', numericAnswer:Number, SparkShop:{earn:noop},
    interfaceText:s=>s,
    addPts:n=>payments.push(n),
    st:{minigames:{[name]:structuredClone(saved)}},
    save(){checkpoint = structuredClone(env.st.minigames[name]);}
  });
  env.window=env;
  const file='minigame-'+name+'.js';
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file});
  const game=env[name[0].toUpperCase()+name.slice(1)+'Game'];
  game.open();
  return {game, payments, saved:()=>checkpoint, env, nodes, fishLabel};
}

// Builder must preserve an empty stockpile, a city grid and the streak that
// determines the next reward. Credit the whole city just once on turn 15.
let city=play('builder');
for (let i=0; i<2; i++) {
  city.game.selectBuilding(1);
  city.game.submit();
}
assert.equal(city.saved().resources,0);
assert.equal(city.saved().grid.flat().filter(Boolean).length,2);
city=play('builder',city.saved());
city.game.collectResources();
city.game.submit();
assert.equal(city.saved().resources,20); // 14 materials + 3 consecutive answers × 2
assert.equal(city.saved().grid.flat().filter(Boolean).length,2);
for(let i=3; i<15; i++) {
  city.game.collectResources();
  city.game.submit();
}
city.game.submit();
assert.deepEqual(city.payments,[30]);

// One customer pays once. Closing the bakery earns only the day bonus,
// including after resuming a shift. Old checkpoints represent completed days.
const order=play('chef',undefined,0);
order.game.takeOrder(0);
order.game.submit();
assert.deepEqual(order.payments,[10]);
const bakery=play('chef',order.saved());
bakery.game.endDay();
bakery.game.endDay();
assert.deepEqual(bakery.payments,[5]);
assert.deepEqual(bakery.saved(),{day:2,coins:10,served:0,failed:0});
const legacy=play('chef',{day:1,coins:90});
legacy.game.endDay();
assert.equal(legacy.saved().day,3);
assert.equal(legacy.saved().coins,90);
assert.deepEqual(legacy.payments,[]);

// The eighth room pays its own reward, not every room's gold again.
const dungeon=play('dungeon',{room:7,gold:80,xp:12,heroHp:3,inventory:['potion']},0);
dungeon.game.usePotion();
assert.equal(dungeon.saved().heroHp,4);
assert.deepEqual(dungeon.saved().inventory,[]);
dungeon.game.enterRoom('treasure');
dungeon.game.submitTreasure();
dungeon.game.submitTreasure();
assert.equal(dungeon.saved().gold,85);
assert.deepEqual(dungeon.payments,[5]);

const pond=play('fishing',{aquarium:[{id:'shark',name:'Shark',nickname:'<i>A&B</i>'}],casts:1,totalPts:35});
pond.game.showAquarium();
assert.equal(pond.fishLabel.textContent,'<i>A&B</i>');
assert.ok(!pond.nodes.fishingGameWrap.innerHTML.includes('<i>A&B</i>'));
pond.env.prompt=()=>'🐟'.repeat(100);
pond.game.inspectFish(0);
assert.equal(pond.saved().aquarium[0].nickname,'🐟'.repeat(40));
assert.equal(pond.fishLabel.textContent,pond.saved().aquarium[0].nickname);

const flight=play('rocket');
for(let i=0; i<8; i++) {
  flight.game.fly('planet');
  flight.game.submit();
  assert.ok(flight.nodes.rocketWrap.innerHTML.includes('+'+flight.payments[i]+' נקודות!'));
  flight.game.continueFlying();
}
flight.game.startBoss();
for(let i=0; i<8; i++)flight.game.submit();
assert.deepEqual(flight.payments,[10,15,20,25,35,45,60,80,60]);
console.log('PASS classic city, bakery, dungeon, fishing and rocket saves and one-time awards');
