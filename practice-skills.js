const skillText = [
  ['כל הרמות','All levels','Все уровни','كل المستويات','Tous les niveaux','Усі рівні'],
  ['דוגמה','Example','Пример','مثال','Exemple','Приклад'],
  ['התחילו לתרגל','Start practice','Начать тренировку','ابدأ التدريب','Commencer','Почати вправи'],
  ['משוואות עם חיבור','Addition equations','Уравнения со сложением','معادلات الجمع','Équations avec addition','Рівняння з додаванням'],
  ['משוואות עם חיסור','Subtraction equations','Уравнения с вычитанием','معادلات الطرح','Équations avec soustraction','Рівняння з відніманням'],
  ['משוואות עם כפל','Multiplication equations','Уравнения с умножением','معادلات الضرب','Équations avec multiplication','Рівняння з множенням'],
  ['משוואות עם סוגריים','Equations with brackets','Уравнения со скобками','معادلات فيها أقواس','Équations avec parenthèses','Рівняння з дужками'],
  ['משוואות בשני שלבים','Two-step equations','Уравнения в два действия','معادلات من خطوتين','Équations en deux étapes','Рівняння на дві дії'],
  ['נעלם בשני האגפים','Unknown on both sides','Неизвестное с обеих сторон','مجهول في كلا الطرفين','Inconnue des deux côtés','Невідоме з обох боків'],
  ['בעיות מילוליות במשוואות','Equation word problems','Задачи на уравнения','مسائل كلامية بالمعادلات','Problèmes avec équations','Текстові задачі з рівняннями'],
  ['מסלול','Skill','Навык','مهارة','Compétence','Навичка'],
  ['הרכבת מספרים','Building numbers','Составление чисел','تكوين الأعداد','Former des nombres','Складання чисел'],
  ['ערך ספרה','Place value','Разрядное значение','القيمة المنزلية','Valeur de position','Розрядне значення'],
  ['השוואת מספרים','Comparing numbers','Сравнение чисел','مقارنة الأعداد','Comparer les nombres','Порівняння чисел'],
  ['בחירת סימן השוואה','Choosing a comparison sign','Выбор знака сравнения','اختيار علامة المقارنة','Choisir un signe de comparaison','Вибір знака порівняння'],

  ['מה נתרגל? בחרו מסלול אחד.','Choose one skill to practice.','Выберите один навык для тренировки.','اختاروا مهارة واحدة للتدرّب عليها.','Choisis une compétence à travailler.','Оберіть одну навичку для тренування.'],
  ['מציאת המספר החסר','Find the missing number','Найди неизвестное число','إيجاد العدد المجهول','Trouver le nombre manquant','Знайди невідоме число'],
  ['מספרים עד','Numbers up to','Числа до','أعداد حتى','Nombres jusqu’à','Числа до'],
  ['תרגול משולב','Mixed practice','Смешанная тренировка','تدريب متنوع','Entraînement varié','Змішана практика'],
  ['התחילו כאן','Start here','Начните здесь','ابدؤوا هنا','Commence ici','Почніть тут'],
  ['גורמים עד','Factors up to','Множители до','عوامل حتى','Facteurs jusqu’à','Множники до'],
  ['חילוק ללא שארית','Exact division','Деление без остатка','قسمة دون باقٍ','Division sans reste','Ділення без остачі'],
  ['מחלק ומנה עד','Divisor and quotient up to','Делитель и частное до','المقسوم عليه وناتج القسمة حتى','Diviseur et quotient jusqu’à','Дільник і частка до'],
  ['חיבור','Addition','Сложение','جمع','Addition','Додавання'],
  ['חיסור','Subtraction','Вычитание','طرح','Soustraction','Віднімання'],
  ['כפל','Multiplication','Умножение','ضرب','Multiplication','Множення'],
  ['חילוק','Division','Деление','قسمة','Division','Ділення'],
  ['עוד מסלולים','More skills','Ещё навыки','مهارات أخرى','Autres compétences','Інші навички'],
  ['ספירת קודקודים','Counting vertices','Подсчёт вершин','عدّ الرؤوس','Compter les sommets','Лічба вершин'],
  ['זוויות ישרות','Right angles','Прямые углы','الزوايا القائمة','Angles droits','Прямі кути'],
  ['ספירת צלעות','Counting sides','Подсчёт сторон','عدّ الأضلاع','Compter les côtés','Лічба сторін'],
  ['היקף','Perimeter','Периметр','المحيط','Périmètre','Периметр'],
  ['שטח','Area','Площадь','المساحة','Aire','Площа'],
  ['הצבה','Substitution','Подстановка','التعويض','Substitution','Підстановка'],
  ['כינוס איברים דומים','Combining like terms','Приведение подобных слагаемых','جمع الحدود المتشابهة','Réduire les termes semblables','Зведення подібних доданків'],
  ['חוק הפילוג','Distributive property','Распределительное свойство','خاصية التوزيع','Distributivité','Розподільна властивість'],
  ['זהויות','Identities','Тождества','المتطابقات','Identités','Тотожності'],
  ['דיאגרמת עמודות','Bar charts','Столбчатые диаграммы','مخططات الأعمدة','Diagrammes en barres','Стовпчасті діаграми'],
  ['דיאגרמת תמונות','Pictograms','Пиктограммы','المخططات المصوّرة','Pictogrammes','Піктограми'],
  ['עמודות כפולות','Double bar charts','Парные столбчатые диаграммы','الأعمدة المزدوجة','Diagrammes à doubles barres','Подвійні стовпчасті діаграми'],
  ['דיאגרמת עיגול','Pie charts','Круговые диаграммы','المخططات الدائرية','Diagrammes circulaires','Кругові діаграми'],
  ['מספר עוקב','The next number','Следующее число','العدد التالي','Le nombre suivant','Наступне число'],
  ['עשרות ויחידות','Tens and ones','Десятки и единицы','العشرات والآحاد','Dizaines et unités','Десятки й одиниці'],
  ['סדרות','Number sequences','Числовые последовательности','متتاليات الأعداد','Suites de nombres','Числові послідовності'],
  ['ספרת המאות','Hundreds digit','Цифра сотен','رقم المئات','Chiffre des centaines','Цифра сотень'],
  ['פירוק המספר','Decomposing numbers','Разложение числа','تحليل العدد','Décomposer un nombre','Розкладання числа'],
  ['רדיוס','Radius','Радиус','نصف القطر','Rayon','Радіус'],
  ['קוטר','Diameter','Диаметр','القطر','Diamètre','Діаметр'],
  ['בחרו סוג תרגיל','Choose a question type','Выберите тип задания','اختاروا نوع التمرين','Choisis un type d’exercice','Оберіть тип завдання'],
];
for (const [he,...other] of skillText) uiTranslations.set(he,other);

const numberLimits = {
  'א':[5,10,20], 'ב':[20,50,100], 'ג':[100,500,1000],
  'ד':[1000,10000,100000], 'ה':[1000,10000,1000000], 'ו':[1000,10000,1000000]
};
const operations=['add','sub','mul','div'];
const operationSigns={add:'+',sub:'−',mul:'×',div:'÷'};
const operationNames={add:'חיבור',sub:'חיסור',mul:'כפל',div:'חילוק'};

function operationLimit(grade,cat,level) {
  if(cat==='add'||cat==='sub') return numberLimits[grade][level];
  return ({'ב':[2,5,10],'ג':[5,10,12],'ד':[10,20,50],'ה':[10,25,100],'ו':[10,25,100]}[grade]||[2,5,10])[level];
}

function operationQuestion(grade,cat,diff,unknown) {
  const level=curriculumDifficulties.indexOf(diff);
  const op=unknown||cat;
  const limit=operationLimit(grade,op,level);
  let a,b,answer;
  if(op==='add'||op==='sub'){
    const whole=rnd(1,limit);
    const part=rnd(0,whole);
    [a,b,answer]=op==='add'?[part,whole-part,whole]:[whole,part,whole-part];
  } else {
    const factor=rnd(1,limit), other=rnd(1,limit);
    [a,b,answer]=op==='mul'?[factor,other,factor*other]:[factor*other,factor,other];
  }
  const symbol=operationSigns[op];
  const hint={type:'text',msg:variantHint[0]};
  if(!unknown) return {type:'num',cat,diff,hint,dir:'ltr',text:`${a} ${symbol} ${b} = ?`,answer,pts:ptsForQ(cat,diff)};
  const hideFirst=rnd(0,1)===0;
  const variable=grade==='ז'?'x':'▲';
  const equation=`${hideFirst?variable:a} ${symbol} ${hideFirst?b:variable} = ${answer}`;
  const labels=variantInstructions.missing.map(label=>`${label}\n⁦${equation}⁩`);
  return {type:'num',cat,diff,hint,text:labels[0],answer:hideFirst?a:b,pts:ptsForQ(cat,diff),
    localized:labels.slice(1,4),extraLocalizations:{fr:labels[4],uk:labels[5]}};
}

function missingOps(grade) {
  return grade==='א'?['add','sub']:operations;
}

function practiceChoices(grade,cat,expanded=5) {
  if (worksheetGrades[grade]) {
    const choices=worksheetChoices(grade,cat,expanded);
    if(choices.length>1) choices.push({label:'תרגול משולב',diff:'mix'});
    return choices;
  }
  const choices=[];
  if(operations.includes(cat)){
    curriculumDifficulties.forEach((diff,i)=>{
      const limit=operationLimit(grade,cat,i);
      const label=cat==='mul'?'גורמים עד':cat==='div'?'מחלק ומנה עד':'מספרים עד';
      choices.push({diff,label,limit,make:()=>operationQuestion(grade,cat,diff)});
    });
    // Equal sharing and grouping have their own illustrated word problems.
    if(cat!=='div'||grade!=='ב') return choices;
  }
  if(cat==='unknown'){
    return missingOps(grade).map((op,i)=>{
      const diff=curriculumDifficulties[Math.min(i,2)];
      return {diff,label:operationNames[op],make:()=>operationQuestion(grade,cat,diff,op)};
    });
  }
  if(cat==='shapes' && 'אב'.includes(grade)){
    const prompts=[
      ['כמה קודקודים יש למצולע?','How many vertices does the polygon have?','Сколько вершин у многоугольника?','كم رأسًا للمضلّع؟','Combien de sommets a le polygone ?','Скільки вершин має многокутник?'],
      ['כמה זוויות ישרות יש בצורה?','How many right angles does the shape have?','Сколько прямых углов у фигуры?','كم زاوية قائمة في الشكل؟','Combien d’angles droits a la figure ?','Скільки прямих кутів має фігура?']
    ];
    return ['ספירת צלעות','ספירת קודקודים','זוויות ישרות','תרגול משולב'].map((label,i)=>{
      if(i===3) return {label,diff:'mix'};
      const diff=curriculumDifficulties[i];
      return {label,diff,make:()=>{
        const q=makeQuestionVariant(grade,cat,diff,0);
        if(i===0) return q;
        if(i===2){
          const shape=pick([['M60 48H253V155H60Z',4],['M60 45V160H255Z',1],['M60 158L155 40L248 158Z',0]]);
          q.visual=diagram('מצולע',outline(shape[0]));
          q.answer=shape[1];
        }
        const labels=prompts[i-1];
        return {...q,text:labels[0],localized:labels.slice(1,4),extraLocalizations:{fr:labels[4],uk:labels[5]}};
      }};
    });
  }
  (curriculum[grade]?.[cat]||[]).forEach((_,i)=>{
    const diff=curriculumDifficulties[i];
    const names=cat==='equations'?['משוואות עם חיבור','משוואות עם סוגריים','בעיות מילוליות במשוואות']:cat==='algebra'?['הצבה','כינוס איברים דומים','חוק הפילוג']:
      cat==='place'&&grade==='א'?['מספר עוקב','עשרות ויחידות','סדרות']:
      cat==='place'&&'בג'.includes(grade)?['ספרת המאות','פירוק המספר','סדרות']:[];
    choices.push({key:"c"+i,diff,label:names[i],make:()=>curriculumQuestion(grade,cat,diff)});
  });
  if(!operations.includes(cat)) (variants[cat]||[]).forEach((_,i)=>{
    if(grade==='א'&&cat==='word'&&i===2) return;
    const diff=curriculumDifficulties[Math.min(i,2)];
    const names={
      equations:['משוואות עם חיסור','משוואות עם כפל','משוואות בשני שלבים','משוואות עם סוגריים','נעלם בשני האגפים'],
      shapes:['ספירת צלעות','אב'.includes(grade)?'ספירת צלעות':'היקף','אבג'.includes(grade)?'ספירת צלעות':'שטח'],
      algebra:['הצבה','הצבה','כינוס איברים דומים','חוק הפילוג','חוק הפילוג','זהויות'],
      circle:['קוטר','רדיוס'],
      data:['דיאגרמת עמודות','אבג'.includes(grade)?'דיאגרמת תמונות':'עמודות כפולות','וז'.includes(grade)?'דיאגרמת עיגול':'דיאגרמת תמונות'],
    };
    choices.push({key:"v"+i,diff,label:names[cat]?.[i],make:()=>makeQuestionVariant(grade,cat,diff,i)});
  });
  choices.push({diff:'mix',label:'תרגול משולב'});
  return expanded ? expandedChoices(choices,grade,cat,expanded) : choices;
}

function practiceLevelBadge(diff) {
  const badge=document.createElement('span');
  badge.className='practice-level';
  badge.dataset.level=diff;
  badge.textContent={easy:'קל',medium:'בינוני',hard:'קשה',mix:'רמות שונות'}[diff];
  return badge;
}

function buildPracticeChoices(choices) {
  const grid = document.getElementById('practiceChoices');
  const mixedButton = document.getElementById('mixedPractice');
  const mixed = choices.find(choice => !choice.make);
  mixedButton.querySelector('.practice-level')?.remove();
  if(mixed) mixedButton.append(practiceLevelBadge('mix'));
  mixedButton.hidden = !mixed;
  mixedButton.onclick = mixed ? () => startCat(mixed.diff) : null;
  grid.replaceChildren();

  const skills = choices.filter(choice => choice.make);
  const levels = {easy:'קל', medium:'בינוני', hard:'קשה'};
  const filters = document.createElement('div');
  filters.className = 'skill-filters';
  const list = document.createElement('div');
  list.className = 'skill-list';
  const available = Object.keys(levels).filter(level => skills.some(skill => skill.diff === level));
  if (skills.length > 3 && available.length > 1) {
    for (const key of ['all', ...available]) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.textContent = key === 'all' ? 'כל הרמות' : levels[key];
      tab.setAttribute('aria-pressed', String(key === 'all'));
      tab.onclick = () => {
        for (const item of list.children) item.hidden = key !== 'all' && item.dataset.level !== key;
        for (const other of filters.children) other.setAttribute('aria-pressed', String(other === tab));
      };
      filters.append(tab);
    }
    grid.append(filters);
  }
  grid.append(list);
  for (const choice of skills) {
    const row = document.createElement('article');
    row.className = 'skill-row';
    row.dataset.level = choice.diff;
    const title = document.createElement('h2');
    const name = document.createElement('span');
    title.append(name);
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'דוגמה';
    details.append(summary);
    let sample;
    if (choice.label) name.textContent = choice.label;
    else {
      sample = choice.make();
      name.innerHTML = questionPrompt(sample);
      name.className = 'skill-snippet';
    }
    if (choice.limit) {
      const limit = document.createElement('bdi');
      limit.textContent = choice.limit;
      title.append(' ',limit);
    }
    details.ontoggle = () => {
      if (!details.open || details.children.length > 1) return;
      sample ??= choice.make();
      const example = document.createElement('div');
      example.className = 'choice-example';
      example.innerHTML = questionPrompt(sample);
      details.append(example);
      if (sample.visual || sample.shapeHtml) {
        const preview = document.createElement('div');
        preview.className = 'choice-preview';
        preview.inert = true;
        mountQuestionVisual(preview,sample);
        preview.querySelectorAll('button,.visual-controls,.visual-feedback').forEach(node=>node.remove());
        if (preview.querySelector('svg,canvas,img,.fraction-cell-grid') || preview.textContent.trim().length > 1) details.append(preview);
      }
    };
    const start = document.createElement('button');
    start.type = 'button';
    start.className = 'skill-start';
    start.textContent = 'התחילו לתרגל';
    start.onclick = () => startCat(choice.diff,choice.make);
    row.append(practiceLevelBadge(choice.diff),title,start,details);
    list.append(row);
  }
}
