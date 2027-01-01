"""Run python tests/history-browser.py to exercise live controls on saved questions.

Reuse the loopback browser and simulated Auth/Firestore in shared-browser.py.
Only the first load runs question generators. Reload twice to verify that the
real history and mistake screens use the saved records, including legacy terms.
"""
import runpy
from pathlib import Path


fixture = runpy.run_path(str(Path(__file__).with_name('shared-browser.py')))
# The harness runs the same app with instant and delayed writes.
scope = fixture['run'].__globals__
scope['INIT'] += r"""
const fixture=parent.fixture;
if(!fixture.pages){
  fixture.currentUser={uid:'learner'};
  fixture.docs['users/learner']={username:'learner',grade:'ז',displayName:'Test'};
  fixture.docs['familyProfiles/learner']={role:'child',grade:'ז'};
  localStorage.setItem('brainspark.tour.v1.learner.child','1');
}
"""
scope['CHECK'] = r"""
(async()=>{
  const f=parent.fixture, $=s=>document.querySelector(s);
  const all=s=>Array.from(document.querySelectorAll(s));
  const stored=()=>f.docs['users/learner'].st;
  const check=(ok,why)=>{ if(!ok) throw Error(why); };
  const cases=[
    ['א','add','lab-early-1-add-trail','line'],
    ['ב','fractions_half','shadeCells','wipe'],
    ['ג','mul','lab-early-3-mul-array','number','dotGrid'],
    ['ג','add','lab-partners','pairs'],
    ['ד','place','lab-place-build','places'],
    ['ה','decimals','lab-sort','sort'],
    ['ו','circle','lab-double-radii','choice'],
    ['ז','graphs','c0','number','graph'],
    ['ז','algebra','c0','number','algebra']
  ];
  async function wait(test,why){
    const limit=performance.now()+10000+f.delay;
    while(!test()){
      check(!f.errors.length && performance.now()<limit,why);
      await new Promise(done=>setTimeout(done,20));
    }
  }
  function solve(q,mode){
    const input=$('#ansInp');
    const ids=String(q.answer).split('').map(n=>Number(n)-1);
    if(mode==='line'){
      const range=$('#qCard .ap-range');
      range.value=q.answer;
      range.dispatchEvent(new Event('input'));
    }else if(mode==='wipe'){
      const cells=all('#shapeCanvas .fraction-cell-grid button');
      check(cells.length===q.visual.cells,'missing fraction cells');
      cells.slice(0,q.answer).forEach(cell=>cell.click());
    }else if(mode==='pairs'){
      const sources=all('#qCard [data-end="source"]'), targets=all('#qCard [data-end="target"]');
      ids.forEach((to,i)=>{sources[i].click(); targets[to].click();});
    }else if(mode==='places'){
      const cards=all('#qCard .ap-tile');
      for(const digit of String(q.answer))cards.find(b=>!b.disabled && b.textContent===digit).click();
    }else if(mode==='sort'){
      const cards=all('#qCard .ap-tile');
      ids.forEach(i=>cards[i].click());
    }else if(mode==='choice'){
      check($('#shapeCanvas svg'),'lost diagram');
      const choices=all('#qCard .ap-option');
      choices[deskAnswers(q).indexOf(q.answer)].click();
    }else{
      if(q.visual.kind==='dotGrid'){
        const dots=all('#shapeCanvas [data-counter]');
        check(dots.length===q.answer,'wrong number of counters');
        dots[0].dispatchEvent(new MouseEvent('click'));
        check(dots[0].getAttribute('aria-pressed')==='true','restored dot not interactive');
      }else if(q.visual.kind==='algebra'){
        const buttons=all('#shapeCanvas [data-term]');
        check(buttons.length===q.visual.terms.length,'lost terms');
        buttons.forEach((b,i)=>{
          b.click();
          const term=q.visual.terms[i];
          check(b.textContent===(term.label??term[0]),'damaged algebra term');
          check($('#shapeCanvas output').textContent===(term.explanation??term[1]),'lost explanation');
        });
      }else{
        const points=all('#shapeCanvas [data-point]');
        check(points.length===q.visual.values.length,'lost graph points');
        all('#shapeCanvas button[data-index]').forEach((b,i)=>{
          b.click();
          check(points[i].classList.contains('is-selected') &&
            $('#shapeCanvas [data-coordinate]').textContent.includes(String(q.visual.values[i])),'broken graph');
        });
      }
      input.value=q.answer;
    }
    check(input.value!=='' && Number(input.value)===q.answer,'wrong response from '+mode);
    $('#qBtns .bsubmit').click();
    check(qs.done && st.history.at(-1).correct && st.history.at(-1).q===q.text,'retry not scored');
  }

  let step='startup';
  try{
    f.pages++;
    await wait(()=>!$('#startup') && $('#home.on'),step);
    await BrainAssets.prepare('practice');
    if(f.pages===1){
      f.prompts=[];
      for(const [grade,cat,key,mode,kind] of cases){
        step=grade+'/'+cat+'/'+key;
        await loadGradeConfig(grade);
        const choice=practiceChoices(grade,cat).find(c=>c.key===key);
        const pool=seededPractice(cat+key+'0',()=>genPool(cat,choice.diff,10,[],choice.make));
        const q=pool.find(q=>AnswerPlay.plan(q)===mode && (!kind || q.visual?.kind===kind));
        check(q,'missing sample');
        recordHistory(q,q.answer+1,false);
        f.prompts.push(q.text);
      }
      await wait(()=>stored()?.history?.length===cases.length,'questions not saved');
      // v165 stored terms as nested pairs encoded in maps. Keep an old and a new copy.
      const legacy=structuredClone(stored().history.at(-1));
      legacy.qObj.visual.terms=legacy.qObj.visual.terms.map(term=>({bsTuple:[term.label,term.explanation]}));
      legacy.ts++;
      stored().history.push(legacy);
      stored().totalSolved++;
      f.prompts.push(legacy.q);
      location.reload();
      return;
    }
    const count=f.prompts.length;
    check(performance.getEntriesByType('navigation')[0]?.type==='reload','real reload missing');
    if(f.pages===2){
      check(st.history.length===count && st.correctCount===0,'previous attempts lost');
      for(let i=0;i<count;i++){
        const [grade,cat,key,mode]=cases[Math.min(i,cases.length-1)];
        step=grade+'/'+cat+'/'+key+' #'+i;
        if(i%2){
          openMistakes();
          all('#mistakesList .hist-entry button')[count-1-i].click();
        }else{
          openHistory();
          all('#histList .hist-entry')[st.history.length-1-i].click();
        }
        const q=qs.current;
        check($('#q-scr.on') && q.grade===grade && q.text===f.prompts[i] &&
              AnswerPlay.plan(q)===mode,'different question restored');
        solve(q,mode);
      }
      await wait(()=>stored().history?.length===count*2,'retries not saved');
      f.score=st.score;
      location.reload();
      return;
    }
    check(st.score>0 && st.score===f.score && st.totalSolved===count*2 && st.correctCount===count,'retry totals lost');
    openHistory();
    check(all('#histList .hs-ok').length===count && all('#histList .hs-bad').length===count,'history incomplete');
  }catch(e){f.errors.push(step+' '+e.message+' '+e.stack.split('\n')[1]);}
  parent.next({delay:f.delay,pages:f.pages,grades:7,samples:f.prompts?.length,errors:f.errors});
})();
"""

if __name__ == '__main__':
    fixture['run']()
