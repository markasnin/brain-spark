"""Reload while a practice transaction is unconfirmed. Uses the shared offline Chrome fixture."""
import runpy
from pathlib import Path

fixture = runpy.run_path(str(Path(__file__).with_name('shared-browser.py')))
scope = fixture['run'].__globals__
scope['SDK'] = fixture['SDK'].replace('  apply(ref,copy,opts);', '''  apply(ref,copy,opts);
  if (store.dropReply && ref.path==='users') {
    store.dropReply=false;
    throw Error('simulated lost acknowledgement');
  }''')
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
  const stored=()=>f.docs['users/learner'].st;
  const slot='brainspark.pendingPractice.v1';
  const copy=()=>sessionStorage.getItem(slot);
  const check=(ok,why)=>{ if(!ok) throw Error(why); };
  async function wait(test,why){
    const limit=performance.now()+10000+f.delay;
    while(!test()){
      check(!f.errors.length && performance.now()<limit,why);
      await new Promise(done=>setTimeout(done,20));
    }
  }
  async function answer(n,fail){
    const last=copy();
    f.failSave=fail;
    const q={text:'Practice test '+n,cat:'add',diff:'easy',pts:5,answer:n,grade:'ז',type:'num'};
    addPts(5);
    recordHistory(q,n,true);
    await wait(()=>$('#progressRetry') && copy() && copy()!==last,'missing retry or checkpoint');
    check(!copy().includes(q.text) && !copy().includes(stored().practiceKey),'plaintext practice data');
    check(!JSON.stringify(f.docs['publicProfiles/learner']).includes(stored().practiceKey),'public key leak');
    check(!st.practiceKey && !st.recentSaves,'private metadata leaked into gameplay');
  }
  try {
    f.pages++;
    await wait(()=>!$('#startup') && $('#home.on'),'startup');
    if(f.pages===1){
      // v166 accounts receive their recovery key with the first regular save.
      st.minigames={builder:{turn:1,resources:0,grid:[[{name:'House'},null],[null,null]]}};
      addPts(200);
      check(st.level===2 && st.xp===30,'large reward did not level up immediately');
      await wait(()=>stored()?.practiceKey && stored().score===200,'first save');
      check(stored().minigames.builder.grid[0].bsTuple[0].name==='House','checkpoint encoding');
      await answer(1,true);
      await answer(2,true);
      check(stored().score===200,'offline answers already credited');
    }else if(f.pages===2){
      check(!copy() && st.history.length===2 && st.totalSolved===2 && st.correctCount===2,'retry after refresh');
      check(st.score===210 && stored().score===210 && st.xp===40,'points after recovery');
      check(st.minigames.builder.grid[0][0].name==='House','saved row not unpacked');
      f.dropReply=true;
      await answer(3,false);
      check(stored().score===215,'test acknowledgement not lost');
      await answer(4,true);
      f.replay=copy();
    }else if(f.pages===3){
      check(st.score===220 && st.history.length===4 && st.totalSolved===4,'lost acknowledgement counted twice');
      check(st.history.map(h=>h.answer).join(',')==='1,2,3,4','wrong restored order');
      check(!copy(),'confirmed copy remained');
      sessionStorage.setItem(slot,f.replay);
    }else if(f.pages===4){
      check(st.score===220 && st.history.length===4 && !copy(),'repeated recovery doubled points');
      await answer(5,true);
      const next={uid:'other'};
      f.currentUser=next;
      f.docs['users/other']={username:'other',grade:'ב',st:{score:0,history:[],practiceKey:btoa('x'.repeat(32))}};
      f.docs['familyProfiles/other']={role:'child',grade:'ב'};
      localStorage.setItem('brainspark.tour.v1.other.child','1');
    }else{
      check(!copy() && st.score===0 && st.history.length===0 && stored().score===220,'another learner received progress');
    }
    if(f.pages<5){location.reload();return;}
  }catch(e){f.errors.push(e.message+' '+e.stack.split('\n')[1]);}
  parent.next({delay:f.delay,pages:f.pages,score:stored()?.score,errors:f.errors});
})();
"""
if __name__ == '__main__':
    fixture['run']()
