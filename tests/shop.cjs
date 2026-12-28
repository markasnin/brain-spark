// node tests/shop.cjs — use an in-memory transaction and a minimal screen.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const noop=()=>{};
const dialog={isConnected:true,close:noop,showModal:noop,querySelector:()=>({focus:noop})};
const root={
  addEventListener(type,fn){if(type==='click')this.click=fn},
  querySelector:s=>s==='.ss-modal'?dialog:{focus:noop,close:noop},
  querySelectorAll:()=>[],replaceChildren:noop
};
const ctx=vm.createContext({
  document:{getElementById:()=>root,addEventListener:noop,querySelector:()=>({remove:noop}),
    createElement:()=>({outerHTML:'Sample'})},
  activeLanguage:'en',window:{_fbUser:{uid:'player'},scrollTo:noop},setTimeout:noop,clearTimeout:noop
});
for(const file of ['shop-art.js','shop.js']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
}
const shop=vm.runInContext('SparkShop',ctx);
const copy=vm.runInContext('shopCopy',ctx);
assert.deepEqual(Object.keys(copy).sort(),['ar','en','fr','he','ru','uk']);
for(const [lang,dict] of Object.entries(copy)){
  ctx.activeLanguage=lang;
  assert.deepEqual(Object.keys(dict).sort(),Object.keys(copy.en).sort());
  assert.ok(Object.values(dict).every(s=>s.trim().length));
  shop.open();
  assert.doesNotMatch(root.innerHTML,/undefined/);
  assert.equal(root.innerHTML.match(/class="ss-card"/g).length,10);
}
function click(shop,id){
  const button={dataset:{shop,id},isConnected:true,setAttribute:noop,removeAttribute:noop};
  return root.click({target:{closest:()=>button}});
}
(async()=>{
  // Having stock must never replace the buy button with an "owned" label.
  ctx.DailyStreak={prices:{freeze:8,restore:12}};
  for(const lang of Object.keys(copy)) {
    ctx.activeLanguage=lang;
    for(const freezes of [0,1,12345]) {
      ctx.DailyStreak.status=()=>({freezes,restorable:0});
      shop.open();
      const badge='data-ss-freezes>'+freezes.toLocaleString(lang)+'</bdi>';
      assert.ok(root.innerHTML.includes(badge),lang+' shop balance');
      assert.match(root.innerHTML,/data-shop="streak" data-id="freeze"/);
      await click('streak','freeze');
      assert.ok(dialog.innerHTML.includes(badge),lang+' dialog balance');
    }
  }
  let cloud={},inFlight=false;
  const commit=async update=>{
    assert.equal(inFlight,false,'account writes should be serialized');
    inFlight=true;
    await Promise.resolve();
    // A Firestore retry can invoke its callback again.
    const snapshot=Object.freeze(cloud);
    const first=update(snapshot);
    const second=update(snapshot);
    assert.deepEqual(first,second);
    inFlight=false;
    return cloud=second;
  };
  shop.restore('player',cloud,commit);
  const results=await Promise.all([2,4,6].map(amount=>shop.earn(amount,true)));
  assert.ok(results.every(Boolean));
  assert.equal(cloud.balance,12);
  await click('select','comet');
  assert.equal(cloud.selected.pets,undefined,'cannot select an unowned item');
  await click('confirm','solar');
  assert.equal(cloud.balance,12,'insufficient funds');
  await Promise.all([click('confirm','comet'),click('confirm','comet')]);
  assert.equal(cloud.balance,2);
  assert.equal(cloud.owned.length,1);
  await click('select','comet');
  assert.equal(cloud.selected.pets,'comet');
  await click('remove','comet');
  assert.equal(cloud.selected.pets,undefined);
  assert.equal(cloud.balance,2);
  // Another tab spent the last coins between the preview and confirmation.
  cloud={...cloud,balance:0};
  await click('confirm','orbit');
  assert.equal(cloud.balance,0);
  assert.equal(cloud.owned.length,1);
  shop.restore('player',cloud,async()=>{throw Error('offline')});
  assert.equal(await shop.earn(2,true),false);
  assert.match(shop.banner(),/data-ss-balance>0</);
  let release;
  shop.restore('player',cloud,fn=>new Promise(resolve=>{release=()=>resolve(fn(cloud))}));
  const pending=shop.earn(6,true);
  await Promise.resolve();
  shop.clear();
  ctx.window._fbUser.uid='next';
  shop.restore('next',{balance:4},commit);
  release();await pending;
  assert.match(shop.banner(),/data-ss-balance>4</);
  console.log('Shop languages, rewards, spending, retries and account isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1});
