uiTranslations.set('נתוני פעילות',['Activity','Активность','النشاط','Activité','Активність']);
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
  function summarize(sessions,accounts,since,grade='',history=false) {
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
    const roster=new Map(accounts.map(a=>[a.uid,a]));
    const latest=new Map();
    for(const s of sessions) {
      const start=time(s.started),g=safeGrade(s.grade),uid=s.uid;
      if (start<since || !uid) continue;
      if (!latest.has(uid) || latest.get(uid).start<start) latest.set(uid,{start,g});
      if(!selected(g)) continue;
      const date=new Date(start);
      data.hours[date.getHours()]++;
      const day=date.setHours(0,0,0,0);
      data.days.set(day,(data.days.get(day)||0)+1);
      const person=bucket(data.people,uid);
      person.last=Math.max(person.last||0,start);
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
    if(history) for(const a of accounts) for(const h of a.history) {
      if(h.ts>=since && selected(h.grade)) questions(a.uid,h.grade,h.cat,h.key,1);
    }
    // Account grade is the current profile value. Session breakdowns use grade at play time.
    for(const [uid,{g}] of latest) if(!roster.has(uid)) roster.set(uid,{uid,grade:g,name:'—'});
    data.accounts=[];
    for(const a of roster.values()) {
      const g=latest.get(a.uid)?.g==='parent' ? 'parent' : a.grade;
      if(selected(g)) data.accounts.push({name:a.name,grade:g,...data.people.get(a.uid)});
    }
    data.accounts.sort((a,b)=>(b.last||0)-(a.last||0) || a.name.localeCompare(b.name));
    return data;
  }

  let panel,fetchPage,lang,tab,filter,days,cutoff,history,topic,search,report,loadedFrom;
  let sources,revision=0;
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
    return Math.floor(mins/60)+t('h ',' ש׳ ')+(mins%60 || 0)+t('m',' דק׳');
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
    for (const h of head) header.append(node('th',h));
    const body=el.createTBody();
    for(const row of rows) {
      const tr=body.insertRow();
      for(const value of row) {
        const td=tr.insertCell();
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
  function chart(title,values,labels,unit=t('visits','ביקורים')) {
    const card=section(title);
    const graph=node('div',null,'ar-chart');
    graph.dir='ltr';
    const max=Math.max(1,...values);
    const info=node('p');
    const show=i=>{info.textContent=labels[i]+' · '+number(values[i])+' '+unit;};
    show(values.indexOf(Math.max(...values)));
    values.forEach((value,i)=>{
      const col=button('',()=>show(i));
      col.onpointerenter=col.onfocus=()=>show(i);
      col.setAttribute('aria-label',labels[i]+' · '+value);
      const bar=node('span');
      bar.style.height=(value*100/max)+'%';
      col.append(bar);
      if(i%(values.length>10?Math.ceil(values.length/6):1)===0) col.append(node('small',labels[i].split(':')[0]));
      graph.append(col);
    });
    card.append(info,graph);
    return card;
  }
  function overview(body) {
    const metrics=node('div',null,'ar-metrics');
    const r=report;
    if (!r.visits && sources.profiles.data.length && (!sources.sessions.busy || sources.sessions.error)) {
      const saved=summarize([],sources.profiles.data,cutoff,filter,true);
      const overview=section(t('Accounts by current grade','חשבונות לפי כיתה נוכחית'));
      const distribution=new Map();
      for(const a of r.accounts)bucket(distribution,a.grade).total++;
      overview.append(bars(ranked(distribution),gradeName));
      const snapshot=section(t('Saved practice in this period','תרגול שמור בתקופה זו'));
      snapshot.append(bars(ranked(saved.topics).slice(0,6),topicName));
      const grid=node('div',null,'ar-grid');
      grid.append(overview,snapshot);
      body.append(node('p',t('No visits recorded in this period. The overview below uses existing accounts and up to 200 saved exercises per account.','אין ביקורים מתועדים בתקופה זו. הסקירה מבוססת על החשבונות הקיימים ועד 200 תרגילים שמורים לכל חשבון.'),'ar-note'),grid);
      return;
    }
    const cards=[
      [t('Active accounts','חשבונות פעילים'),number(r.users.size),number(r.newUsers.size)+t(' new · ',' חדשים · ')+number(r.users.size-r.newUsers.size)+t(' returning',' חוזרים')],
      [t('Visits','ביקורים'),number(r.visits),number(r.logins)+t(' sign-ins',' כניסות לחשבון')],
      [t('Active time','זמן פעילות'),duration(r.seconds),t('Avg. ','ממוצע ')+duration(r.seconds/(r.visits||1))],
      [t('Questions answered','תרגילים שנענו'),number(r.questions),number(r.plays)+t(' game starts',' התחלות משחק')]
    ];
    for (const [title,value,detail] of cards) {
      const metric=node('div');
      metric.append(node('span',title),node('strong',value),node('small',detail));
      metrics.append(metric);
    }
    body.append(metrics);
    if (!r.visits) {
      body.append(node('p',t('No recorded visits in this period. Check Questions for saved practice or Accounts for grades.','אין ביקורים מתועדים בתקופה זו. אפשר לראות תרגול שמור בתרגילים ואת הכיתות בחשבונות.'),'ar-note'));
      return;
    }
    const grid=node('div',null,'ar-grid');
    const dates=Array.from({length:days},(_,i)=>{const d=new Date(cutoff);d.setDate(d.getDate()+i);return d;});
    if(days>1) grid.append(chart(t('Daily visits','ביקורים לפי יום'),dates.map(d=>r.days.get(+d)||0),
      dates.map(d=>days===7?d.toLocaleString(lang,{weekday:'short'}):(d.getMonth()+1)+'/'+d.getDate())));
    const ticks=r.hours.map((_,i)=>String(i).padStart(2,'0')+':00');
    function hourly(login) {
      const card=chart(t('By hour','לפי שעה'),login?r.signInHours:r.hours,ticks,
        login?t('sign-ins','כניסות'):t('visits','ביקורים'));
      const toggle=button(login?t('Sign-ins','התחברויות'):t('Visits','ביקורים'),()=>{
        const next=hourly(!login);
        card.replaceWith(next);
        next.querySelector('.ar-hours').focus();
      },'ar-hours');
      toggle.setAttribute('aria-label',t('Switch between visits and sign-ins','החלפה בין ביקורים להתחברויות'));
      toggle.prepend('⇄ ');
      card.prepend(toggle);
      return card;
    }
    grid.append(hourly(false));
    const gamesCard=section(t('Top games by starts','משחקים מובילים לפי התחלות'));
    gamesCard.append(bars(ranked(r.games).slice(0,4),gameName));
    const topicsCard=section(t('Most practiced topics','הנושאים המתורגלים ביותר'));
    topicsCard.append(bars(ranked(r.topics).slice(0,4),topicName));
    grid.append(gamesCard,topicsCard);
    body.append(grid);
    const byGrade=section(t('By grade','לפי כיתה'));
    byGrade.append(table([t('Grade','כיתה'),t('Active','פעילים'),t('Time','זמן'),t('Questions','תרגילים'),t('Top game','משחק מוביל'),t('Top topic','נושא מוביל')],
      grades.filter(g=>r.grades.has(g)).map(g=>{
        const row=r.grades.get(g);
        return [gradeName(g),number(row.users.size),duration(row.seconds),number(row.questions),row.games.size?gameName(ranked(row.games)[0].key):'—',row.topics.size?topicName(ranked(row.topics)[0].key):'—'];
      })));
    body.append(byGrade,node('p',t('Visits include page reloads and returns after 30 minutes away. Sign-ins count successful logins and registrations. Active time pauses in hidden tabs and after 90 seconds idle. Visits are grouped by start time and grade at play.','ביקורים כוללים טעינות דף וחזרה אחרי חצי שעה. כניסות כוללות התחברות והרשמה. הזמן נעצר בלשונית מוסתרת או אחרי 90 שניות ללא פעילות. הנתונים מקובצים לפי תחילת הביקור והכיתה בזמן הפעילות.'),'ar-note'));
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
    const card=section(t('Accounts and current grades','חשבונות וכיתות נוכחיות'));
    const input=node('input');
    input.type='search';
    input.placeholder=t('Find username','חיפוש לפי שם משתמש');
    input.setAttribute('aria-label',input.placeholder);
    input.value=search;
    const results=node('div');
    function render() {
      search=input.value;
      const rows=report.accounts.filter(a=>a.name.toLowerCase().includes(search.trim().toLowerCase()));
      results.replaceChildren(node('p',number(rows.length)+t(' accounts · Activity in the selected period',' חשבונות · פעילות בתקופה שנבחרה')),
        table([t('Username','שם משתמש'),t('Grade','כיתה'),t('Visits','ביקורים'),t('Last visit','ביקור אחרון'),t('Last sign-in','התחברות אחרונה'),t('Time','זמן')],
        rows.map(a=>[node('bdi',a.name),gradeName(a.grade),number(a.total||0),dateTime(a.last),dateTime(a.login),duration(a.seconds||0)])));
    }
    input.oninput=render;
    render();
    card.append(input,results);
    body.append(card);
  }

  function draw() {
    if(!panel) return;
    const root=panel.querySelector('.ar-body');
    root.replaceChildren();
    const busy=Object.values(sources).some(s=>s.busy);
    panel.querySelector('[data-reload]').disabled=busy;
    for(const el of panel.querySelectorAll('[data-tab]')) el.setAttribute('aria-pressed',String(tab===el.dataset.tab));
    if(busy) root.append(node('p',t('Loading activity…','טוען נתוני פעילות…'),'ar-note'));
    for(const [name,s] of Object.entries(sources)) {
      if(s.error) {
        const msg=name==='sessions' && s.error==='permission-denied'
          ? t('Activity is waiting for the Firestore rules. Saved practice and current grades are available from existing profiles.','איסוף הפעילות ממתין לפרסום כללי Firestore. אפשר לראות את התרגול השמור ואת הכיתות מהפרופילים הקיימים.')
          : name==='sessions'?t('Visit data unavailable. Try refreshing.','נתוני ביקורים לא זמינים. נסו לרענן.'):t('Account list unavailable. Try refreshing.','רשימת החשבונות לא זמינה. נסו לרענן.');
        root.append(node('p',msg,'ar-warning'));
      }
      if(s.cursor && !busy) {
        const label=name==='sessions'?t('Partial results · Load older visits','תוצאות חלקיות · טעינת ביקורים קודמים'):t('Partial roster · Load more accounts','רשימה חלקית · טעינת עוד חשבונות');
        root.append(button(label,()=>load(name),'ar-more'));
      }
    }
    if(busy && !sources.sessions.data.length && !sources.profiles.data.length)return;
    report=summarize(sources.sessions.data,sources.profiles.data,cutoff,filter,tab==='questions' && history);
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
    history=false;
    sources={sessions:{data:[]},profiles:{data:[]}};
    load('sessions');
    load('profiles');
  }
  function close() {
    revision++;
    panel?.close();
    panel?.remove();
    panel=sources=fetchPage=report=null;
    search='';
  }
  function open(fetch) {
    close();
    fetchPage=fetch;
    lang=document.documentElement.lang==='he'?'he':'en';
    tab='overview';days=7;filter=topic='';history=false;
    panel=node('dialog');
    panel.id='activityReport';
    panel.dir=t('ltr','rtl');
    panel.lang=lang;
    panel.setAttribute('data-no-translate','');
    panel.setAttribute('aria-labelledby','activityTitle');
    const header=node('div',null,'ar-head');
    const caption=node('div');
    const title=node('h2',t('Activity','נתוני פעילות'));
    title.id='activityTitle';
    caption.append(title,node('small',t('Private · ','פרטי · ')+Intl.DateTimeFormat().resolvedOptions().timeZone));
    const exit=button('×',close,'ar-close');
    exit.setAttribute('aria-label',t('Close','סגירה'));
    header.append(caption,exit);
    const tools=node('div',null,'ar-tools');
    const reload=button('↻ '+t('Refresh','רענון'),refresh);
    reload.dataset.reload='';
    const period=select(t('Period','תקופה'),[[1,t('Today','היום')],[7,t('Last 7 days','7 ימים אחרונים')],[30,t('Last 30 days','30 ימים אחרונים')]],days,v=>{
      days=Number(v);cutoff=fromDate();
      if(cutoff<loadedFrom)refresh();else draw();
    });
    tools.append(period,select(t('Grade','כיתה'),[['',t('All grades','כל הכיתות')],...grades.map(g=>[g,gradeName(g)])],filter,g=>{filter=g;draw();}),reload);
    const nav=node('div',null,'ar-nav');
    for (const [key,label] of Object.entries({overview:t('Overview','סקירה'),games:t('Games','משחקים'),questions:t('Questions','תרגילים'),accounts:t('Accounts','חשבונות')})) {
      const b=button(label,()=>{tab=key;draw();});
      b.dataset.tab=key;
      nav.append(b);
    }
    const main=node('div',null,'ar-body');
    main.setAttribute('aria-live','polite');
    panel.append(header,tools,nav,main);
    panel.oncancel=event=>{event.preventDefault();close();};
    document.body.append(panel);
    panel.showModal();
    refresh();
  }
  return {open,close,profile,summarize};
})();
