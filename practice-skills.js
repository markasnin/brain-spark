const skillText = [
  ['הכול','All','Все','الكل','Tous','Усі'],
  ['כל הרמות','All levels','Все уровни','كل المستويات','Tous les niveaux','Усі рівні'],
  ['דוגמה','Example','Пример','مثال','Exemple','Приклад'],
  ['התחילו לתרגל','Start practice','Начать','ابدأ التدريب','Commencer','Почати'],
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

function practiceChoices(grade,cat,expanded=10) {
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

// The same generator can produce many different prompts. Keep the menu name
// stable and generate a question only when the learner opens an example.
const skillCaptions = new Map();
function registerSkillCaption(keys, text) {
  const [he, ...other] = text.split('|');
  if (other.length > (uiTranslations.get(he)?.length || 0)) uiTranslations.set(he,other);
  for (const key of keys.split(' ')) skillCaptions.set(key,he);
}

// Keys are topic.generator, prefixed with the grade when the skill changes.
registerSkillCaption('word.pictureStory','חיבור בתמונות|Adding pictures|Сложение по картинкам|الجمع بالصور|Addition en images|Додавання за малюнками');
registerSkillCaption('word.v0','כמה נשארו?|How many are left?|Сколько осталось?|كم تبقّى؟|Combien en reste-t-il ?|Скільки залишилось?');
registerSkillCaption('word.v1','כמה יש ביחד?|How many altogether?|Сколько всего?|كم المجموع؟|Combien en tout ?|Скільки всього?');
registerSkillCaption('word.compareStory','השוואת כמויות|Comparing amounts|Сравнение количеств|مقارنة الكميات|Comparer des quantités|Порівняння кількостей');
registerSkillCaption('word.multiplyCompare','השוואה בכפל|Comparing by multiplication|Сравнение умножением|المقارنة بالضرب|Comparer par multiplication|Порівняння множенням');
registerSkillCaption('ב.word.c0 ד.word.c0','קבוצות שוות|Equal groups|Равные группы|مجموعات متساوية|Groupes égaux|Рівні групи');
registerSkillCaption('ב.word.c1 div.c0','חלוקה שווה|Sharing equally|Деление поровну|التوزيع بالتساوي|Partager également|Поділ порівну');
registerSkillCaption('ב.word.c2','כפל וחיבור|Multiply and add|Умножение и сложение|الضرب والجمع|Multiplier et additionner|Множення й додавання');
registerSkillCaption('ג.word.c0 div.c1','כמה קבוצות מלאות?|How many full groups?|Сколько полных групп?|كم مجموعة كاملة؟|Combien de groupes complets ?|Скільки повних груп?');
registerSkillCaption('ג.word.c1 ב.measurement.c1','חישוב עודף|Making change|Расчёт сдачи|حساب الباقي|Calculer la monnaie|Обчислення решти');
registerSkillCaption('ג.word.c2','כמה כלי רכב צריך?|Vehicles needed|Сколько нужно машин?|كم مركبة نحتاج؟|Combien de véhicules ?|Скільки потрібно машин?');
registerSkillCaption('ד.word.c1 div.remainder','שארית בחילוק|Division remainders|Остаток от деления|باقي القسمة|Reste de la division|Остача від ділення');
registerSkillCaption('ד.word.c2','מציאת הכמות החסרה|Missing quantities|Недостающее количество|الكمية الناقصة|Quantité manquante|Відсутня кількість');
registerSkillCaption('ה.word.c0','כמויות במיליליטרים|Amounts in milliliters|Объём в миллилитрах|الكميات بالملليلتر|Quantités en millilitres|Об’єм у мілілітрах');
registerSkillCaption('ה.word.c1','חיסור בליטרים|Subtracting liters|Вычитание литров|طرح اللترات|Soustraire des litres|Віднімання літрів');
registerSkillCaption('ה.word.c2','הכנסות והוצאות|Income and expenses|Доходы и расходы|الدخل والمصروفات|Recettes et dépenses|Доходи й витрати');
registerSkillCaption('ו.word.c0','סכום ההנחה|Discount amount|Сумма скидки|مقدار الخصم|Montant de la remise|Сума знижки');
registerSkillCaption('ו.word.c1','החלק הנותר|The remaining part|Оставшаяся часть|الجزء المتبقي|La partie restante|Частина, що залишилась');
registerSkillCaption('ו.word.c2','אחוזים ומרחקים|Percentages and distance|Проценты и расстояние|النسب المئوية والمسافة|Pourcentages et distances|Відсотки й відстань');
registerSkillCaption('word.wholeStory unknown.wholeStory','מהחלק לספר השלם|Pages in a whole book|Страницы во всей книге|صفحات الكتاب كله|Pages du livre entier|Сторінки всієї книги');
registerSkillCaption('word.rate','קצב עבודה|Work rate|Скорость работы|معدل العمل|Cadence de travail|Швидкість роботи');
registerSkillCaption('measurement.measureRule','מדידה בסרגל|Using a ruler|Измерение линейкой|القياس بالمسطرة|Mesurer à la règle|Вимірювання лінійкою');
registerSkillCaption('א.measurement.c1','השוואת אורכים|Comparing lengths|Сравнение длин|مقارنة الأطوال|Comparer des longueurs|Порівняння довжин');
registerSkillCaption('measurement.c2','משך הזמן|Elapsed time|Прошедшее время|الوقت المنقضي|Durées|Тривалість');
registerSkillCaption('measurement.calendar','שבועות וימים|Weeks and days|Недели и дни|الأسابيع والأيام|Semaines et jours|Тижні й дні');
registerSkillCaption('measurement.currency','המרת מטבעות|Currency conversion|Обмен валют|تحويل العملات|Conversion de devises|Обмін валют');
registerSkillCaption('place.roman','ספרות רומיות|Roman numerals|Римские цифры|الأرقام الرومانية|Chiffres romains|Римські цифри');
registerSkillCaption('mul.distribute','חוק הפילוג');
registerSkillCaption('rounding.compareEstimate div.compareEstimate','השוואה בעזרת אומדן|Comparing estimates|Сравнение оценок|مقارنة التقديرات|Comparer des estimations|Порівняння оцінок');
registerSkillCaption('rounding.c0','עיגול לעשרות|Nearest ten|Округление до десятков|التقريب لأقرب عشرة|Arrondir à la dizaine|Округлення до десятків');
registerSkillCaption('rounding.c1','עיגול למאות|Nearest hundred|Округление до сотен|التقريب لأقرب مئة|Arrondir à la centaine|Округлення до сотень');
registerSkillCaption('rounding.c2','אומדן סכום|Estimating sums|Оценка суммы|تقدير المجموع|Estimer une somme|Оцінка суми');
registerSkillCaption('divisibility.divides','חלוקה ללא שארית|Dividing evenly|Деление нацело|القسمة دون باقٍ|Diviser sans reste|Ділення націло');
registerSkillCaption('divisibility.c0 divisibility.c1 divisibility.c2','בדיקת התחלקות לפי|Divisibility by|Делимость на|القابلية للقسمة على|Divisibilité par|Подільність на');
registerSkillCaption('divisibility.factor','גורם ראשוני חסר|Missing prime factor|Пропущенный простой множитель|العامل الأولي الناقص|Facteur premier manquant|Пропущений простий множник');
registerSkillCaption('order.v0 order.c0','כפל לפני חיבור|Multiplication before addition|Умножение перед сложением|الضرب قبل الجمع|Multiplier avant d’additionner|Множення перед додаванням');
registerSkillCaption('order.v1 order.c1','סוגריים תחילה|Brackets first|Сначала скобки|الأقواس أولًا|Les parenthèses d’abord|Спочатку дужки');
registerSkillCaption('order.v2 order.c2 negatives.c2','שילוב פעולות|Mixed operations|Смешанные действия|عمليات متنوعة|Opérations combinées|Комбіновані дії');
registerSkillCaption('fractions_half.shadeCells fractions.shadeCells','צביעת חלק מצורה|Shading fractions|Закрашивание долей|تلوين الكسور|Colorier des fractions|Зафарбовування частин');
registerSkillCaption('fractions_half.v0','חצי מכמות|Half of a set|Половина количества|نصف الكمية|La moitié d’une quantité|Половина кількості');
registerSkillCaption('fractions_half.v1','רבע מכמות|A quarter of a set|Четверть количества|ربع الكمية|Le quart d’une quantité|Чверть кількості');
registerSkillCaption('fractions_unit.v0','חמישית מכמות|One fifth of a set|Пятая часть|خُمس الكمية|Un cinquième|П’ята частина');
registerSkillCaption('fractions_unit.v1','שישית מכמות|One sixth of a set|Шестая часть|سُدس الكمية|Un sixième|Шоста частина');
registerSkillCaption('fractions_unit.v2','שליש מכמות|One third of a set|Треть количества|ثلث الكمية|Un tiers|Третина кількості');
registerSkillCaption('fractions.compareFractions','השוואת שברים|Comparing fractions|Сравнение дробей|مقارنة الكسور|Comparer des fractions|Порівняння дробів');
registerSkillCaption('fractions.fractionBenchmark','השוואה לחצי|Comparing with one half|Сравнение с половиной|المقارنة بالنصف|Comparer à un demi|Порівняння з половиною');
registerSkillCaption('fractions.estimateFraction','עיגול לשלם|Nearest whole number|Округление до целого|التقريب لأقرب عدد صحيح|Arrondir à l’entier|Округлення до цілого');
registerSkillCaption('fractions.c0','שבר מכמות|Fraction of a quantity|Дробь от числа|كسر من كمية|Fraction d’une quantité|Дріб від числа');
registerSkillCaption('ד.fractions.c1 fractions.v0','שברים שווים|Equivalent fractions|Равные дроби|الكسور المتكافئة|Fractions équivalentes|Рівні дроби');
registerSkillCaption('ו.fractions.c1','חלוקה לחלקי ליטר|Fractional servings|Доли литра|أجزاء اللتر|Fractions de litre|Частини літра');
registerSkillCaption('fractions.c2','שברים במתכונים|Fractions in recipes|Дроби в рецептах|الكسور في الوصفات|Fractions en cuisine|Дроби в рецептах');
registerSkillCaption('fractions.v2','השלמת המונה|Missing numerator|Пропущенный числитель|البسط الناقص|Numérateur manquant|Пропущений чисельник');
registerSkillCaption('fractions.common','מכנה משותף|Common denominator|Общий знаменатель|المقام المشترك|Dénominateur commun|Спільний знаменник');
registerSkillCaption('fractions.fractionLine','שברים על הישר|Fractions on a number line|Дроби на прямой|الكسور على خط الأعداد|Fractions sur une droite|Дроби на прямій');
registerSkillCaption('fractions.fractionProduct','כפל שברים|Multiplying fractions|Умножение дробей|ضرب الكسور|Multiplier des fractions|Множення дробів');
registerSkillCaption('decimals.decimalColumn','חיבור במאונך|Column addition|Сложение столбиком|الجمع العمودي|Addition posée|Додавання стовпчиком');
registerSkillCaption('decimals.decimalSub','חיסור עשרוניים|Subtracting decimals|Вычитание десятичных дробей|طرح الأعداد العشرية|Soustraire des décimaux|Віднімання десяткових дробів');
registerSkillCaption('decimals.v2','השוואת עשרוניים|Comparing decimals|Сравнение десятичных дробей|مقارنة الأعداد العشرية|Comparer des décimaux|Порівняння десяткових дробів');
registerSkillCaption('decimals.decimalSeq','סדרות עשרוניות|Decimal sequences|Десятичные последовательности|متتاليات عشرية|Suites décimales|Десяткові послідовності');
registerSkillCaption('decimals.c1','חילוק בעשר|Dividing by ten|Деление на десять|القسمة على عشرة|Diviser par dix|Ділення на десять');
registerSkillCaption('percent.v0','משבר לאחוז|Fractions to percentages|Из дробей в проценты|من كسر إلى نسبة مئوية|Des fractions aux pourcentages|Від дробів до відсотків');
registerSkillCaption('ה.percent.c0','אחוזים בלוח המאה|Percent on a hundred grid|Проценты на сетке из ста клеток|النسب على شبكة المئة|Pourcentages sur quadrillage|Відсотки на сітці зі ста клітинок');
registerSkillCaption('ה.percent.c2','האחוז החסר|Missing percentage|Недостающий процент|النسبة الناقصة|Pourcentage manquant|Відсутній відсоток');
registerSkillCaption('ו.percent.c0','אחוז מכמות|Percent of a quantity|Процент от числа|نسبة من كمية|Pourcentage d’une quantité|Відсоток від числа');
registerSkillCaption('percent.percentTable','טבלת אחוזים|Percentage tables|Таблица процентов|جدول النسب المئوية|Tableau de pourcentages|Таблиця відсотків');
registerSkillCaption('percent.c1','מחיר אחרי הנחה|Discounted price|Цена со скидкой|السعر بعد الخصم|Prix après réduction|Ціна зі знижкою');
registerSkillCaption('ו.percent.c2','המחיר המקורי|Original price|Исходная цена|السعر الأصلي|Prix initial|Початкова ціна');
registerSkillCaption('ratio.c0','יחס בתערובות|Mixing ratios|Соотношения в смесях|نسب الخلط|Proportions des mélanges|Пропорції в сумішах');
registerSkillCaption('ratio.c1','חלוקה לפי יחס|Sharing in a ratio|Деление в заданном отношении|التقسيم حسب النسبة|Partage selon un rapport|Поділ у заданому відношенні');
registerSkillCaption('ratio.c2','קנה מידה|Map scale|Масштаб карты|مقياس الرسم|Échelle d’une carte|Масштаб карти');
registerSkillCaption('ratio.recipe','התאמת כמויות במתכון|Scaling recipes|Пропорции в рецептах|تعديل كميات الوصفة|Adapter une recette|Пропорції в рецептах');

registerSkillCaption('shapes.v0','ספירת צלעות');
registerSkillCaption('shapes.corners','ספירת קודקודים');
registerSkillCaption('shapes.faces volume.faces','ספירת פאות|Counting faces|Подсчёт граней|عدّ الأوجه|Compter les faces|Лічба граней');
registerSkillCaption('shapes.transform','זיהוי הזזה|Spot the translation|Параллельный перенос|تحديد الإزاحة|Reconnaître une translation|Паралельне перенесення');
registerSkillCaption('shapes.triangleType','משולש ישר זווית|Right triangles|Прямоугольные треугольники|المثلثات القائمة|Triangles rectangles|Прямокутні трикутники');
registerSkillCaption('shapes.rightAngles','זוויות ישרות');
registerSkillCaption('shapes.diagonal','אלכסונים מקודקוד|Diagonals from a vertex|Диагонали из вершины|الأقطار من رأس|Diagonales d’un sommet|Діагоналі з вершини');
registerSkillCaption('shapes.symmetry','צירי סימטריה|Lines of symmetry|Оси симметрии|محاور التماثل|Axes de symétrie|Осі симетрії');
registerSkillCaption('shapes.pairLines','מקבילים ומאונכים|Parallel and perpendicular lines|Параллельные и перпендикулярные прямые|المستقيمات المتوازية والمتعامدة|Parallèles et perpendiculaires|Паралельні й перпендикулярні прямі');
registerSkillCaption('shapes.congruent','משולשים חופפים|Congruent triangles|Равные треугольники|مثلثات متطابقة|Triangles superposables|Рівні трикутники');
registerSkillCaption('shapes.height','גובה במשולש|Triangle height|Высота треугольника|ارتفاع المثلث|Hauteur du triangle|Висота трикутника');
registerSkillCaption('angles.classifyAngle','סוגי זוויות|Types of angles|Виды углов|أنواع الزوايا|Types d’angles|Види кутів');
registerSkillCaption('angles.c0','זוויות צמודות|Angles on a straight line|Смежные углы|زوايا على خط مستقيم|Angles sur une droite|Суміжні кути');
registerSkillCaption('angles.c1','זוויות משלימות|Complementary angles|Углы в сумме 90°|الزوايا المتتامة|Angles complémentaires|Кути із сумою 90°');
registerSkillCaption('angles.c2','זוויות בסיס|Base angles|Углы при основании|زاويتا القاعدة|Angles à la base|Кути при основі');
registerSkillCaption('angles.v0','זווית חדה במשולש|Acute angle in a triangle|Острый угол треугольника|زاوية حادة في مثلث|Angle aigu du triangle|Гострий кут трикутника');
registerSkillCaption('angles.v1','השלמה לזווית שטוחה|Completing a straight angle|Дополнение до 180°|إكمال زاوية مستقيمة|Compléter un angle plat|Доповнення до 180°');
registerSkillCaption('angles.v2','זווית הראש|Apex angle|Угол при вершине|زاوية الرأس|Angle au sommet|Кут при вершині');
registerSkillCaption('area.tiles','ספירת יחידות שטח|Counting unit squares|Подсчёт единичных квадратов|عدّ مربعات الوحدة|Compter les carrés unités|Лічба одиничних квадратів');
registerSkillCaption('area.perimeter','היקף');
registerSkillCaption('area.v0','שטח מלבן|Rectangle area|Площадь прямоугольника|مساحة المستطيل|Aire du rectangle|Площа прямокутника');
registerSkillCaption('area.v1','שטח משולש|Triangle area|Площадь треугольника|مساحة المثلث|Aire du triangle|Площа трикутника');
registerSkillCaption('area.v2','שטח מקבילית|Parallelogram area|Площадь параллелограмма|مساحة متوازي الأضلاع|Aire du parallélogramme|Площа паралелограма');
registerSkillCaption('area.c0','שטח ערוגה משולשת|Triangular garden beds|Треугольная клумба|مساحة حوض مثلث|Parterre triangulaire|Трикутна клумба');
registerSkillCaption('area.c1','שטח טרפז');
registerSkillCaption('area.c2','היקף אחרי חיתוך|Perimeter after a cut|Периметр после выреза|المحيط بعد القص|Périmètre après découpe|Периметр після вирізу');
registerSkillCaption('circle.c0','מרדיוס לקוטר|Radius to diameter|От радиуса к диаметру|من نصف القطر إلى القطر|Du rayon au diamètre|Від радіуса до діаметра');
registerSkillCaption('circle.c1','היקף מעגל|Circumference|Длина окружности|محيط الدائرة|Circonférence|Довжина кола');
registerSkillCaption('circle.c2','שטח עיגול|Circle area|Площадь круга|مساحة الدائرة|Aire du disque|Площа круга');
registerSkillCaption('volume.c0','נפח תיבה|Box volume|Объём коробки|حجم متوازي المستطيلات|Volume d’une boîte|Об’єм коробки');
registerSkillCaption('volume.c1','שטח פנים של קובייה|Cube surface area|Площадь поверхности куба|مساحة سطح المكعب|Aire totale du cube|Площа поверхні куба');
registerSkillCaption('ז.volume.c1 ד.volume.c2','שטח פנים של תיבה|Box surface area|Площадь поверхности коробки|مساحة سطح متوازي المستطيلات|Aire totale d’une boîte|Площа поверхні коробки');
registerSkillCaption('volume.c2','נפח מנסרה משולשת|Triangular prism volume|Объём треугольной призмы|حجم المنشور الثلاثي|Volume d’un prisme triangulaire|Об’єм трикутної призми');
registerSkillCaption('volume.v0','נפח לפי שרטוט|Volume from a diagram|Объём по чертежу|الحجم من الرسم|Volume d’après un dessin|Об’єм за рисунком');
registerSkillCaption('volume.v1','נפח קובייה|Cube volume|Объём куба|حجم المكعب|Volume du cube|Об’єм куба');
registerSkillCaption('volume.v2','שטח בסיס כפול גובה|Base area times height|Площадь основания и высота|مساحة القاعدة في الارتفاع|Aire de base et hauteur|Площа основи й висота');
registerSkillCaption('volume.net','קיפול פריסות|Folding nets|Сборка по развёртке|طيّ الشبكات|Plier un patron|Складання розгорток');
registerSkillCaption('volume.cone','נפח חרוט|Cone volume|Объём конуса|حجم المخروط|Volume du cône|Об’єм конуса');
registerSkillCaption('volume.cylinder','נפח גליל|Cylinder volume|Объём цилиндра|حجم الأسطوانة|Volume du cylindre|Об’єм циліндра');
registerSkillCaption('volume.surface','שטח פנים של גליל|Cylinder surface area|Площадь поверхности цилиндра|مساحة سطح الأسطوانة|Aire totale du cylindre|Площа поверхні циліндра');
registerSkillCaption('data.v0','דיאגרמת עמודות');
registerSkillCaption('ב.data.v1','דיאגרמת תמונות');
registerSkillCaption('data.v1 graphs.v0','עמודות כפולות');
registerSkillCaption('data.totalTable','סכום מתוך טבלה|Totals from a table|Сумма по таблице|المجموع من الجدول|Total d’un tableau|Сума за таблицею');
registerSkillCaption('data.average','חישוב ממוצע|Finding the mean|Среднее арифметическое|المتوسط الحسابي|Calculer la moyenne|Середнє арифметичне');
registerSkillCaption('data.c1','ממוצע באימונים|Average per practice|Среднее за тренировку|المتوسط لكل تدريب|Moyenne par entraînement|Середнє за тренування');
registerSkillCaption('data.c2','ערך חסר לפי הממוצע|Missing value from a mean|Число по среднему|القيمة الناقصة من المتوسط|Valeur manquante et moyenne|Число за середнім');
registerSkillCaption('data.median','חציון|Median|Медиана|الوسيط|Médiane|Медіана');
registerSkillCaption('data.mode','השכיח|Mode|Мода|المنوال|Mode|Мода');
registerSkillCaption('probability.v1','הצבע הנפוץ יותר|The more common color|Более частый цвет|اللون الأكثر شيوعًا|La couleur majoritaire|Частіший колір');
registerSkillCaption('probability.v2','מכמויות לאחוזים|Counts to percentages|От количеств к процентам|من الكميات إلى النسب|Des effectifs aux pourcentages|Від кількості до відсотків');
registerSkillCaption('probability.v0','הגרלת גולות|Drawing marbles|Выбор шарика|سحب الكرات|Tirage de billes|Вибір кульки');
registerSkillCaption('probability.c0','שכיחות יחסית|Relative frequency|Относительная частота|التكرار النسبي|Fréquence relative|Відносна частота');
registerSkillCaption('probability.c1','בחירה אקראית בסקר|Random survey selection|Случайный выбор в опросе|اختيار عشوائي من استطلاع|Tirage dans un sondage|Випадковий вибір в опитуванні');
registerSkillCaption('probability.c2','עדכון שכיחות יחסית|Updating relative frequency|Пересчёт частоты|تحديث التكرار النسبي|Actualiser une fréquence|Оновлення відносної частоти');
registerSkillCaption('coordinates.c0','קריאת ערך x|Reading x|Координата x|قراءة الإحداثي x|Lire l’abscisse|Координата x');
registerSkillCaption('coordinates.c1','תנועה ימינה|Moving right|Сдвиг вправо|الحركة يمينًا|Déplacement vers la droite|Рух праворуч');
registerSkillCaption('coordinates.c2','אורך קטע אופקי|Horizontal distance|Расстояние по горизонтали|المسافة الأفقية|Distance horizontale|Відстань по горизонталі');
registerSkillCaption('coordinates.v0','קריאת ערך y|Reading y|Координата y|قراءة الإحداثي y|Lire l’ordonnée|Координата y');
registerSkillCaption('coordinates.v1','מיקום על הציר האופקי|Horizontal position|Положение по горизонтали|الموقع الأفقي|Position horizontale|Положення по горизонталі');
registerSkillCaption('coordinates.v2','מיקום על הציר האנכי|Vertical position|Положение по вертикали|الموقع الرأسي|Position verticale|Положення по вертикалі');
registerSkillCaption('negatives.c0','שינוי בטמפרטורה|Temperature changes|Изменение температуры|تغير درجة الحرارة|Variation de température|Зміна температури');
registerSkillCaption('negatives.c1','עומק וגובה|Depth and height|Глубина и высота|العمق والارتفاع|Profondeur et hauteur|Глибина й висота');
registerSkillCaption('negatives.v0','חיבור עם מספר שלילי|Adding a negative number|Сложение с отрицательным числом|الجمع مع عدد سالب|Addition avec un négatif|Додавання з від’ємним числом');
registerSkillCaption('negatives.v1','חיסור מספר שלילי|Subtracting a negative|Вычитание отрицательного числа|طرح عدد سالب|Soustraire un négatif|Віднімання від’ємного числа');
registerSkillCaption('negatives.v2','סידור מספרים מכוונים|Ordering signed numbers|Порядок чисел со знаком|ترتيب الأعداد الموجهة|Ordonner des nombres relatifs|Порядок чисел зі знаком');
registerSkillCaption('negatives.v3','כפל מספרים שליליים|Multiplying negatives|Умножение отрицательных чисел|ضرب الأعداد السالبة|Multiplier des négatifs|Множення від’ємних чисел');
registerSkillCaption('negatives.v4','חילוק מספר שלילי|Dividing a negative|Деление отрицательного числа|قسمة عدد سالب|Diviser un négatif|Ділення від’ємного числа');
registerSkillCaption('transforms.c0','שיקוף בציר y|Reflection across the y-axis|Отражение относительно оси y|انعكاس حول محور y|Symétrie par rapport à l’axe y|Відбиття відносно осі y');
registerSkillCaption('transforms.c1','הזזת מלבן|Translating a rectangle|Перенос прямоугольника|إزاحة مستطيل|Translation d’un rectangle|Перенесення прямокутника');
registerSkillCaption('transforms.c2','סיבוב סביב הראשית|Rotation about the origin|Поворот вокруг начала координат|دوران حول نقطة الأصل|Rotation autour de l’origine|Поворот навколо початку координат');
registerSkillCaption('transforms.v0','שיקוף נקודה|Reflecting a point|Отражение точки|انعكاس نقطة|Symétrie d’un point|Відбиття точки');
registerSkillCaption('transforms.v1','חצי סיבוב|Half turn|Полуоборот|نصف دورة|Demi-tour|Півоберт');
registerSkillCaption('transforms.v2','שיקוף עם ערך שלילי|Reflecting negative coordinates|Отражение с отрицательной координатой|انعكاس بإحداثي سالب|Symétrie et coordonnées négatives|Відбиття з від’ємною координатою');
registerSkillCaption('powers.c0','ריבוע של מספר|Squaring a number|Квадрат числа|مربع عدد|Carré d’un nombre|Квадрат числа');
registerSkillCaption('powers.c1','משטח ריבוע לצלע|Square area to side length|Сторона по площади|من مساحة المربع إلى ضلعه|Du carré à son côté|Сторона за площею');
registerSkillCaption('powers.c2','סדר פעולות עם חזקות|Order of operations with powers|Порядок действий со степенями|ترتيب العمليات مع القوى|Priorités avec puissances|Порядок дій зі степенями');
registerSkillCaption('powers.v0','שורש ריבועי|Square roots|Квадратные корни|الجذور التربيعية|Racines carrées|Квадратні корені');
registerSkillCaption('powers.v1','חזקה וחיסור|Powers and subtraction|Степени и вычитание|القوى والطرح|Puissances et soustraction|Степені й віднімання');
registerSkillCaption('powers.v2','חזקות ושורשים|Powers and roots|Степени и корни|القوى والجذور|Puissances et racines|Степені й корені');
registerSkillCaption('pythagoras.c0','מסלול אלכסוני|Diagonal paths|Путь по диагонали|مسار قطري|Trajet en diagonale|Шлях по діагоналі');
registerSkillCaption('pythagoras.c1','צלע לפי אלכסון המלבן|Side from a diagonal|Сторона по диагонали|الضلع من القطر|Côté à partir de la diagonale|Сторона за діагоналлю');
registerSkillCaption('pythagoras.c2','מרחק בין נקודות|Distance between points|Расстояние между точками|المسافة بين نقطتين|Distance entre deux points|Відстань між точками');
registerSkillCaption('pythagoras.v0','מציאת היתר|Finding the hypotenuse|Поиск гипотенузы|إيجاد الوتر|Trouver l’hypoténuse|Знаходження гіпотенузи');
registerSkillCaption('pythagoras.v1','מציאת ניצב חסר|Finding a missing leg|Поиск катета|إيجاد الضلع القائم الناقص|Trouver le côté manquant|Знаходження катета');
registerSkillCaption('pythagoras.v2','יתר במשולש מוגדל|Hypotenuse of a scaled triangle|Гипотенуза увеличенного треугольника|وتر مثلث مكبّر|Hypoténuse du triangle agrandi|Гіпотенуза збільшеного трикутника');
registerSkillCaption('algebra.c0','הצבה בנוסחת מחיר|Price formulas|Формулы стоимости|حساب السعر بالصيغة|Formules de prix|Формули вартості');
registerSkillCaption('algebra.v0','הצבת מספר חיובי|Positive substitution|Подстановка положительного числа|تعويض عدد موجب|Remplacer par un positif|Підстановка додатного числа');
registerSkillCaption('algebra.v1','הצבת מספר שלילי|Negative substitution|Подстановка отрицательного числа|تعويض عدد سالب|Remplacer par un négatif|Підстановка від’ємного числа');
registerSkillCaption('algebra.v2','מציאת המקדם|Finding coefficients|Поиск коэффициента|إيجاد المعامل|Trouver le coefficient|Знаходження коефіцієнта');
registerSkillCaption('algebra.v3','פתיחת סוגריים|Expanding brackets|Раскрытие скобок|فك الأقواس|Développer une expression|Розкриття дужок');
registerSkillCaption('algebra.v4','שני זוגות סוגריים|Two sets of brackets|Две пары скобок|زوجان من الأقواس|Deux paires de parenthèses|Дві пари дужок');
registerSkillCaption('equations.v3','סכום בתוך סוגריים|Sum in brackets|Сумма в скобках|مجموع داخل قوسين|Somme entre parenthèses|Сума в дужках');
registerSkillCaption('graphs.c0','מחיר לפי זמן|Cost over time|Цена и время|السعر مع الزمن|Prix selon le temps|Вартість і час');
registerSkillCaption('graphs.c1','ירידה במפלס המים|Falling water levels|Снижение уровня воды|انخفاض منسوب المياه|Baisse du niveau d’eau|Зниження рівня води');
registerSkillCaption('graphs.c2','מרחק וזמן|Distance and time|Расстояние и время|المسافة والزمن|Distance et temps|Відстань і час');
registerSkillCaption('graphs.v1','דיאגרמת עיגול');
registerSkillCaption('graphs.v2','נקודת שיא|Peak value|Максимум графика|القيمة القصوى|Valeur maximale|Максимум графіка');
registerSkillCaption('graphs.v3','שינוי במרחק|Change in distance|Изменение расстояния|تغير المسافة|Variation de distance|Зміна відстані');
registerSkillCaption('graphs.v4','שינוי בגובה|Change in height|Изменение высоты|تغير الارتفاع|Variation de hauteur|Зміна висоти');


function buildPracticeChoices(choices) {
  const account = window._fbUser;
  const grid = document.getElementById('practiceChoices');
  const mixedButton = document.getElementById('mixedPractice');
  const mixed = choices.find(choice => !choice.make);
  const skills = choices.filter(choice => choice.make);
  function configureMix(level){
    const deck=skills.map(({make,diff},id)=>({make,diff,id})).filter(c=>level==='mix'||c.diff===level);
    mixedButton.querySelector('.practice-level')?.remove();
    mixedButton.hidden=!mixed||deck.length<2;
    if(mixed) mixedButton.append(practiceLevelBadge(level));
    mixedButton.onclick=()=>{if(account===window._fbUser)startCat(level,deck);};
  }
  configureMix('mix');
  grid.replaceChildren();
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
      if (key === 'all') {
        const full = document.createElement('span');
        full.className = 'filter-full';
        full.textContent = 'כל הרמות';
        const short = document.createElement('span');
        short.className = 'filter-short';
        short.textContent = 'הכול';
        tab.append(full,short);
      } else {
        tab.dataset.level = key;
        tab.textContent = levels[key];
      }
      tab.setAttribute('aria-pressed', String(key === 'all'));
      tab.onclick = () => {
        if(!tab.isConnected)return;
        configureMix(key==='all'?'mix':key);
        for (const item of list.children) item.hidden = key !== 'all' && item.dataset.level !== key;
        for (const other of filters.children) other.setAttribute('aria-pressed', String(other === tab));
      };
      filters.append(tab);
    }
    grid.append(filters);
  }
  grid.append(list);
  skills.forEach((choice,index) => {
    const row = document.createElement('article');
    row.className = 'skill-row';
    row.dataset.level = choice.diff;
    const number = document.createElement('span');
    number.className = 'skill-number';
    number.setAttribute('aria-hidden','true');
    number.textContent = index + 1;

    const title = document.createElement('h2');
    title.id = 'skill-title-' + index;
    const key = qs.cat + '.' + choice.key;
    const grade = window.GRADE_CONFIG?.gradeId || window._grade;
    const label = skillCaptions.get(grade + '.' + key) || skillCaptions.get(key) || choice.label;
    title.textContent = label || 'מסלול';
    const divisor = qs.cat === 'divisibility' && /^c[012]$/.test(choice.key)
      ? ({ג:[2,5,10],ד:[3,6,9]})[grade]?.[choice.key[1]] : undefined;
    const limit = choice.limit || divisor || (!label && index + 1);
    if (limit) {
      const value = document.createElement('bdi');
      value.textContent = limit;
      title.append(' ',value);
    }

    const actions = document.createElement('div');
    actions.className = 'skill-actions';
    const example = document.createElement('div');
    example.className = 'skill-example';
    example.id = 'skill-example-' + index;
    example.hidden = true;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'skill-toggle';
    toggle.textContent = 'דוגמה';
    toggle.setAttribute('aria-controls',example.id);
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-describedby',title.id);
    toggle.onclick = () => {
      example.hidden = !example.hidden;
      toggle.setAttribute('aria-expanded',String(!example.hidden));
      if (example.hidden || example.childElementCount) return;
      const sample = choice.make();
      const prompt = document.createElement('div');
      prompt.className = 'choice-example';
      prompt.innerHTML = questionPrompt(sample);
      example.append(prompt);
      appendChoicePreview(example,sample);
      if (sample.visual || sample.shapeHtml) {
        const preview = document.createElement('div');
        preview.className = 'choice-preview';
        preview.inert = true;
        mountQuestionVisual(preview,sample);
        preview.querySelectorAll('button,.visual-controls,.visual-feedback').forEach(node=>node.remove());
        if (preview.querySelector('svg,canvas,img,.fraction-cell-grid') || preview.textContent.trim().length > 1) example.append(preview);
      }
    };
    const start = document.createElement('button');
    start.type = 'button';
    start.className = 'skill-start';
    start.textContent = 'התחילו לתרגל';
    start.setAttribute('aria-describedby',title.id);
    start.onclick = () => {if(start.isConnected)startCat(choice.diff,choice.make);};
    actions.append(toggle,start);
    row.append(number,title,practiceLevelBadge(choice.diff),actions,example);
    list.append(row);
  });
}
