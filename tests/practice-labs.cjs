// Run with node tests/practice-labs.cjs. No browser or network required.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const ctx=vm.createContext({console,assert,localStorage:{getItem(){},setItem(){}},
  document:{documentElement:{},getElementById(){return null},querySelectorAll(){return []},addEventListener(){},dispatchEvent(){}},
  Event:class{},matchMedia:()=>({addEventListener(){}})});
ctx.window=ctx;
function run(s){return vm.runInContext(s,ctx);}
function source(file){return fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8');}
for(const file of ['translations','i18n','config','question-visuals','curriculum','question-variants',
  'worksheet-extensions','worksheet-skills','practice-skills','labs-early','labs-upper','labs-middle',
  'practice-labs','math-desk','answer-play','questions'])run(source(file));
run(source('ui').split('function cleanUsername')[0]);
function checkExerciseLayout(){
  const expressions='\n\u206610 + 6\u2069     •     \u206614 + 22\u2069';
  const [he,en,ru,ar,fr,uk]=compareCalculationCopy.small.map(s=>s+expressions);
  const q={text:he,localized:[en,ru,ar],extraLocalizations:{fr,uk},variantKey:'add:lower-result'};
  const html=questionPrompt(q);
  assert.equal((html.match(/class="exercise-row"/g)||[]).length,12);
  assert.equal((html.match(/class="exercise-note"/g)||[]).length,6);
  assert.equal((html.match(/role="list" dir="rtl"/g)||[]).length,2);
  assert.equal((html.match(/role="list" dir="ltr"/g)||[]).length,4);
  assert(!html.includes('•'));
  assert(questionPrompt(q,{inline:true}).includes('•'),'preserve saved parent reports');
  const math=markup=>{
    const plain=markup.replace(/<bdi dir="ltr" class="math-token">([^<]+)<\/bdi>/g,'$1');
    return Array.from(plain.matchAll(/class="exercise-math" dir="ltr">([^<]+)/g),m=>m[1]);
  };
  const render=text=>exerciseLayout(text,{},'he');
  assert.deepEqual(math(render(he)),['10 + 6','14 + 22']);
  assert.deepEqual(math(render('חשבו: \u2066(−2) × 5\u2069')),['(−2) × 5']);
  assert.deepEqual(math(render('Solve\n\u20662 + 5 × 2   •   (2 + 5) × 2\u2069')),['2 + 5 × 2','(2 + 5) × 2']);
  assert.deepEqual(math(render('Solve\n\u20667 × 4 = 28     28 ÷ □ = 7\u2069')),['7 × 4 = 28','28 ÷ □ = 7']);
  assert.deepEqual(math(render('Solve\n\u20662 : 4 = 5 : □\u2069')),['2 : 4 = 5 : □']);
  assert.deepEqual(math(render('Choose\n① Calculate: \u20664 + 9\u2069\n② Calculate: \u20663 + 10\u2069')),['4 + 9','3 + 10']);
  const nested=render('Choose\n① Compare\n\u2066(1)  1/2    (2)  1/3\u2069\n② Compare\n\u2066(1)  1/3    (2)  1/4\u2069');
  assert.equal((nested.match(/class="exercise-row"/g)||[]).length,2);
  assert.equal((nested.match(/class="math-fraction/g)||[]).length,4);
  assert.equal((nested.match(/\(<bdi dir="ltr" class="math-token">2<\/bdi>\)/g)||[]).length,2);
  assert.equal(render('Sort\n\u20663 · 5 · 2\u2069'),'','plain number lists stay available to the card tray');
  assert.equal(render('It was −4°C. How much warmer is 5°C?'),'');
  assert(render('Compare\n\u20661 < 2\u2069').includes('&lt;'));
}
run('('+checkExerciseLayout.toString()+')()');
function audit(){
  const grade=GRADE_CONFIG.gradeId;
  const division=formatQuestionMath('□ ÷ 9/10 = 100');
  assert(division.includes('aria-label="9 ÷ 10"') && !division.includes('aria-label="□ ÷ 9"'));
  const topics=Object.keys(worksheetGrades[grade]||curriculum[grade]);
  const unique=new Set(),ids=new Set();
  let samples=0,original=0,options=0,visuals=0;
  const boards=new Set();
  function checkBoard(q){
    const mode=AnswerPlay.plan(q);
    const id=grade+'/'+q.cat+'/'+q.variantKey;
    boards.add(mode);
    assert.equal(typeof mode,'string',id);
    if(mode==='sort'){
      const {values,slot}=q.orderCards;
      const ordered=[...values].sort((a,b)=>a-b);
      if(q.fullSet){
        assert.equal(slot,undefined,id);
        assert.notDeepEqual(values,ordered,id);
        assert.equal(cardAnswerText(q),ordered.join(' < ').replaceAll('-','−'),id);
        assert(!q.text.includes('השני'),id);
        assert(!questionPrompt(q,{playing:true}).includes('·'),id);
      }else assert.equal(ordered[slot],q.answer,id);
    }else if(mode==='places'){
      if(q.placeBuild){
        const {digits,weights}=q.placeBuild;
        assert.deepEqual([...digits].sort(),[...String(q.answer)].map(Number).sort(),id);
        assert.deepEqual(weights,digits.map((_,i)=>10**(digits.length-1-i)),id);
      }else{
        assert.equal(q.variantKey,'place:makeNumber');
        assert.equal(Number(q.text.match(/\d/g).sort().reverse().join('')),q.answer,id);
      }
    }else if(mode==='pairs'){
      const {left,right,total}=q.wirePairs;
      assert.equal(new Set(left).size,left.length,id);
      assert.equal(new Set(right).size,right.length,id);
      assert(q.fullSet && right.length===left.length,id);
      const results=Array.from(String(q.answer),n=>right[Number(n)-1]);
      assert.equal(new Set(results).size,left.length,id);
      assert.notDeepEqual(results,right,id);
      left.forEach((v,i)=>{
        if(grade!=='ז')return assert.equal(results[i]+v,total,id);
        const parts=v.replaceAll('−','-').replace(/[()]/g,'').split(' ');
        const a=Number(parts[0]),b=Number(parts[2]);
        const expected={'+':a+b,'-':a-b,'×':a*b,'÷':a/b}[parts[1]];
        assert.equal(results[i],expected,v);
      });
      assert(cardAnswerText(q).length<=128,id);
      assert(!questionPrompt(q,{playing:true}).includes('·'),id);
    }else if(mode==='wipe')assert(q.answer>=0&&q.answer<=q.visual.cells,id);
    else if(mode==='choice')assert(deskAnswers(q).includes(q.answer),id);
    else if(mode==='line'){
      const signed=q.cat==='negatives';
      const step=signed?1:10**('אבג'.indexOf(grade));
      assert(Number.isInteger(q.answer/step)&&q.answer/step>=(signed?-8:0)&&q.answer/step<=(signed?8:10),id);
    }else if(mode==='clock'){
      assert(q.clockStart>=1&&q.clockStart<=12,id);
      assert.equal(q.answer,(q.clockStart+(q.variantKey.endsWith('-next')?0:10))%12+1,id);
    }else{
      assert.equal(mode,'number',id);
      const answer=q.fraction?q.fraction.join('/'):String(q.answer);
      assert(/^-?\d+(?:[./]\d+)?$/.test(answer),id+' '+answer);
      assert.equal(numericAnswer(answer,q.fraction),q.answer,id);
    }
  }
  for(const answer of [0,1,3,145,-23,0.5]){
    const eq={text:'3x + 8 = 17',cat:'equations',variantKey:'equations:variant:2',answer};
    assert.equal(AnswerPlay.plan(eq),'number');
    assert(solvesForX(eq));
    assert(!solvesForX({...eq,workedCheck:true}));
    assert(!solvesForX({...eq,cat:'algebra'}));
  }
  for(const cat of topics){
    const before=practiceChoices(grade,cat,7).filter(c=>c.make);
    const now=practiceChoices(grade,cat).filter(c=>c.make);
    const legacy=practiceChoices(grade,cat,8).filter(c=>c.make);
    const previous=practiceChoices(grade,cat,9).filter(c=>c.make);
    assert.deepEqual(previous.map(c=>c.key),now.map(c=>c.key));
    assert.deepEqual(legacy.map(c=>c.key),now.slice(0,legacy.length).map(c=>c.key));
    assert(legacy.every(c=>!['lab-partners','lab-place-build'].includes(c.key)));
    const added=now.slice(before.length);
    assert(added.length>=3,'coverage '+grade+'/'+cat);
    original+=before.length;
    before.forEach((old,i)=>{
      const seed=grade+'/'+cat+'/'+i;
      assert.equal(old.key,now[i].key);
      assert.deepEqual(seededPractice(seed,old.make),seededPractice(seed,legacy[i].make),seed);
      if(!directWorksheetSkills.has(old.key))
        assert.deepEqual(seededPractice(seed,legacy[i].make),seededPractice(seed,previous[i].make),seed);
    });
    for(const choice of added){
      const id=[grade,cat,choice.key].join('/');
      assert(!ids.has(id),'duplicate '+id);ids.add(id);
      assert(curriculumDifficulties.includes(choice.diff),id);
      assert.equal(uiTranslations.get(choice.label)?.length,5,'title '+id);
      for(let i=0;i<100;i++){
        const seed=id+'/'+i;
        const q=seededPractice(seed,choice.make);
        if(!i){
          assert.deepEqual(q,seededPractice(seed,choice.make),seed);
          assert.notEqual(q.hint.msg,variantHint[0],id);
          const translations=uiTranslations.get(q.hint.msg);
          assert.equal(translations?.length,5,id);
          assert(translations.every(t=>t.trim()&&!/[<>]/.test(t)),id);
        }
        assert(!/\d\.\d{6}/.test(q.text),seed+' '+q.text);
        if(grade==='ז' && ['lab-triangle-height','lab-box-height','lab-tank-rise','lab-two-rect-sides'].includes(choice.key)){
          const labels=[...q.visual.body.matchAll(/class="diagram-label" text-anchor="middle">([^<]+)<\/text>/g)].map(m=>m[1]);
          const given=Number(q.localized[0].match(/\d+/)[0]);
          const expected=choice.key==='lab-triangle-height'?2*given/Number(labels[0]):
            choice.key==='lab-two-rect-sides'?(given/2-Number(labels[1].split(' + ')[1]))/2:
            given/(Number(labels[0])*Number(labels[2]));
          assert.equal(q.answer,expected,seed);
        }
        assert.equal(q.grade,grade);assert.equal(q.cat,cat);
        assert(Number.isFinite(q.pts)&&q.pts>0,seed);
        assert(Number.isFinite(q.answer),seed);
        assert.equal(numericAnswer(String(q.answer),q.fraction),q.answer,seed);
        if(q.fraction)assert.equal(numericAnswer(q.fraction.join('/'),q.fraction),q.answer,seed);
        if(q.choices){
          assert(q.choices.length>=2 && q.choices.includes(q.answer),seed+' '+JSON.stringify(q));
          assert(q.choices.every(Number.isFinite),seed);
          options++;
        }
        if(q.orderCards){
          const {slot,values}=q.orderCards;
          assert.equal(values.length,new Set(values).size,seed);
          if(!q.fullSet)assert.equal([...values].sort((a,b)=>a-b)[slot],q.answer,seed);
        }
        const texts=[q.text,...q.localized,q.extraLocalizations.fr,q.extraLocalizations.uk];
        for(const [j,copy] of texts.entries()){
          assert(copy && !/NaN|Infinity|undefined|[#@]|[|]/.test(copy),seed+' '+copy);
          assert.equal((copy.match(/\u2066/g)||[]).length,(copy.match(/\u2069/g)||[]).length,seed);
          if(j)assert(!/[\u05d0-\u05ea]/.test(copy),seed+' '+copy);
        }
        if(i===0)assert.equal((questionPrompt(q).match(/class="question-language"/g)||[]).length,6,seed);
        if(q.visual){
          assert(['shape','graph','survey','algebra','shadeCells','dotGrid'].includes(q.visual.kind),seed);
          if(q.visual.kind==='dotGrid'){
            const {cols,rows}=q.visual;
            assert([cols,rows].every(n=>Number.isInteger(n)&&n>0&&n<=10),seed);
            assert(['mul','div'].includes(cat),seed);
            if(cat==='div')assert.equal(Number(q.localized[0].match(/\d+/)[0]),cols,seed);
            assert.equal(q.answer,cat==='mul'?rows*cols:rows,seed);
          }
          assert(!/NaN|undefined|Infinity/.test(JSON.stringify(q.visual)),seed);
          visuals++;
        }
        checkBoard(q);
        unique.add(JSON.stringify([q.text,q.visual]));samples++;
      }
    }
    for(const choice of now){
      for(let i=0;i<24;i++){
        const q=seededPractice(grade+cat+choice.key+i,choice.make);
        if(q.visual?.kind==='worksheetPair'){
          assert(choice.key==='operation'||cat==='order',q.variantKey);
          assert(q.visual.parts.every(part=>!part.visual && !part.choices),q.variantKey);
        }
        if(q.variantKey?.endsWith(':lab-water-pumped'))assert(q.visual.values.every(v=>v>=0),q.text);
        if(grade==='ז'&&cat==='graphs'&&choice.key==='c1'&&q.visual?.kind==='graph')
          assert.equal(q.visual.values[1]-q.visual.values[2],q.answer,q.text);
        if(directWorksheetSkills.has(choice.key)){
          assert(!q.workedCheck && q.visual?.kind!=='worksheetPair',choice.key);
          assert.equal(AnswerPlay.plan(q),choice.key==='makeNumber'?'places':'choice',choice.key);
        }
        checkBoard(q);
        const alternatives=deskAnswers(q);
        if(alternatives.length)assert(alternatives.includes(q.answer),JSON.stringify(q));
        assert(Number.isFinite(q.answer),grade+' '+cat+' '+q.text);
      }
    }
    if(cat==='probability'){
      for(const c of now.filter(c=>/^[cv][012]$/.test(c.key))){
        const answers=new Set();
        for(let i=0;i<80;i++){
          const q=seededPractice('prob/'+c.key+i,c.make);
          if(!q.variantKey?.startsWith('variation:'))continue;
          const [a,b]=q.localized[0].match(/\d+/g).map(Number);
          const value=c.key.startsWith('v')?100*a/(a+b):c.key==='c0'?100*a/b:
            c.key==='c1'?100*b/(a+b):100-25*b/(b+Number(q.localized[0].match(/\d+/g)[2]));
          assert.equal(value,q.answer,q.text);
          answers.add(value);
        }
        assert(answers.size>=3,c.key);
      }
    }
    const deck=now.map(({make,diff},id)=>({make,diff,id}));
    const dealt=seededPractice('deck/'+cat,()=>genPool(cat,'mix',deck.length,[],deck));
    assert.equal(new Set(dealt.map(q=>q.practiceKey)).size,deck.length);
    const pool=seededPractice('mixed/'+cat,()=>genPool(cat,'mix',35));
    assert(pool.some(q=>q.variantKey?.includes(':lab-')),'mixed '+cat);
    for(const q of pool)assert.equal(q.cat,cat);
  }
  assert(boards.has('number')&&boards.has('choice')&&boards.size>=3,grade);
  return {grade,boards:boards.size,topics:topics.length,original,newTracks:ids.size,samples,distinct:unique.size,options,visuals};
}
const rows=[];
for(let i=1;i<=7;i++){
  run(source('grade'+i));
  rows.push(run('('+audit.toString()+')()'));
}
console.table(rows);
