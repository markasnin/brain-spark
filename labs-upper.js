// Grades 4–6. Original tasks based on skills from the Examples worksheets.
// Construct problems only on demand so opening the practice menu consumes no random numbers.
function upperLabs(grade,cat,edition=10) {
  const fourth=grade==='ד', fifth=grade==='ה', sixth=grade==='ו';
  const easy=(id,title,build)=>lab(id,'easy',title,build);
  const mid=(id,title,build)=>lab(id,'medium',title,build);
  const hard=(id,title,build)=>lab(id,'hard',title,build);
  const blank='מהו המספר החסר?|What number is missing?|Какого числа не хватает?|ما العدد الناقص؟|Quel nombre manque ?|Якого числа бракує?';
  const calc='חשבו.|Calculate.|Вычисли.|احسب.|Calcule.|Обчисли.';
  const pattern='המשיכו באותם צעדים. מה חסר?|Keep the same step. What is missing?|Продолжи с тем же шагом. Что пропущено?|تابع بالخطوة ذاتها. ما العدد الناقص؟|Garde le même pas. Quel nombre manque ?|Продовж з тим самим кроком. Що пропущено?';
  const formula=(expression,answer,title=blank,options={})=>task(title,answer,[],{expression,...options});
  const fr=(expression,answer)=>formula(expression,answer,blank,{board:'fraction'});
  const digits=(n,p)=>Number((n/p).toFixed(4));
  const fractionDigits=(n,d)=>n+'/'+d;
  const m=rnd;
  const number=()=>fourth?m(121,899):m(1200,8900);
  const multiple=()=>fourth?m(3,9):m(11,29);
  const grid=(w,h)=>worksheetGrid(w,h,()=>'', '',()=>false);
  const shapes=(body)=>worksheetDiagram(body);
  const picture=(body,answer,text,values=[])=>task(text,answer,values,{visual:shapes(body)});
  const percent=(v)=>v+'%';
  const pctBase=()=>fifth?pick([10,25,50,75]):pick([5,15,20,30,35,40,45,60,65,80]);
  const matchTotal='איזון סכומים|Balancing sums|Равные суммы|موازنة المجاميع|Sommes égales|Рівні суми';
  const unitRate='מחיר ליחידה|Unit price|Цена за единицу|سعر الوحدة|Prix unitaire|Ціна за одиницю';
  const next='המשך סדרה|Continue the pattern|Продолжение ряда|متابعة النمط|Suite à compléter|Продовження ряду';
  const missingDigit='הספרה החסרה|Missing digit|Пропущенная цифра|الرقم الناقص|Chiffre manquant|Пропущена цифра';
  const neededDigit='איזו ספרה מתאימה במקום הריבוע?|Which digit goes in the square?|Какая цифра нужна в квадрате?|ما الرقم المناسب في المربع؟|Quel chiffre va dans la case ?|Яку цифру вписати у квадрат?';
  const byGrade=(a,b,c)=>fourth?a:fifth?b:c;
  switch(cat) {
    // addition-and-subtraction-4, kesher-bein-peulot-4, long-division-5th
    case 'add':return [
      easy('bridge','חיבור לעוגן עגול|Make a round sum|Круглая сумма|مجموع من مضاعفات العشرة|Somme ronde|Кругла сума',()=>{
        const a=number(),b=number(),t=fourth?1000:10000;
        return formula(`${a} + ${b} + ${t-a}`,b+t,calc);
      }),
      mid('lost-digit',missingDigit,()=>{
        const a=number(),b=number(),pos=fourth?1:2;
        return formula(`${String(a).slice(0,pos)}□${String(a).slice(pos+1)} + ${b} = ${a+b}`,Number(String(a)[pos]),neededDigit);
      }),
      hard('sum-balance',matchTotal,()=>{
        const a=number(),b=number(),gap=m(11,fourth?89:920);
        return formula(`${a} + ${b} = ${a+gap} + □`,b-gap);
      })
    ];
    case 'sub':return [
      easy('return','חוזרים להתחלה|Find the start|Найди начало|إيجاد البداية|Nombre de départ|Знайди початок',()=>{
        const a=number(),b=number();
        return formula(`□ − ${b} = ${a}`,a+b);
      }),
      mid('two-jumps','שתי קפיצות לאחור|Two jumps back|Два прыжка назад|قفزتان للخلف|Deux bonds en arrière|Два стрибки назад',()=>{
        const a=number(),b=number(),t=fourth?2000:20000;
        return formula(`${t} − ${a} − ${b}`,t-a-b,calc);
      }),
      hard('same-gap','הפרשים שווים|Equal differences|Равные разности|فروق متساوية|Différences égales|Рівні різниці',()=>{
        const a=number(),b=number(),c=m(15,fourth?95:870);
        return formula(`${a+b} − ${a} = □ − ${a-c}`,a+b-c);
      })
    ];
    case 'mul':return [
      easy('product-shift','כפל בעשרות|Multiples of ten|Умножение на десятки|الضرب بالعشرات|Dizaines entières|Множення на десятки',()=>{
        const a=multiple(),b=m(12,46),x=10*a*b;
        return formula(`${a*10} × ${b}`,x,calc,{choices:[x,x/10,x*10,x+10*a]});
      }),
      mid('product-bridge','כפל סביב מספר עגול|Near a round number|Около круглого числа|قريب من عدد مستدير|Produit astucieux|Біля круглого числа',()=>{
        const a=fourth?m(12,75):m(105,385),b=fourth?pick([19,29,49]):pick([99,199,299]);
        return formula(`${a} × ${b} = ${a} × ${b+1} − □`,a);
      }),
      hard('rows-more','מוסיפים שורות|Extra rows|Дополнительные ряды|صفوف إضافية|Rangées en plus|Додаткові ряди',()=>{
        const a=multiple(),b=m(12,42),c=m(2,8);
        return task('באולם # שורות של @ מושבים. מוסיפים % שורות באותו גודל. כמה מושבים יש עכשיו?|A hall has # rows of @ seats. Add % rows of the same size. How many seats are there now?|В зале ряды по @ мест. Было # рядов, добавили ещё %. Сколько мест стало?|في القاعة # صفوف في كل منها @ مقعدًا. أضفنا % صفوف مماثلة. كم مقعدًا أصبح فيها؟|Une salle a # rangées de @ sièges. On ajoute % rangées identiques. Combien de sièges en tout ?|У залі ряди по @ місць. Було # рядів, додали ще %. Скільки стало місць?',(a+c)*b,[a,b,c]);
      })
    ];
    case 'div':return [
      easy('pack-price',unitRate,()=>{
        const a=multiple(),b=m(11,55);
        return task('מחיר # כרטיסים זהים הוא @ ₪. כמה שקלים עולה כרטיס אחד?|# identical tickets cost @ shekels. How many shekels for one ticket?|За # одинаковых билетов заплатили @ шекелей. Сколько шекелей стоит один билет?|ثمن # تذاكر متساوية السعر هو @ شيكل. كم شيكلًا ثمن التذكرة؟|# billets identiques coûtent @ shekels. Combien de shekels pour un billet ?|За # однакових квитків заплатили @ шекелів. Скільки шекелів коштує один квиток?',b,[a,a*b]);
      }),
      mid('rest','שארית החלוקה|Find the remainder|Найди остаток|باقي القسمة|Reste de division|Остача від ділення',()=>{
        const a=multiple(),b=fourth?m(14,86):m(110,242),r=m(1,a-1);
        return formula(`${a*b+r} ÷ ${a}`,r,'מה השארית בחילוק?|What is the remainder?|Чему равен остаток?|ما باقي القسمة؟|Quel est le reste ?|Яка остача від ділення?');
      }),
      hard('same-quotient','מנות שוות|Equal quotients|Равные частные|نواتج قسمة متساوية|Quotients égaux|Рівні частки',()=>{
        const a=multiple(),b=fourth?m(20,98):m(110,247),c=a+m(2,8);
        return formula(`${a*b} ÷ ${a} = □ ÷ ${c}`,b*c);
      })
    ];
    case 'divisibility':return [
      easy('next-multiple','כפולה קרובה|Next multiple|Ближайшее кратное|المضاعف التالي|Multiple suivant|Наступне кратне',()=>{
        const d=pick([3,4,5,6,9]),r=m(1,d-1);
        return task('כמה לפחות נוסיף ל־# כדי לקבל כפולה של @?|What is the least you can add to # to get a multiple of @?|Сколько надо прибавить к #, чтобы получить ближайшее большее кратное @?|ما أقل عدد نضيفه إلى # لنحصل على مضاعف لـ @؟|Quel est le plus petit entier positif à ajouter à # pour obtenir un multiple de @ ?|Скільки додати до #, щоб отримати найближче більше кратне @?',d-r,[m(24,96)*d+r,d]);
      }),
      mid('common-multiple','שני מחלקים|Two divisors|Два делителя|قاسمان|Deux diviseurs|Два дільники',()=>{
        const [a,b,l]=pick([[2,3,6],[4,5,20],[3,5,15],[4,9,36]]),x=m(7,20)*l;
        return task('איזה מספר מתחלק גם ב־# וגם ב־@?|Which number is divisible by both # and @?|Какое число делится и на #, и на @?|أي عدد يقبل القسمة على # وعلى @ معًا؟|Quel nombre est divisible par # et par @ ?|Яке число ділиться і на #, і на @?',x,[a,b],{choices:[x,x+a,x-b,x+1],expression:worksheetShuffle([x,x+a,x-b,x+1]).join('  ·  ')});
      }),
      hard('digit-nine',missingDigit,()=>{
        const a=m(11,94),b=m(1,9),r=(9-(a*10+b)%9)%9;
        return formula(`${a}□${b}`,r,'מה הספרה הקטנה ביותר שתיתן מספר שמתחלק ב־9?|What is the smallest digit that makes this number divisible by 9?|Какая наименьшая цифра сделает число кратным 9?|ما أصغر رقم يجعل العدد يقبل القسمة على 9؟|Quel est le plus petit chiffre qui rend ce nombre divisible par 9 ?|Яка найменша цифра зробить число кратним 9?');
      })
    ];
    // math-order-4, math-order-5, PEMDAS-advanced, negative-numbers-4, roman-numerals
    case 'order':return [
      easy('order-chain','שרשרת פעולות|Operation chain|Цепочка действий|سلسلة عمليات|Chaîne de calculs|Ланцюжок дій',()=>{
        const a=m(3,12),b=m(3,10),c=m(2,7);
        return byGrade(formula(`${a} + ${b} × ${c} − 2`,a+b*c-2,calc),
          formula(`${a} × ${b} − ${b*c} ÷ ${b}`,a*b-c,calc),
          formula(`${a}² + ${b} × ${c} − ${b}`,a*a+b*c-b,calc));
      }),
      mid('order-brackets','בתוך הסוגריים|Inside parentheses|Внутри скобок|داخل القوسين|Entre parenthèses|У дужках',()=>{
        const a=m(2,8),b=m(3,11),c=m(3,9),d=m(2,7);
        return byGrade(formula(`(□ + ${b}) × ${a} = ${(b+c)*a}`,c),
          formula(`(${a*b+c} − □) ÷ ${a} + ${d} = ${b+d}`,c),
          formula(`${a} × (□ − ${c}) + ${d}² = ${a*b+d*d}`,b+c));
      }),
      hard('order-impact','השפעת הסוגריים|What changes?|Влияние скобок|أثر الأقواس|Effet des parenthèses|Вплив дужок',()=>{
        const a=m(2,14),b=m(2,12),c=m(3,8);
        const factor=byGrade(String(c),`(${c+4} − 4)`,`${c}²`);
        return formula(`(${a} + ${b}) × ${factor}\n${a} + ${b} × ${factor}`,a*((sixth?c*c:c)-1),
          'בכמה התוצאה הראשונה גדולה מהשנייה?|How much larger is the first result than the second?|На сколько первый результат больше второго?|بكم يزيد الناتج الأول على الثاني؟|De combien le premier résultat dépasse-t-il le second ?|На скільки перший результат більший за другий?');
      })
    ];
    case 'unknown':return [
      easy('missing-left','מוצאים את החלק|Find the part|Найди часть|إيجاد الجزء|Trouver la part|Знайди частину',()=>{
        const a=m(2,8),b=m(2,9);
        return byGrade(formula(`${a*b} + □ = ${a*(b+7)}`,a*7),
          fr(`${a}/${a+1} = □/${b*(a+1)}`,a*b),
          fr(`2/${a+1} × □ = ${2*b}`,b*(a+1)));
      }),
      mid('reverse-op','הפעולה ההפוכה|Reverse operation|Обратное действие|العملية العكسية|Opération inverse|Обернена дія',()=>{
        const a=m(3,9),b=m(4,12),c=m(2,7);
        return byGrade(formula(`${a*b+c} − □ × ${a} = ${c}`,b),
          fr(`□/${a} − 1/${a} = ${b}`,a*b+1),
          fr(`□ ÷ ${a}/${a+1} = ${b*(a+1)}`,a*b));
      }),
      hard('pair-box','שני ריבועים זהים|Twin squares|Два квадрата|مربعان متطابقان|Cases jumelles|Два квадрати',()=>{
        const x=m(3,15),d=m(3,7),p='אותו מספר בשני הריבועים. מהו?|Both squares contain the same number. What is it?|В обоих квадратах одно число. Какое?|في المربعين العدد نفسه. ما هو؟|Les deux cases cachent le même nombre. Lequel ?|В обох квадратах те саме число. Яке?';
        return formula(byGrade(`□ × ${d} + □ = ${x*(d+1)}`,`□/${d} + □/${2*d} = ${3*x}/${2*d}`,`□ × 1/${d} + □ = ${x*(d+1)}`),sixth?x*d:x,p);
      })
    ];
    case 'place':{
      const roman=n=>['','C','CC','CCC','CD','D','DC','DCC','DCCC','CM'][Math.floor(n/100)]+['','X','XX','XXX','XL','L','LX','LXX','LXXX','XC'][Math.floor(n/10)%10]+['','I','II','III','IV','V','VI','VII','VIII','IX'][n%10];
      if(sixth)return [
        easy('roman-code','פענוח ספרות רומיות|Roman numerals|Римские цифры|الأرقام الرومانية|Chiffres romains|Римські цифри',()=>{
          const a=m(14,99);
          return formula(roman(a),a,'כתבו את המספר בספרות רגילות.|Write the number in ordinary digits.|Запиши число обычными цифрами.|اكتب العدد بالأرقام العادية.|Écris ce nombre en chiffres usuels.|Запиши число звичайними цифрами.');
        }),
        mid('roman-compare','השוואה בספרות רומיות|Compare Roman numerals|Сравни римские числа|مقارنة أعداد رومانية|Comparer en chiffres romains|Порівняй римські числа',()=>{
          const a=m(25,247),d=m(3,38);
          return formula(`${roman(a+d)} − ${roman(a)}`,d,'חשבו וכתבו בספרות רגילות.|Calculate. Use ordinary digits.|Вычисли и запиши обычными цифрами.|احسب واكتب بالأرقام العادية.|Calcule et utilise les chiffres usuels.|Обчисли й запиши звичайними цифрами.');
        }),
        hard('roman-pattern',next,()=>{
          const a=m(55,387),d=m(4,43);
          return formula(`${[a,a+d,a+2*d].map(roman).join(', ')}, □`,a+3*d,'הסדרה גדלה בצעדים שווים. כתבו את המספר הבא בספרות רגילות.|The step stays the same. Write the next number in ordinary digits.|Шаг постоянный. Запиши следующее число обычными цифрами.|الخطوة ثابتة. اكتب العدد التالي بالأرقام العادية.|Le pas est constant. Écris le nombre suivant en chiffres usuels.|Крок сталий. Запиши наступне число звичайними цифрами.');
        })
      ];
      return [
        easy('digit-place','ערך הספרה|Digit value|Значение цифры|قيمة الرقم|Valeur du chiffre|Значення цифри',()=>{
          const a=worksheetShuffle([1,2,3,4,5,6,7,8,9]).slice(0,6),i=m(1,4),d=a[i];
          return task('מה ערך הספרה # במספר @?|What is the value of the digit # in @?|Какое значение имеет цифра # в числе @?|ما قيمة الرقم # في العدد @؟|Que vaut le chiffre # dans @ ?|Яке значення має цифра # у числі @?',d*10**(5-i),[d,a.join('')],{choices:[d,d*10**(5-i),d*10**(6-i),d*10**(i===4?3:1)]});
        }),
        mid('across-zero','מעבר דרך אפס|Across zero|Через ноль|عبور الصفر|Passer par zéro|Через нуль',()=>{
          const a=m(2,9),b=m(1,a-1);
          return formula(`−${a+b}, −${b}, □, ${2*a-b}`,a-b,pattern,{board:'line'});
        }),
        hard('toward-zero','מרחק על הישר|Distance on a line|Расстояние на прямой|المسافة على المستقيم|Distance sur la droite|Відстань на прямій',()=>{
          const a=m(3,16),b=m(4,17);
          return task('כמה צעדים של יחידה אחת יש מ־# עד @ על ישר המספרים?|How many unit steps from # to @ on the number line?|Сколько единичных шагов от # до @ на числовой прямой?|كم خطوة طولها وحدة واحدة من # إلى @ على مستقيم الأعداد؟|Combien de pas d’une unité de # à @ sur la droite graduée ?|Скільки одиничних кроків від # до @ на числовій прямій?',a+b,['−'+a,b],{board:'line'});
        })
      ];
    }
    case 'rounding':return [
      easy('round-to-thousands','עיגול לאלפים|Nearest thousand|До тысяч|أقرب ألف|Millier le plus proche|До тисяч',()=>{
        const a=m(2,95),r=m(1,499)*pick([1,-1]);
        return task('עגלו את # לאלף הקרוב.|Round # to the nearest thousand.|Округли # до тысяч.|قرّب # إلى أقرب ألف.|Arrondis # au millier le plus proche.|Округли # до тисяч.',1000*a,[1000*a+r],{choices:[1000*a,(a-1)*1000,(a+1)*1000]});
      }),
      mid('closest','המספר הקרוב ביותר|Closest number|Ближайшее число|العدد الأقرب|Nombre le plus proche|Найближче число',()=>{
        const a=100*m(11,85),choices=worksheetShuffle([a-m(31,48),a+m(27,46),a+m(3,24)*pick([1,-1]),a-m(52,75)]);
        return task('איזה מהמספרים הכי קרוב ל־#?|Which number is closest to #?|Какое число ближе всего к #?|أي الأعداد هو الأقرب إلى #؟|Quel nombre est le plus proche de # ?|Яке число найближче до #?',choices.find(x=>Math.abs(x-a)<25),[a],{choices,expression:choices.join('  ·  ')});
      }),
      hard('rounded-gap','אומדן ההפרש|Estimate a difference|Оценка разности|تقدير الفرق|Estimer une différence|Оцінка різниці',()=>{
        const a=m(41,95),b=m(10,35);
        return formula(`${a*100+m(11,49)} − ${b*100-m(11,49)}`,(a-b)*100,'עגלו כל מספר למאה הקרובה ואז חסרו.|Round each number to the nearest hundred, then subtract.|Округли каждое число до сотен, затем вычти.|قرّب كل عدد إلى أقرب مئة ثم اطرح.|Arrondis chaque nombre à la centaine puis soustrais.|Округли кожне число до сотень, потім відніми.');
      })
    ];
    // fractions-addition-subtraction-4, fractions-sequences-4, finding-visual-fraction,
    // decimal-fractions, percentage-table-6-1, proportion1, recipe-writing1
    case 'fractions':return [
      easy('fill-part','צביעת חלקים|Shade the parts|Закрась части|تلوين الأجزاء|Colorier des parts|Зафарбуй частини',()=>{
        const d=pick([3,4,5,6]),n=m(1,d-1),rows=byGrade(1,2,3);
        return task('צבעו # מהמשבצות.|Shade # of the cells.|Закрась # всех клеток.|لوّن # من الخانات.|Colorie # des cases.|Зафарбуй # усіх клітинок.',n*rows,[fractionDigits(n,d)],{visual:{kind:'shadeCells',cells:d*rows,columns:d}});
      }),
      mid('fraction-step',next,()=>{
        const d=m(4,12),n=m(1,4),s=m(1,4);
        const terms=byGrade([n,n+s,'□',n+3*s].map(a=>a+'/'+d),
          [n+'/'+d,2*(n+s)+'/'+(2*d),'□/'+d,2*(n+3*s)+'/'+(2*d)],
          [n+'/'+d,2*n+'/'+d,'□/'+d,8*n+'/'+d]);
        const double='בכל צעד כופלים ב־2. מהו המונה החסר?|Double each fraction. Which numerator is missing?|Каждая дробь вдвое больше предыдущей. Какой числитель пропущен?|كل كسر ضعف الكسر السابق. ما البسط الناقص؟|Chaque fraction est le double de la précédente. Quel est le numérateur manquant ?|Кожен дріб удвічі більший за попередній. Який чисельник пропущено?';
        const addStep='בכל צעד מוסיפים אותו שבר. מהו המונה החסר?|Add the same fraction at each step. Which numerator is missing?|На каждом шаге прибавляют одну и ту же дробь. Какой числитель пропущен?|نضيف الكسر نفسه في كل خطوة. ما البسط الناقص؟|On ajoute la même fraction à chaque étape. Quel est le numérateur manquant ?|Щоразу додають той самий дріб. Який чисельник пропущено?';
        return formula(terms.join(', '),sixth?4*n:n+2*s,sixth?double:addStep,{board:'fraction'});
      }),
      hard('fraction-pieces','חלקים משלימים|Pieces of a whole|Части целого|أجزاء الكل|Parts d’un tout|Частини цілого',()=>{
        const d=m(3,9),n=m(1,d-1),s=m(2,6);
        if(fourth)return fr(`${n}/${d} + □/${d} = 2`,2*d-n);
        if(fifth)return fr(`${n}/${d} + □/${d*s} = 1`,s*(d-n));
        return fr(`(1 − ${n}/${d}) ÷ (1/${d*s}) = □`,s*(d-n));
      })
    ];
    case 'decimals':return [
      easy('decimal-unit','שבר למספר עשרוני|Decimal form|Десятичная запись|الصورة العشرية|Écriture décimale|Десятковий запис',()=>{
        const d=byGrade(10,100,1000),a=m(11,98);
        return formula(`${a}/${d} = □`,a/d,'איזה מספר עשרוני שווה לשבר הנתון?|Which decimal equals this fraction?|Какая десятичная дробь равна данной дроби?|أي عدد عشري يساوي هذا الكسر؟|Quel nombre décimal est égal à cette fraction ?|Який десятковий дріб дорівнює поданому дробу?',{choices:[a/d,a/(d*10),a/(d/10),(a+1)/d]});
      }),
      mid('dec-step',next,()=>{
        const d=byGrade(10,100,1000),a=m(11,84),b=m(2,9);
        return formula(`${a/d}, ${(a+b)/d}, □, ${(a+3*b)/d}`,(a+2*b)/d,pattern,{board:'line'});
      }),
      hard('decimal-link','שוויון עשרוני|Decimal balance|Равенство с дробями|مساواة عشرية|Égalité décimale|Десяткова рівність',()=>{
        const a=m(12,89),b=m(21,95);
        if(fourth)return formula(`${Math.floor(a/10)} + □/10 = ${a/10}`,a%10);
        if(fifth)return formula(`${a/10} + □ = ${(a*10+b)/100}`,b/100);
        return formula(`${(a*b)/100} ÷ □ = ${a/10}`,b/10);
      })
    ];
    case 'percent':return [
      easy('hundredths','אחוזים כשבר|Percent as a fraction|Проценты и дроби|النسبة المئوية والكسر|Pourcentage et fraction|Відсотки й дроби',()=>{
        const p=fifth?m(1,19)*5:pctBase(),d=fifth?100:20;
        return fr(`${p}% = □/${d}`,p*d/100);
      }),
      mid('remaining','כמה נשאר?|What remains?|Сколько осталось?|كم تبقّى؟|Que reste-t-il ?|Скільки залишилося?',()=>{
        const p=pctBase(),a=(edition<10 && fifth?100:20)*m(2,9);
        return task('בספר # עמודים. קראנו @ מהם. כמה עמודים נשארו לקריאה?|A book has # pages. We read @ of it. How many pages are left?|В книге # страниц. Прочитали @ книги. Сколько страниц осталось?|كتاب فيه # صفحة. قرأنا @ منه. كم صفحة بقيت؟|Un livre a # pages. On en a lu @. Combien de pages reste-t-il à lire ?|У книжці # сторінок. Прочитали @ книжки. Скільки сторінок залишилося?',a*(100-p)/100,[a,percent(p)]);
      }),
      hard('unknown-percent','אחוז חסר|Missing percent|Найди процент|النسبة الناقصة|Pourcentage manquant|Пропущений відсоток',()=>{
        const p=pctBase(),a=(edition<10 && fifth?100:20)*m(2,9);
        return task('מתוך # זריקות לסל היו @ קליעות. מה אחוז ההצלחה? כתבו מספר בלבד.|A player made @ of # shots. What percentage of the shots went in? Enter just the number.|Из # бросков точными были @. Каков процент попаданий? Введи только число.|من أصل # رمية نجحت @ رمية. ما نسبة النجاح المئوية؟ اكتب العدد فقط.|Sur # tirs, @ sont réussis. Quel est le pourcentage de réussite ? Écris le nombre seul.|Із # кидків влучними були @. Який відсоток влучань? Уведи лише число.',p,[a,a*p/100]);
      })
    ];
    case 'ratio':return [
      easy('equivalent-ratio','יחסים שווים|Equivalent ratios|Равные отношения|نسب متكافئة|Rapports équivalents|Рівні відношення',()=>{
        const a=m(2,8),b=a+m(1,5),c=m(3,11);
        return formula(`${a} : ${b} = ${a*c} : □`,b*c);
      }),
      mid('punch','מתכון למשקה|A drink recipe|Рецепт напитка|وصفة مشروب|Recette de boisson|Рецепт напою',()=>{
        const a=m(2,7),b=m(2,9);
        return task('מערבבים כוס תרכיז עם # כוסות מים. כמה כוסות מים דרושות להכנת @ כוסות משקה באותו יחס?|Mix 1 cup of syrup with # cups of water. How many cups of water make @ cups of drink in the same ratio?|На стакан сиропа берут # стаканов воды. Сколько стаканов воды нужно для @ стаканов напитка в той же пропорции?|نخلط كوب شراب مركّز مع # أكواب ماء. كم كوب ماء نحتاج لتحضير @ كوبًا من المشروب بالنسبة نفسها؟|Mélange 1 verre de sirop avec # verres d’eau. Combien de verres d’eau faut-il pour @ verres de boisson dans les mêmes proportions ?|На склянку сиропу беруть # склянок води. Скільки склянок води потрібно для @ склянок напою в тій самій пропорції?',a*b,[a,(a+1)*b]);
      }),
      hard('ratio-gap','יחס והפרש|Ratio and difference|Отношение и разность|النسبة والفرق|Rapport et écart|Відношення й різниця',()=>{
        const a=m(2,7),b=a+m(1,5),x=m(3,9);
        return task('היחס בין חרוזים אדומים לכחולים הוא #. יש @ חרוזים כחולים יותר מאדומים. כמה חרוזים יש משני הצבעים יחד?|The red-to-blue bead ratio is #. There are @ more blue beads than red. How many red and blue beads altogether?|Отношение числа красных бусин к числу синих равно #. Синих на @ больше. Сколько бусин двух цветов вместе?|نسبة الخرز الأحمر إلى الأزرق هي #. يزيد عدد الخرز الأزرق على الأحمر بمقدار @. ما مجموع الخرز من اللونين؟|Le rapport des perles rouges aux bleues est #. Il y a @ perles bleues de plus. Combien de perles des deux couleurs en tout ?|Відношення кількості червоних намистин до кількості синіх дорівнює #. Синіх на @ більше. Скільки разом намистин обох кольорів?',(a+b)*x,[a+' : '+b,(b-a)*x]);
      })
    ];
    // diagonals-d-4, symmetry1-4, congruent-shapes-2, angles-estimation-5
    case 'shapes':return [
      easy('diagonal-rays',edition>=10
        ? 'זיהוי אלכסון|Identify a diagonal|Найди диагональ|تمييز القطر|Reconnaître une diagonale|Знайди діагональ'
        : 'אלכסונים מקודקוד|From one vertex|Из одной вершины|من رأس واحد|Depuis un sommet|З однієї вершини',()=>{
        // The base track already counts diagonals. As in diagonals-d-4,
        // distinguish one from a side and a segment ending between vertices.
        if(edition>=10)return diagonalChoice(fourth);
        const n=fourth?m(4,7):m(6,10);
        return task('כמה אלכסונים אפשר לצייר מהקודקוד המסומן?|How many diagonals can start at the marked vertex?|Сколько диагоналей можно провести из отмеченной вершины?|كم قطرًا يمكن رسمه من الرأس المحدد؟|Combien de diagonales partent du sommet marqué ?|Скільки діагоналей можна провести з позначеної вершини?',n-3,[],{visual:worksheetPolygon(n,true),choices:[n-3,n-1,n-2,n]});
      }),
      mid('shape-reflection','מראת משבצות|Mirror tiles|Отражение клеток|انعكاس المربعات|Cases en miroir|Відображення клітинок',()=>{
        const side=fourth?3:4,rows=fourth?3:4,total=rows*side,a=m(3,total-1);
        const left=worksheetShuffle(Array.from({length:total},(_,i)=>i)).slice(0,a);
        const right=left.slice(0,m(0,a-2));
        const visual=worksheetGrid(side*2,rows,()=>'', '',(r,c)=>c<side?left.includes(r*side+c):right.includes(r*side+2*side-1-c));
        visual.body+=worksheetLine(160,20,160,178,'#cc5e2c',3);
        return task('הקו הוא ציר הסימטריה. כמה משבצות חסרות בצד ימין כדי להשלים את השיקוף?|How many more squares on the right would complete the mirror image of the left side?|Сколько ещё клеток справа нужно закрасить, чтобы получить зеркальное отражение левой части?|كم مربعًا إضافيًا نلوّن على اليمين لنحصل على صورة الجهة اليسرى في المرآة؟|Combien de cases faut-il encore colorier à droite pour obtenir le reflet de la partie gauche ?|Скільки ще клітинок праворуч треба зафарбувати, щоб отримати дзеркальне відображення лівої частини?',a-right.length,[],{visual,board:'grid'});
      }),
      hard('corners-cut','חותכים פינות|Cut the corners|Срезаем углы|قص الزوايا|Couper des coins|Зрізаємо кути',()=>{
        const n=fourth?m(4,7):m(6,9),k=m(2,n-1);
        return task('מכל אחת מ־# פינות שונות של המצולע חותכים משולש קטן בקו ישר. החיתוכים לא נפגשים. כמה צלעות נשארות למצולע במרכז?|Cut a small triangle off each of # different corners with one straight cut per corner. The cuts do not meet. How many sides does the central polygon now have?|У многоугольника срезают # разных углов по прямой. Срезы не соприкасаются. Сколько сторон у оставшейся фигуры?|نقصّ مثلثًا صغيرًا بخط مستقيم من كلٍّ من # زوايا مختلفة. لا تلتقي خطوط القص. كم ضلعًا للمضلع المتبقي؟|On coupe en ligne droite un petit triangle à chacun de # sommets différents. Les coupes ne se touchent pas. Combien de côtés reste-t-il au polygone central ?|У многокутника зрізають # різних кутів по прямій. Зрізи не торкаються. Скільки сторін у фігури, що залишилась?',n+k,[k],{visual:worksheetPolygon(n)});
      })
    ];
    case 'angles':return [
      easy('angle-size','אומדן זווית|Estimate an angle|Оценка угла|تقدير زاوية|Estimer un angle|Оцінка кута',()=>{
        const choices=[m(2,4)*10,m(6,8)*10,m(10,12)*10,m(14,16)*10],angle=pick(choices),t=angle*Math.PI/180;
        const body=worksheetLine(150,160,290,160)+worksheetLine(150,160,150+135*Math.cos(t),160-135*Math.sin(t));
        return task('איזו מהמידות מתאימה לזווית הקטנה שבין הקרניים, במעלות?|Which measure in degrees fits the smaller angle between the rays?|Какова градусная мера меньшего угла между лучами?|أي قياس بالدرجات يطابق الزاوية الأصغر بين الشعاعين؟|Quelle mesure en degrés correspond au plus petit angle entre les demi-droites ?|Яка градусна міра меншого кута між променями?',angle,[],{visual:shapes(body),expression:choices.map(n=>n+'°').join('  ·  '),choices});
      }),
      mid('straight-ray','השלמה לזווית שטוחה|A straight angle|Развёрнутый угол|زاوية مستقيمة|Angle plat|Розгорнутий кут',()=>{
        const a=5*m(6,30),t=a*Math.PI/180;
        const body=worksheetLine(20,152,300,152)+worksheetLine(160,152,160+122*Math.cos(t),152-122*Math.sin(t))+dimension(160+77*Math.cos(t/2),158-77*Math.sin(t/2),a+'°')+dimension(160-77*Math.sin(t/2),158-77*Math.cos(t/2),'?');
        return picture(body,180-a,'מה גודל הזווית המסומנת בסימן שאלה, במעלות?|How many degrees are in the angle marked with a question mark?|Чему равен в градусах угол со знаком вопроса?|ما قياس الزاوية المعلّمة بعلامة استفهام بالدرجات؟|Combien de degrés mesure l’angle marqué d’un point d’interrogation ?|Скільки градусів має кут зі знаком питання?');
      }),
      hard('equal-turns','סיבוב שלם|A full turn|Полный оборот|دورة كاملة|Un tour complet|Повний оберт',()=>{
        const n=pick([3,4,5,6,8,9,10,12]);
        return task('רובוט השלים סיבוב מלא ב־# פניות שוות באותו כיוון. כמה מעלות בכל פנייה?|A robot makes one full turn in # equal turns in the same direction. How many degrees in each?|Робот сделал полный оборот за # одинаковых поворотов в одну сторону. Сколько градусов в каждом повороте?|أكمل روبوت دورة كاملة في # انعطافات متساوية بالاتجاه نفسه. كم درجة في كل انعطاف؟|Un robot effectue un tour complet en # rotations égales dans le même sens. Combien de degrés par rotation ?|Робот зробив повний оберт за # однакових поворотів в один бік. Скільки градусів у кожному повороті?',360/n,[n]);
      })
    ];
    // rectangle-2-4, perimeter-area-5, trapezoid-5, shapes-area
    case 'area':return [
      easy('tile-unit','משבצות בקנה מידה|Scaled tiles|Размер клетки|مقياس المربعات|Carreaux à l’échelle|Розмір клітинки',()=>{
        const w=m(4,7),h=m(2,4),side=byGrade(1,m(2,4),m(3,7));
        return task('אורך הצלע של כל משבצת הוא # ס״מ. מה שטח המלבן בסמ״ר?|Each cell has side # cm. What is the area of the rectangle in cm²?|Сторона клетки равна # см. Какова площадь прямоугольника в см²?|طول ضلع كل مربع # سم. ما مساحة المستطيل بالسم²؟|Le côté d’un carreau mesure # cm. Quelle est l’aire du rectangle en cm² ?|Сторона клітинки дорівнює # см. Яка площа прямокутника у см²?',w*h*side*side,[side],{visual:grid(w,h),board:'grid'});
      }),
      mid('garden-fence','גדר לגינה|Garden fence|Ограда сада|سياج الحديقة|Clôture du jardin|Огорожа саду',()=>{
        const a=m(8,25),b=m(3,7),k=byGrade(1,2,3);
        return task('אורך גינה מלבנית # מטרים ורוחבה @ מטרים. משאירים פתח ברוחב % מטרים בשפת הגינה. כמה מטרים של גדר צריך לשאר ההיקף?|A rectangular garden is # m by @ m. Leave a gap of % m for a gate. How many metres of fence are needed?|Сад имеет форму прямоугольника # м на @ м. Для ворот оставляют проём % м. Сколько метров ограды нужно?|حديقة مستطيلة طولها # م وعرضها @ م. نترك فتحة % م للبوابة. كم مترًا من السياج نحتاج؟|Un jardin rectangulaire mesure # m sur @ m. On laisse % m pour le portail. Combien de mètres de clôture faut-il ?|Сад має форму прямокутника # м на @ м. Для воріт залишають отвір % м. Скільки метрів огорожі потрібно?',2*(a+b)-k,[a,b,k]);
      }),
      hard('border-area','מסגרת של משבצות|Tile border|Рамка из клеток|إطار مربعات|Cadre de carreaux|Рамка з клітинок',()=>{
        const w=m(5,8),h=m(3,5),side=byGrade(1,m(2,4),m(3,8)),visual=worksheetGrid(w,h,()=>'', '',(r,c)=>!r||!c||r===h-1||c===w-1);
        return task('אורך צלע משבצת הוא # ס״מ. מה שטח המסגרת הצבועה בלבד בסמ״ר?|Each square has side # cm. What is the area of just the shaded border in cm²?|Сторона клетки # см. Какова площадь только закрашенной рамки в см²?|طول ضلع كل مربع # سم. ما مساحة الإطار الملوّن فقط بالسم²؟|Chaque carré a un côté de # cm. Quelle est l’aire du cadre colorié seul en cm² ?|Сторона клітинки # см. Яка площа лише зафарбованої рамки у см²?',(2*w+2*h-4)*side*side,[side],{visual,board:'grid'});
      })
    ];
    case 'circle':{
      const circle=(a,diameter)=>shapes('<circle cx="160" cy="100" r="82" stroke="#526995" stroke-width="3" fill="none"/><circle cx="160" cy="100" r="4" fill="#526995"/>'+worksheetLine(diameter?78:160,100,242,100,'#bd5730')+dimension(diameter?160:200,87,a));
      return [
        easy('double-radii','שני קטרים|Two diameters|Два диаметра|قطران|Deux diamètres|Два діаметри',()=>{
          const a=m(3,22);
          return task('הרדיוס מסומן בס״מ. מה סכום האורכים של שני קטרים בס״מ?|The radius is shown in cm. What is the combined length of two diameters in cm?|Радиус указан в см. Чему равна сумма длин двух диаметров в см?|نصف القطر معطى بالسم. ما مجموع طولي قطرين بالسم؟|Le rayon est donné en cm. Quelle est la longueur totale de deux diamètres en cm ?|Радіус вказано в см. Яка загальна довжина двох діаметрів у см?',4*a,[],{visual:circle(a,false),choices:[a,2*a,3*a,4*a]});
        }),
        mid('wheel-turn','סיבובי גלגל|Wheel turns|Обороты колеса|دورات العجلة|Tours de roue|Оберти колеса',()=>{
          const d=10*m(2,9),n=m(2,8);
          return task('קוטר גלגל מסומן בס״מ. הוא מתגלגל # סיבובים מלאים ללא החלקה. כמה ס״מ עבר? השתמשו ב־π = 3.14.|The wheel diameter is shown in cm. It rolls # full turns without slipping. How far in cm? Use π = 3.14.|Диаметр колеса указан в см. Оно сделало # полных оборотов без скольжения. Сколько см оно проехало? Возьми π = 3,14.|قطر العجلة معطى بالسم. دارت # دورات كاملة دون انزلاق. كم سم قطعت؟ استخدم π = 3.14.|Le diamètre de la roue est indiqué en cm. Elle roule # tours sans glisser. Quelle distance en cm ? Prends π = 3,14.|Діаметр колеса вказано в см. Воно зробило # повних обертів без ковзання. Скільки см проїхало? Візьми π = 3,14.',314*d*n/100,[n],{visual:circle(d,true)});
        }),
        hard('half-disk','שטח חצי עיגול|Half a disk|Площадь полукруга|مساحة نصف دائرة|Aire du demi-disque|Площа півкруга',()=>{
          const r=m(2,12);
          return task('קוטר העיגול # ס״מ. מה שטחו של חצי מהעיגול בסמ״ר? השתמשו ב־π = 3.14.|A disk has diameter # cm. What is the area of half the disk in cm²? Use π = 3.14.|Диаметр круга # см. Чему равна площадь половины круга в см²? Возьми π = 3,14.|قطر دائرة # سم. ما مساحة نصف الدائرة بالسم²؟ استخدم π = 3.14.|Un disque a un diamètre de # cm. Quelle est l’aire de sa moitié en cm² ? Prends π = 3,14.|Діаметр круга # см. Яка площа половини круга у см²? Візьми π = 3,14.',157*r*r/100,[r*2]);
        })
      ];
    }
    // cubes-4, box-volume-4th, cylinder-cone-6, calendar-4 and unit-table-1.
    case 'volume':return [
      easy('height-map','מבט מלמעלה|Stacks from above|Вид сверху|منظر من الأعلى|Vue de dessus|Вигляд згори',()=>{
        const rows=fourth?2:3,cols=fourth?3:4,counts=Array.from({length:rows*cols},()=>m(1,fourth?4:8));
        return task('כל מספר במפה מראה כמה קוביות יש במגדל שבמשבצת. כמה קוביות יש בכל המגדלים יחד?|Each number on this map is the number of cubes in that stack. How many cubes in all the stacks together?|Число в клетке показывает, сколько кубиков стоит в этой стопке. Сколько всего кубиков?|كل عدد على الخريطة يمثّل عدد المكعبات المكدّسة في تلك الخانة. كم عدد المكعبات كلها؟|Chaque nombre indique le nombre de cubes dans la pile de cette case. Combien de cubes en tout ?|Число в клітинці показує, скільки кубиків у цьому стосі. Скільки кубиків разом?',counts.reduce((a,b)=>a+b),[],{visual:worksheetGrid(cols,rows,(r,c)=>counts[r*cols+c],'')});
      }),
      mid('height-find','גובה התיבה|Box height|Высота коробки|ارتفاع الصندوق|Hauteur de boîte|Висота коробки',()=>{
        const a=m(4,9),b=m(2,7),h=fourth?m(2,9):m(4,29)/2;
        return task('מידות הבסיס של תיבה הן # ס״מ ו־@ ס״מ. הנפח % סמ״ק. מה הגובה בס״מ?|A box has a rectangular base # cm by @ cm and a volume of % cm³. What is its height in cm?|Основание прямоугольной коробки # см на @ см, объём % см³. Какова высота в см?|صندوق قاعدته مستطيلة أبعادها # سم و@ سم وحجمه % سم³. ما ارتفاعه بالسم؟|La base rectangulaire mesure # cm sur @ cm et le volume de la boîte est de % cm³. Quelle est sa hauteur en cm ?|Основа прямокутної коробки # см на @ см, об’єм % см³. Яка висота у см?',h,[a,b,a*b*h]);
      }),
      hard('volume-match',fourth?'השלמת שכבות|Complete the layers|Дополни слои|إكمال الطبقات|Compléter les couches|Доповни шари':'גליל וחרוט|Cylinder and cone|Цилиндр и конус|أسطوانة ومخروط|Cylindre et cône|Циліндр і конус',()=>{
        if(fourth){
          const a=m(3,7),b=m(4,8),h=m(3,8),missing=m(2,a*b*h-5);
          return task('בכל שכבה מלאה # קוביות. בתיבה מקום ל־@ שכבות. הכנסנו % קוביות. כמה קוביות חסרות למילוי התיבה?|A full layer holds # cubes. The box holds @ layers. We put in % cubes. How many more cubes will fill the box?|В слое # кубиков, в коробке помещается @ слоёв. Положили % кубиков. Сколько ещё войдёт?|تسع كل طبقة # مكعبات والصندوق يسع @ طبقات. وضعنا % مكعبًا. كم مكعبًا يلزم لملئه؟|Une couche contient # cubes. La boîte contient @ couches. On a mis % cubes. Combien en manque-t-il ?|У шарі # кубиків, у коробці вміщується @ шарів. Поклали % кубиків. Скільки ще вміститься?',missing,[a*b,h,a*b*h-missing]);
        }
        const n=m(10,95);
        return task('לגליל ולחרוט אותו בסיס ואותו גובה. נפח הגליל # סמ״ק. בכמה סמ״ק הוא גדול מנפח החרוט?|A cylinder and a cone have the same base and height. The cylinder holds # cm³. By how many cm³ does its volume exceed the cone’s?|У цилиндра и конуса одинаковые основание и высота. Объём цилиндра # см³. На сколько см³ он больше объёма конуса?|لأسطوانة ومخروط القاعدة نفسها والارتفاع نفسه. حجم الأسطوانة # سم³. بكم سم³ يزيد على حجم المخروط؟|Un cylindre et un cône ont la même base et la même hauteur. Le volume du cylindre est de # cm³. De combien de cm³ dépasse-t-il celui du cône ?|Циліндр і конус мають однакові основу та висоту. Об’єм циліндра # см³. На скільки см³ він більший за об’єм конуса?',2*n,[3*n]);
      })
    ];
    case 'measurement':return [
      easy('weight-conversion','קילוגרמים וגרמים|Kilograms and grams|Килограммы и граммы|كيلوغرامات وغرامات|Kilogrammes et grammes|Кілограми й грами',()=>{
        const kg=m(2,12),g=10*m(1,99);
        return formula(fourth?`${kg} kg + ${g} g = □ g`:`${(kg*1000+g)/1000} kg = □ g`,kg*1000+g);
      }),
      mid('convert-units',fourth?'שבועות וימים|Weeks and days|Недели и дни|أسابيع وأيام|Semaines et jours|Тижні й дні':'יחידות שטח|Area units|Единицы площади|وحدات المساحة|Unités d’aire|Одиниці площі',()=>{
        if(fourth){
          const a=m(2,13),b=m(1,6);
          return task('קייטנה נמשכה # שבועות ועוד @ ימים. כמה ימים נמשכה בסך הכול?|Camp lasted # weeks and @ more days. How many days in all?|Лагерь длился # недель и ещё @ дней. Сколько всего дней?|استمر المخيم # أسابيع و@ أيام إضافية. كم يومًا استمر؟|Le séjour dure # semaines et @ jours. Combien de jours en tout ?|Табір тривав # тижнів і ще @ днів. Скільки всього днів?',7*a+b,[a,b]);
        }
        const a=m(12,85);
        return formula(`${a/10} m² = □ cm²`,1000*a,blank,{choices:[a*10,a*100,a*1000,a*10000]});
      }),
      hard('conversion-story',fourth?'שוקלים יחד|Combined weight|Общая масса|الكتلة معًا|Masse totale|Загальна маса':'המרת כסף|Currency exchange|Обмен валюты|تحويل العملات|Change de devises|Обмін валют',()=>{
        if(fourth){
          const a=m(3,9),b=m(3,11),g=m(3,9)*50;
          return task('משקל ארגז ריק # ק״ג. מכניסים אליו @ שקיות במשקל % גרם כל אחת. כמה גרם שוקל הארגז עכשיו?|An empty crate weighs # kg. Add @ bags of % g each. How many grams does the loaded crate weigh?|Пустой ящик весит # кг. В него кладут @ пакетов по % г. Сколько граммов весит ящик с ними?|كتلة الصندوق الفارغ # كغ. نضع فيه @ أكياس كتلة كل منها % غ. كم غرامًا تصبح كتلته؟|Une caisse vide pèse # kg. On y met @ sacs de % g chacun. Combien de grammes pèse la caisse pleine ?|Порожній ящик важить # кг. У нього кладуть @ пакетів по % г. Скільки грамів важить ящик із ними?',1000*a+b*g,[a,b,g]);
        }
        const euros=m(12,45),rate=m(35,45);
        return task('בדוכן מחליפים אירו אחד תמורת # שקלים בלי עמלה. כמה שקלים נקבל תמורת @ אירו?|A booth pays # shekels for one euro without fees. How many shekels for @ euros?|В обменном пункте за евро дают # шекелей без комиссии. Сколько шекелей дадут за @ евро?|يصرف المكتب اليورو مقابل # شيكل دون عمولة. كم شيكلًا نحصل عليه مقابل @ يورو؟|Le bureau donne # shekels pour un euro sans frais. Combien de shekels pour @ euros ?|В обміннику за євро дають # шекелів без комісії. Скільки шекелів дадуть за @ євро?',euros*rate/10,[rate/10,euros]);
      })
    ];
    // data2-4, bar-diagram-5-2, average-properties, mode-average-median, probability-2.
    case 'data':return [
      easy('bar-gap','קריאת עמודות|Read the bars|Читаем столбцы|قراءة الأعمدة|Lire les barres|Читаємо стовпчики',()=>{
        const step=byGrade(m(1,4),m(3,7),m(5,12)),values=worksheetShuffle([m(1,2)*step,3*step,4*step]);
        return task('בכמה הערך הגבוה ביותר בגרף גדול מהנמוך ביותר?|How much greater is the highest value than the lowest on the chart?|На сколько наибольшее значение на диаграмме больше наименьшего?|بكم تزيد أعلى قيمة في الرسم على أدنى قيمة؟|Quel est l’écart entre la plus grande et la plus petite valeur du graphique ?|На скільки найбільше значення на діаграмі перевищує найменше?',4*step-Math.min(...values),[],{visual:{kind:'survey',type:'bars',values,fruit:['🍎','🍐','🍊']}});
      }),
      mid('average-read',fourth?'שתי קבוצות|Two groups|Две группы|مجموعتان|Deux groupes|Дві групи':fifth?'מאזנים ממוצע|Balance the mean|Найди среднее|موازنة المتوسط|Trouver la moyenne|Знайди середнє':'מציאת החציון|Find the median|Найди медиану|إيجاد الوسيط|Trouver la médiane|Знайди медіану',()=>{
        const a=m(5,19),b=m(2,4);
        if(fourth){
          const values=[m(1,3)*2,m(2,4)*2,8],second=[m(1,4)*2,m(1,3)*2,m(1,4)*2];
          return task('כמה אגסים יש בשתי הקבוצות יחד?|How many pears do both groups have altogether?|Сколько груш в двух группах вместе?|كم حبة إجاص في المجموعتين معًا؟|Combien de poires y a-t-il dans les deux groupes réunis ?|Скільки груш в обох групах разом?',values[1]+second[1],[],{visual:{kind:'survey',type:'paired',values,second,fruit:['🍎','🍐','🍊']}});
        }
        if(fifth)return formula(worksheetShuffle([a-b,a+2*b,a-b-1,a+1]).join('  ·  '),a,'מה ממוצע ארבעת המספרים?|What is the mean of the four numbers?|Каково среднее арифметическое четырёх чисел?|ما المتوسط الحسابي للأعداد الأربعة؟|Quelle est la moyenne des quatre nombres ?|Яке середнє арифметичне чотирьох чисел?');
        const values=worksheetShuffle([a-b,a-1,a,a+2,a+3*b]);
        return formula(values.join('  ·  '),a,'סדרו את המספרים מהקטן לגדול. מה החציון?|Sort the numbers from smallest to largest. What is the median?|Расположи числа по возрастанию. Чему равна медиана?|رتّب الأعداد من الأصغر إلى الأكبر. ما الوسيط؟|Range les nombres du plus petit au plus grand. Quelle est la médiane ?|Упорядкуй числа від найменшого до найбільшого. Яка медіана?',{orderCards:{values,slot:2}});
      }),
      hard('missing-value','הנתון החסר|Missing value|Недостающее значение|القيمة الناقصة|Donnée manquante|Пропущене значення',()=>{
        const a=m(11,50),b=m(3,9),c=m(1,8);
        if(fourth)return task('סכום ארבעת הנתונים הוא #. מהו הנתון החסר?|The four values total #. What is the missing value?|Сумма четырёх чисел равна #. Какого числа не хватает?|مجموع القيم الأربع #. ما القيمة الناقصة؟|Les quatre valeurs ont pour somme #. Quelle valeur manque ?|Сума чотирьох чисел дорівнює #. Якого числа бракує?',a+b,[4*a],{expression:[a-b,a-c,a+c,'□'].join('  ·  ')});
        const values=[a-b,a-c,a+c];
        if(sixth)values.push(a-2);
        return task('ממוצע המספרים הוא #. מהו המספר החסר?|The mean of these numbers is #. Which number is missing?|Среднее арифметическое этих чисел равно #. Какое число пропущено?|المتوسط الحسابي للأعداد هو #. ما العدد الناقص؟|La moyenne de ces nombres est #. Quel nombre manque ?|Середнє арифметичне чисел дорівнює #. Яке число пропущено?',a+b+(sixth?2:0),[a],{expression:values.concat('□').join('  ·  ')});
      })
    ];
    case 'probability':return [
      easy('even-draw','שליפת מספר זוגי|Draw an even number|Чётный номер|سحب عدد زوجي|Tirer un nombre pair|Парний номер',()=>{
        const n=m(7,26);
        return task('יש כרטיס אחד לכל מספר מ־1 עד #. כמה כרטיסים נותנים מספר זוגי?|There is one card for each number from 1 to #. How many cards show an even number?|На карточках числа от 1 до # по одному разу. Сколько карточек с чётным числом?|هناك بطاقة لكل عدد من 1 إلى #. كم بطاقة تحمل عددًا زوجيًا؟|Il y a une carte par nombre de 1 à #. Combien portent un nombre pair ?|На картках числа від 1 до # по одному разу. Скільки карток із парним числом?',Math.floor(n/2),[n]);
      }),
      mid('not-red','הסיכוי לצבע אחר|Not red|Не красный|لون غير الأحمر|Autre que rouge|Не червоний',()=>{
        const n=pick([10,20,25,50]),r=m(1,n-3),b=m(1,n-r-1);
        return task('בשקית # כדורים אדומים, @ כחולים ו־% ירוקים. שולפים כדור אחד באקראי. מה הסיכוי באחוזים שלא יהיה אדום? כתבו מספר בלבד.|A bag holds # red, @ blue and % green balls. Draw one at random. What is the chance in percent it is not red? Enter only the number.|В мешке # красных, @ синих и % зелёных шаров. Какова вероятность в процентах случайно достать не красный шар? Введи только число.|في كيس # كرات حمراء و@ زرقاء و% خضراء. نسحب كرة عشوائيًا. ما احتمال ألا تكون حمراء بالنسبة المئوية؟ اكتب العدد فقط.|Un sac contient # boules rouges, @ bleues et % vertes. On en tire une au hasard. Quel est le pourcentage de chances qu’elle ne soit pas rouge ? Écris le nombre seul.|У мішку # червоних, @ синіх і % зелених кульок. Яка ймовірність у відсотках навмання витягти не червону кульку? Уведи лише число.',100*(n-r)/n,[r,b,n-r-b]);
      }),
      hard('equal-chance','סיכויים שווים|Equal chances|Равные шансы|فرص متساوية|Chances égales|Рівні шанси',()=>{
        const a=m(3,16),n=m(2,19);
        return task('יש רק # כרטיסים כחולים ו־@ כרטיסים צהובים. כמה כחולים נוסיף כדי שבשליפה אקראית יהיה לשני הצבעים סיכוי שווה?|There are only # blue and @ yellow cards. How many blue cards must we add to give each colour the same chance in a random draw?|Есть только # синих и @ жёлтых карточек. Сколько синих добавить, чтобы шансы вытянуть каждый цвет стали равны?|لدينا فقط # بطاقات زرقاء و@ صفراء. كم بطاقة زرقاء نضيف لتتساوى فرصتا اللونين عند السحب العشوائي؟|Il n’y a que # cartes bleues et @ jaunes. Combien de bleues ajouter pour que chaque couleur ait la même chance au tirage ?|Є лише # синіх та @ жовтих карток. Скільки синіх додати, щоб шанси витягти кожен колір стали рівними?',n,[a,a+n]);
      })
    ];
    // miluliot2-4, Multi-step-miluli-questions-5, miluli-fractions-4,
    // percentage-miluli-6, ratio-6, הספק-1 and רב-שלביות-1.
    case 'word':return [
      easy('market-stall','דוכן בית הספר|School stall|Школьная ярмарка|كشك المدرسة|Stand de l’école|Шкільний ярмарок',()=>{
        const n=byGrade(m(14,47),m(16,39),m(20,80)),cost=byGrade(m(3,8),m(10,30)/2,m(21,89)/10),extra=byGrade(m(2,7),m(3,15)/2,m(13,46)/10);
        return task('הכיתה הכינה # סימניות. הכנת כל אחת עלתה @ ₪ וכולן נמכרו ב־% ₪ ליחידה. מה הרווח הכולל בשקלים?|A class made # bookmarks. Each cost @ shekels to make. All sold for % shekels each. What was the total profit in shekels?|Класс сделал # закладок. Затраты на одну — @ шекелей. Все продали по % шекелей. Какова общая прибыль в шекелях?|صنع الصف # فواصل كتب بتكلفة @ شيكل للقطعة. بيعت كلها بسعر % شيكل للقطعة. ما الربح الكلي بالشيكل؟|La classe a fabriqué # marque-pages pour @ shekels pièce. Tous ont été vendus à % shekels pièce. Quel est le bénéfice total en shekels ?|Клас зробив # закладок. Витрати на одну — @ шекелів. Усі продали по % шекелів. Який загальний прибуток у шекелях?',digits(Math.round(n*extra*10),10),[n,cost,Math.round((cost+extra)*10)/10]);
      }),
      mid('reading-race','אתגר הקריאה|Reading challenge|Книжный марафон|تحدي القراءة|Défi lecture|Читацький марафон',()=>{
        const d=m(3,7),n=m(1,d-1),x=m(edition>=10 && sixth?15:11,24),y=m(4,10);
        if(fourth)return task('בספר # עמודים. ביום הראשון קראנו @ עמודים וביום השני % עמודים יותר מאשר ביום הראשון. כמה עמודים נשארו?|A book has # pages. We read @ pages on day one and % more than that on day two. How many pages are left?|В книге # страниц. В первый день прочитали @ страниц, во второй на % больше. Сколько страниц осталось?|في الكتاب # صفحة. قرأنا في اليوم الأول @ صفحة وفي اليوم الثاني أكثر من الأول بـ % صفحات. كم بقي؟|Un livre a # pages. On lit @ pages le premier jour et % de plus le lendemain. Combien de pages reste-t-il ?|У книжці # сторінок. Першого дня прочитали @ сторінок, другого на % більше. Скільки залишилося?',x*d,[2*x+y+x*d,x,y]);
        if(fifth)return task('בספר # עמודים. ביום הראשון קראנו @ מהספר ולמחרת עוד % עמודים. כמה עמודים נשארו?|A book has # pages. We read @ of the book on day one and another % pages on day two. How many pages are left?|В книге # страниц. В первый день прочитали @ книги, во второй ещё % страниц. Сколько осталось?|في الكتاب # صفحة. قرأنا @ الكتاب في اليوم الأول ثم % صفحات إضافية. كم صفحة بقيت؟|Un livre a # pages. On lit @ du livre puis encore % pages. Combien de pages reste-t-il ?|У книжці # сторінок. Спочатку прочитали @ книжки, а потім ще % сторінок. Скільки залишилося?',x*(d-n)-y,[x*d,fractionDigits(n,d),y]);
        return task('אחרי שקראנו # מהספר ועוד @ עמודים נשארו % עמודים. כמה עמודים בספר כולו?|After reading # of a book and then @ more pages, % pages are left. How many pages are in the whole book?|Прочитали # книги и ещё @ страниц. Осталось % страниц. Сколько страниц в книге?|بعد قراءة # الكتاب و@ صفحات إضافية بقيت % صفحة. كم صفحة في الكتاب كله؟|On lit # d’un livre puis @ pages de plus. Il reste % pages. Combien de pages compte le livre ?|Прочитали # книжки й ще @ сторінок. Залишилося % сторінок. Скільки сторінок у книжці?',x*d,[fractionDigits(n,d),y,x*(d-n)-y]);
      }),
      hard('shuttle','בדרך לטיול|Trip transport|Поездка класса|النقل في الرحلة|Transport scolaire|Поїздка класу',()=>{
        const seats=byGrade(m(6,9),m(13,22),m(23,35)),n=m(3,8),people=seats*n+m(1,seats-1),staff=m(2,7);
        return task('לטיול יוצאים # תלמידים ו־@ מלווים. בכל רכב % מקומות לנוסעים. מה המספר הקטן ביותר של כלי רכב שיספיק לכולם?|# pupils and @ adults are going on a trip. Each vehicle has % passenger seats. How many vehicles are needed at minimum?|В поездку едут # учеников и @ взрослых. В каждой машине % пассажирских мест. Сколько машин нужно как минимум?|يذهب # تلميذًا و@ مرافقين في رحلة. في كل مركبة % مقاعد للركاب. ما أقل عدد مركبات يكفي الجميع؟|# élèves et @ adultes partent en sortie. Chaque véhicule a % places passagers. Combien de véhicules faut-il au minimum ?|У поїздку їдуть # учнів та @ дорослих. У кожній машині % пасажирських місць. Скільки машин потрібно щонайменше?',n+1,[people-staff,staff,seats]);
      }),
      ...byGrade([
        easy('pet-shelter','בית לחיות|Animal shelter|Приют|مأوى الحيوانات|Refuge animalier|Притулок',()=>{
          const a=m(3,14),b=m(2,5),left=m(1,a-1);
          return task('במקלט # חתולים. מספר הכלבים גדול פי @ ממספר החתולים. היום אומצו % חיות. כמה חתולים וכלבים נשארו יחד?|A shelter has # cats and @ times as many dogs. Today % pets were adopted. How many cats and dogs remain altogether?|В приюте # кошек, а собак в @ раз больше. Сегодня % животных забрали домой. Сколько кошек и собак осталось вместе?|في المأوى # قطط وعدد الكلاب يساوي @ أضعاف عدد القطط. تبنّت عائلات % حيوانات. كم قطة وكلبًا بقي؟|Un refuge a # chats et @ fois autant de chiens. Aujourd’hui % animaux sont adoptés. Combien de chats et chiens reste-t-il ?|У притулку # котів, а собак у @ разів більше. Сьогодні % тварин забрали додому. Скільки котів і собак залишилося разом?',a*(b+1)-left,[a,b,left]);
        }),
        mid('festival','כרטיסי כניסה|Festival tickets|Билеты на праздник|تذاكر المهرجان|Billets de fête|Квитки на свято',()=>{
          const n=m(14,42),cost=m(3,9),gift=m(25,80);
          return task('למופע נמכרו # כרטיסים ב־@ ₪ לכרטיס. אחרי התשלום על האולם נשארו % ₪. כמה שקלים עלה האולם?|For a show, # tickets sold for @ shekels each. After paying for the hall, % shekels remained. How much did the hall cost in shekels?|На концерт продали # билетов по @ шекелей. После оплаты зала осталось % шекелей. Сколько шекелей стоил зал?|بيع # تذاكر للعرض بسعر @ شيكل للتذكرة. بعد دفع إيجار القاعة بقي % شيكل. كم شيكلًا كان الإيجار؟|On vend # billets à @ shekels chacun. Après avoir payé la salle il reste % shekels. Quel est le coût de la salle en shekels ?|На концерт продали # квитків по @ шекелів. Після оплати зали залишилося % шекелів. Скільки шекелів коштувала зала?',n*cost-Math.min(gift,n*cost-12),[n,cost,Math.min(gift,n*cost-12)]);
        }),
        hard('carton','אריזת ערכות|Packing kits|Наборы|تجهيز مجموعات|Préparer des lots|Набори',()=>{
          const n=m(6,12),p=m(3,9),unused=m(2,20),x=m(7,25);
          return task('יש # עפרונות. שומרים @ בצד ואת השאר מחלקים שווה בשווה בין % כיתות. כמה עפרונות תקבל כל כיתה?|There are # pencils. Keep @ as spares. Share the rest equally among % classes. How many does each class get?|Есть # карандашей. Оставляют @ про запас, остальные делят поровну между % классами. Сколько получит каждый класс?|لدينا # قلمًا. نحتفظ بـ @ أقلام ونقسم الباقي بالتساوي بين % صفوف. كم قلمًا يأخذ كل صف؟|On garde @ crayons en réserve sur les # disponibles. On répartit le reste également entre % classes. Combien de crayons par classe ?|Є # олівців. Залишають @ про запас, а решту ділять порівну між % класами. Скільки отримає кожен клас?',x,[x*n+unused,unused,n]);
        })
      ],[
        easy('half-mile','מרוץ שליחים|Relay race|Эстафета|سباق التتابع|Course relais|Естафета',()=>{
          const a=m(12,42),b=m(15,36),c=m(18,40);
          return task('במרוץ שליחים שלושה רצים עברו # ק״מ, @ ק״מ ו־% ק״מ. כמה ק״מ עברו יחד?|Three runners covered # km, @ km and % km in a relay. How many kilometres in all?|В эстафете трое пробежали # км, @ км и % км. Сколько километров вместе?|قطع ثلاثة عدّائين في تتابع # كم و@ كم و% كم. كم كيلومترًا قطعوا معًا؟|Trois coureurs parcourent # km, @ km et % km en relais. Combien de kilomètres au total ?|В естафеті троє пробігли # км, @ км і % км. Скільки кілометрів разом?',(a+b+c)/10,[a/10,b/10,c/10]);
        }),
        mid('music-practice','אימון נגינה|Music practice|Репетиции|تدريب موسيقي|Répétitions|Репетиції',()=>{
          const a=m(18,52),b=m(4,12),c=m(1,13);
          return task('משך האימון הממוצע בשלושה ימים היה # דקות ביום. בשני הימים הראשונים התאמנו @ דקות ו־% דקות. כמה דקות התאמנו ביום השלישי?|Music practice averaged # minutes a day for three days. The first two days were @ and % minutes. How many minutes on day three?|В среднем за три дня занимались музыкой по # минут в день. В первые два дня — @ и % минут. Сколько минут в третий?|بلغ متوسط التدريب ثلاثة أيام # دقيقة يوميًا. في أول يومين تدربنا @ و% دقيقة. كم دقيقة في اليوم الثالث؟|Sur trois jours on répète en moyenne # minutes par jour. Les deux premiers jours durent @ et % minutes. Combien de minutes le troisième jour ?|У середньому за три дні займалися музикою по # хвилин на день. У перші два дні — @ та % хвилин. Скільки хвилин третього дня?',a+b-c,[a,a-b,a+c]);
        }),
        hard('pizza-pan','חלקי פיצה|Pizza shares|Доли пиццы|حصص البيتزا|Parts de pizza|Частини піци',()=>{
          const d=pick([3,4,5,6]),a=m(1,d-2),n=2*d;
          return task('פיצה חולקה ל־# פרוסות שוות. נועה אכלה @ מהפיצה ודן אכל % ממנה. כמה פרוסות נשארו?|A pizza was cut into # equal slices. Noa ate @ of the whole pizza and Dan ate % of the whole pizza. How many slices remain?|Пиццу разделили на # равных частей. Ноа съела @ всей пиццы, Дан — % всей пиццы. Сколько кусков осталось?|قُسّمت بيتزا إلى # قطع متساوية. أكلت نوى @ البيتزا الكاملة وأكل دان % البيتزا الكاملة. كم قطعة بقيت؟|Une pizza est coupée en # parts égales. Noa mange @ de la pizza entière et Dan en mange %. Combien de parts reste-t-il ?|Піцу поділили на # рівних частин. Ноа з’їла @ цілої піци, Дан — % цілої піци. Скільки шматочків залишилося?',n-2*a-1,[n,a+'/'+d,'1/'+n]);
        })
      ],[
        easy('scooter','מהירות קבועה|Steady speed|Постоянная скорость|سرعة ثابتة|Vitesse constante|Стала швидкість',()=>{
          const s=m(8,21),t=pick([15,30,45,75,90]);
          return task('רוכבת אופניים נסעה במהירות קבועה של # קמ״ש במשך @ דקות. כמה קילומטרים עברה?|A cyclist travels at a steady # km/h for @ minutes. How many kilometres does she travel?|Велосипедистка ехала @ минут со скоростью # км/ч. Сколько километров она проехала?|تسير دراجة بسرعة ثابتة # كم/ساعة مدة @ دقيقة. كم كيلومترًا قطعت؟|Une cycliste roule à # km/h pendant @ minutes. Combien de kilomètres parcourt-elle ?|Велосипедистка їхала @ хвилин зі швидкістю # км/год. Скільки кілометрів вона проїхала?',s*t/60,[s,t]);
        }),
        mid('print-lab','מדפסת בפעולה|Print workshop|Типография|ورشة طباعة|Imprimerie|Друкарня',()=>{
          const a=m(3,9),b=m(2,6),c=m(7,19);
          return task('מדפסת מדפיסה # דפים ב־@ דקות בקצב קבוע. בכמה דקות תדפיס % דפים?|A printer produces # pages in @ minutes at a constant rate. How many minutes for % pages?|Принтер печатает # страниц за @ минут с постоянной скоростью. За сколько минут напечатает % страниц?|تطبع آلة # صفحة في @ دقائق بمعدل ثابت. كم دقيقة تحتاج لطباعة % صفحة؟|Une imprimante produit # pages en @ minutes à vitesse constante. Combien de minutes pour % pages ?|Принтер друкує # сторінок за @ хвилин зі сталою швидкістю. За скільки хвилин надрукує % сторінок?',c,[a*b,b,a*c]);
        }),
        hard('two-discounts','שתי הנחות|Two discounts|Две скидки|خصمان|Deux remises|Дві знижки',()=>{
          const a=m(2,9)*100,p=pick([10,15,20,25,30]),q=pick([10,20,50]);
          return task('מחיר תיק # ₪. הנחה ראשונה של @ ואחריה הנחה של % מהמחיר החדש. כמה שקלים משלמים בסוף?|A bag costs # shekels. Take @ off, then % off the new price. What is the final price in shekels?|Рюкзак стоит # шекелей. Сначала скидка @, затем % от новой цены. Какова итоговая цена в шекелях?|ثمن حقيبة # شيكل. خُفّض السعر بنسبة @ ثم بنسبة % من السعر الجديد. كم شيكلًا ندفع؟|Un sac coûte # shekels. On retire @ puis % du nouveau prix. Quel est le prix final en shekels ?|Рюкзак коштує # шекелів. Спочатку знижка @, потім % від нової ціни. Яка кінцева ціна в шекелях?',a*(100-p)*(100-q)/10000,[a,percent(p),percent(q)]);
        })
      ])
    ];
    default:return [];
  }
}

function diagonalChoice(fourth){
  const n=fourth?rnd(4,6):rnd(5,8);
  const angle=rnd(0,11)*Math.PI/6;
  const vertices=Array.from({length:n},(_,i)=>{
    const t=angle+2*Math.PI*i/n;
    return [Math.round(39*Math.cos(t)),Math.round(39*Math.sin(t))];
  });
  const corner=rnd(2,n-2);
  const middle=vertices[corner].map((v,i)=>(v+vertices[corner+1][i])/2);
  const ends=worksheetShuffle([vertices[corner],vertices[1],middle]);
  const answer=ends.indexOf(vertices[corner])+1;
  const polygon='<polygon points="'+vertices.join(' ')+'" class="diagram-outline"/>';
  const point=([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.5" fill="#d66014"/>';
  const body=ends.map((end,i)=>{
    const x=54+106*i;
    const segment='<path d="M'+vertices[0]+'L'+end+'" stroke="#d66014" stroke-width="4" stroke-dasharray="6 3"/>';
    const drawing='<g transform="translate('+x+' 92)">'+polygon+segment+point(vertices[0])+point(end)+'</g>';
    return worksheetFigure((x-49)+' 43 98 98',drawing)+dimension(x,163,i+1);
  }).join('');
  const prompt='באיזה ציור הקטע המקווקו הוא אלכסון?|In which picture is the dashed segment a diagonal?|На каком рисунке пунктиром показана диагональ?|في أي رسم تمثّل القطعة المتقطعة قطرًا للمضلع؟|Dans quel dessin le segment en pointillés est-il une diagonale ?|На якому малюнку пунктиром показано діагональ?';
  // The button order must match the numbered diagram in printed reviews.
  return {...task(prompt,answer,[],{visual:worksheetDiagram(body)}),choices:[1,2,3]};
}

// Start with a strategy, leaving the calculation to the learner.
function upperLabHint(cat,key,grade){
  switch(cat){
    case 'divisibility':
      if(key==='lab-digit-nine')return 'חברו את הספרות הגלויות. סכום כל הספרות צריך להתחלק ב־9.|Add the visible digits. The full digit sum must be divisible by 9.|Сложи видимые цифры. Сумма всех цифр должна делиться на 9.|اجمع الأرقام الظاهرة. يجب أن يقبل مجموع كل الأرقام القسمة على 9.|Additionne les chiffres visibles. La somme de tous les chiffres doit être divisible par 9.|Додай видимі цифри. Сума всіх цифр має ділитися на 9.';
      return 'בדקו את השארית בחילוק. לכפולה אין שארית.|Check the remainder when you divide. A multiple leaves none.|Проверь остаток от деления. Кратное делится без остатка.|تحقق من باقي القسمة. ينقسم المضاعف دون باقٍ.|Vérifie le reste de la division. Pour un multiple, il est nul.|Перевір остачу від ділення. Кратне ділиться без остачі.';
    case 'unknown':
      return 'נסו מספר בריבוע ובדקו אם שני הצדדים שווים.|Try a number in the box and compare both sides.|Подставь число в окошко и сравни обе части равенства.|جرّب عددًا في المربع وقارن بين الطرفين.|Essaie un nombre dans la case et compare les deux côtés.|Підстав число у віконце й порівняй обидві частини рівності.';
    case 'place':
      if(grade==='ו')return 'חפשו סימן קטן לפני סימן גדול. במקרה כזה מחסרים את הקטן.|Look for a smaller symbol before a larger one. Subtract the smaller value in that pair.|Найди меньший знак перед большим. В такой паре вычти меньшее значение.|ابحث عن رمز أصغر قبل رمز أكبر. في هذه الحالة اطرح القيمة الأصغر.|Repère les petits symboles placés avant un plus grand. Dans ce cas, soustrais la petite valeur.|Знайди менший знак перед більшим. У такій парі відніми менше значення.';
      if(key==='lab-digit-place')return 'ספרו מימין עד הספרה המבוקשת. התחילו ביחידות, בעשרות ובמאות.|Start at the right and count places up to the digit. Begin with ones, tens and hundreds.|Считай разряды справа до нужной цифры. Начни с единиц, десятков и сотен.|عدّ المنازل من اليمين حتى الرقم المطلوب. ابدأ بالآحاد ثم العشرات ثم المئات.|Compte les rangs depuis la droite jusqu’au chiffre demandé. Commence par les unités, les dizaines et les centaines.|Лічи розряди справа до потрібної цифри. Почни з одиниць, десятків і сотень.';
      return 'סמנו את האפס על הישר וספרו את הצעדים בכל צד שלו.|Mark zero on the line. Count the steps on each side of it.|Отметь ноль на прямой. Сосчитай шаги с каждой стороны от нуля.|حدّد الصفر على المستقيم وعدّ الخطوات على جانبيه.|Place le zéro sur la droite et compte les pas de chaque côté.|Познач нуль на прямій. Полічи кроки з кожного боку від нуля.';
    case 'rounding':
      return 'בדקו מה המרחק מכל אפשרות על ישר המספרים.|Compare the distances to the possible numbers on a number line.|Сравни расстояния до возможных чисел на числовой прямой.|قارن المسافات إلى الأعداد الممكنة على خط الأعداد.|Compare les distances aux nombres possibles sur une droite graduée.|Порівняй відстані до можливих чисел на числовій прямій.';
    case 'fractions':
      if(key==='lab-fraction-step' && grade==='ו')return 'המכנה נשאר קבוע. מה קורה למונה כשמכפילים את השבר ב־2?|The denominator stays the same. What happens to the numerator when you double the fraction?|Знаменатель не меняется. Что произойдёт с числителем, если удвоить дробь?|المقام ثابت. ماذا يحدث للبسط عندما نضاعف الكسر؟|Le dénominateur reste le même. Que devient le numérateur quand on double la fraction ?|Знаменник не змінюється. Що станеться з чисельником, якщо подвоїти дріб?';
      if(key==='lab-fraction-pieces' && grade==='ו')return 'חשבו מה נשאר מהשלם. כמה חלקים בגודל השבר השני נכנסים בשארית?|Find how much of the whole is left. How many pieces the size of the second fraction fit in that amount?|Найди остаток от целого. Сколько частей величиной со вторую дробь в нём помещается?|أوجد ما تبقّى من الواحد الصحيح. كم جزءًا بحجم الكسر الثاني يتسع له الباقي؟|Calcule la part restante de l’unité. Combien de fois la deuxième fraction tient-elle dans cette part ?|Знайди залишок від цілого. Скільки частин розміром із другий дріб у ньому вміститься?';
      if(key==='lab-fill-part')return 'חלקו את הלוח לקבוצות שוות לפי המכנה. כמה קבוצות צריך לצבוע?|Use the denominator to split the grid into equal groups. How many groups should you shade?|Раздели сетку на равные группы по знаменателю. Сколько групп нужно закрасить?|قسّم الشبكة إلى مجموعات متساوية حسب المقام. كم مجموعة يجب تلوينها؟|Partage la grille en groupes égaux selon le dénominateur. Combien de groupes faut-il colorier ?|Поділи сітку на рівні групи за знаменником. Скільки груп треба зафарбувати?';
      return 'כתבו את המספרים כשברים עם אותו מכנה. עכשיו בדקו את המונים.|Write the numbers as fractions with a common denominator. Now look at the numerators.|Приведи числа к общему знаменателю. Теперь посмотри на числители.|اكتب الأعداد على شكل كسور لها مقام مشترك. انظر الآن إلى البسوط.|Écris les nombres en fractions de même dénominateur, puis regarde les numérateurs.|Зведи числа до спільного знаменника. Тепер поглянь на чисельники.';
    case 'decimals':
      return 'סמנו את המקום של האחדות ושל העשיריות. באיזה מקום משתנות הספרות?|Mark the ones and tenths places. Which digits change?|Отметь разряды единиц и десятых. Какие цифры меняются?|حدّد منزلتي الآحاد والأعشار. ما الأرقام التي تتغير؟|Repère les unités et les dixièmes. Quels chiffres changent ?|Познач розряди одиниць і десятих. Які цифри змінюються?';
    case 'percent':
      return 'מה מייצג השלם? דמיינו אותו מחולק למאה חלקים שווים.|What represents the whole? Imagine it split into a hundred equal parts.|Что принято за целое? Мысленно раздели его на сто равных частей.|ما الذي يمثّل الكل؟ تخيّل تقسيمه إلى مئة جزء متساوٍ.|Que représente le tout ? Imagine-le partagé en cent parts égales.|Що взято за ціле? Уяви, що його поділено на сто рівних частин.';
    case 'ratio':
      if(key==='lab-punch')return 'כמה כוסות משקה יש במתכון המקורי, כולל הסירופ?|How many cups of drink does the original recipe make, including the syrup?|Сколько стаканов напитка получится по исходному рецепту вместе с сиропом?|كم كوبًا من الشراب تعطي الوصفة الأصلية بما في ذلك الشراب المركّز؟|Combien de verres donne la recette de départ, sirop compris ?|Скільки склянок напою вийде за початковим рецептом разом із сиропом?';
      if(key==='lab-ratio-gap')return 'ציירו פס לכל צבע לפי היחס. כמה חלקים מייצגים את ההפרש?|Draw a bar for each colour using the ratio. How many parts make up the difference?|Нарисуй полоски для двух цветов по отношению чисел. Сколько частей составляет разница?|ارسم شريطًا لكل لون حسب النسبة. كم جزءًا يمثّل الفرق؟|Dessine une bande par couleur selon le rapport. Combien de parts représentent la différence ?|Намалюй смужки для обох кольорів за відношенням чисел. Скільки частин становить різниця?';
      return 'פי כמה גדל המספר הראשון ביחס?|By what factor did the first number in the ratio grow?|Во сколько раз выросло первое число в отношении?|كم مرة تضاعف العدد الأول في النسبة؟|Par combien a-t-on multiplié le premier nombre du rapport ?|У скільки разів зросло перше число у відношенні?';
    case 'shapes':
      if(key==='lab-diagonal-rays')return 'אלכסון מחבר שני קודקודים שאינם סמוכים.|A diagonal joins two vertices that are not neighbours.|Диагональ соединяет две несоседние вершины.|يصل القطر بين رأسين غير متجاورين.|Une diagonale relie deux sommets non voisins.|Діагональ сполучає дві несусідні вершини.';
      if(key==='lab-shape-reflection')return 'השוו משבצות באותה שורה ובאותו מרחק משני צדי הקו.|Compare squares in the same row and the same distance from the line on either side.|Сравни клетки в одном ряду на одинаковом расстоянии по обе стороны линии.|قارن المربعات في الصف نفسه على بُعد متساوٍ من جانبي الخط.|Compare les cases d’une même ligne à égale distance de chaque côté de l’axe.|Порівняй клітинки в одному рядку на однаковій відстані з обох боків лінії.';
      return 'דמיינו חיתוך של פינה אחת. כמה צלעות נוספו וכמה רק התקצרו?|Imagine cutting off one corner. Which sides get shorter and how many new sides appear?|Представь, что срезали один угол. Какие стороны стали короче и сколько новых появилось?|تخيّل قصّ زاوية واحدة. أي أضلاع أصبحت أقصر وكم ضلعًا جديدًا ظهر؟|Imagine que tu coupes un coin. Quels côtés raccourcissent et combien de nouveaux côtés apparaissent ?|Уяви, що зрізали один кут. Які сторони стали коротшими та скільки нових з’явилося?';
    case 'angles':
      return 'דמיינו פינה של דף. היא זווית ישרה ורבע מסיבוב שלם.|Picture the corner of a sheet of paper. It is a right angle and a quarter of a full turn.|Представь угол листа бумаги. Это прямой угол и четверть полного оборота.|تخيّل زاوية ورقة مستطيلة. إنها زاوية قائمة وربع دورة كاملة.|Imagine le coin d’une feuille. C’est un angle droit et un quart de tour.|Уяви кут аркуша паперу. Це прямий кут і чверть повного оберту.';
    case 'area':
      return 'האם מודדים לאורך השפה או מכסים שטח במשבצות? סמנו מה צריך למדוד.|Are you measuring along the edge or covering a surface with tiles? Mark what you need to measure.|Измеряешь длину края или покрываешь поверхность плитками? Отметь, что нужно измерить.|هل تقيس طول الحافة أم تغطي سطحًا بمربعات؟ حدّد ما تحتاج إلى قياسه.|Mesures-tu le contour ou recouvres-tu une surface de carreaux ? Marque ce qu’il faut mesurer.|Вимірюєш довжину краю чи вкриваєш поверхню плитками? Познач, що слід виміряти.';
    case 'circle':
      return 'סמנו את המרכז. קוטר עובר דרך המרכז ואורכו שני רדיוסים.|Mark the centre. A diameter passes through it and is two radii long.|Отметь центр. Диаметр проходит через него и равен двум радиусам.|حدّد المركز. يمر القطر به وطوله يساوي ضعف نصف القطر.|Marque le centre. Un diamètre passe par le centre et mesure deux rayons.|Познач центр. Діаметр проходить через нього й дорівнює двом радіусам.';
    case 'volume':
      return 'שרטטו את הבסיס וסמנו את הגובה. איך הם קשורים לנפח?|Sketch the base and mark the height. How are they related to the volume?|Нарисуй основание и отметь высоту. Как они связаны с объёмом?|ارسم القاعدة وحدّد الارتفاع. ما علاقتهما بالحجم؟|Dessine la base et indique la hauteur. Quel est le lien avec le volume ?|Намалюй основу й познач висоту. Як вони пов’язані з об’ємом?';
    case 'measurement':
      return 'כתבו את יחידת התשובה ליד כל כמות שאפשר להמיר אליה. התחילו מיחידה אחת.|Write the target unit beside each quantity you can convert. Start with one unit.|Запиши нужную единицу рядом с каждой величиной, которую можно перевести. Начни с одной единицы.|اكتب الوحدة المطلوبة بجانب كل كمية يمكن تحويلها إليها. ابدأ بوحدة واحدة.|Note l’unité demandée à côté de chaque quantité à convertir. Commence par une unité.|Запиши потрібну одиницю біля кожної величини, яку можна перевести. Почни з однієї одиниці.';
    case 'data':
      if(key==='lab-average-read' && grade==='ו')return 'אחרי הסידור, חפשו את המספר שבאמצע. כמה מספרים יש בכל צד שלו?|After sorting, find the middle number. How many numbers are on each side?|После сортировки найди среднее по порядку число. Сколько чисел с каждой стороны?|بعد الترتيب ابحث عن العدد في المنتصف. كم عددًا على كل جانب منه؟|Une fois les nombres rangés, repère celui du milieu. Combien y en a-t-il de chaque côté ?|Після впорядкування знайди число посередині. Скільки чисел з кожного боку?';
      return 'רשמו כל נתון פעם אחת. בדקו כמה ערכים צריכים להיות ברשימה.|Write down each observation once. Check how many entries the list should contain.|Запиши каждое наблюдение один раз. Проверь, сколько значений должно быть в списке.|سجّل كل ملاحظة مرة واحدة. تحقّق من عدد القيم التي يجب أن تضمها القائمة.|Note chaque observation une fois. Vérifie combien de valeurs la liste doit contenir.|Запиши кожне спостереження один раз. Перевір, скільки значень має бути в списку.';
    case 'probability':
      return 'הפרידו לשתי קבוצות לפי התנאי בשאלה. כמה פריטים בכל קבוצה?|Split the items into two groups using the condition in the question. How many are in each group?|Раздели предметы на две группы по условию задачи. Сколько предметов в каждой группе?|قسّم العناصر إلى مجموعتين حسب شرط السؤال. كم عنصرًا في كل مجموعة؟|Forme deux groupes selon la condition de la question. Combien d’objets y a-t-il dans chaque groupe ?|Поділи предмети на дві групи за умовою задачі. Скільки предметів у кожній групі?';
    default:return null;
  }
}
