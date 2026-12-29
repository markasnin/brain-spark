uiTranslations.set('נתוני פעילות',['Activity dashboard','Активность','النشاط','Activité','Активність']);
uiTranslations.set('פרטיות ונתוני פעילות',['Privacy and activity','Конфиденциальность и активность','الخصوصية والنشاط','Confidentialité et activité','Конфіденційність і активність']);
uiTranslations.set('שיתוף נתוני פעילות במכשיר זה',['Share activity on this device','Делиться активностью на этом устройстве','مشاركة النشاط على هذا الجهاز','Partager l’activité sur cet appareil','Ділитися активністю на цьому пристрої']);
uiTranslations.set('נתוני פעילות מקושרים לחשבון וכוללים כיתה, זמני ביקור, משך פעילות, משחקים וסוגי תרגילים. רק מנהל האתר יכול לצפות בדוח. אפשר לכבות את המדידה בתחתית העמוד במכשיר זה.',[
  'Activity is linked to your account and includes grade, visit times, active time, games and exercise types. Only the site owner can see the report. You can turn off activity sharing on this device at the bottom of the page.',
  'С аккаунтом связаны класс, время посещений, длительность активности, игры и типы заданий. Отчёт доступен только владельцу сайта. Вы можете отключить сбор данных на этом устройстве внизу страницы.',
  'يرتبط الصف وأوقات الزيارة ومدة النشاط والألعاب وأنواع التمارين بحسابك. وحده مالك الموقع يرى التقرير. يمكن إيقاف مشاركة النشاط على هذا الجهاز من أسفل الصفحة.',
  'La classe, les heures de visite, le temps actif, les jeux et les types d’exercices sont liés au compte. Seul le propriétaire du site voit le rapport. Vous pouvez désactiver le partage sur cet appareil en bas de page.',
  'З обліковим записом пов’язані клас, час відвідувань, тривалість активності, ігри й типи вправ. Звіт бачить лише власник сайту. Ви можете вимкнути збір даних на цьому пристрої внизу сторінки.'
]);

window.ActivityReport = (() => {
  const {grades,games,topics,skill} = window.BrainActivity;
  const time = x => {
    const ms = typeof x?.toMillis === 'function' ? x.toMillis() : x;
    return Number.isFinite(ms) && ms>0 && ms<=8640000000000000 ? ms : 0;
  };
  const count = x => Number.isInteger(x) && x >= 0 && x <= 86400 ? x : 0;
  const safeGrade = x => grades.includes(x) ? x : 'unknown';
  // Project stored progress immediately. Keep no answers, messages or contact fields.
  function profile(uid,d) {
    const name = [d.username,d.displayName].find(s=>typeof s==='string' && s.trim()) || '—';
    const history = [];
    if (Array.isArray(d.st?.history)) for(const h of d.st.history.slice(-200)) {
      if (!topics.has(h?.cat) || !time(h.ts)) continue;
      const q=h.qObj || h;
      history.push({ts:time(h.ts),grade:safeGrade(q.grade),cat:h.cat,key:skill(q)});
    }
    const bestStreak=Math.max(count(d.st?.dailyRun?.best),count(d.st?.dailyRun?.count),count(d.st?.bestStreak));
    return {uid,name:name.slice(0,120),grade:safeGrade(d.grade),created:time(d.createdAt),bestStreak,history};
  }
  function bucket(map,key) {
    if(!map.has(key)) map.set(key,{key,users:new Set(),total:0,finishes:0,seconds:0});
    return map.get(key);
  }
  const ranked = map => [...map.values()].sort((a,b)=>b.total-a.total || b.users.size-a.users.size || b.seconds-a.seconds);
  const rollup = ()=>({users:new Set(),visits:0,logins:0,seconds:0,plays:0,questions:0});
  const blank = ()=>({...rollup(),games:new Map(),topics:new Map()});
  function summarize(sessions,accounts,since,grade='',history=false,excludeUid) {
    const data = {...blank(),grades:new Map(),people:new Map(),skills:new Map(),newUsers:new Set(),
      hours:Array(24).fill(0),signInHours:Array(24).fill(0),days:new Map(),
      byHour:Array.from({length:24},rollup),byDay:new Map()};
    const selected = g=>!grade || g===grade;
    function group(g) {
      if(!data.grades.has(g)) data.grades.set(g,blank());
      return data.grades.get(g);
    }
    function questions(uid,g,cat,key,n,visit) {
      if (!n || !topics.has(cat) || !/^[אבגדהוזa-zA-Z0-9:_-]{1,90}$/.test(key)) return;
      const targets=[data,group(g)];
      if (visit) {
        visit.questions+=n;
        targets.push(data.people.get(uid));
      } else {
        // Saved practice has no matching session and must never inflate the timeline.
        for(const target of targets) target.questions+=n;
      }
      for(const target of targets) {
        const row=bucket(target.topics,cat);
        row.total+=n;
        row.users.add(uid);
      }
      const item=bucket(data.skills,g+'|'+cat+'|'+key);
      Object.assign(item,{grade:g,cat,skill:key});
      item.total+=n;
      item.users.add(uid);
    }
    const roster=new Map(accounts.filter(a=>a.uid!==excludeUid).map(a=>[a.uid,a]));
    const latest=new Map();
    for(const s of sessions) {
      const start=time(s.started),g=safeGrade(s.grade),uid=s.uid;
      if (!start || start<since || !uid || uid===excludeUid) continue;
      if (!latest.has(uid) || latest.get(uid).start<start) latest.set(uid,{start,g});
      if(!selected(g)) continue;
      const date=new Date(start), hour=date.getHours();
      data.hours[hour]++;
      const day=date.setHours(0,0,0,0);
      data.days.set(day,(data.days.get(day)||0)+1);
      if(!data.byDay.has(day)) data.byDay.set(day,rollup());
      if(!data.people.has(uid)) data.people.set(uid,{...blank(),key:uid,total:0,finishes:0,
        last:0,playedGrades:new Set(),sessions:[]});
      const person=data.people.get(uid);
      const visit={start,grade:g,signIn:s.signIn===true,seconds:count(s.activeSeconds),plays:0,questions:0};
      person.sessions.push(visit);
      person.last=Math.max(person.last,start);
      person.playedGrades.add(g);
      person.total++;
      if(visit.signIn) {
        data.signInHours[hour]++;
        person.login=Math.max(person.login||0,start);
      }
      const created=roster.get(uid)?.created;
      if(s.isNew===true || (created && created>=since)) data.newUsers.add(uid);
      let stats;
      try { stats=JSON.parse(s.stats); } catch { /* Keep the visit even without activity details. */ }
      for(const game of games) {
        const values=stats?.games?.[game];
        if(!values || !(count(values.starts)||count(values.finishes)||count(values.seconds))) continue;
        visit.plays+=count(values.starts);
        for(const target of [data,group(g),person]) {
          const row=bucket(target.games,game);
          row.users.add(uid);
          row.total+=count(values.starts);
          row.finishes+=count(values.finishes);
          row.seconds+=Math.min(count(values.seconds),visit.seconds);
        }
      }
      if(!history) for(const [cat,keys] of Object.entries(stats?.questions||{})) {
        if(!topics.has(cat)) continue;
        for(const [key,n] of Object.entries(keys||{})) questions(uid,g,cat,key,count(n),visit);
      }
      // All counters use the same filtered visit and the local time at which it began.
      for(const target of [data,group(g),person,data.byDay.get(day),data.byHour[hour]]) {
        target.visits++;
        target.users.add(uid);
        target.logins+=Number(visit.signIn);
        target.seconds+=visit.seconds;
        target.plays+=visit.plays;
        target.questions+=visit.questions;
      }
    }
    if(history) for(const a of roster.values()) for(const h of a.history) {
      if(h.ts>=since && selected(h.grade)) questions(a.uid,h.grade,h.cat,h.key,1);
    }
    // Account grade is the current profile value. Session breakdowns use grade at play time.
    for(const [uid,{g}] of latest) if(!roster.has(uid)) roster.set(uid,{uid,grade:g,name:'—'});
    data.accounts=[];
    for(const a of roster.values()) {
      const g=latest.get(a.uid)?.g==='parent' ? 'parent' : a.grade;
      const person=data.people.get(a.uid);
      if (person) person.sessions.sort((a,b)=>b.start-a.start);
      if(selected(g) || person) data.accounts.push({uid:a.uid,name:a.name,grade:g,
        created:time(a.created),bestStreak:count(a.bestStreak),...person});
    }
    data.accounts.sort((a,b)=>(b.last||0)-(a.last||0) || a.name.localeCompare(b.name));
    return data;
  }

  let selectedUid,originTab,originScroll,accountSort,activity,trendKey,byHour,gameSort;
  let panel,fetchPage,lang,tab,filter,days,cutoff,history,topic,search,report,loadedFrom;
  let sources,revision=0,ownerId,includeOwner,lastRead,previousTitle;
  const t=(en,he)=>lang==='he'?he:en;
  const gradeName=g=>g==='parent'?t('Parents','הורים'):g==='unknown'?t('Unspecified','לא צוין'):interfaceText('כיתה '+g,lang);
  const topicName=cat=>interfaceText(ALL_CATS.find(c=>c.id===cat)?.name || cat,lang);
  const gameName=id=>window.arcadeGameName(id,lang);
  const number=n=>n.toLocaleString(lang);
  function duration(n) {
    const seconds=Math.round(n);
    if (seconds<60) return seconds+t('s',' שנ׳');
    const mins=Math.floor(seconds/60);
    if (mins<60) return mins+t('m ',' דק׳ ')+(seconds%60?duration(seconds%60):'');
    return Math.floor(mins/60)+t('h ',' שע׳ ')+(mins%60 || 0)+t('m',' דק׳');
  }
  const dateTime=x=>x?new Date(x).toLocaleString(lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'—';
  const catalog=new Map();
  function skillName(item) {
    const {grade:g,cat,skill:key}=item;
    const id=g+'.'+cat;
    if (!catalog.has(id)) {
      const available=worksheetGrades[g]?.[cat] || curriculum[g]?.[cat];
      const list=available ? practiceChoices(g,cat) : [];
      catalog.set(id,list);
    }
    const list=catalog.get(id);
    const k=key.split(':').pop();
    const c=/^pick[0-9]+$/.test(k) ? list[Number(k.slice(4))] : list.find(c=>c.key===k);
    if(c?.make) {
      const code=cat+'.'+c.key;
      const label=skillCaptions.get(g+'.'+code)||skillCaptions.get(code)||c.label;
      if(label) return interfaceText(label,lang)+(c.limit?' '+c.limit:'');
    }
    if (key.includes(':pair:')) return t('Compare two problems','השוואת תרגילים');
    if (k==='check') return t('Check an answer','בדיקת תשובה');
    if (key.startsWith('story:')) return t('Word problem','בעיה מילולית');
    if (key.startsWith('chain:')) return t('Multi-step problem','תרגיל רב־שלבי');
    if (['easy','medium','hard'].includes(key)) return interfaceText({easy:'קל',medium:'בינוני',hard:'קשה'}[key],lang);
    return topicName(cat);
  }

  // All data (including usernames) goes through textContent, never markup.
  function node(type,text,cls) {
    const el=document.createElement(type);
    if(text!=null) el.textContent=text;
    if(cls) el.className=cls;
    return el;
  }
  function button(label,click,cls) {
    const el=node('button',label,cls);
    el.type='button';
    el.onclick=click;
    return el;
  }
  function select(label,values,value,action) {
    const el=node('select');
    el.setAttribute('aria-label',label);
    for (const [id,name] of values) el.add(new Option(name,id));
    el.value=value;
    el.onchange=()=>action(el.value);
    return el;
  }
  function section(title) {
    const el=node('section',null,'ar-section');
    el.append(node('h3',title));
    return el;
  }
  function table(head,rows) {
    const wrap=node('div',null,'ar-table'),el=node('table');
    const header=el.createTHead().insertRow();
    for (const h of head) {
      const th=node('th',h);
      th.scope='col';
      header.append(th);
    }
    const body=el.createTBody();
    for(const row of rows) {
      const tr=body.insertRow();
      for(const [i,value] of row.entries()) {
        const td=tr.insertCell();
        td.dataset.label=head[i];
        if(value instanceof Node) td.append(value);
        else td.textContent=value;
      }
    }
    wrap.append(rows.length?el:node('p',t('No results for these filters.','אין תוצאות לסינון הזה.')));
    return wrap;
  }
  function bars(list,label,scale=list[0]?.total) {
    const body=node('div',null,'ar-list');
    if(!list.length) body.append(node('p',t('No activity yet.','עוד אין פעילות.')));
    for(const row of list) {
      const line=node('div');
      const bar=node('progress');
      bar.max=scale || 1;
      bar.value=row.total;
      bar.setAttribute('aria-hidden','true');
      const name=node('span',null,'ar-caption');
      const sym=label===gameName ? gameSymbols[row.key] : label===topicName ? ALL_CATS.find(c=>c.id===row.key)?.icon : '';
      if(sym){
        const glyph=node('i',sym);
        glyph.setAttribute('aria-hidden','true');
        name.append(glyph);
      }
      name.append(label(row.key));
      line.append(name,node('b',number(row.total)),bar);
      body.append(line);
    }
    return body;
  }
  const gameSymbols={mushroom:'🍄',fishing:'🐠',rocket:'🚀',chef:'🧁',builder:'🏗️',dungeon:'🏰',lights:'🕯️',vault:'🔐',trail:'🥾'};
  const paths={
    overview:'M3 3h7v9H3zM14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
    accounts:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4a4 4 0 0 1 0 8M19 15q3 1 3 5',
    visits:'M3 12h5l3-8 4 16 3-8h3',
    time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
    games:'M8 6h8q4 0 5 8l.6 3c.5 4-3 4-5.6-.5l-1-1h-6l-1 1C5.4 21 1.9 21 2.4 17L3 14q1-8 5-8ZM6 11h4m-2-2v4m7-1h.1m2-2h.1',
    questions:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM7 9h4M9 7v4M14 9h3M8 16l2-2m-2 0 2 2m4-2h3m-3 2.5h3',
    refresh:'M4 10a8 8 0 0 1 14-3l2 3V4m0 6h-6m6 4a8 8 0 0 1-14 3l-2-3v6m0-6h6',
    back:'M20 12H4m7-7-7 7 7 7',
    next:'M4 12h16m-7-7 7 7-7 7'
  };
  function icon(key) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',paths[key]);
    svg.append(path);
    return svg;
  }
  function goTo(key) {
    tab=key;
    panel.scrollTop=0;
    draw();
    if(selectedUid) panel.querySelector('.ar-profile h3')?.focus({preventScroll:true});
  }
  function link(label,key) {
    const el=button(label,()=>goTo(key),'ar-link');
    el.append(icon(t('next','back')));
    return el;
  }
  const metricKeys=['accounts','visits','time','games','questions'];
  function metricNames() {
    return {
      accounts:t('Active accounts','חשבונות פעילים'),visits:t('Visits','ביקורים'),
      time:t('Active time','זמן פעילות'),games:t('Rounds started','סבבי משחק'),
      questions:t('Answers','תרגילים שנענו'),logins:t('Sign-ins','התחברויות')
    };
  }
  function series(key,hourly) {
    const field={accounts:'users',visits:'visits',time:'seconds',games:'plays',questions:'questions',logins:'logins'}[key];
    return Array.from({length:hourly?24:days},(_,i)=>{
      const date=new Date(cutoff);
      date.setDate(date.getDate()+i);
      const point=hourly?report.byHour[i]:report.byDay.get(+date);
      const value=(key==='accounts'?point?.users.size:point?.[field])||0;
      const label=hourly?String(i).padStart(2,'0')+':00':date.toLocaleDateString(lang,{weekday:'short',month:'short',day:'numeric'});
      const tick=hourly?label.slice(0,2):date.toLocaleDateString(lang,days===7?{weekday:'short'}:{month:'numeric',day:'numeric'});
      return {value,label,tick};
    });
  }

  function svgPart(name,attributes) {
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
    return el;
  }
  function linePlot(values,max,mini=false) {
    const plot=svgPart('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true',class:mini?'ar-spark':'ar-line'});
    const coords=values.map((n,i)=>[100*(i+.5)/values.length,100-n*100/max]);
    const line='M'+coords.map(p=>p.join(',')).join(' L');
    if(!mini) {
      const fade=svgPart('linearGradient',{id:'ar-fade',x1:0,y1:0,x2:0,y2:1});
      for(const [offset,alpha] of [[0,.26],[1,.015]])fade.append(svgPart('stop',{offset,'stop-color':'currentColor','stop-opacity':alpha}));
      plot.append(fade,svgPart('path',{d:line+' V100 H'+coords[0][0]+' Z',stroke:'none',fill:'url(#ar-fade)'}));
    }
    plot.append(svgPart('path',{d:line,'vector-effect':'non-scaling-stroke','stroke-width':mini?1.9:3}));
    return plot;
  }
  function metricCards(body,selectMetric) {
    const metrics=node('div',null,'ar-metrics');
    const r=report, labels=metricNames();
    const cards=[
      [number(r.users.size),number(r.newUsers.size)+t(' new · ',' חדשים · ')+number(r.users.size-r.newUsers.size)+t(' returning',' חוזרים')],
      [number(r.visits),number(r.logins)+t(' sign-ins',' התחברויות')],
      [duration(r.seconds),t('Avg. ','ממוצע ')+duration(r.seconds/(r.visits||1))+t(' per visit',' לביקור')],
      [number(r.plays),number([...r.games.values()].reduce((n,v)=>n+v.finishes,0))+t(' completed',' הושלמו')],
      [number(r.questions),number(r.topics.size)+t(' topics',' נושאים')]
    ];
    metricKeys.forEach((key,i)=>{
      const metric=button('',()=>selectMetric(key),'ar-'+key);
      metric.dataset.metric=key;
      metric.setAttribute('aria-controls','ar-trend');
      const label=node('span',labels[key]);
      label.prepend(icon(key));
      const middle=node('div',null,'ar-figure');
      middle.append(node('strong',cards[i][0]));
      const values=series(key,days===1).map(d=>d.value);
      if(Math.max(...values)>0) middle.append(linePlot(values,Math.max(...values)*1.12,true));
      metric.append(label,middle,node('small',cards[i][1]));
      metrics.append(metric);
    });
    body.append(metrics);
    return metrics;
  }
  function trends(body,grid) {
    const names=metricNames();
    const card=node('section',null,'ar-section ar-trend');
    card.id='ar-trend';
    const head=node('div',null,'ar-row');
    const metric=select(t('Chart metric','מדד בתרשים'),Object.entries(names),trendKey,change);
    metric.className='ar-plot-label';
    const controls=node('div',null,'ar-switch');
    if(days>1) for(const [id,name] of [['daily',t('By day','לפי יום')],['hourly',t('By hour','לפי שעה')]]) {
      const btn=button(name,()=>{byHour=id==='hourly';change(trendKey);});
      btn.dataset.scale=id;
      controls.append(btn);
    }
    head.append(metric,controls);
    const info=node('div',null,'ar-peak');
    info.setAttribute('aria-live','polite');
    const area=node('div',null,'ar-plot');
    area.dir='ltr';
    const metrics=metricCards(body,key=>{
      change(key);
      if(card.getBoundingClientRect().bottom>panel.clientHeight) {
        const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
        card.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'});
      }
    });
    function change(key) {
      trendKey=key;
      const hourly=days===1 || byHour;
      const tone=key==='logins'?'visits':key;
      card.className='ar-section ar-trend ar-'+tone;
      for(const b of metrics.children)b.setAttribute('aria-pressed',String(b.dataset.metric===key));
      for(const b of controls.children)b.setAttribute('aria-pressed',String((b.dataset.scale==='hourly')===hourly));
      metric.value=key;
      const points=series(key,hourly);
      const values=points.map(d=>d.value);
      const peak=Math.max(...values);
      const fmt=key==='time'?duration:number;
      const unit=key==='time'?[1,5,15,30,60,120,300,600,900,1800,3600,7200,14400].find(v=>4*v>=peak):0;
      const step=unit||Math.max(1,Math.ceil(peak/4));
      const max=step*4;
      const graph=node('div',null,'ar-graph'+(hourly?' ar-hours':''));
      for(let i=0;i<=4;i++){
        const line=node('div',null,'ar-guide');
        line.style.bottom=(25*i)+'%';
        const label=node('small',fmt(i*step));
        label.dir=panel.dir;
        line.append(label);
        graph.append(line);
      }
      if(!hourly && peak)graph.append(linePlot(values,max));
      const cols=node('div',null,'ar-cols');
      const spacing=hourly?4:points.length===7?1:5;
      function show(i) {
        const d=points[i];
        info.replaceChildren(node('span',d.value===peak && peak?t('Peak','שיא'):hourly?t('Hour','שעה'):t('Date','תאריך')),
          node('bdi',d.label),node('strong',fmt(d.value)));
        for(const [k,col] of [...cols.children].entries()){
          col.classList.toggle('chosen',i===k);
          col.tabIndex=i===k?0:-1;
        }
      }
      points.forEach((point,i)=>{
        const col=button('',()=>show(i));
        col.setAttribute('aria-label',point.label+' · '+names[key]+' · '+fmt(point.value));
        col.onpointerenter=col.onfocus=()=>show(i);
        col.onkeydown=event=>{
          const next={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:points.length-1}[event.key];
          if(next==null)return;
          event.preventDefault();
          cols.children[next]?.focus({preventScroll:true});
        };
        const mark=node('i');
        mark.style.setProperty(hourly?'height':'bottom',(100*point.value/max)+'%');
        col.append(mark);
        if(i%spacing===0)col.append(node('small',point.tick));
        cols.append(col);
      });
      graph.append(cols);
      show(values.indexOf(peak));
      if(!peak)info.textContent=t('No activity for this metric.','אין פעילות במדד הזה.');
      area.replaceChildren(graph);
    }
    change(trendKey);
    card.append(head,info,area);
    grid.append(card);
  }
  function playerButton(account,detail=false) {
    const name=button('',()=>{
      originTab=tab;
      originScroll=panel.scrollTop;
      selectedUid=account.uid;
      goTo('accounts');
    },'ar-person');
    name.accountId=account.uid;
    const avatar=node('span',Array.from(account.name)[0]?.toUpperCase()||'–','ar-avatar');
    avatar.setAttribute('aria-hidden','true');
    avatar.dataset.tone=String(grades.indexOf(account.grade)%5);
    const identity=node('span');
    identity.append(node('bdi',account.name));
    if(detail)identity.append(node('small',gradeName(account.grade)));
    name.append(avatar,identity);
    if(detail) {
      const time=node('small',dateTime(account.last));
      name.append(time,icon(t('next','back')));
    }
    return name;
  }
  function recentAccounts(grid) {
    const card=section(t('Recent visitors','ביקורים אחרונים'));
    const head=node('div',null,'ar-row');
    head.append(card.firstElementChild,link(t('All accounts','כל החשבונות'),'accounts'));
    card.append(head);
    for (const account of report.accounts.filter(a=>a.last).slice(0,4))card.append(playerButton(account,true));
    grid.append(card);
  }
  function emptyOverview(body) {
    if(!sources.profiles.data.length) return;
    const saved=summary(true);
    const roster=section(t('Current grades','כיתות נוכחיות'));
    const distribution=new Map();
    for(const a of report.accounts)if(!filter||a.grade===filter)bucket(distribution,a.grade).total++;
    roster.append(bars(ranked(distribution),gradeName),link(t('View accounts','לכל החשבונות'),'accounts'));
    const snapshot=section(t('Saved practice in this period','תרגול שמור בתקופה זו'));
    snapshot.append(bars(ranked(saved.topics).slice(0,6),topicName));
    const drill=link(t('View saved practice','לתרגול השמור'),'questions');
    drill.onclick=()=>{history=true;goTo('questions');};
    snapshot.append(drill);
    const grid=node('div',null,'ar-grid');
    grid.append(roster,snapshot);
    body.append(node('p',t('These figures come from existing profiles and up to 200 saved exercises per account.','נתונים אלה מבוססים על הפרופילים הקיימים ועל עד 200 תרגילים שמורים לכל חשבון.'),'ar-note'),grid);
  }
  function overview(body) {
    const r=report;
    if(!r.visits && sources.sessions.error) return emptyOverview(body);

    if(!r.visits) {
      const onlyMe=!includeOwner && sources.sessions.data.some(s=>s.uid===ownerId && time(s.started)>=cutoff && (!filter||filter===s.grade));
      body.append(node('p',onlyMe?
        t('Only your account has recorded visits here. Select “Include my activity” to see them.','רק לחשבון שלך יש ביקורים בסינון הזה. אפשר לסמן ״כולל הפעילות שלי״ כדי להציג אותם.'):
        t('No visits for these dates and grade. Try a longer period or another grade.','אין ביקורים לתאריכים ולכיתה שנבחרו. נסו תקופה ארוכה יותר או כיתה אחרת.'),'ar-empty'));
      emptyOverview(body);
      return;
    }
    const lead=node('div',null,'ar-lead');
    trends(body,lead);
    recentAccounts(lead);
    body.append(lead);
    const grid=node('div',null,'ar-grid');
    const gamesCard=section(t('Top games by starts','משחקים מובילים לפי התחלות'));
    gamesCard.classList.add('ar-games');
    gamesCard.append(bars(ranked(r.games).slice(0,4),gameName),link(t('All games','לכל המשחקים'),'games'));
    const topicsCard=section(t('Most practiced topics','הנושאים המתורגלים ביותר'));
    topicsCard.classList.add('ar-questions');
    topicsCard.append(bars(ranked(r.topics).slice(0,4),topicName),link(t('Question types','לסוגי התרגילים'),'questions'));
    grid.append(gamesCard,topicsCard);
    body.append(grid);
    const byGrade=section(t('Activity by grade','פעילות לפי כיתה'));
    if(filter)byGrade.append(button(t('Show all grades','כל הכיתות'),()=>{
      filter=panel.querySelector('[data-grade]').value='';
      goTo('overview');
    },'ar-link'));
    byGrade.append(table([t('Grade','כיתה'),t('Active accounts','חשבונות פעילים'),t('Visits','ביקורים'),t('Time','זמן'),t('Rounds','סבבים'),t('Questions','תרגילים'),t('Top game','משחק מוביל'),t('Top topic','נושא מוביל')],
      grades.filter(g=>r.grades.has(g)).map(g=>{
        const row=r.grades.get(g);
        const grade=button(gradeName(g),()=>{
          filter=g;
          panel.querySelector('[data-grade]').value=g;
          goTo('overview');
        },'ar-link');
        return [grade,number(row.users.size),number(row.visits),duration(row.seconds),number(row.plays),number(row.questions),row.games.size?gameName(ranked(row.games)[0].key):'—',row.topics.size?topicName(ranked(row.topics)[0].key):'—'];
      })));
    const help=node('details',null,'ar-help');
    help.append(node('summary',t('How visits and time are counted','איך נספרים ביקורים וזמן פעילות?')),
      node('p',t('Visits include reloads and returns after 30 minutes away. Sign-ins include successful logins and registrations. Time pauses in hidden tabs and after 90 seconds idle. Visits are grouped by their start time and grade at play.','ביקורים כוללים טעינות דף וחזרה אחרי חצי שעה. התחברויות כוללות גם הרשמה. הזמן נעצר בלשונית מוסתרת או אחרי 90 שניות ללא פעילות. הנתונים מקובצים לפי תחילת הביקור והכיתה בזמן הפעילות.')));
    body.append(byGrade,help);
  }
  function gamesView(body) {
    const card=section(t('Most played games','המשחקים הפופולריים ביותר'));
    const head=node('div',null,'ar-row');
    const sort=select(t('Rank games by','דירוג משחקים לפי'),[
      ['total',t('Most starts','הכי הרבה התחלות')],['players',t('Most players','הכי הרבה שחקנים')],
      ['finishes',t('Most completions','הכי הרבה סיומים')],['seconds',t('Most active time','זמן פעילות')]
    ],gameSort,v=>{gameSort=v;draw();panel.querySelector('.ar-body .ar-row select')?.focus({preventScroll:true});});
    head.append(card.firstElementChild,sort);
    const rows=ranked(report.games);
    const value=row=>gameSort==='players'?row.users.size:row[gameSort];
    rows.sort((a,b)=>value(b)-value(a));
    card.append(head);
    card.append(table([t('Game','משחק'),t('Starts','התחלות'),t('Players','שחקנים'),t('Completed','הושלמו'),t('Active time','זמן פעילות')],
      rows.map(row=>[gameSymbols[row.key]+'  '+gameName(row.key),number(row.total),number(row.users.size),number(row.finishes),duration(row.seconds)])));
    body.append(card,node('p',t('Each played stage counts as a round. A preview alone does not count. Classic rounds are grouped with the same game.','כל שלב ששוחק נספר כסבב. תצוגה מקדימה לא נספרת. סבבים קלאסיים נכללים באותו משחק.'),'ar-note'));
  }
  function questionsView(body) {
    const options=node('div',null,'ar-tools');
    options.classList.add('ar-filters');
    const labels=ranked(report.topics).map(r=>[r.key,topicName(r.key)]);
    if(!report.topics.has(topic)) topic='';
    options.append(select(t('Question source','מקור התרגילים'),[['new',t('Tracked answers','מענה מתועד')],['saved',t('Saved practice history','היסטוריית תרגול שמורה')]],history?'saved':'new',v=>{
      history=v==='saved';draw();
    }),select(t('Topic','נושא'),[['',t('All topics','כל הנושאים')],...labels],topic,v=>{topic=v;draw();}));
    body.append(options,node('p',history?t('Separate snapshot of up to 200 saved practice records per account. May include repeats. These counts are never added to tracked visits.','תצוגה נפרדת של עד 200 תרגילים שמורים לחשבון, כולל חזרות. נתונים אלה לא מתווספים לביקורים.'):t('First answer per exercise, grouped by skill. Retries on the same question are excluded.','מענה ראשון לכל תרגיל, לפי מיומנות. ניסיונות חוזרים באותו תרגיל לא נספרים.'),'ar-note'));
    const totals=ranked(report.topics).filter(r=>!topic||r.key===topic);
    if(totals.length>1) {
      const most=section(t('Questions by topic','תרגילים לפי נושא'));
      most.classList.add('ar-questions');
      const list=bars(totals.slice(0,6),topicName);
      list.classList.add('ar-columns');
      most.append(list);
      if(totals.length>6) {
        const more=node('details',null,'ar-help');
        const rest=bars(totals.slice(6),topicName,totals[0].total);
        rest.classList.add('ar-columns');
        more.append(node('summary',t('All topics','כל הנושאים')+' ('+totals.length+')'),rest);
        most.append(more);
      }
      body.append(most);
    }
    const items=new Map();
    for (const entry of report.skills.values()) {
      if(topic && entry.cat!==topic) continue;
      const name=skillName(entry);
      const item=bucket(items,[entry.grade,entry.cat,name].join('|'));
      Object.assign(item,{name,grade:entry.grade,cat:entry.cat});
      item.total+=entry.total;
      entry.users.forEach(id=>item.users.add(id));
    }
    const card=section(t('Question types by grade','סוגי תרגילים לפי כיתה'));
    card.append(table([t('Skill','מיומנות'),t('Topic','נושא'),t('Grade','כיתה'),t('Answers','תשובות'),t('Players','שחקנים')],
      ranked(items).map(row=>[row.name,topicName(row.cat),gradeName(row.grade),number(row.total),number(row.users.size)])));
    body.append(card);
  }
  function accountsView(body) {
    const selected=report.accounts.find(a=>a.uid===selectedUid);
    if(selected)return accountView(body,selected);
    selectedUid=null;
    const card=section(t('Accounts and grades','חשבונות וכיתות'));
    const input=node('input');
    input.type='search';
    input.placeholder=t('Find username','חיפוש לפי שם משתמש');
    input.setAttribute('aria-label',input.placeholder);
    input.value=search;
    const tools=node('div',null,'ar-tools ar-filters');
    const unavailable=sources.sessions.error && !sources.sessions.data.length;
    const sort=select(t('Sort accounts by','מיון חשבונות לפי'),[
      ['last',t('Latest visit','ביקור אחרון')],['seconds',t('Most active time','זמן פעילות')],
      ['questions',t('Most answers','הכי הרבה תשובות')],['plays',t('Most rounds','הכי הרבה סבבים')],
      ['bestStreak',t('Best streak','שיא הרצף')],['name',t('Username','שם משתמש')]
    ],accountSort,v=>{accountSort=v;render();});
    const scope=select(t('Accounts','חשבונות'),[['all',t('All accounts','כל החשבונות')],
      ['active',t('With visits','עם ביקורים')],['idle',t('No visits','ללא ביקורים')]],activity,v=>{activity=v;render();});
    tools.append(input);
    if(!unavailable)tools.append(scope,sort);
    const results=node('div',null,'ar-roster');
    function render() {
      search=input.value;
      const term=search.trim().toLowerCase();
      const rows=report.accounts.filter(a=>(unavailable||activity==='all'||!!a.visits===(activity==='active')) && a.name.toLowerCase().includes(term));
      if(accountSort!=='last')rows.sort((a,b)=>accountSort==='name'?a.name.localeCompare(b.name,lang):(b[accountSort]||0)-(a[accountSort]||0));
      const head=[t('Username','שם משתמש'),t('Current grade','כיתה נוכחית'),t('Best streak','שיא הרצף')];
      if(!unavailable) head.push(t('Visits','ביקורים'),t('Last visit','ביקור אחרון'),t('Time','זמן'),t('Rounds','סבבים'),t('Answers','תשובות'));
      const label=node('p',number(rows.length)+t(' accounts · ',' חשבונות · ')+number(rows.filter(a=>a.visits).length)+t(' with visits in this period',' עם ביקורים בתקופה זו'));
      if(unavailable)label.textContent=number(rows.length)+t(' accounts',' חשבונות');
      label.setAttribute('role','status');
      results.replaceChildren(label,table(head,rows.map(a=>{
        const cells=[playerButton(a),gradeName(a.grade),a.bestStreak?'🔥 '+number(a.bestStreak):'—'];
        if(!unavailable)cells.push(number(a.visits||0),dateTime(a.last),duration(a.seconds||0),number(a.plays||0),number(a.questions||0));
        return cells;
      })));
    }
    input.oninput=render;
    render();
    card.append(tools,results);
    body.append(card);
    if(filter)body.append(node('p',t('Includes accounts currently in this grade and anyone who played in it during the period.','כולל חשבונות שבכיתה זו כעת וגם מי שתרגלו בה בתקופה שנבחרה.'),'ar-note'));
  }
  function accountView(body,a) {
    const head=node('section',null,'ar-section ar-profile');
    const back=button(originTab==='overview'?t('Overview','סקירה'):t('All accounts','כל החשבונות'),()=>{
      selectedUid=null;
      goTo(originTab);
      const previous=[...panel.querySelectorAll('.ar-person')].find(b=>b.accountId===a.uid);
      if(previous) {
        panel.scrollTop=originScroll;
        previous.focus({preventScroll:true});
        previous.scrollIntoView({block:'nearest'});
      }
    },'ar-link');
    back.prepend(icon(t('back','next')));
    const name=node('h3');
    name.tabIndex=-1;
    name.append(node('bdi',a.name));
    head.append(back,name);
    const details=[gradeName(a.grade)];
    if(a.bestStreak)details.push(t('Best streak','שיא הרצף')+' 🔥 '+number(a.bestStreak));
    if(a.created)details.push(t('Joined ','הצטרפות ')+new Date(a.created).toLocaleDateString(lang));
    head.append(node('p',details.join('  ·  ')));
    body.append(head);
    if(!a.visits) {
      if(!sources.sessions.error)head.append(node('p',t('No recorded visits for these filters.','אין ביקורים מתועדים בסינון הזה.'),'ar-empty'));
      return;
    }
    const stats=node('dl',null,'ar-stats');
    for(const [label,value] of [[t('Visits','ביקורים'),a.visits],[t('Sign-ins','התחברויות'),a.logins],
      [t('Active time','זמן פעילות'),duration(a.seconds)],[t('Rounds','סבבים'),a.plays],[t('Answers','תשובות'),a.questions]]) {
      const part=node('div');
      part.append(node('dt',label),node('dd',typeof value==='string'?value:number(value)));
      stats.append(part);
    }
    head.append(stats,node('small',t('Last sign-in in this period · ','התחברות אחרונה בתקופה זו · ')+dateTime(a.login)));
    const grid=node('div',null,'ar-grid');
    for(const [key,title,format] of [['games',t('Rounds by game','סבבים לפי משחק'),gameName],['topics',t('Answers by topic','תשובות לפי נושא'),topicName]]) {
      const sectionEl=section(title);
      sectionEl.classList.add(key==='games'?'ar-games':'ar-questions');
      const list=ranked(a[key]);
      sectionEl.append(bars(list.slice(0,4),format));
      if(list.length>4) {
        const all=node('details',null,'ar-help');
        all.append(node('summary',t('More','עוד')+' ('+number(list.length-4)+')'),bars(list.slice(4),format,list[0].total));
        sectionEl.append(all);
      }
      grid.append(sectionEl);
    }
    const visits=section(t('Visit history','היסטוריית ביקורים'));
    visits.append(table([t('Visit start','תחילת ביקור'),t('Grade at play','כיתה בפעילות'),t('Sign-in','התחברות'),t('Active time','זמן פעילות'),t('Rounds','סבבים'),t('Answers','תשובות')],
      a.sessions.map(s=>[dateTime(s.start),gradeName(s.grade),s.signIn?t('Yes','כן'):'—',duration(s.seconds),number(s.plays),number(s.questions)])));
    body.append(grid,visits);
  }
  function summary(saved) {
    return summarize(sources.sessions.data,sources.profiles.data,cutoff,filter,saved,includeOwner?undefined:ownerId);
  }
  function draw() {
    if(!panel)return;
    const root=panel.querySelector('.ar-body');
    root.replaceChildren();
    const fmtDate=d=>d.toLocaleDateString(lang,{day:'numeric',month:'short'});
    const interval=panel.querySelector('.ar-dates');
    const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
    interval.textContent=(days===1?'':fmtDate(new Date(cutoff))+' – ')+fmtDate(new Date())+'  ·  '+zone;
    const busy=Object.values(sources).some(s=>s.busy);
    const failed=Object.values(sources).some(s=>s.error);
    panel.querySelector('[data-reload]').disabled=busy;
    const status=panel.querySelector('.ar-status');
    status.dataset.state=busy?'loading':failed?'error':'ready';
    status.textContent=busy?t('Loading…','טוען…'):failed?t('Some data unavailable','חלק מהנתונים לא זמינים'):
      t('Updated ','עודכן ')+lastRead.toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    for(const el of panel.querySelectorAll('[data-tab]')) el.setAttribute('aria-pressed',String(tab===el.dataset.tab));
    root.setAttribute('aria-busy',String(busy));
    if(busy) {
      root.append(node('p',t('Loading activity…','טוען נתוני פעילות…'),'ar-note'));
      return;
    }
    for(const [name,s] of Object.entries(sources)) {
      if(s.error) {
        const msg=name==='sessions' && s.error==='permission-denied'
          ? t('Firestore denied access to visits. Check the owner account and activity rules, then refresh.','אין הרשאה לקרוא נתוני ביקורים ב־Firestore. בדקו את חשבון הבעלים ואת כללי הפעילות ורעננו.')
          : name==='sessions'?t('Could not load visits. Try refreshing.','טעינת הביקורים נכשלה. נסו לרענן.'):t('Could not load account profiles. Try refreshing.','טעינת הפרופילים נכשלה. נסו לרענן.');
        root.append(node('p',msg,'ar-warning'));
      }
      if(s.cursor) {
        const label=name==='sessions'?t('Showing partial results · Load older visits','תוצאות חלקיות · טעינת ביקורים קודמים'):t('Partial roster · Load more accounts','רשימה חלקית · טעינת עוד חשבונות');
        root.append(button(label,()=>load(name),'ar-more'));
      }
    }
    if(sources.sessions.error && !sources.sessions.data.length && tab==='games')return;
    if(sources.profiles.error && !sources.profiles.data.length && !sources.sessions.data.length && tab==='accounts')return;
    if(tab==='questions' && window.BrainAssets?.defer('practice',()=>{
      if(panel && tab==='questions')draw();
    }))return;
    report=summary(tab==='questions' && history);
    ({overview,games:gamesView,questions:questionsView,accounts:accountsView})[tab](root);
  }
  async function load(name) {
    const source=sources[name],ticket=revision;
    if(source.busy)return;
    source.busy=true;
    source.error='';
    draw();
    try {
      const result=await fetchPage(name,loadedFrom,source.cursor);
      if(ticket!==revision)return;
      source.data.push(...result.data);
      source.cursor=result.cursor;
      lastRead=new Date();
    } catch(e) {
      source.error=e.code || 'error';
    } finally {
      if(ticket===revision) {
        source.busy=false;
        if(!sources.sessions.busy && !sources.sessions.data.length && sources.sessions.error) history=true;
        draw();
      }
    }
  }
  function fromDate() {
    const day=new Date();
    day.setDate(day.getDate()-days+1);
    return day.setHours(0,0,0,0);
  }
  function refresh() {
    revision++;
    loadedFrom=cutoff=fromDate();
    sources={sessions:{data:[]},profiles:{data:[]}};
    load('sessions');
    load('profiles');
  }
  function close() {
    revision++;
    if(panel) {
      panel.close();
      panel.remove();
      document.title=previousTitle;
    }
    panel=sources=fetchPage=report=ownerId=null;
    selectedUid=null;search='';
  }
  function open(fetch,uid,onBack=close) {
    close();
    fetchPage=fetch;
    ownerId=uid;
    includeOwner=false;
    lang=document.documentElement.lang==='he'?'he':'en';
    tab='overview';days=7;filter=topic='';history=false;
    selectedUid=null;trendKey='accounts';byHour=false;accountSort='last';activity='all';gameSort='total';
    panel=node('dialog');
    panel.id='activityReport';
    panel.dir=t('ltr','rtl');
    panel.lang=lang;
    panel.setAttribute('data-no-translate','');
    panel.setAttribute('aria-labelledby','activityTitle');
    const frame=node('div',null,'ar-frame');
    const top=node('div',null,'ar-top');
    const exit=button('Brain Spark',onBack,'ar-back');
    exit.dir='ltr';
    const mark=node('img');
    mark.src='favicon.svg';
    mark.alt='';
    exit.setAttribute('aria-label',t('Back to BrainSpark','חזרה ל־BrainSpark'));
    if(lang==='he')exit.append(mark);
    else exit.prepend(mark);
    exit.prepend(icon(t('back','next')));
    const status=node('span',null,'ar-status');
    status.setAttribute('role','status');
    const reload=button(t('Refresh','רענון'),refresh);
    reload.prepend(icon('refresh'));
    reload.dataset.reload='';
    top.append(exit,status,reload);

    const header=node('div',null,'ar-head');
    const caption=node('div');
    const title=node('h2',t('Activity dashboard','לוח פעילות'));
    title.id='activityTitle';
    title.tabIndex=-1;
    title.autofocus=true;
    previousTitle=document.title;
    document.title=title.textContent+' · BrainSpark';
    const interval=node('small',null,'ar-dates');
    caption.append(title,interval);
    top.insertBefore(node('span',t('Owner only','לבעל האתר בלבד'),'ar-owner'),status);
    const tools=node('div',null,'ar-tools');
    const period=select(t('Period','תקופה'),[[1,t('Today','היום')],[7,t('Last 7 days','7 ימים אחרונים')],[30,t('Last 30 days','30 ימים אחרונים')]],days,v=>{
      days=Number(v);cutoff=fromDate();
      if(cutoff<loadedFrom)refresh();else draw();
    });
    const grade=select(t('Grade','כיתה'),[['',t('All grades','כל הכיתות')],...grades.map(g=>[g,gradeName(g)])],filter,g=>{filter=g;draw();});
    grade.dataset.grade='';
    const own=node('label',null,'ar-own');
    const check=node('input');
    check.type='checkbox';
    check.onchange=()=>{includeOwner=check.checked;draw();};
    own.append(check,node('span',t('Include my activity','כולל הפעילות שלי')));
    tools.append(period,grade,own);
    header.append(caption,tools);
    const nav=node('nav',null,'ar-nav');
    for (const [key,label] of Object.entries({overview:t('Overview','סקירה'),games:t('Games','משחקים'),questions:t('Questions','תרגילים'),accounts:t('Accounts','חשבונות')})) {
      const b=button(label,()=>{selectedUid=null;goTo(key);});
      b.prepend(icon(key));
      b.dataset.tab=key;
      nav.append(b);
    }
    const main=node('div',null,'ar-body');
    frame.append(top,header,nav,main);
    panel.append(frame);
    panel.oncancel=event=>{event.preventDefault();onBack();};
    document.body.append(panel);
    panel.showModal();
    refresh();
  }
  return {open,close,profile,summarize};
})();
