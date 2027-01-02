// node tests/practice-session.cjs — delayed work on a shared browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const noop=()=>{};
const nodes=new Map(),timers=new Set(),auth={};
const schedule=fn=>{timers.add(fn);return fn;};
const cancel=fn=>timers.delete(fn);
function element(){
  const classes=new Set();
  return {
    style:{},dataset:{},textContent:'',value:'',addEventListener:noop,setAttribute:noop,removeAttribute:noop,
    classList:{add:name=>classes.add(name),remove:name=>classes.delete(name),contains:name=>classes.has(name),toggle:noop},
    querySelectorAll:()=>[],querySelector:()=>element(),closest:()=>element(),
    remove(){if(nodes.get(this.id)===this)nodes.delete(this.id);this.isConnected=false;},
    replaceChildren(){this.textContent=this.innerHTML='';}
  };
}
function node(id){
  if(!nodes.has(id) && id!=='gradeScript')nodes.set(id,element());
  return nodes.get(id);
}
const document={
  documentElement:element(),getElementById:node,createElement:element,addEventListener:noop,
  querySelector:s=>s==='#activityPrefs input'?node('activitySwitch'):null,querySelectorAll:()=>[],
  head:{appendChild(s){nodes.set(s.id,s);s.isConnected=true;}}
};
let saves=0,opens=0;
const env=vm.createContext({
  console,document,_fb:{auth},fbSave:()=>saves++,matchMedia:()=>({addEventListener:noop}),interfaceText:s=>s,
  setInterval:schedule,clearInterval:cancel,setTimeout:schedule,clearTimeout:cancel,
  worksheetGrades:{},curriculum:{}
});
env.window=env;
const run=code=>vm.runInContext(code,env);
const load=file=>run(fs.readFileSync(path.join(__dirname,'..',file),'utf8'));
for(const file of ['config.js','game.js','ui.js'])load(file);
env.updateHome=()=>opens++;
env.showToast=noop;
const quiz=run('qs'),initial=structuredClone(quiz);
function login(uid,grade){
  node('loginRemember').checked=node('regRemember').checked=true;
  node('emailConfirmPassword').value='previous-test';
  env.clearAccountUI();
  assert.equal(node('loginRemember').checked,false);
  assert.equal(node('regRemember').checked,false);
  assert.equal(node('emailConfirmPassword').value,'');
  assert.equal(timers.size,0);
  for(const key of Object.keys(quiz))delete quiz[key];
  Object.assign(quiz,structuredClone(initial));
  env.st.history=[];
  env.st.learnedTopics=[];
  env.st.examTopics=['add'];
  env._fbUser=auth.currentUser={uid};
  env._grade=grade;
}
function finishScript(script){
  document.currentScript=script;
  load(script.src);
  document.currentScript=null;
  script.onload();
}

(async()=>{
  login('first','א');
  const pending=env.loadGradeConfig('א'),old=node('gradeScript');
  let finishWrite;
  env.familyAccounts={syncGrade:()=>new Promise(resolve=>{finishWrite=resolve;})};
  const choice=env.selectGrade('ג');
  env.filterHist('bad');
  const activeFilter=node('hfBad').style.background;
  const history={cat:'add',diff:'easy',qObj:{text:'1+1',answer:2}};
  env.st.history.push(history);
  node('histList').textContent=history.qObj.text;
  quiz.current=history.qObj;
  env.startHintTimer(quiz.current);
  quiz.isExam=true;
  quiz.examSecs=3;
  env.startExamTimer();
  env.showPtsPop(14);
  const stale=[...timers];
  assert.equal(stale.length,3);
  assert.equal(node('examTmr').textContent,'⏱️ 0:03');

  login('second','ז');
  assert.equal(node('histList').textContent,'');
  assert.equal(node('examTmr').textContent,'');
  assert.equal(node('ptsVal').textContent,'');
  const current=env.loadGradeConfig('ז');
  finishScript(node('gradeScript'));
  await current;
  assert.equal(env.GRADE_CONFIG.gradeId,'ז');
  const config=env.GRADE_CONFIG;
  finishScript(old);
  finishWrite();
  await Promise.all([pending,choice]);
  assert.equal(env.GRADE_CONFIG,config);
  assert.equal(env._grade,'ז');
  assert.equal(env.st.learnedTopics.length,0);
  assert.equal(saves,0);
  assert.equal(opens,0);

  env.openHistory();
  assert.equal(node('hfAll').style.background,activeFilter);
  assert.notEqual(node('hfBad').style.background,node('hfAll').style.background);
  env.retryFromHistory(history);
  env.skipQ();
  env.useHint();
  env.finishExam();
  assert.equal(quiz.current,null);
  assert.equal(saves,0);
  quiz.isExam=true;
  quiz.examAnswers=[];
  quiz.examScore=20;
  env.startExamTimer();
  assert.equal(node('examTmr').textContent,'⏱️ 10:00');
  quiz.examSecs=1;
  env.showPtsPop(5);
  for(const callback of stale)callback();
  assert(node('ptsPop').classList.contains('on'));
  assert.equal(quiz.hintSecs,env.cfg.hintTime);
  assert.equal(quiz.examSecs,1);
  assert.equal(env.st.score,0);
  const tick=quiz.examTimer;
  tick();
  tick();
  env.finishExam();
  assert.equal(env.st.score,2,'only the current exam scores once');
  assert.equal(saves,1);
  console.log('PASS practice, exams, history and delayed grade loading across account switches');
})().catch(error=>{console.error(error);process.exitCode=1;});
