// Run with node tests/arcade.cjs. No Firebase or browser required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const math = Object.create(Math);
let seed = 139;
math.random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 2**32);
const source = fs.readFileSync(path.join(__dirname,'../arcade-rounds.js'),'utf8');
const games = vm.runInNewContext(source+';SparkRounds',{Math:math});
// Evaluate the displayed notation independently of the integer-unit solvers.
// Deliberately limited to the symbols used on the arcade boards.
function readMath(label,x){
  const s=label.replace(/\s/g,'').replaceAll('−','-').replaceAll('÷','/').replaceAll('×','*').replace(/(\d)(?=[x(])/g,'$1*');
  let i=0;
  function atom(){
    if(s[i]==='-'){i++;return -atom()}
    if(s[i]==='+'){i++;return atom()}
    let v;
    if(s[i]==='('){i++;v=expression();assert.equal(s[i++],')',label)}
    else if(s[i]==='x'){v=x;i++}
    else {
      const n=s.slice(i).match(/^\d+(?:\.\d+)?/);
      assert(n,label);v=Number(n[0]);i+=n[0].length;
    }
    if(s[i]==='²'){v=v*v;i++}
    if(s[i]==='%'){v/=100;i++}
    return v;
  }
  function product(){
    let v=atom();
    while(s[i]==='*'||s[i]==='/')v=s[i++]==='*'?v*atom():v/atom();
    return v;
  }
  function expression(){
    let v=product();
    while(s[i]==='+'||s[i]==='-')v=s[i++]==='+'?v+product():v-product();
    return v;
  }
  const result=expression();
  assert.equal(i,s.length,label);return result;
}
function close(a,b,label){
  assert(Math.abs(a-b)<1e-8,label+' '+a+' != '+b);
}
function verifyClue(question,answer,grade){
  if(grade===7)assert(question.includes('x'),question);
  if(grade===1)assert(!/[x×÷.%]/.test(question)&&Math.max(...question.match(/\d+/g).map(Number))<=20,question);
  const sides=question.replace('?',answer).split('=');
  if(sides.length===2)close(readMath(sides[0],answer),readMath(sides[1]),question);
  else close(readMath(question),answer,question);
}
function verifyMushroom(b,g,s){
  const count=[6,8,9][s], initial=JSON.stringify(b);
  assert.equal(b.values.length,count);
  assert.equal(new Set(b.values).size,count);
  assert(b.values.every(Number.isInteger));
  assert.equal(b.clues.length,count);
  assert.equal(b.golden.length,3);
  assert.equal(new Set(b.golden).size,3);
  assert(b.golden.includes(b.order.at(-1)));
  assert(!b.golden.includes(b.order.at(-2)));
  assert.deepEqual([...b.order].sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i));
  b.clues.forEach((label,j)=>{
    assert(label.length<=18,label);
    verifyClue(label,b.values[b.order[j]],g);
  });
  if(g===7)assert(b.values.some(n=>n<0)&&b.values.some(n=>n>0));
  for(const invalid of [-1, count, 0.5, undefined, null, '1'])assert.equal(b.play(invalid),undefined);
  assert.equal(JSON.stringify(b),initial);
  for(let j=0;j<count;j++){
    const answer=b.order[j];
    assert.equal(b.clue(),b.clues[j]);
    assert.equal(b.hint(),answer);
    assert.equal(b.step,j);
    if(j===2){
      const wrong=b.order.slice(3,5);
      for(const i of wrong){
        assert.equal(b.play(i),b.values[i]<b.values[answer]?'low':'high');
        assert.equal(b.play(i),undefined);
      }
      assert.deepEqual([...b.revealed],[...wrong]);
      assert.equal(b.step,j);
      assert.equal(b.combo,0);
      assert.equal(b.misses,2);
      assert.equal(b.best,2);
    }
    assert.equal(b.play(answer),j+1===count?'win':'good');
    assert.equal(b.play(answer),undefined);
    assert.equal(b.revealed.length,0);
    assert.equal(b.combo,j<2?j+1:j-2);
  }
  assert.equal(b.best,count-3);
  assert.equal(b.misses,2);
  const complete=JSON.stringify(b);
  for(const i of b.order)assert.equal(b.play(i),undefined);
  assert.equal(JSON.stringify(b),complete);
  b.reset();
  while(b.step<count-1)b.play(b.hint());
  for(const i of b.golden.filter(i=>i!==b.hint())){
    assert.equal(b.play(i),b.values[i]<b.values[b.hint()]?'low':'high');
    assert.equal(b.play(i),undefined);
  }
  assert.equal(b.play(b.hint()),'win');
  b.reset();
  assert.equal(JSON.stringify(b),initial);
}

function verifyBoard(id,b,g,s){
  if(id==='mushroom')verifyMushroom(b,g,s);
  if(id==='trail'){
    const sorted=b.tiles.map((q,i)=>{
      const v=readMath(q.label,b.x);close(v,q.n/b.scale,q.label);
      if(g===1)verifyClue(q.label,v,g);
      return {v,i};
    }).sort((a,b)=>a.v-b.v);
    assert(sorted.every(({v},i)=>i===0||v>sorted[i-1].v+1e-8));
    sorted.forEach(({i},j)=>b.place(i,j));
    assert.equal(b.check(),'win');
    b.place(sorted[0].i,1);
    assert.equal(b.check(),'reorder');
    assert.equal(b.hintSlot(),0);
    b.place(b.hint(),b.hintSlot());
    assert.equal(b.check(),'win');
    b.place(sorted[0].i,null);
    assert.equal(b.path.length,sorted.length-1);
    b.reset();
  }
  if(id==='fishing')b.cards.forEach(({n,label})=>close(readMath(label),readMath(b.format(n)),label));
  if(id==='builder')b.blocks.forEach(({n,label})=>close(readMath(label,b.x),readMath(b.format(n)),label));
  if(id==='rocket')b.cards.flat().forEach(({n,label})=>close(readMath(label),readMath(b.format(n)),label));
  if(id==='lights')b.clues.forEach((c,i)=>verifyClue(c,b.order[i]+1,g));
  if(id==='dungeon')b.clues.forEach((c,i)=>verifyClue(c,b.tiles[i],g));
  if(id==='vault'){
    assert.equal(b.min,b.lo);
    assert.equal(b.max,b.hi);
    assert.equal(b.play(b.lo-1),'range');
    assert.equal(b.play(b.hi+1),'range');
    verifyClue(b.label,b.answer,g);
    assert.equal(b.play(b.answer),'win');b.reset();
  }
  if(id==='chef'){
    assert.equal(new Set(b.orders.map(o=>o.correct)).size,b.orders.length);
  }
  if(id==='chef')for(const o of b.orders){
    assert(o.choices.includes(o.correct));
    assert(o.choices.every(n=>n>0));
    assert.equal(new Set(o.choices).size,3);
    if(g===6){
      const [a,v,c]=o.label.split(/[:=]/).map(Number);
      close(v*c/a,o.correct,o.label);
    }else verifyClue(o.label,o.correct,g);
  }
}


let boards = 0;
for (const id of ['chef','rocket','fishing','trail','lights','builder','vault','dungeon','mushroom']) {
  for(let grade=1;grade<=7;grade++) for(let stage=0;stage<3;stage++) {
    for(let sample=0;sample<80;sample++) {
      const board=games[id](grade,stage);
      const label=[id,grade,stage,sample].join('/');
      verifyBoard(id,board,grade,stage);
      const initial=JSON.stringify(board);
      for(let pass=0;pass<2;pass++) {
        if(pass) {
          board.reset();
          assert.equal(JSON.stringify(board),initial,label);
        }
        let result;
        for(let step=0;step<30 && result!=='win';step++) {
          const next=board.hint();
          assert(Number.isInteger(next),label);
          if(id==='vault') assert(next>=board.lo&&next<=board.hi,label);
          else assert(next>=0,label);
          if(id==='dungeon'){
            const prev=board.route.at(-1), side=board.side;
            assert(!board.route.includes(next));
            assert.equal(Math.abs(prev%side-next%side)+Math.abs(Math.floor(prev/side)-Math.floor(next/side)),1);
          }
          result=board.play(next);
          assert([undefined,'good','win','low','high'].includes(result),label);
        }
        assert.equal(result,'win',label);
        if(id==='mushroom'){
          assert.equal(board.step,board.values.length);
          assert.equal(board.best,board.values.length);
          assert.equal(board.misses,0);
        }
        if(id==='dungeon')assert.equal(board.route.length,board.steps+1);
        if(id==='builder') assert.deepEqual(board.heights,board.built,label);
        if(id==='lights') assert(board.on.every(Boolean),label);
        if(id==='rocket') assert.equal(board.current(),board.target,label);
        if(id==='fishing') assert.equal(board.caught.size,board.fish.length,label);
      }
      boards++;
    }
  }
}
console.log(boards+' boards solved and replayed');
