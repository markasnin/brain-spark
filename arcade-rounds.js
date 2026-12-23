// Values used by solvers are integers. Fraction and decimal boards format those
// integers in a shared unit so that equivalent answers compare exactly.
const SparkRounds = (() => {
  const int = (lo,hi) => lo + Math.floor(Math.random()*(hi-lo+1));
  const range = n => Array.from({length:n},(_,i)=>i);
  const pick = a => a[int(0,a.length-1)];
  function shuffle(items) {
    const a = [...items];
    for(let i=a.length-1;i>0;i--){
      const j=int(0,i);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const sum = a => a.reduce((x,y)=>x+y,0);
  const num = n => String(n).replace('-','−');
  const term = n => n<0?'('+num(n)+')':num(n);
  const signed = n => n>0?'+'+n:num(n);
  const decimal = scale => n => num(n/scale);
  const fraction = d => n => n%d===0?num(n/d):n+'/'+d;
  const exercise = (n,label) => ({n,label});
  const product = (a,b) => exercise(a*b,`${a} × ${b}`);
  const percent = (a,b) => exercise(a*b/100,`${a}% × ${b}`);
  const factors = n => range(9).map(i=>i+2).filter(i=>n%i===0&&n/i>=2&&n/i<=10);
  // Deal one of each clue style before reusing it. Mix the styles on the
  // route the player will actually walk, not just across the maze tiles.
  function clueDeck(g,s){
    const styles=shuffle(range(4));
    return (n,i)=>clue(g,s,n,styles[i%styles.length]);
  }
  // Construct clues backwards for a known answer (a candle, room or safe code).
  function clue(g,s,n,style=int(0,3)){
    const k=int(2,5+s*2);
    switch(g){
      case 1:
      case 2:{
        const limit=g===1?20:100;
        const b=g===1?k:int(12,39);
        if(g===2 && n<10 && style%2===0){
          const a=int(11,b-1);
          return `${a} + ${b+n-a} − ${b}`;
        }
        if(style===2 && s>0 && n>(g===1?2:19)){
          const a=int(1,n-2), c=int(1,n-a-1);
          return `${a} + ${c} + ${n-a-c}`;
        }
        if(style===3 && s>0 && n+b<=limit){
          const a=int(1,b-1);
          return `${n+b} − ${a} − ${b-a}`;
        }
        if(n===limit || (style%2===0 && n>(g===1?1:19))){
          const a=int(1,n-1);
          return `${a} + ${n-a}`;
        }
        const sub=Math.min(limit-n,b);
        return `${n+sub} − ${sub}`;
      }
      case 3:{
        if(n<=8){
          if(style===1)return `${(n+1)*k} ÷ ${k} − 1`;
          if(style===2 || style===3){
            const a=int(5,9);
            return `${k} × ${a} − ${k*a-n}`;
          }
          return `${n*k} ÷ ${k}`;
        }
        const a=pick(factors(n)), b=n/a;
        if(style===1 && b<10)return `${a} × ${b+1} − ${a}`;
        if(style===2 && b>2)return `${a} × ${b-1} + ${a}`;
        return product(a,b).label;
      }
      case 4:{
        const extra=int(3,12+s*6);
        if(style===0)return `${n*k} ÷ ${k}`;
        if(style===1)return `${(n+extra)*k} ÷ ${k} − ${extra}`;
        if(style===2)return `(${n*k+extra} − ${extra}) ÷ ${k}`;
        const a=int(1,n*k-1);
        return `(${a} + ${n*k-a}) ÷ ${k}`;
      }
      case 5:{
        const scale=s===0?10:100, a=int(0,n-1)*scale+int(1,scale-1);
        if(style===1)return `${(n*scale+a)/scale} − ${a/scale}`;
        if(style===2)return `1/${k} × ${k*n}`;
        if(style===3){
          const p=pick([10,25,50]);
          return percent(p,n*100/p).label;
        }
        return `${a/scale} + ${(n*scale-a)/scale}`;
      }
      case 6:{
        if(style===1)return `${n*k/10} ÷ ${k/10}`;
        if(style===2)return `${n*k} × 1/${k}`;
        if(style===3)return `${n*4} × 25%`;
        const p=pick([10,20,25,50]);
        return percent(p,n*100/p).label;
      }
      case 7:{
        const a=int(2,5+s), b=int(2,9);
        if(style===0)return `${a}x + ${b} = ${num(a*n+b)}`;
        if(style===1)return `${b} − ${a}x = ${num(b-a*n)}`;
        if(style===2 && s>0)return `${a}(x − ${b}) = ${num(a*(n-b))}`;
        return `${a}x − ${b} = ${num(a*n-b)}`;
      }
    }
  }
  function fishing(g,s) {
    const size=3+s;
    const target=[0,int(8+s*2,10+s*5),int(42,68+15*s),int(25,32+s*9),
      12+2*s,int(18,36+s*12),20,int(-12,-2)][g];
    const format=g===4?fraction(target):g===5?decimal(10):g===6?fraction(20):num;
    let candidates;
    if(g===3){
      candidates=range(8).map(i=>product(i+2,int(2,Math.min(9,Math.floor((target-1)/(i+2))))));
    }else{
      const pool=g===7?range(18).map(i=>i+2):range(Math.floor(target/2)).map(i=>i+1);
      candidates=shuffle(pool).map(n=>exercise(n,g===6?(5*n)+'%':format(n)));
    }
    const pairs=candidates.slice(0,size).flatMap(q=>[q,exercise(target-q.n,format(target-q.n))]);
    const cards=shuffle(pairs), fish=cards.map(q=>q.n), caught=new Set();
    let first=null;
    return {reset(){first=null;caught.clear()},fish,cards,target,format,caught,get first(){return first},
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
    const count=4+s, x=pick([-3,-2,2,3,4]), d=pick([8,10,12]);
    const scale=g===4?d:g===5?100:1;
    function stone(i){
      const a=int(2,9), b=int(2,9);
      switch(g){
        case 1:{
          const n=int(2,[10,15,20][s]);
          return exercise(n,clue(g,s,n,int(0,1)));
        }
        case 2:{
          const n=int(20,[48,75,86][s]);
          return exercise(n,clue(g,s,n,int(0,1)));
        }
        case 3:return (i+s)%2?exercise(a,`${a*b} ÷ ${b}`):product(a,b);
        case 4:{
          const n=int(1,d-1), p=int(1,d-n);
          return exercise(n,i%2&&n>1?`1/${d} + ${n-1}/${d}`:`${n+p}/${d} − ${p}/${d}`);
        }
        case 5:{
          const n=int(1,99);
          if(i%3===0)return exercise(n,n+'%');
          if(i%3===1)return exercise(n,num(n/100));
          return exercise(a*10,a+'/10');
        }
        case 6:{
          if(i%2===0)return percent(pick([15,25,35,45,60,75]),20*b);
          return exercise(a*b,`${a/10} × ${b*10}`);
        }
        case 7:{
          if(s===0)return i%2?exercise(-a*b,`(−${a}) × ${b}`):exercise(a-b,`−${b} + ${a}`);
          if(s===1)return i%2?exercise(a*a-b,`${a}² − ${b}`):exercise(b-a*a,`${b} − ${a}²`);
          return i%2?exercise(a*x-b,`${a}x − ${b}`):exercise(a-b*x,`${a} − ${b}x`);
        }
      }
    }
    const unique=new Map();
    while(unique.size<count){
      const q=stone(unique.size);
      if(!unique.has(q.n))unique.set(q.n,q);
    }
    const tiles=shuffle(unique.values());
    const order=range(count).sort((i,j)=>tiles[i].n-tiles[j].n);
    if(order.every((v,i)=>v===i)){tiles.reverse();order.reverse();}
    const slots=range(count).map(()=>null);
    function place(i,j){
      const from=slots.indexOf(i);
      if(from!==-1)slots[from]=j===null?null:slots[j];
      if(j!==null)slots[j]=i;
    }
    const next=()=>order.findIndex((v,i)=>slots[i]!==v);
    function check(){
      if(slots.includes(null))return;
      return next()===-1?'win':'reorder';
    }
    return {tiles,slots,scale,format:g===4?fraction(d):decimal(scale),x:g===7&&s===2?x:null,place,check,
      get path(){return slots.filter(v=>v!==null)},
      reset(){slots.fill(null)},
      hint:()=>order[next()],hintSlot:next,
      play(i){
        if(slots.includes(i))place(i,null);
        else if(slots.includes(null))place(i,slots.indexOf(null));
        if(!slots.includes(null))return check();
      }};
  }
  function dungeon(g,s) {
    const side=s===2?4:3, count=side*side;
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
    const [min,max]=[null,[1,20],[20,85],[4,100],[10,79],[1,40],[3,52],[-18,18]][g];
    const pool=range(max-min+1).map(i=>i+min).filter(n=>g!==3||factors(n).length);
    const tiles=shuffle(pool).slice(0,count);
    const draw=clueDeck(g,s);
    const clues=tiles.map((n,i)=>draw(n,path.includes(i)?path.indexOf(i):i));
    const route=[path[0]];
    const hint=()=>path[route.length];
    return {reset(){route.length=1},tiles,side,clues,route,steps:path.length-1,end:path.at(-1),hint,
      clue:()=>clues[hint()],
      play(i){
        if(i!==hint())return 'retry';
        route.push(i);
        return route.length===path.length?'win':'good';
      }};
  }
  function rocket(g,s) {
    const n=3+s;
    const start=g===7?int(-12,-2):g===2?int(26,35):0;
    const format=g===4?fraction(12):g===5?decimal(10):num;
    function boost(negative){
      const a=int(2,6);
      switch(g){
        case 1:{const v=int(1,4);return exercise(v,signed(v))}
        case 2:{const v=int(5,12)*(negative?-1:1);return exercise(v,signed(v))}
        case 3:return product(a,int(2,5));
        case 4:{const v=int(1,5);return exercise(v,'+'+format(v))}
        case 5:{const v=int(2,29);return exercise(v,'+'+format(v))}
        case 6:return percent(pick([10,20,25,50]),20*int(1,4));
        case 7:{const b=pick([-4,-3,-2,2,3]);return exercise(-a*b,`−${a}×${term(b)}`)}
      }
    }
    const cards=range(n).map(i=>{
      const subtract=i%2===1;
      const a=boost(subtract); let b=boost(subtract);
      while(b.n===a.n)b=boost(subtract);
      return [a,b];
    });
    const lanes=cards.map(row=>row.map(q=>q.n));
    const target=start+sum(lanes.map(row=>row[int(0,1)]));
    const moves=[];
    const current=()=>start+sum(moves);
    function solve(i,at){
      if(i===n)return at===target;
      return lanes[i].some(v=>solve(i+1,at+v));
    }
    const hint=()=>lanes[moves.length].findIndex(v=>solve(moves.length+1,current()+v));
    return {reset(){moves.length=0},start,lanes,cards,format,moves,current,target,hint,play(i){
      const v=lanes[moves.length][i];
      if(!solve(moves.length+1,current()+v))return 'route';
      moves.push(v);
      return moves.length===n?'win':'good';
    }};
  }
  function chef(g,s) {
    const trays=[0,1,2+s,int(4+s,10),int(3,6+s),pick([4,6,8]),int(5,9),int(3,7)][g];
    // Sample ingredients without replacement. No two orders have the same
    // answer and choosing the middle quantity is no longer a winning strategy.
    const [lo,hi]=[null,[1,5+s*3],[2,6+s],[2,8+s],[12,25+s*10],[2,6+s],[2,6+s],[3,8+3*s]][g];
    const units=shuffle(range(hi-lo+1).map(i=>lo+i));
    const styles=shuffle(range(3));
    const orders=units.slice(0,s===2?3:2).map((unit,i)=>{
      let correct,label,recap,groups;
      const style=styles[i];
      if(g===1){
        const have=int(1,4+s*2);
        correct=unit;
        groups=[{have,total:have+correct}];
        label=style===0?`${have+correct} − ${have} = ?`:
          style===1?`? + ${have} = ${have+correct}`:`${have} + ? = ${have+correct}`;
        recap=label.replace('?',correct);
      }else if(g===7){
        const extra=int(2,6+s);
        correct=unit;
        const total=trays*correct+extra;
        label=style===0?`${trays}x + ${extra} = ${total}`:
          style===1?`${trays}x = ${total} − ${extra}`:`${extra} + ${trays}x = ${total}`;
        recap=label+' → x = '+correct;
      }else if(g===6){
        const base=style===0?trays*2:style===1?2:3;
        const per=unit/2;
        const batch=per*base;
        correct=per*trays;
        label=`${base} : ${batch} = ${trays} : ?`;
        recap=label.replace('?',correct);
      }else{
        const per=g===5?unit/4:unit;
        correct=per*trays;
        if(g===2){
          groups=range(trays).map(()=>({have:per,total:per}));
          label=style===0?Array(trays).fill(per).join(' + '):`${trays} × ${per}`;
        }else if(g===5){
          label=style===0?`${per} × ${trays}`:style===1?`${unit}/4 × ${trays}`:`${unit*trays} ÷ 4`;
        }else{
          label=style===0?`${per} × ${trays}`:style===1?`${per} × ${trays-1} + ${per}`:
            `${per} × ${trays+1} − ${per}`;
        }
        recap=label+' = '+correct;
      }
      const gap=g===6||g===5?0.5:1;
      const distractors=shuffle([-2,-1,1,2].map(d=>correct+d*gap).filter(n=>n>0));
      const choices=shuffle([correct,...distractors.slice(0,2)]);
      return {label,choices,correct,recap,groups};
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
    // Each block can be used once. Reject placements that strand a later tower.
    const x=int(2,5);
    const format=g===4?fraction(12):g===5?decimal(10):num;
    const blocks=range(6+s).map(()=>{
      const k=int(2,8);
      switch(g){
        case 1:{const n=int(1,5);return exercise(n,num(n))}
        case 2:{const n=int(10,31);return exercise(n,num(n))}
        case 3:return product(k,int(2,9));
        case 4:{const n=int(1,5);return exercise(n,format(n))}
        case 5:{const n=int(4,55);return exercise(n,format(n))}
        case 6:return percent(pick([15,20,25,40]),int(1,5)*20);
        case 7:return exercise(k*x+1,`${k}x + 1`);
      }
    });
    const pieces=blocks.map(b=>b.n),plan=shuffle(pieces);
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
    return {reset(){used.length=0;built.fill(0)},pieces,blocks,format,x:g===7?x:null,heights,built,used,tower,
      hint:()=>pieces.findIndex((_,i)=>!used.includes(i)&&possible(i)),play(i){
        if(used.includes(i))return;
        if(!possible(i))return pieces[i]>heights[tower()]-built[tower()]?'high':'route';
        built[tower()]+=pieces[i]; used.push(i);
        return used.length===pieces.length?'win':'good';
      }};
  }
  function lights(g,s) {
    // Each solution lights a candle. The remaining clues lead to different candles.
    const order=shuffle(range(8)).slice(0,4+2*s);
    const draw=clueDeck(g,s);
    const clues=order.map((i,j)=>draw(i+1,j));
    const on=range(8).map(i=>!order.includes(i));
    let step=0;
    const hint=()=>order[step];
    return {on,clues,order,hint,clue:()=>clues[step],
      reset(){step=0;order.forEach(i=>on[i]=false)},
      play(i){
        if(i!==hint())return 'retry';
        on[i]=true;
        return ++step===order.length?'win':'good';
      }};
  }
  function vault(g,s) {
    const min=g===7?-30:0, max=[0,10+s*5,50+20*s,100,400,100,200,30][g];
    let lo=min,hi=max;
    const guesses=[];
    const secret=g===3?int(2+s,10)*int(2+s,10):int(g===7?min:Math.ceil(max/3),max);
    const label=clue(g,s,secret);
    return {reset(){lo=min;hi=max;guesses.length=0},min,max,label,answer:secret,guesses,get lo(){return lo},get hi(){return hi},
      hint:()=>Math.floor((lo+hi)/2),play(i){
        if(!Number.isInteger(i)||i<lo||i>hi)return 'range';
        guesses.push(i);
        if(i===secret)return 'win';
        if(i<secret){lo=i+1;return 'low'}
        hi=i-1;return 'high';
      }};
  }
  function mushroom(g,s) {
    const count=[6,8,9][s];
    const sample=(from,to,n)=>shuffle(range(to-from+1).map(i=>i+from)).slice(0,n);
    let values;
    if(g===3){
      // Mix exact quotients with products that have two small factors.
      const products=range(101).filter(n=>n>=10 && factors(n).length);
      values=shuffle([...sample(2,8,2+s),...shuffle(products).slice(0,count-2-s)]);
    }else if(g===7){
      // Both signs on every board, with zero also possible.
      const bound=6+3*s, negatives=Math.floor(count/2);
      values=shuffle([...sample(-bound,-1,negatives),...sample(0,bound,count-negatives)]);
    }else{
      const max=[0,10+5*s,50+20*s,0,16+16*s,12+7*s,14+8*s][g];
      values=sample(g===2?20:2,max,count);
    }
    const order=shuffle(range(count)),draw=clueDeck(g,s);
    const clues=order.map((index,i)=>draw(values[index],i));
    // The last hidden tile would give the answer away. Bring back two
    // earlier numbers and let the player solve a final, face-up challenge.
    const golden=shuffle([order[count-1],...shuffle(order.slice(0,-2)).slice(0,2)]);
    let step=0,combo=0,best=0,misses=0,revealed=[];
    return {values,clues,order,golden,
      get step(){return step},get combo(){return combo},get best(){return best},
      get misses(){return misses},get revealed(){return revealed},
      clue:()=>clues[step],hint:()=>order[step],
      reset(){step=combo=best=misses=0;revealed=[]},
      play(i){
        const position=order.indexOf(i);
        if(step===count || revealed.includes(i))return;
        if(step===count-1?!golden.includes(i):position<step)return;
        if(position!==step){
          revealed.push(i);misses++;combo=0;
          return values[i]<values[order[step]]?'low':'high';
        }
        if(!revealed.length){
          combo++;
          best=Math.max(best,combo);
        }
        revealed=[];
        return ++step===count?'win':'good';
      }};
  }
  return {fishing,trail,dungeon,rocket,chef,builder,lights,vault,mushroom};
})();
