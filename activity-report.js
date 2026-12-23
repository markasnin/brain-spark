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
  const time = x => x?.toMillis?.() ?? (Number.isFinite(x) ? x : 0);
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
    return {uid,name:name.slice(0,120),grade:safeGrade(d.grade),created:time(d.createdAt),history};
  }
  function bucket(map,key) {
    if(!map.has(key)) map.set(key,{key,users:new Set(),total:0,finishes:0,seconds:0});
    return map.get(key);
  }
  const ranked = map => [...map.values()].sort((a,b)=>b.total-a.total || b.users.size-a.users.size || b.seconds-a.seconds);
  const blank = ()=>({users:new Set(),games:new Map(),topics:new Map(),visits:0,seconds:0,questions:0});
  function summarize(sessions,accounts,since,grade='',history=false,excludeUid) {
    const data = {...blank(),grades:new Map(),people:new Map(),skills:new Map(),newUsers:new Set(),
      hours:Array(24).fill(0),signInHours:Array(24).fill(0),days:new Map(),logins:0,plays:0};
    const selected = g=>!grade || g===grade;
    function group(g) {
      if(!data.grades.has(g)) data.grades.set(g,blank());
      return data.grades.get(g);
    }
    function questions(uid,g,cat,key,n) {
      if (!n || !topics.has(cat) || !/^[אבגדהוזa-zA-Z0-9:_-]{1,90}$/.test(key)) return;
      for(const target of [data,group(g)]) {
        target.questions+=n;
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
      if (start<since || !uid || uid===excludeUid) continue;
      if (!latest.has(uid) || latest.get(uid).start<start) latest.set(uid,{start,g});
      if(!selected(g)) continue;
      const date=new Date(start);
      data.hours[date.getHours()]++;
      const day=date.setHours(0,0,0,0);
      data.days.set(day,(data.days.get(day)||0)+1);
      const person=bucket(data.people,uid);
      person.last=Math.max(person.last||0,start);
      (person.playedGrades ??= new Set()).add(g);
      person.total++;
      person.seconds+=count(s.activeSeconds);
      if(s.signIn===true) {
        data.logins++;
        data.signInHours[new Date(start).getHours()]++;
        person.login=Math.max(person.login||0,start);
      }
      if(s.isNew===true || roster.get(uid)?.created>=since) data.newUsers.add(uid);
      for(const target of [data,group(g)]) {
        target.visits++;
        target.users.add(uid);
        target.seconds+=count(s.activeSeconds);
      }
      let stats;
      try { stats=JSON.parse(s.stats); } catch { continue; }
      for(const game of games) {
        const values=stats?.games?.[game];
        if(!values || !(count(values.starts)||count(values.finishes)||count(values.seconds))) continue;
        data.plays+=count(values.starts);
        for(const target of [data,group(g)]) {
          const row=bucket(target.games,game);
          row.users.add(uid);
          row.total+=count(values.starts);
          row.finishes+=count(values.finishes);
          row.seconds+=Math.min(count(values.seconds),count(s.activeSeconds));
        }
      }
      if(!history) for(const [cat,keys] of Object.entries(stats?.questions||{})) {
        if(!topics.has(cat)) continue;
        for(const [key,n] of Object.entries(keys||{})) questions(uid,g,cat,key,count(n));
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
      if(selected(g) || person) data.accounts.push({name:a.name,grade:g,...person});
    }
    data.accounts.sort((a,b)=>(b.last||0)-(a.last||0) || a.name.localeCompare(b.name));
    return data;
  }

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
  const dateTime=x=>x?new Date(x).toLocaleString(lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'—';
  const catalog=new Map();
  function skillName(item) {
    const {grade:g,cat,skill:key}=item;
    const id=g+'.'+cat;
    if (!catalog.has(id)) {
      const available=worksheetGrades[g]?.[cat] || curriculum[g]?.[cat];
      const list=available ? practiceChoices(g,cat).filter(c=>c.make) : [];
      catalog.set(id,list);
    }
    const list=catalog.get(id);
    const k=key.split(':').pop();
    const c=/^pick[0-9]+$/.test(k) ? list[Number(k.slice(4))] : list.find(c=>c.key===k);
    if(c) {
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
  function bars(list,label) {
    const body=node('div',null,'ar-list');
    if(!list.length) body.append(node('p',t('No activity yet.','עוד אין פעילות.')));
    for(const row of list) {
      const line=node('div');
      const bar=node('progress');
      bar.max=list[0].total || 1;
      bar.value=row.total;
      bar.setAttribute('aria-hidden','true');
      line.append(node('span',label(row.key)),node('b',number(row.total)),bar);
      body.append(line);
    }
    return body;
  }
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
  }
  function link(label,key) {
    const el=button(label,()=>goTo(key),'ar-link');
    el.append(icon(t('next','back')));
    return el;
  }
  function chart(title,values,labels,unit) {
    const card=section(title);
    const graph=node('div',null,'ar-chart');
    graph.dir='ltr';
    const max=Math.max(...values);
    const info=node('p',null,'ar-peak');
    function show(i,peak=false) {
      info.textContent=(peak?t('Peak · ','שיא · '):'')+labels[i]+' · '+number(values[i])+' '+unit;
      for(const [index,col] of [...graph.children].entries()) col.classList.toggle('chosen',index===i);
    }
    values.forEach((value,i)=>{
      const col=button('',()=>show(i));
      col.onpointerenter=col.onfocus=()=>show(i);
      col.setAttribute('aria-label',labels[i]+' · '+value+' '+unit);
      const bar=node('span');
      bar.style.height=(value*100/(max||1))+'%';
      if(values.length===7)bar.append(node('b',number(value)));
      col.append(bar);
      if(i%(values.length>10?Math.ceil(values.length/6):1)===0) col.append(node('small',labels[i].split(':')[0]));
      graph.append(col);
    });
    if(max)show(values.indexOf(max),true);
    else info.textContent=t('No entries for this period.','אין נתונים בתקופה זו.');
    card.append(info,graph);
    return card;
  }
  function summaryCards(body) {
    const metrics=node('div',null,'ar-metrics');
    const r=report;
    const cards=[
      ['accounts',t('Active accounts','חשבונות פעילים'),number(r.users.size),number(r.newUsers.size)+t(' new · ',' חדשים · ')+number(r.users.size-r.newUsers.size)+t(' returning',' חוזרים')],
      ['visits',t('Visits','ביקורים'),number(r.visits),number(r.logins)+t(' sign-ins',' התחברויות')],
      ['time',t('Active time','זמן פעילות'),duration(r.seconds),t('Avg. ','ממוצע ')+duration(r.seconds/(r.visits||1))+t(' per visit',' לביקור')],
      ['games',t('Rounds started','סבבים שהתחילו'),number(r.plays),number([...r.games.values()].reduce((n,v)=>n+v.finishes,0))+t(' completed',' הושלמו')],
      ['questions',t('Questions answered','תרגילים שנענו'),number(r.questions),number(r.topics.size)+t(' topics',' נושאים')]
    ];
    for (const [key,title,value,detail] of cards) {
      const metric=node('div',null,'ar-'+key);
      const label=node('span',title);
      label.prepend(icon(key));
      metric.append(label,node('strong',value),node('small',detail));
      metrics.append(metric);
    }
    body.append(metrics);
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
    summaryCards(body);
    if(!r.visits) {
      const onlyMe=!includeOwner && sources.sessions.data.some(s=>s.uid===ownerId && time(s.started)>=cutoff && (!filter||filter===s.grade));
      body.append(node('p',onlyMe?
        t('Only your account has recorded visits here. Select “Include my activity” to see them.','רק לחשבון שלך יש ביקורים בסינון הזה. אפשר לסמן ״כולל הפעילות שלי״ כדי להציג אותם.'):
        t('No visits for these dates and grade. Try a longer period or another grade.','אין ביקורים לתאריכים ולכיתה שנבחרו. נסו תקופה ארוכה יותר או כיתה אחרת.'),'ar-empty'));
      emptyOverview(body);
      return;
    }
    const grid=node('div',null,'ar-grid');
    const dates=Array.from({length:days},(_,i)=>{const d=new Date(cutoff);d.setDate(d.getDate()+i);return d;});
    const visits=t('visits','ביקורים');
    if(days>1) grid.append(chart(t('Daily visits','ביקורים לפי יום'),dates.map(d=>r.days.get(+d)||0),
      dates.map(d=>days===7?d.toLocaleString(lang,{weekday:'short'}):d.toLocaleDateString(lang,{month:'numeric',day:'numeric'})),visits));
    const ticks=r.hours.map((_,i)=>String(i).padStart(2,'0')+':00');
    function hourly(login) {
      const card=chart(t('By hour','לפי שעה'),login?r.signInHours:r.hours,ticks,
        login?t('sign-ins','התחברויות'):visits);
      const switcher=node('div',null,'ar-switch');
      for(const [value,label] of [[false,t('Visits','ביקורים')],[true,t('Sign-ins','התחברויות')]]) {
        const toggle=button(label,()=>{
          if (login===value)return;
          const next=hourly(value);
          card.replaceWith(next);
          next.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        });
        toggle.setAttribute('aria-pressed',String(login===value));
        switcher.append(toggle);
      }
      card.prepend(switcher);
      return card;
    }
    const hours=hourly(false);
    if(days===1)hours.classList.add('ar-wide');
    grid.append(hours);
    const gamesCard=section(t('Top games by starts','משחקים מובילים לפי התחלות'));
    gamesCard.classList.add('ar-games');
    gamesCard.append(bars(ranked(r.games).slice(0,4),gameName),link(t('All games','לכל המשחקים'),'games'));
    const topicsCard=section(t('Most practiced topics','הנושאים המתורגלים ביותר'));
    topicsCard.classList.add('ar-questions');
    topicsCard.append(bars(ranked(r.topics).slice(0,4),topicName),link(t('Question types','לסוגי התרגילים'),'questions'));
    grid.append(gamesCard,topicsCard);
    body.append(grid);
    const byGrade=section(t('Activity by grade','פעילות לפי כיתה'));
    byGrade.append(table([t('Grade','כיתה'),t('Active accounts','חשבונות פעילים'),t('Time','זמן'),t('Questions','תרגילים'),t('Top game','משחק מוביל'),t('Top topic','נושא מוביל')],
      grades.filter(g=>r.grades.has(g)).map(g=>{
        const row=r.grades.get(g);
        const grade=button(gradeName(g),()=>{
          filter=g;
          panel.querySelector('[data-grade]').value=g;
          goTo('overview');
        },'ar-link');
        return [grade,number(row.users.size),duration(row.seconds),number(row.questions),row.games.size?gameName(ranked(row.games)[0].key):'—',row.topics.size?topicName(ranked(row.topics)[0].key):'—'];
      })));
    const help=node('details',null,'ar-help');
    help.append(node('summary',t('How visits and time are counted','איך נספרים ביקורים וזמן פעילות?')),
      node('p',t('Visits include reloads and returns after 30 minutes away. Sign-ins include successful logins and registrations. Time pauses in hidden tabs and after 90 seconds idle. Visits are grouped by their start time and grade at play.','ביקורים כוללים טעינות דף וחזרה אחרי חצי שעה. התחברויות כוללות גם הרשמה. הזמן נעצר בלשונית מוסתרת או אחרי 90 שניות ללא פעילות. הנתונים מקובצים לפי תחילת הביקור והכיתה בזמן הפעילות.')));
    body.append(byGrade,help);
  }
  function gamesView(body) {
    const card=section(t('Most played games','המשחקים הפופולריים ביותר'));
    card.append(table([t('Game','משחק'),t('Starts','התחלות'),t('Players','שחקנים'),t('Completed','הושלמו'),t('Active time','זמן פעילות')],
      ranked(report.games).map(row=>[gameName(row.key),number(row.total),number(row.users.size),number(row.finishes),duration(row.seconds)])));
    body.append(card,node('p',t('Each played stage counts as a round. A preview alone does not count. Classic rounds are grouped with the same game.','כל שלב ששוחק נספר כסבב. תצוגה מקדימה לא נספרת. סבבים קלאסיים נכללים באותו משחק.'),'ar-note'));
  }
  function questionsView(body) {
    const options=node('div',null,'ar-tools');
    const labels=ranked(report.topics).map(r=>[r.key,topicName(r.key)]);
    if(!report.topics.has(topic)) topic='';
    options.append(select(t('Question source','מקור התרגילים'),[['new',t('Tracked answers','מענה מתועד')],['saved',t('Saved practice history','היסטוריית תרגול שמורה')]],history?'saved':'new',v=>{
      history=v==='saved';draw();
    }),select(t('Topic','נושא'),[['',t('All topics','כל הנושאים')],...labels],topic,v=>{topic=v;draw();}));
    body.append(options,node('p',history?t('Separate snapshot of up to 200 saved practice records per account. May include repeats. These counts are never added to tracked visits.','תצוגה נפרדת של עד 200 תרגילים שמורים לחשבון, כולל חזרות. נתונים אלה לא מתווספים לביקורים.'):t('First answer per exercise, grouped by skill. Retries on the same question are excluded.','מענה ראשון לכל תרגיל, לפי מיומנות. ניסיונות חוזרים באותו תרגיל לא נספרים.'),'ar-note'));
    const totals=ranked(report.topics).filter(r=>!topic||r.key===topic);
    if(totals.length) {
      const most=section(t('Questions by topic','תרגילים לפי נושא'));
      most.append(bars(totals,topicName));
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
    const card=section(t('Accounts and grades','חשבונות וכיתות'));
    const input=node('input');
    input.type='search';
    input.placeholder=t('Find username','חיפוש לפי שם משתמש');
    input.setAttribute('aria-label',input.placeholder);
    input.value=search;
    const results=node('div');
    function render() {
      search=input.value;
      const rows=report.accounts.filter(a=>a.name.toLowerCase().includes(search.trim().toLowerCase()));
      const unavailable=sources.sessions.error && !sources.sessions.data.length;
      const head=[t('Username','שם משתמש'),t('Current grade','כיתה נוכחית')];
      if(!unavailable) head.push(t('Grade at play','כיתה בפעילות'),t('Visits','ביקורים'),t('Last visit','ביקור אחרון'),t('Last sign-in','התחברות אחרונה'),t('Time','זמן'));
      results.replaceChildren(node('p',number(rows.length)+t(' accounts · Activity in the selected period',' חשבונות · פעילות בתקופה שנבחרה')),
        table(head,rows.map(a=>{
          const cells=[node('bdi',a.name),gradeName(a.grade)];
          if(!unavailable) cells.push(a.playedGrades?[...a.playedGrades].map(gradeName).join(', '):'—',
            number(a.total||0),dateTime(a.last),dateTime(a.login),duration(a.seconds||0));
          return cells;
        })));
    }
    input.oninput=render;
    render();
    card.append(input,results);
    body.append(card);
    if(filter)body.append(node('p',t('Includes accounts currently in this grade and anyone who played in it during the period.','כולל חשבונות שבכיתה זו כעת וגם מי שתרגלו בה בתקופה שנבחרה.'),'ar-note'));
  }

  function summary(saved) {
    return summarize(sources.sessions.data,sources.profiles.data,cutoff,filter,saved,includeOwner?undefined:ownerId);
  }
  function draw() {
    if(!panel)return;
    const root=panel.querySelector('.ar-body');
    root.replaceChildren();
    const busy=Object.values(sources).some(s=>s.busy);
    const failed=Object.values(sources).some(s=>s.error);
    panel.querySelector('[data-reload]').disabled=busy;
    const status=panel.querySelector('.ar-status');
    status.dataset.state=busy?'loading':failed?'error':'ready';
    status.textContent=busy?t('Loading…','טוען…'):failed?t('Some data unavailable','חלק מהנתונים לא זמינים'):
      t('Updated ','עודכן ')+lastRead.toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    for(const el of panel.querySelectorAll('[data-tab]')) el.setAttribute('aria-pressed',String(tab===el.dataset.tab));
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
    if(sources.profiles.error && !sources.profiles.data.length && tab==='accounts')return;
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
        if(!sources.sessions.busy && !sources.sessions.data.length) history=true;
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
    search='';
  }
  function open(fetch,uid,onBack=close) {
    close();
    fetchPage=fetch;
    ownerId=uid;
    includeOwner=false;
    lang=document.documentElement.lang==='he'?'he':'en';
    tab='overview';days=7;filter=topic='';history=false;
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
    exit.append(mark);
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
    previousTitle=document.title;
    document.title=title.textContent+' · BrainSpark';
    const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
    caption.append(title,node('small',t('Owner only · ','לבעל האתר בלבד · ')+zone));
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
    const nav=node('div',null,'ar-nav');
    for (const [key,label] of Object.entries({overview:t('Overview','סקירה'),games:t('Games','משחקים'),questions:t('Questions','תרגילים'),accounts:t('Accounts','חשבונות')})) {
      const b=button(label,()=>goTo(key));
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
