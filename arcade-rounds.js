// Each board is generated with a solution. A hint suggests one legal next move.
const SparkRounds = (() => {
  const int = (lo,hi) => lo + Math.floor(Math.random()*(hi-lo+1));
  const range = n => Array.from({length:n},(_,i)=>i);
  function shuffle(items) {
    const a = [...items];
    for(let i=a.length-1;i>0;i--){
      const j=int(0,i);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const sum = a => a.reduce((x,y)=>x+y,0);
  const signed = x => x>0?'+'+x:String(x).replace('-','−');
  function alternatives(g,stage) {
    const max = [0,10,20,50,100,150,250,300][g];
    return Math.max(6,Math.floor(max*(stage+2)/4));
  }
  function fishing(g,s) {
    const target=int(6,alternatives(g,s));
    const pairs=range(3+s).flatMap(()=>{const n=int(1,target-1);return [n,target-n]});
    const fish=shuffle(pairs), caught=new Set();
    let first=null;
    return {reset(){first=null;caught.clear()},fish,target,caught,get first(){return first},
      hint(){
        if(first===null) return fish.findIndex((_,i)=>!caught.has(i));
        return fish.findIndex((n,i)=>i!==first&&!caught.has(i)&&n+fish[first]===target);
      },
      play(i){
        if(caught.has(i))return;
        if(first===null){first=i;return}
        if(i===first){first=null;return}
        const total=fish[first]+fish[i];
        if(total!==target)return total<target?'low':'high';
        caught.add(first);caught.add(i);first=null;
        return caught.size===fish.length?'win':'good';
      }};
  }
  function trail(g,s) {
    const count=4+s, start=int(g===7?-15:1,alternatives(g,s)-count+1);
    const values=shuffle(range(count).map(i=>start+i));
    const tiles=values.map(n=>{
      const k=int(1,Math.min(8,Math.abs(n)||1));
      if(g>=5 && s===2)return {n,label:(n*2+1)+' / 2'};
      if(g>=3 && s>0)return {n,label:(n*k)+' ÷ '+k};
      return {n,label:int(0,1)&&n>k?(n-k)+' + '+k:(n+k)+' − '+k};
    });
    const path=[];
    const hint=()=>values.indexOf(start+path.length);
    return {reset(){path.length=0},tiles,path,hint,play(i){
      if(i!==hint())return 'smaller';
      path.push(i);
      return path.length===count?'win':'good';
    }};
  }
  function dungeon(g,s) {
    const side=s===2?4:3, count=side*side;
    const step=g===1?1:int(2,g+2), start=g===7?int(-30,-5):int(0,g*2);
    const path=[int(0,count-1)];
    const adjacent=i=>range(count).filter(j=>Math.abs(i%side-j%side)+Math.abs(Math.floor(i/side)-Math.floor(j/side))===1);
    function extend(){
      if(path.length===side+2+s)return true;
      for(const next of shuffle(adjacent(path.at(-1)))){
        if(path.includes(next))continue;
        path.push(next);
        if(extend())return true;
        path.pop();
      }
      return false;
    }
    extend();
    const numbers=shuffle(range(count).slice(path.length)).map(i=>start+i*step);
    const tiles=range(count).map(i=>path.includes(i)?start+step*path.indexOf(i):numbers.pop());
    const route=[path[0]];
    const hint=()=>path[route.length];
    return {reset(){route.length=1},tiles,side,step,route,end:path.at(-1),hint,play(i){
      if(i!==hint())return 'step';
      route.push(i);
      return route.length===path.length?'win':'good';
    }};
  }
  function rocket(g,s) {
    const n=3+s, max=g===1?2:g*2;
    const start=g===7?int(-12,0):g===1?0:int(max,max*2);
    const lanes=range(n).map((_,i)=>{
      const a=int(1,max), b=g===1?3-a:(i===0||g>=7?-int(1,max):a+int(1,4));
      return shuffle([a,b]);
    });
    const target=start+sum(lanes.map(row=>row[int(0,1)]));
    const moves=[];
    const current=()=>start+sum(moves);
    function solve(i,at){
      if(i===n)return at===target;
      return lanes[i].some(v=>solve(i+1,at+v));
    }
    const hint=()=>lanes[moves.length].findIndex(v=>solve(moves.length+1,current()+v));
    return {reset(){moves.length=0},lanes,moves,current,target,hint,play(i){
      const v=lanes[moves.length][i];
      if(!solve(moves.length+1,current()+v))return 'route';
      moves.push(v);
      return moves.length===n?'win':'good';
    }};
  }
  function chef(g,s) {
    const trays=g<3?2+s:int(2,Math.min(g+2+s,10));
    const recipe=range(s===2?3:2).map(()=>int(1,g===1?2:g+1));
    const orders=recipe.map((x,i)=>{
      const correct=x*trays;
      const choices=shuffle([correct,correct+int(1,trays),correct-int(1,trays-1)]);
      return {x,choices,correct};
    });
    const served=[];
    const hint=()=>orders[served.length].choices.indexOf(orders[served.length].correct);
    return {reset(){served.length=0},orders,trays,served,hint,play(i){
      const order=orders[served.length],qty=order.choices[i];
      if(qty!==order.correct)return qty<order.correct?'low':'high';
      served.push(qty);
      return served.length===orders.length?'win':'good';
    }};
  }
  function builder(g,s) {
    // Partition a shared supply of floors between three towers.
    const pieces=shuffle(range(6+s).map(()=>int(1,g===1?4:g+3)));
    const plan=shuffle(pieces);
    const heights=range(3).map(i=>sum(plan.filter((_,j)=>j%3===i)));
    const built=[0,0,0], used=[];
    function fits(left,gaps){
      if(!left.length)return true;
      const [v,...rest]=left;
      return gaps.some((gap,j)=>gap>=v && fits(rest,gaps.map((x,k)=>j===k?x-v:x)));
    }
    const tower=()=>built.findIndex((v,i)=>v<heights[i]);
    function possible(i){
      const gaps=heights.map((h,j)=>h-built[j]);
      gaps[tower()]-=pieces[i];
      return gaps[tower()]>=0 && fits(pieces.filter((_,j)=>j!==i&&!used.includes(j)),gaps);
    }
    return {reset(){used.length=0;built.fill(0)},pieces,heights,built,used,tower,hint:()=>pieces.findIndex((_,i)=>!used.includes(i)&&possible(i)),play(i){
      if(used.includes(i))return;
      if(!possible(i))return pieces[i]>heights[tower()]-built[tower()]?'high':'route';
      built[tower()]+=pieces[i]; used.push(i);
      return used.length===pieces.length?'win':'good';
    }};
  }
  function lights(g,s) {
    // Reversible switches. Generating backwards guarantees all eight can be lit.
    const on=range(8).map(()=>true), pending=new Set();
    function toggle(i){
      for(const j of [i-1,i,i+1]) if(j>=0&&j<8)on[j]=!on[j];
      if(pending.has(i)) pending.delete(i); else pending.add(i);
    }
    shuffle(range(8)).slice(0,s+1+Math.floor(g/3)).forEach(toggle);
    const original=on.slice(),initial=[...pending];
    return {reset(){on.splice(0,8,...original);pending.clear();initial.forEach(i=>pending.add(i))},on,hint:()=>pending.values().next().value,play(i){
      toggle(i);
      if(on.every(Boolean))return 'win';
    }};
  }
  function vault(g,s) {
    const max=[0,10,30,100,200,500,1000,1000][g]*(s+1);
    let lo=g===7?-max:0,hi=max;
    const secret=int(lo,hi), guesses=[];
    return {reset(){lo=g===7?-max:0;hi=max;guesses.length=0},max,guesses,get lo(){return lo},get hi(){return hi},hint:()=>Math.floor((lo+hi)/2),play(i){
      if(!Number.isInteger(i)||i<lo||i>hi)return 'range';
      guesses.push(i);
      if(i===secret)return 'win';
      if(i<secret){lo=i+1;return 'low'}
      hi=i-1;return 'high';
    }};
  }
  return {fishing,trail,dungeon,rocket,chef,builder,lights,vault,signed};
})();
