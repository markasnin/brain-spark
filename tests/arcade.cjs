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
let boards = 0;
for (const id of ['chef','rocket','fishing','trail','lights','builder','vault','dungeon']) {
  for(let grade=1;grade<=7;grade++) for(let stage=0;stage<3;stage++) {
    for(let sample=0;sample<80;sample++) {
      const board=games[id](grade,stage);
      const label=[id,grade,stage,sample].join('/');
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
          result=board.play(next);
          assert([undefined,'good','win','low','high'].includes(result),label);
        }
        assert.equal(result,'win',label);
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
