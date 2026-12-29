// node tests/startup.cjs — offline manifest, cold clicks and asset retries.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const page=read('index.html');
const version=page.match(/name="brainspark-release" content="(\d+)"/)[1];
const scripts=[...page.matchAll(/<script ([^>]+)src="([^"?]+)\?v=(\d+)"/g)];
const worker=vm.runInNewContext(read('sw.js')+'\n;({core,optional,RELEASE})',{
  URL,self:{registration:{scope:'https://app.example/'},addEventListener(){}}
});
assert.equal(worker.RELEASE,version);
assert.ok(scripts.length>0);
for(const [,attrs,file,v] of scripts){
  assert.match(attrs,/defer|type="module"/);
  assert.equal(v,version);
  assert.ok(worker.core.includes(file),file);
}
for(const file of [...worker.core,...worker.optional])assert.ok(read(file).length,file);
for(const path of ['translations.js','qrcode.js','jsQR.js','questions.js','arcade-art.js']){
  assert.ok(worker.optional.includes(path));
  assert.ok(!worker.core.includes(path));
}
const loaded=[],screen={};
const env={
  setTimeout,clearTimeout,navigator:{connection:{saveData:true}},
  document:{
    querySelector:s=>s.includes('meta')?{content:version}:screen,
    createElement:()=>({remove(){},setAttribute(){}}),
    head:{appendChild:el=>loaded.push(el)}
  }
};
env.window=env;
const assets=vm.runInNewContext(read('app-assets.js')+'\n;BrainAssets',env);
const name=el=>(el.href||el.src).split('?')[0];
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
  assets.warmPractice();
  assert.equal(loaded.length,0);
  const first=assets.prepare('practice');
  const same=assets.prepare('practice');
  const early=loaded.map(name);
  assert.equal(new Set(early).size,early.length);
  assert.ok(!early.includes('arcade-art.js'));
  assert.ok(early.includes('translations.js'));
  const error='questions.js';
  for(const el of loaded)name(el)===error?el.onerror():el.onload();
  await Promise.all([assert.rejects(first),assert.rejects(same)]);
  let opens=0;
  for(let i=0;i<2;i++)assert.ok(assets.defer('practice',()=>opens++));
  assert.equal(loaded.length,early.length+1);
  assert.equal(name(loaded.at(-1)),error);
  loaded.at(-1).onload();
  await tick();
  assert.equal(opens,1,'double tap');
  assert.equal(assets.defer('practice',()=>opens++),false,'warm navigation');
  assets.defer('arcade',()=>opens++);
  env._fbUser={uid:'other'};
  for(const el of loaded)el.onload();
  await tick();
  assert.equal(opens,1,'session changed while loading');
  const classic=assets.prepare('classic');
  for(const el of loaded){
    assert.ok(worker.optional.includes(name(el)),name(el));
    assert.ok((el.href||el.src).endsWith('?v='+version));
    el.onload();
  }
  await classic;
  console.log('Core and optional assets, cache versions, retry, double taps and session changes passed');
})().catch(e=>{console.error(e);process.exitCode=1});
