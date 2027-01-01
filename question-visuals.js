/* Shared presentation for practice, exams and minigames. */
const measurementUnits = [
  ['cm','ס"מ','см','سم','cm','см'],
  ['mm','מ"מ','мм','مم','mm','мм'],
  ['km','ק"מ','км','كم','km','км'],
  ['m','מ׳','м','م','m','м'],
  ['h','שעות','ч','ساعات','h','год'],
  ['min','דקות','мин','دقائق','min','хв'],
  ['kg','ק"ג','кг','كغ','kg','кг'],
  ['g','גרם','г','غ','g','г'],
  ['ml','מ"ל','мл','مل','mL','мл'],
  ['L','ליטר','л','لتر','L','л'],
  ['cm²','סמ"ר','см²','سم²','cm²','см²'],
  ['cm³','סמ"ק','см³','سم³','cm³','см³'],
  ['m²','מ"ר','м²','م²','m²','м²'],
  ['m³','מ"ק','м³','م³','m³','м³'],
];
const unitLookup=new Map();
for(const row of measurementUnits){
  for(const unit of row) unitLookup.set(unit.toLowerCase(),row);
}
for(const [alias,key] of Object.entries({
  'ס"מ²':'cm²','ס"מ³':'cm³',"מ'":'m','מ״ל':'ml','ק״ג':'kg'
})) unitLookup.set(alias.replaceAll('״','"'),unitLookup.get(key));
const unitTokens=[...unitLookup.keys()].sort((a,b)=>b.length-a.length).join('|');
const unitPattern=new RegExp('(?<![\\p{L}])(?:'+unitTokens.replaceAll('"','["״“”]')+')(?![\\p{L}²³])','giu');

function localizeMeasurementUnits(text,language) {
  const index=['en','he','ru','ar','fr','uk'].indexOf(language);
  if(index<0)return text;
  return text.replace(unitPattern,(token,offset)=>{
    // A single Latin letter can also name a point or an L-shaped polygon.
    if (/^[mgl]$/i.test(token) && !/[\d▲□_)]\s*$/.test(text.slice(0,offset))) return token;
    return unitLookup.get(token.replace(/[״“”]/g,'"').toLowerCase())?.[index]||token;
  });
}
const explicitUnknown = /[□■▲]|__+|[🔺🔵⬜].*?=|\?(?=\s*[/⁄=+×÷−-])|(?<=[/⁄])\?/u;

function usesTriangle(q) {
  if(q.variantKey?.includes(':lab-'))return false;
  if(q.workedCheck || q.visual?.kind==='worksheetPair') return false;
  if(q.cat==='unknown'||q.diagramUnknown) return true;
  if(!'אבגדהו'.includes(q.grade||window.GRADE_CONFIG?.gradeId||'!')) return false;
  if (['algebra','equations','transforms','coordinates','pythagoras'].includes(q.cat)) return false;
  return explicitUnknown.test(q.text) || /\bx\b.*?=/u.test(q.text);
}

function triangleText(text,source) {
  // Some older equations supply a second shape as a known quantity.
  const shapes=[...new Set(source.match(/🔺|🔵|⬜/gu)||[])];
  if(shapes.length>1){
    const target=source.match(/כמה (?:שווה )?(🔺|🔵|⬜)/u)?.[1];
    for(const shape of shapes.filter(s=>s!==target)){
      const assignment=new RegExp('(^|[.。؛]\\s*)'+shape+'\\s*=\\s*(\\d+)\\s*(?=[.。؛]|$)','u');
      const given=source.match(assignment);
      if(given) {
        text=text.replace(new RegExp(assignment.source+'[.。؛]?\\s*','u'),'$1').replaceAll(shape,given[2]);
      }
      else {
        const ratio=source.match(/(🔺|🔵|⬜):(🔺|🔵|⬜)\s*=\s*(\d+):(\d+)/u);
        const total=source.match(/(?:🔺|🔵|⬜)\s*\+\s*(?:🔺|🔵|⬜)\s*=\s*(\d+)/u);
        if(ratio && total){
          const share=shape===ratio[1]?Number(ratio[3]):Number(ratio[4]);
          text=text.replaceAll(shape,String(Number(total[1])*share/(Number(ratio[3])+Number(ratio[4]))));
        } else {
          const factor=source.match(new RegExp(shape+'\\s*=\\s*(\\d+)×'+target,'u'));
          if(factor) text=text.replaceAll(shape,'('+factor[1]+'×▲)');
        }
      }
    }
  }
  return text.replace(/\bx\b|□|__+|[■●]|🔺|🔵|⬜\uFE0F?|\?(?=\s*[/⁄=+×÷−-])|(?<=[/⁄])\?/gu,'▲');
}

// Split exercises before adding math markup. A bullet between calculations
// separates tasks, while bullets between plain values belong to a single list.
function exerciseLines(line,nested){
  const math=line.replace(/[\u2066\u2069]/g,'').trim();
  const numbered=math.match(/^\(1\)\s+(.+?)\s+\(2\)\s+(.+)$/u);
  if(numbered)return numbered.slice(1).map((part,i)=>nested?'('+(i+1)+')  '+part:part);
  const terms=math.split(/\s+[•·]\s+/u);
  if(terms.length>1){
    const calculation=/(?:[\d)□▲]\s*[+−×÷=-]|^\d+\/\d+$)/u;
    return terms.every(t=>calculation.test(t))?terms:[];
  }
  // Related multiplication and division facts share a line in older questions.
  const facts=math.split(/\s{3,}/);
  if(facts.length>1 && facts.every(f=>f.includes('=')))return facts;
  return [math];
}

function exerciseLayout(text,q,language){
  const dir=supportedLanguages[language];
  const formula=value=>'<bdi class="exercise-math" dir="ltr">'+formatMathTokens(value)+'</bdi>';
  const row=(html,index)=>'<span class="exercise-row" role="listitem">'+
    (index==null?'':'<span class="exercise-index">'+(index+1)+'</span> ')+
    '<span class="exercise-content">'+html+'</span></span>';
  const list=rows=>'<span class="exercise-list" role="list" dir="'+dir+'">'+rows.join(' ')+'</span>';
  const copy=value=>'<span class="exercise-copy">'+formatQuestionMath(value)+'</span>';
  // The generators use isolated math after a newline or a colon. Story
  // quantities, units, and negative signs within sentences must stay together.
  function parts(source,nested=false){
    const items=[];
    for(const line of source.split('\n')){
      const suffix=!line.startsWith('\u2066') && line.match(/^(.+?[:：])\s*(.+)$/u);
      const value=suffix?suffix[2]:line;
      const isolated=/^\u2066[^\u2069]+\u2069(?:\s+[•·]\s+\u2066[^\u2069]+\u2069)*[.]?$/u.test(value);
      const arithmetic=/^[\d\s+−×÷=/.(),?²³√▲□x•·-]+$/u.test(value) && /[+−×÷=√-]/.test(value);
      if((isolated || arithmetic) && (!suffix || /[=+−×÷/√▲□]/u.test(value))){
        const expressions=exerciseLines(value.replace(/\.$/,''),nested);
        if(expressions.length){
          if(suffix)items.push({copy:suffix[1]});
          for(const math of expressions)items.push({math});
          continue;
        }
      }
      const circles=line.match(/^(.+[:：])\s*\u2066([^\u2069]*○[^\u2069]+)\u2069\.\s*(.+)$/u);
      if(circles){
        items.push({copy:circles[1]},{math:circles[2]},{copy:circles[3]});
        continue;
      }
      const equation=q.cat==='equations' && line.match(/^(.+?)\s*\u2066([^\u2069]*=[^\u2069]+)\u2069\.(.+)$/u);
      if(equation){
        items.push({copy:equation[1]+'.'+equation[3]},{math:equation[2]});
      }else items.push({copy:line});
    }
    return items;
  }

  // Number whole subquestions, including any continuation lines, just once.
  // The same indices identify the diagrams and the answer choices.
  const groups=text.split(/\n(?=[①②]\s)/u);
  if(groups.length===3 && groups[1].startsWith('①') && groups[2].startsWith('②')){
    const rows=groups.slice(1).map((group,i)=>{
      const body=parts(group.slice(1).trim(),true).map(p=>p.math?formula(p.math):copy(p.copy));
      return row(body.join(' '),i);
    });
    return copy(groups[0])+' '+list(rows);
  }

  const items=parts(text);
  const count=items.filter(p=>p.math).length;
  if(!count)return '';
  if(items.length===1)return formula(items[0].math);
  let number=0;
  const blocks=[];
  for(const item of items){
    if(item.math){
      const html=row(formula(item.math),count>1?number++:null);
      if(!Array.isArray(blocks.at(-1)))blocks.push([]);
      blocks.at(-1).push(html);
    }else if(/:(?:lower|higher)-result$/.test(q.variantKey)){
      // Keep the tie rule visible, with less emphasis than the main task.
      const split=item.copy.lastIndexOf('. ');
      blocks.push(split<0?copy(item.copy):copy(item.copy.slice(0,split+1))+
        ' <span class="exercise-note">'+formatQuestionMath(item.copy.slice(split+2))+'</span>');
    }else blocks.push(copy(item.copy));
  }
  return blocks.map(block=>Array.isArray(block)?list(block):block).join(' ');
}

function questionPrompt(q,{inline=false,playing=false}={}) {
  return Object.keys(supportedLanguages).map(language => {
    const index = ['en','ru','ar'].indexOf(language);
    const text = q.extraLocalizations?.[language] || (index >= 0 && q.localized?.[index]) || interfaceText(q.text,language);
    // Live cards contain the givens. Keep them in saved and printable prompts.
    const localized=localizeMeasurementUnits(playing && q.fullSet?text.split('\n')[0]:text,language);
    const separate=q.visual?.kind==='worksheetPair'||q.workedCheck||q.variantKey?.includes(':lab-');
    const triangle=!separate && usesTriangle(q);
    const source=triangle?triangleText(localized,q.text):localized;
    // Preserve the original text in saved family answer snapshots and summaries.
    const layout=inline?'':exerciseLayout(source,q,language);
    const prompt=layout || (separate||(!inline&&source.includes('\n'))?source.split('\n').map(formatQuestionMath).join('<br>'):
      triangle?missingNumberPrompt(source):formatQuestionMath(source));
    return `<span class="question-language" data-language="${language}" dir="auto"${language===activeLanguage?'':' hidden'}>${prompt}</span>`;
  }).join('');
}

function missingNumberPrompt(text) {
  // Earlier saved questions separated the instruction and equation with a colon.
  const parts=text.match(/^(.+?)(?:\s*[:：]\s*|\n+)⁦(.+)⁩$/u);
  if (!parts) return formatQuestionMath(text);
  return formatQuestionMath(parts[1])+'<br><bdi dir="ltr">'+formatQuestionMath(parts[2])+'</bdi>';
}

// Isolate a whole equation or point inside prose so RTL layout cannot reorder
// the operators between independently rendered numbers.
const notationAtom = String.raw`(?:[−-]?\d+(?:[.,]\d+)?[a-zA-Z]?|[a-zA-Z]|▲|□|■|●|__|\?)[°%²³]?`;
const notationRun = new RegExp(String.raw`\u2066[^\u2069]*\u2069|\(\s*[−-]?\d+(?:\.\d+)?\s*,\s*[−-]?\d+(?:\.\d+)?\s*\)|(?<![A-Za-z])${notationAtom}(?:[ \t]*[+−×÷/=<>≤≥≠≈–-][ \t]*${notationAtom})+(?![A-Za-z])`,'gu');

function formatQuestionMath(text) {
  const isolated=text.replace(notationRun,run=>run.startsWith('\u2066')?run:'\u2066'+run+'\u2069');
  return formatMathTokens(isolated);
}

function formatMathTokens(text) {
  const escape = text => text.replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  const tokens = /\u2066([^\u2069]+)\u2069|([□■●▲]|__|[−-]?\d+(?:[.,]\d+)*)(?:\s*([/⁄])\s*([□■●▲]|[−-]?\d+(?:[.,]\d+)*))?[%°]?/g;
  let result = '';
  let cursor = 0;
  for (const match of text.matchAll(tokens)) {
    const [token, expression, numerator, operator, denominator] = match;
    result += escape(text.slice(cursor, match.index));
    if (operator) result += fractionMarkup(numerator,denominator) + (token.match(/[%°]$/)?.[0] || '');
    else if (expression) result += `<bdi dir="ltr" class="math-token">${formatMathTokens(expression)}</bdi>`;
    else result += `<bdi dir="ltr" class="math-token">${escape(token)}</bdi>`;
    cursor = match.index + token.length;
  }
  return result + escape(text.slice(cursor));
}

function mountQuestionVisual(container, q) {
  container.replaceChildren();
  container.hidden = false;
  if(q.visual?.kind==='worksheetPair'){
    q.visual.parts.forEach((part,index)=>{
      const figure=document.createElement('figure');
      figure.style.margin='0.5em auto';
      const caption=document.createElement('figcaption');
      caption.className='exercise-index';
      caption.textContent=String(index+1);
      const visual=document.createElement('div');
      figure.append(caption,visual);
      container.append(figure);
      mountQuestionVisual(visual,part);
      if(visual.hidden)figure.remove();
    });
    container.hidden=!container.childElementCount;
    return;
  }
  if(q.visual?.kind==='shadeCells'){
    const grid=document.createElement('div');
    grid.className='fraction-cell-grid';
    grid.style.setProperty('--columns',q.visual.columns);
    for(let i=0;i<q.visual.cells;i++){
      if(container.classList.contains('choice-preview')){
        grid.append(document.createElement('span'));
        continue;
      }
      const cell=document.createElement('button');
      cell.type='button';
      cell.setAttribute('aria-label',String(i+1));
      cell.setAttribute('aria-pressed','false');
      cell.onclick=()=>{
        if(!cell.isConnected || (container.id!=='familyVisual' && qs.done))return;
        cell.setAttribute('aria-pressed',String(cell.getAttribute('aria-pressed')!=='true'));
        const input=document.getElementById(container.id==='familyVisual'?'familyAnswer':container.id==='examVisual'?'eInp':'ansInp');
        if(input){input.value=String(grid.querySelectorAll('[aria-pressed="true"]').length);input.dispatchEvent(new Event('input'));}
      };
      grid.append(cell);
    }
    container.append(grid);
  } else if (q.visual?.kind === 'dotGrid') {
    // Keep just the dimensions in history. Rebuild every clickable counter
    // for both the first attempt and replays.
    const {cols,rows}=q.visual;
    if (![cols,rows].every(n=>Number.isInteger(n) && n>0 && n<=10)) {
      container.hidden=true;
      return;
    }
    const dots=Array.from({length:rows*cols},(_,i)=>{
      const x=160+(i%cols-(cols-1)/2)*23, y=100+(Math.floor(i/cols)-(rows-1)/2)*23;
      return '<circle cx="'+x+'" cy="'+y+'" r="8" data-counter=""/>';
    }).join('');
    mountShape(container,{body:'<g fill="#257a78">'+dots+'</g>',label:''});
  } else if (q.visual?.kind === 'survey') {
    mountSurveyChart(container,q.visual);
  } else if (q.visual?.kind === 'graph') {
    mountGraph(container, q.visual);
  } else if (q.visual?.kind === 'algebra') {
    mountAlgebra(container, q.visual);
  } else if (q.visual?.kind === 'shape') {
    mountShape(container, q.visual, q.cat !== 'angles' && !q.visual.interactiveGrid && q.visual.body.includes('data-outline'));
  } else if (q.shapeHtml) {
    container.innerHTML = q.shapeHtml;
    if (['shapes','area','angles','measurement','volume','circle'].includes(q.cat)) {
      const svg = container.querySelector('svg');
      if (svg && (svg.matches('.geometry-figure') || svg.getAttribute('aria-label')==='תרשים גאומטרי')) {
        svg.removeAttribute('style');
        svg.classList.add('geometry-figure');
        svg.setAttribute('direction','ltr');
        const bounds=svg.getBBox();
        if(bounds.width && bounds.height){
          const width=Math.max(bounds.width+28,(bounds.height+24)*1.38);
          const height=Math.max(bounds.height+24,width/2.8);
          svg.setAttribute('viewBox', [bounds.x+(bounds.width-width)/2,bounds.y+(bounds.height-height)/2,width,height].join(' '));
        }
      }
      if (svg && ['shapes','area','volume','circle'].includes(q.cat)) addShapeExplorer(container, svg);
    }
  } else {
    const picture = arithmeticPictureData(q);
    if (picture) {
      mountArithmeticPicture(container,q,picture);
      return;
    }
    const fractions = ['fractions','fractions_unit'].includes(q.cat)
      ? [...q.text.matchAll(/(?<![\d/])(\d+)\s*\/\s*(\d+)(?![\d/])/g)]
        .map(([,n,d])=>[Number(n),Number(d)])
        .filter(([n,d])=>n>0 && n<d && d<=12)
        .filter(([n,d],i,all)=>all.findIndex(([a,b])=>a===n && b===d)===i)
      : [];
    if (fractions.length) mountFraction(container,fractions);
    else container.hidden = true;
  }
}

function mountSurveyChart(container,{type,values,second,fruit}) {
  const colors=['#78baff','#ffc66d','#93dfb7'];
  const text=(x,y,value)=>`<text x="${x}" y="${y}" text-anchor="middle">${value}</text>`;
  let body='';
  if(type==='pie') {
    let start=-Math.PI/2;
    values.forEach((value,i)=>{
      const end=start+2*Math.PI*value/100;
      const point=angle=>[104+76*Math.cos(angle),99+76*Math.sin(angle)].join(' ');
      body+=`<path fill="${colors[i]}" stroke="#172239" d="M104 99 L${point(start)} A76 76 0 0 1 ${point(end)} Z"/>`;
      body+=`<circle cx="211" cy="${54+42*i}" r="7" fill="${colors[i]}"/>`+text(235,60+42*i,fruit[i])+text(278,60+42*i,value+'%');
      start=end;
    });
  } else if(type==='pictures') {
    const maximum=Math.max(...values);
    values.forEach((value,i)=>{
      body+=text(20,55+50*i,fruit[i]);
      for(let j=0;j<value;j++) body+=`<circle cx="${45+j*Math.min(18,250/maximum)}" cy="${50+50*i}" r="5" fill="${colors[i]}"/>`;
    });
    body+=text(160,190,'● = 1');
  } else {
    const paired=type==='paired';
    const top=4*Math.ceil(Math.max(...values,...(paired?second:[]))/4);
    for(let i=0;i<=4;i++) {
      const y=154-30*i;
      body+=`<path class="plot-grid" d="M37 ${y}H302"/>`+text(20,y+4,i*top/4);
    }
    const bar=(x,value,color)=>`<rect x="${x}" y="${154-120*value/top}" width="22" height="${120*value/top}" fill="${color}" rx="2"/>`;
    values.forEach((value,i)=>{
      const x=76+88*i;
      body+=bar(x-(paired?23:11),value,colors[0]);
      if(paired) body+=bar(x+1,second[i],colors[1]);
      body+=text(x,176,fruit[i]);
    });
    if(paired) body+='<circle cx="105" cy="13" r="6" fill="'+colors[0]+'"/>'+text(126,18,'A')+'<circle cx="182" cy="13" r="6" fill="'+colors[1]+'"/>'+text(203,18,'B');
  }
  container.innerHTML=`<svg class="practice-plot" dir="ltr" viewBox="0 0 322 202" role="img" aria-label="${fruit.map((f,i)=>f+' '+values[i]+(type==='pie'?'%':type==='paired'?' / '+second[i]:'')).join(' · ')}">${body}</svg><div class="visual-controls">${fruit.map((f,i)=>`<button type="button" data-fruit="${i}">${f}</button>`).join('')}</div><output class="visual-feedback" dir="ltr" aria-live="polite"></output>`;
  container.querySelectorAll('[data-fruit]').forEach((button,i)=>button.onclick=()=>{
    container.querySelector('output').textContent=fruit[i]+'   '+(type==='paired'?`A: ${values[i]}   B: ${second[i]}`:values[i]+(type==='pie'?'%':''));
  });
}

function mountGraph(container, {values, unit, axis, xStart = 0, label = 'שעה'}) {
  const top = Math.ceil(Math.max(...values) / 5) * 5;
  const stride = Math.max(1, Math.ceil(top / 25));
  const y = value => 169 - value/top*140;
  const x = index => 53 + index * 240/(values.length-1);
  const ticks = [0,1,2,3,4,5].map(i => Math.round(i*top/5/stride)*stride);
  ticks[5] = top;
  const guides = [...new Set(ticks)].map(value =>
    `<path d="M42 ${y(value)}H304" class="plot-grid"/><text x="32" y="${y(value)+4}" text-anchor="end">${value}</text>`).join('');
  const columns = values.map((_,i) => `<path d="M${x(i)} 22V169" class="plot-grid"/>`).join('');
  const dots = values.map((value,i) =>
    `<circle data-point="${i}" cx="${x(i)}" cy="${y(value)}" r="5" class="plot-dot" />
      <text x="${x(i)}" y="190" text-anchor="middle">${i+xStart}</text>`).join('');
  container.innerHTML = `<svg class="practice-plot" viewBox="0 0 322 215" role="img" aria-label="גרף ${axis} לפי זמן">
    ${columns}${guides}<path d="M42 22V169H304" class="plot-axis"/>
    <polyline points="${values.map((value,i)=>x(i)+','+y(value)).join(' ')}" class="plot-series"/>
    <path class="plot-guide" data-guide/>${dots}
    <text class="plot-coordinate" data-coordinate text-anchor="middle"></text>
    <text x="52" y="15" text-anchor="start">${axis} (${unit})</text>
    <text x="175" y="209" text-anchor="middle">זמן (שעות)</text>
  </svg>
  <div class="visual-controls" role="group" aria-label="בחירת נקודה בגרף">
    ${values.map((_,i)=>`<button type="button" data-index="${i}" aria-pressed="false">${label} ${i+xStart}</button>`).join('')}
  </div><output class="visual-feedback" aria-live="polite">בחרו שעה כדי לקרוא את הערך שלה.</output>`;
  const buttons = [...container.querySelectorAll('[data-index]')];
  const points = [...container.querySelectorAll('[data-point]')];
  const guide = container.querySelector('[data-guide]');
  const output = container.querySelector('output');
  const coordinate = container.querySelector('[data-coordinate]');
  function select(index) {
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i===index)));
    points.forEach((point,i) => point.classList.toggle('is-selected', i===index));
    guide.setAttribute('d', `M42 ${y(values[index])}H${x(index)}V169`);
    coordinate.setAttribute('x',Math.max(68,Math.min(274,x(index))));
    coordinate.setAttribute('y',y(values[index])<45 ? y(values[index])+19 : y(values[index])-10);
    coordinate.textContent = `(${index+xStart}, ${values[index]})`;
    output.textContent = `שעה ${index+xStart} · ${values[index]} ${unit}`;
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => select(i)));
  points.forEach((point,i) => point.addEventListener('click', () => select(i)));
}

function mountAlgebra(container, {terms, note, choiceLabel = 'בדקו איבר', joiner = '', grouped = false}) {
  // Older saved questions store each term as a [label, explanation] pair.
  const items = terms.map(t=>Array.isArray(t) ? {label:t[0],explanation:t[1]} : t);
  const buttonsMarkup = items.map(({label},i) => `<button type="button" data-term="${i}" aria-pressed="false">${label}</button>`);
  const expression = grouped
    ? `${buttonsMarkup[0]}<span class="algebra-group"><span>(</span>${buttonsMarkup.slice(1,3).join('')}<span>)</span></span>${buttonsMarkup[3]}`
    : buttonsMarkup.join(joiner);
  container.innerHTML = `<div class="algebra-board" dir="ltr" role="group" aria-label="${choiceLabel}">
    ${expression}
  </div><output class="visual-feedback" aria-live="polite">${note}</output>`;
  const buttons = [...container.querySelectorAll('[data-term]')];
  const output = container.querySelector('output');
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    buttons.forEach((other,j) => other.setAttribute('aria-pressed', String(i===j)));
    output.textContent = items[i].explanation;
  }));
}

function mountShape(container, {body, label, interactiveGrid}, highlightShape) {
  container.innerHTML = `<svg direction="ltr" class="shape-diagram${interactiveGrid?' coordinate-plot':''}" viewBox="0 0 320 ${interactiveGrid?250:210}" role="img" aria-label="${label}">${body}</svg>`;
  const svg = container.firstElementChild;
  if (highlightShape) addShapeExplorer(container, svg);
  const legs = svg.querySelector('[data-pythagoras-legs]');
  if (legs) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shape-explore';
    button.textContent = 'רמז: הצגת הניצבים';
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click', () => {
      const visible = legs.classList.toggle('is-visible');
      button.setAttribute('aria-pressed',String(visible));
    });
    container.append(button);
  }
}

function addShapeExplorer(container, svg) {
  const shape = svg.querySelector('[data-outline]') || [...svg.querySelectorAll('polygon, rect, circle, ellipse, path')]
    .find(part => !part.closest('defs') && part.getAttribute('stroke') && part.getAttribute('fill') !== 'none');
  if (!shape) return;
  const guides = [...svg.querySelectorAll('.diagram-guide, .diagram-cut')];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'shape-explore';
  button.textContent = 'הדגשת הצורה';
  button.setAttribute('aria-pressed','false');
  function toggle() {
    const selected = shape.classList.toggle('shape-selected');
    button.setAttribute('aria-pressed', String(selected));
  }
  button.addEventListener('click', toggle);
  shape.addEventListener('click', toggle);
  const controls = document.createElement('div');
  controls.className = 'visual-controls';
  controls.append(button);
  if (guides.length) {
    const guideButton = document.createElement('button');
    guideButton.type = 'button';
    guideButton.textContent = 'הדגשת קווי עזר';
    guideButton.setAttribute('aria-pressed','false');
    guideButton.addEventListener('click', () => {
      const selected = guideButton.getAttribute('aria-pressed') === 'false';
      guideButton.setAttribute('aria-pressed', String(selected));
      guides.forEach(guide => guide.classList.toggle('shape-selected', selected));
    });
    controls.append(guideButton);
  }
  container.append(controls);
}

function mountFraction(container, fractions) {
  container.innerHTML = '<div class="fraction-models">' + fractions.map(([n,d]) =>
    `<div class="fraction-model" dir="ltr">
      ${fractionMarkup(n,d)}
      <div class="fraction-tiles" style="--parts:${d}" role="img" aria-label="${n} חלקים צבועים מתוך ${d}">
        ${Array.from({length:d},(_,i)=>`<i aria-hidden="true" class="${i<n?'is-filled':''}"></i>`).join('')}
      </div>
    </div>`).join('') + '</div>';
}

function curriculumVisual(grade, cat, level, n) {
  if (grade === 'ז') {
    if (cat === 'graphs') return [
      {kind:'graph', axis:'מחיר', unit:'₪', values:Array.from({length:5}, (_,i)=>5+n*i)},
      {kind:'graph', axis:'גובה המים', unit:'ס״מ', values:[n+2,n+8,n+5]},
      {kind:'graph', axis:'מרחק', unit:'ק״מ', xStart:2, values:Array.from({length:4}, (_,i)=>8+n*(i+2))},
    ][level];
    if (cat === 'algebra') return [
      {kind:'algebra', note:'לחצו על האיברים כדי לבדוק איך מציבים.', terms:[
        {label:'8',explanation:'דמי הכניסה נשארים 8 ₪.'},{label:'+ 3x',explanation:`במקום x מציבים ${n}. עכשיו חשבו 3 כפול ${n}.`},
      ]},
      {kind:'algebra', note:'לחצו על כל איבר. אילו איברים מכילים x?', terms:[
        {label:`${n+4}x`,explanation:`איבר עם x. המקדם שלו הוא ${n+4}.`},{label:'− 2x',explanation:'איבר עם x ומקדם שלילי.'},
        {label:'+ 3x',explanation:'איבר עם x ומקדם חיובי.'},{label:'+ 5',explanation:'זה איבר קבוע. הוא נשאר בנפרד.'},
      ]},
      {kind:'algebra', grouped:true, note:'לחצו כדי לראות על איזה איבר חוק הפילוג פועל.', terms:[
        {label:`${n}`,explanation:`הגורם ${n} כופל את שני האיברים שבתוך הסוגריים.`},{label:'2x',explanation:'כפלו את המקדם 2 בגורם שמחוץ לסוגריים.'},
        {label:'+ 3',explanation:'גם את 3 כופלים באותו גורם. התוצאה כאן היא קבועה.'},{label:'− 4x',explanation:'האיבר מחוץ לסוגריים. מפחיתים אותו אחרי פתיחת הסוגריים.'},
      ]},
    ][level];
    if (cat === 'equations') return [
      {kind:'algebra', note:'לחצו בצדדים כדי לחשוב על הצעד הבא.', joiner:'<strong>=</strong>', terms:[
        {label:'x + 7',explanation:'איך מבטלים את 7 כדי לבודד את x?'},{label:`${n+7}`,explanation:'בצעו את אותה פעולה גם בצד הזה.'},
      ]},
      {kind:'algebra', note:'איזו פעולה תשמור על השוויון?', joiner:'<strong>=</strong>', terms:[
        {label:'3(x − 2)',explanation:'הגורם 3 כופל את כל הסוגריים.'},{label:`${3*n}`,explanation:'חלקו גם את הצד הזה ב-3 לפני שתבודדו את x.'},
      ]},
      {kind:'algebra', note:'כל צד מציג את המחיר של קבוצה אחת.', joiner:'<strong>=</strong>', terms:[
        {label:'5 + 4x',explanation:'הקבוצה הראשונה משלמת 5 ₪ ועוד 4 ₪ למשתתף.'},{label:`${2*n+5} + 2x`,explanation:'לקבוצה השנייה דמי כניסה שונים. x הוא אותו מספר משתתפים.'},
      ]},
    ][level];
    if (cat === 'angles') return anglePicture(level, n);
    if (cat === 'coordinates') return level === 0
      ? coordinatePicture([[n,4]], {firstQuadrant:true, hideLabels:true})
      : coordinatePicture(level === 1 ? [[-n,3]] : [[-n,-2],[5,-2]]);
    if (cat === 'transforms') return [
      coordinatePicture([[n,3]], {markOrigin:true}),
      diagram('מלבן לפני הזזה', outline('M42 65H194V148H42Z') + dimension(118,166,n+6) + '<path d="M208 106h64m-13-12 13 12-13 12" class="diagram-guide"/>'),
      coordinatePicture([[4,-n]], {markOrigin:true}),
    ][level];
    if (cat === 'pythagoras') return [
      diagram('שני שבילים ניצבים והשביל האלכסוני', outline('M58 39V164H248Z') + corner(58,164) + dimension(34,107,3*n) + dimension(150,182,4*n) + dimension(167,93,'?') + pythagorasLegs(58,39,58,164,248,164)),
      diagram('מלבן עם אלכסון', outline('M48 42H263V166H48Z') + '<path d="M48 166L263 42" class="diagram-guide"/>' + dimension(155,192,5*n) + dimension(178,86,13*n) + dimension(280,107,'?') + pythagorasLegs(48,166,263,166,263,42)),
      coordinatePicture([[-n,-n],[5*n,7*n]], {pythagoras:true}),
    ][level];
  }
  if (cat === 'area') {
    if (grade === 'ה') return [
      diagram('מלבן', outline('M65 48H253V153H65Z') + dimension(160,178,n+4) + dimension(44,102,3)),
      diagram('מקבילית עם גובה', outline('M54 158H231L268 54H91Z') + '<path d="M91 54V158" class="diagram-guide"/>' + dimension(111,110,5) + dimension(143,182,n+4)),
      diagram('מלבן עם משולש לגזירה', outline('M48 45H266V164H48Z') + '<path d="M48 164L154 104 266 164Z" class="diagram-cut"/>' + dimension(156,185,n+6) + dimension(286,100,8) + dimension(154,138,4)),
    ][level];
    return [
      diagram('משולש עם גובה לבסיס', outline('M50 162H269L135 45Z') + '<path d="M135 45V162" class="diagram-guide"/>' + dimension(152,108,5) + dimension(162,186,2*n)),
      diagram('טרפז עם שני בסיסים וגובה', outline('M45 161H276L220 56H102Z') + '<path d="M102 56V161" class="diagram-guide"/>' + dimension(157,39,n+2) + dimension(160,185,n+6) + dimension(118,112,4)),
      diagram('מלבן עם פינה חתוכה', outline('M47 45H267V161H101V111H47Z') + '<path d="M47 111V161H101" class="diagram-guide"/>' + dimension(156,26,n+8) + dimension(284,107,7) + dimension(72,102,3)),
    ][level];
  }
  if (cat === 'circle') {
    const line = level === 1 ? 'M64 102H256' : 'M160 102H256';
    return diagram('מעגל עם ' + (level===1?'קוטר':'רדיוס'),
      '<circle data-outline cx="160" cy="102" r="96" class="diagram-outline"/>' +
      `<path d="${line}" class="diagram-guide"/><circle cx="160" cy="102" r="4" fill="#17283c"/>` +
      dimension(level===1?118:210,91,level===1?2*n:n));
  }
  if (cat === 'volume') {
    if (level===2 && grade!=='ד') return diagram('מנסרה משולשת', outline('M55 144V70L152 144Z') +
      '<path d="M55 70L145 35 242 109 152 144M242 109L145 109 55 144M145 35V109" class="diagram-guide"/>' +
      (grade==='ז'?dimension(34,110,5)+dimension(103,163,2*n):dimension(91,126,`${n+6} סמ״ר`)) + dimension(225,143,8));
    const cube = (grade==='ו' || grade==='ד') && level===1;
    return diagram(cube?'קובייה':'תיבה', outline('M56 74H207V163H56Z') +
      '<path d="M56 74L104 34H255L207 74M255 34V123L207 163" class="diagram-guide"/>' +
      dimension(132,186,n) + dimension(37,123,cube?n:5) + dimension(249,153,cube?n:4));
  }
  return null;
}

function diagram(label, body) {
  return {kind:'shape',label,body};
}

function outline(path) {
  return `<path data-outline d="${path}" class="diagram-outline"/>`;
}

function dimension(x, y, label) {
  return `<text x="${x}" y="${y}" class="diagram-label" text-anchor="middle">${label}</text>`;
}

function corner(x,y) {
  return `<path d="M${x} ${y-13}h13v13" class="diagram-guide"/>`;
}

function anglePicture(level,n) {
  if (level===0) {
    const deg = (10*n+20)*Math.PI/180;
    const x=160+80*Math.cos(deg), y=151-80*Math.sin(deg);
    const labelAngle=deg/2, unknownAngle=(Math.PI+deg)/2;
    return diagram('זוויות צמודות על קו ישר',
      outline(`M33 151H287 M160 151L${x} ${y}`) +
      dimension(160+61*Math.cos(labelAngle),151-61*Math.sin(labelAngle),10*n+20+'°') +
      dimension(160+61*Math.cos(unknownAngle),151-61*Math.sin(unknownAngle),'?'));
  }
  if (level===1) return diagram('משולש ישר זווית', outline('M64 40V163H270Z') +
    corner(64,163) + dimension(83,84,5*n+25+'°') + dimension(218,151,'?'));
  return diagram('משולש שווה שוקיים', outline('M52 166H268L160 38Z') +
    dimension(160,76,`x + ${3*n}°`) + dimension(90,156,'x') + dimension(232,156,'x'));
}

function pythagorasLegs(ax, ay, cx, cy, bx, by) {
  const size = 8;
  const horizontal = ay === cy;
  const dx = Math.sign((horizontal ? ax : bx)-cx)*size;
  const dy = Math.sign((horizontal ? by : ay)-cy)*size;
  return `<g class="pythagoras-legs" data-pythagoras-legs aria-hidden="true">
    <path d="M${ax} ${ay} L${cx} ${cy} L${bx} ${by}"/>
    <path d="M${cx+dx} ${cy} V${cy+dy} H${cx}"/>
  </g>`;
}

function coordinatePicture(points, {firstQuadrant=false, hideLabels=false, markOrigin=false, pythagoras=false} = {}) {
  const max = Math.max(5,...points.flat().map(Math.abs));
  const step = firstQuadrant || max<=10 ? 1 : max<=35 ? 5 : 10;
  const limit = firstQuadrant ? 10 : Math.ceil(max/step)*step + step;
  const origin = firstQuadrant ? [65,205] : [160,120];
  const scale = (firstQuadrant?175:96)/limit;
  const x = value => Number((origin[0]+value*scale).toFixed(3));
  const y = value => Number((origin[1]-value*scale).toFixed(3));
  const min = firstQuadrant ? 0 : -limit;
  const ticks = Array.from({length:(limit-min)/step+1},(_,i)=>min+i*step);
  // Store one compact path in history even for a large two-axis diagram.
  const gridLines = ticks.map(value =>
    `M${x(value)} ${y(limit)}V${y(min)} M${x(min)} ${y(value)}H${x(limit)}`).join(' ');
  const grid = `<path class="plot-grid" d="${gridLines}"/>`;
  const labelEvery = firstQuadrant ? 1 : Math.max(2,Math.ceil(limit/(step*4)));
  const showTick = value => value!==0 && (value/step)%labelEvery===0;
  const tickLabels = ticks.filter(showTick).map(value =>
    `<text class="coordinate-tick" x="${x(value)}" y="${y(min)+16}" text-anchor="middle">${value}</text>
     <text class="coordinate-tick" x="${x(min)-8}" y="${y(value)+3}" text-anchor="end">${value}</text>`).join('');
  const markers = points.map(([a,b],i) => {
    const anchor = firstQuadrant ? 'start' : a<0 ? 'end' : 'start';
    const labelX = x(a)+(anchor==='end'?-8:8);
    const labelY = y(b)+(b<0 && y(b)<214 ? 15 : -8);
    return `<circle class="diagram-point" cx="${x(a)}" cy="${y(b)}" r="4.8"/>`+
      (hideLabels?'':`<text class="plot-coordinate" x="${labelX}" y="${labelY}" text-anchor="${anchor}">(${a}, ${b})</text>`);
  }).join('');
  let line = '';
  let hint = '';
  if (points.length===2) {
    const [[ax,ay],[bx,by]]=points;
    line = `<path class="coordinate-segment" d="M${x(ax)} ${y(ay)}L${x(bx)} ${y(by)}"/>`;
    if (pythagoras) hint = pythagorasLegs(x(ax),y(ay),x(bx),y(ay),x(bx),y(by));
  }
  const axis = `<path class="plot-axis" d="M${x(min)-4} ${origin[1]}H${x(limit)+6} M${origin[0]} ${y(min)+5}V${y(limit)-7}"/>
    <text class="coordinate-tick" x="${x(limit)+12}" y="${origin[1]+4}">x</text>
    <text class="coordinate-tick" x="${origin[0]+5}" y="${y(limit)-8}">y</text>
    <text class="coordinate-tick" x="${x(0)}" y="${y(min)+16}" text-anchor="middle">0</text>`;
  const marker = markOrigin ? `<circle cx="${origin[0]}" cy="${origin[1]}" r="3.5" class="diagram-point"/>` : '';
  return {...diagram('מערכת צירים עם הנקודות הנתונות',grid+axis+tickLabels+hint+line+marker+markers), interactiveGrid:true};
}

function mountMinigameVisual(root, question) {
  const prompt = root.querySelector('.minigame-prompt');
  if (!prompt || !question) return;
  const visual = document.createElement('div');
  visual.className = 'question-visual minigame-visual';
  // A span prompt can be inside a flex row with a timer badge.
  const anchor = prompt.tagName === 'SPAN' ? prompt.parentElement : prompt;
  anchor.after(visual);
  mountQuestionVisual(visual, question);
}


function fractionMarkup(numerator, denominator, className = '') {
  return `<bdi dir="ltr" class="math-fraction ${className}" aria-label="${numerator} ÷ ${denominator}"><span aria-hidden="true">${numerator}</span><span aria-hidden="true">${denominator}</span></bdi>`;
}

function arithmeticPictureData(q) {
  const grade = q.picture?.grade || q.grade || window.GRADE_CONFIG?.gradeId || window._grade;
  if (!['א','ב','ג','ד','ה'].includes(grade)) return null;
  if (q.picture) return q.picture;
  if (!['add','sub','mul','div'].includes(q.cat)) return null;
  const math = q.text.match(/^([\d,.\u00a0\u202f]+)\s*([+−×÷/-])\s*([\d,.\u00a0\u202f]+)\s*=\s*\?$/);
  if (!math) return null;
  const readOperand = value => Number(value.replace(/[^\d]/g,''));
  return {first:readOperand(math[1]),second:readOperand(math[3])};
}

function pictureQuantity(symbol, count, label = '', squares = false) {
  const items = squares
    ? '<span class="ten-frames">' + Array.from({length:Math.ceil(count/10)},(_,i)=>
        '<span class="ten-frame">' + Array.from({length:10},(_,cell)=>
          '<i'+(10*i+cell<count?' class="filled"':'')+'></i>').join('')+'</span>').join('')+'</span>'
    : '<span class="picture-items">'+symbol.repeat(count)+'</span>';
  return `<div class="picture-quantity" dir="auto" aria-label="${count}">${count ? items : '0'}${label ? `<small>${label}</small>` : ''}</div>`;
}

function mountArithmeticPicture(container,q,picture) {
  const {first,second,extra,knownGroupSize} = picture;
  if (![first,second].every(n=>Number.isInteger(n) && n>=0) ||
      Math.max(first,second)>99 || (q.cat==='mul' && (first>10 || second>10)) ||
      (q.cat==='div' && (first>32 || second>8 || second===0))) {
    container.hidden=true;
    return;
  }
  if (['add','sub'].includes(q.cat) && Math.max(first,second)>12) {
    const sign=q.cat==='add'?'+':'−';
    container.innerHTML=`<div class="picture-row" dir="ltr">${pictureQuantity('',first,'',true)}<span class="picture-symbol">${sign}</span>${pictureQuantity('',second,'',true)}</div>`;
    return;
  }
  if (q.cat === 'add') {
    container.innerHTML = `<div class="picture-row" dir="ltr" role="group" aria-label="שתי קבוצות תפוחים">
      ${pictureQuantity('🍎',first)}<span class="picture-symbol">+</span>${pictureQuantity('🍏',second)}
    </div>`;
  } else if (q.cat === 'sub') {
    if (first <= 24) {
      const apples = Array.from({length:first}, (_,i) =>
        `<button type="button" class="picture-apple" aria-label="🍎 ${i+1}" aria-pressed="false">🍎</button>`).join('');
      container.innerHTML = `<div class="picture-row" dir="ltr"><div class="picture-apple-grid" dir="ltr">${apples}</div>
        <span class="picture-symbol">−</span>${pictureQuantity('🍎',second,'קחו')}</div>
        <p class="visual-feedback">הקישו על תפוחים כדי להסיר אותם</p>`;
      for (const button of container.querySelectorAll('.picture-apple')) {
        button.addEventListener('click', () => {
          button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
        });
      }
    } else {
      container.innerHTML = `<div class="picture-row" dir="ltr">${pictureQuantity('🍎',first)}<span class="picture-symbol">−</span>${pictureQuantity('🍎',second,'קחו')}</div>`;
    }
  } else if (q.cat === 'mul') {
    if (!first || !second) {
      container.hidden=true;
      return;
    }
    const group='<span class="factor-group" aria-hidden="true">'+'<span>🍎</span>'.repeat(second)+'</span>';
    container.innerHTML=`<div class="factor-groups" style="--items-across:${Math.min(second,5)}" dir="ltr" role="img" aria-label="${first} × ${second}">${group.repeat(first)}</div>`;
  } else if (q.cat === 'div') {
    mountPizzaSharing(container,first,second,extra,knownGroupSize);
  }
}

function mountPizzaSharing(container,total,divisor,extra,knownGroupSize) {
  const formula = extra !== undefined
    ? `<div class="picture-equation" dir="ltr">${fractionMarkup(total,divisor)}${extra ? ' + '+extra : ''} = ?</div>`
    : '';
  if (knownGroupSize || total>32 || divisor>8) {
    container.innerHTML = formula + `<div class="picture-row" dir="ltr">${pictureQuantity('🍕',total,'פרוסות לחלוקה',total>12)}
      <span class="picture-symbol">÷</span>${pictureQuantity(knownGroupSize?'🍕':'🍽️',divisor,knownGroupSize?'בכל קבוצה':'קבוצות',0)}</div>`;
    return;
  }
  container.innerHTML = formula + `<p class="visual-feedback">חלקו את פרוסות הפיצה שווה בשווה</p>
    <div class="picture-row" dir="ltr"><div class="picture-quantity"><b class="pizza-remaining"></b><span class="pizza-pile" aria-hidden="true"></span><small>פרוסות לחלוקה</small></div></div>
    <div class="pizza-trays">${Array.from({length:divisor}, (_,i)=>
      `<button type="button" class="pizza-tray" aria-label="🍽️ ${i+1}"><span aria-hidden="true">🍽️</span> <b>0</b><span class="pizza-pile" aria-hidden="true"></span></button>`).join('')}</div>
    <button type="button" class="shape-explore pizza-reset">אפס את החלוקה</button>`;
  const remainingLabel = container.querySelector('.pizza-remaining');
  const looseSlices = container.querySelector('.picture-quantity .pizza-pile');
  const trays = [...container.querySelectorAll('.pizza-tray')];
  const counts = trays.map(()=>0);
  let remaining = total;
  function refresh() {
    remainingLabel.textContent = `🍕 ${remaining}`;
    looseSlices.textContent = '🍕'.repeat(remaining);
    trays.forEach((tray,i) => {
      tray.querySelector('b').textContent = counts[i];
      tray.querySelector('.pizza-pile').textContent = '🍕'.repeat(counts[i]);
      tray.disabled = remaining === 0;
      tray.setAttribute('aria-label',`🍽️ ${i+1} · 🍕 ${counts[i]}`);
    });
  }
  trays.forEach((tray,i)=>tray.addEventListener('click', () => {
    if (remaining===0) return;
    remaining--;
    counts[i]++;
    refresh();
  }));
  container.querySelector('.pizza-reset').addEventListener('click', () => {
    counts.fill(0);
    remaining = total;
    refresh();
  });
  refresh();
}
