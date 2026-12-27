// Grade ז, 2026–27 teaching sequence (see the curriculum references in README).
// Use the existing plot, coordinate and geometry renderers, including their exploration controls.
function middleLabs(grade,cat,edition=10) {
  if(grade!=='ז') return [];
  const calculate='חשבו את ערך הביטוי.|Evaluate the expression.|Вычисли значение выражения.|احسب قيمة التعبير.|Calcule la valeur de l’expression.|Обчисли значення виразу.';
  const missing='איזה מספר מתאים למשבצת?|What number goes in the box?|Какое число нужно вписать в окошко?|ما العدد المناسب للمربع؟|Quel nombre va dans la case ?|Яке число слід вписати у віконце?';
  const solve='מה הערך של x?|Find x.|Найди x.|أوجد قيمة x.|Trouve x.|Знайди x.';
  const identity='השלימו את המספר כך שהשוויון יתקיים לכל x.|Fill in the number that makes this true for every x.|Впиши число, чтобы равенство выполнялось при любом x.|أكمل بالعدد الذي يجعل المساواة صحيحة لكل قيمة لـ x.|Complète pour que l’égalité soit vraie pour tout x.|Впиши число, щоб рівність була правильною для будь-якого x.';
  const angle='מה גודל הזווית המסומנת בסימן שאלה, במעלות?|How many degrees is the angle marked with a question mark?|Сколько градусов в угле со знаком вопроса?|كم درجة قياس الزاوية المحددة بعلامة استفهام؟|Combien de degrés mesure l’angle marqué d’un point d’interrogation ?|Скільки градусів у куті зі знаком питання?';
  const area='מה שטח הצורה ביחידות ריבועיות?|What is the area in square units?|Чему равна площадь в квадратных единицах?|ما مساحة الشكل بوحدات مربعة؟|Quelle est l’aire en unités carrées ?|Чому дорівнює площа у квадратних одиницях?';
  const perimeter='מה היקף הצורה ביחידות אורך?|What is the perimeter in units?|Чему равен периметр в единицах длины?|ما محيط الشكل بوحدات الطول؟|Quel est le périmètre en unités de longueur ?|Чому дорівнює периметр в одиницях довжини?';
  const signed=(min=1,max=8)=>pick([-1,1])*rnd(min,max);
  const guide=d=>`<path d="${d}" class="diagram-guide"/>`;
  const point=(x,y)=>coordinatePicture([[x,y]],{markOrigin:edition<10});
  const triple=()=>{
    const k=rnd(1,4);
    return pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]).map(n=>n*k);
  };
  const box=(a,b,c)=>solidVariant(a,b,c);
  const graph=(values,unit,xStart=0)=>({kind:'graph',values,axis:'y',unit,xStart});
  const algebra=(prompt,answer,expression,values=[])=>task(prompt,answer,values,{expression});
  switch(cat) {
    case 'coordinates':return [
      lab('quadrant','easy','זיהוי רביע|Which quadrant?|Номер четверти|تحديد الربع|Quel quadrant ?|Номер чверті',()=>{
        const x=signed(),y=signed(),q=y>0?(x>0?1:2):(x>0?4:3);
        return task('באיזה רביע נמצאת הנקודה? כתבו מספר מ־1 עד 4.|Which quadrant contains the point? Enter 1 to 4.|В какой четверти лежит точка? Введи число от 1 до 4.|في أي ربع تقع النقطة؟ اكتب عددًا من 1 إلى 4.|Dans quel quadrant se trouve le point ? Écris un nombre de 1 à 4.|У якій чверті лежить точка? Введи число від 1 до 4.',q,[],{visual:point(x,y),choices:[1,2,3,4]});
      }),
      lab('axis-distance','easy','מרחק מציר|Distance to an axis|Расстояние до оси|البعد عن المحور|Distance à un axe|Відстань до осі',()=>{
        const x=signed(),y=signed(),axis=pick(['x','y']);
        return task('מה מרחק הנקודה מציר # ביחידות רשת?|How many grid units from the point to the # axis?|Сколько единиц от точки до оси #?|كم وحدة تبعد النقطة عن محور #؟|À combien d’unités le point est-il de l’axe # ?|Скільки одиниць від точки до осі #?',Math.abs(axis==='x'?y:x),[axis],{visual:point(x,y)});
      }),
      lab('vertical-span','medium','אורך קטע אנכי|Vertical segment|Вертикальный отрезок|قطعة رأسية|Segment vertical|Вертикальний відрізок',()=>{
        const x=signed(),a=rnd(1,7),b=rnd(1,7);
        return task('מה אורך הקטע האנכי ביחידות רשת?|How many grid units long is the vertical segment?|Какова длина вертикального отрезка в единицах сетки?|ما طول القطعة الرأسية بوحدات الشبكة؟|Quelle est la longueur du segment vertical en unités ?|Яка довжина вертикального відрізка в одиницях сітки?',a+b,[],{visual:coordinatePicture([[x,-a],[x,b]])});
      }),
      lab('halfway','medium','חצי הדרך|Halfway point|Середина пути|منتصف الطريق|À mi-chemin|Середина шляху',()=>{
        const x=rnd(-4,4),d=rnd(2,5),y=signed(1,5);
        return task('מה שיעור ה־x של אמצע הקטע?|What is the x-coordinate halfway along the segment?|Какова координата x середины отрезка?|ما الإحداثي السيني لمنتصف القطعة؟|Quelle est l’abscisse du milieu du segment ?|Яка координата x середини відрізка?',x,[],{visual:coordinatePicture([[x-d,y],[x+d,y]])});
      }),
      lab('city-blocks','hard','מסלול ברחובות|City blocks|По кварталам|شوارع المدينة|Dans les rues|Міські квартали',()=>{
        const a=rnd(1,7),b=rnd(1,7),c=rnd(1,7),d=rnd(1,7);
        const visual=coordinatePicture([[-a,-b],[c,d]]);
        // Only street-grid routes are allowed, so omit the direct diagonal.
        visual.body=visual.body.replace(/<path class="coordinate-segment" [^>]+>/,'');
        return task('אפשר ללכת רק לאורך קווי הרשת. מה אורך הדרך הקצרה בין הנקודות?|Walk only along grid lines. How many units is the shortest route between the dots?|Иди только по линиям сетки. Сколько единиц в кратчайшем пути между точками?|تحرّك فقط على خطوط الشبكة. كم وحدة يبلغ أقصر طريق بين النقطتين؟|Suis uniquement les lignes du quadrillage. Quelle est la longueur du plus court trajet entre les points ?|Рухайся лише по лініях сітки. Скільки одиниць у найкоротшому шляху між точками?',a+b+c+d,[],{visual});
      }),
      lab('rectangle-map','hard','מגרש על המפה|Field on a map|Поле на карте|ملعب على الخريطة|Terrain sur une carte|Поле на карті',()=>{
        const a=rnd(2,7),b=rnd(2,7),c=rnd(2,7),d=rnd(2,7);
        return task('שלוש הנקודות הן פינות של מלבן שצלעותיו מקבילות לצירים. מה היקפו?|These are three corners of a rectangle with sides parallel to the axes. What is its perimeter?|Даны три вершины прямоугольника со сторонами, параллельными осям. Чему равен его периметр?|هذه ثلاثة رؤوس لمستطيل أضلاعه موازية للمحورين. ما محيطه؟|Voici trois sommets d’un rectangle dont les côtés sont parallèles aux axes. Quel est son périmètre ?|Дано три вершини прямокутника зі сторонами, паралельними осям. Який його периметр?',2*(a+b+c+d),[],{visual:coordinatePicture([[-a,b],[-a,-d],[c,-d]])});
      })
    ];
    case 'negatives':return [
      lab('opposite','easy','המספר הנגדי|Opposite number|Противоположное число|العدد المعاكس|Nombre opposé|Протилежне число',()=>{
        const a=signed(2,30);
        if(edition>=10){
          // Locate the endpoint first, then reflect it in zero.
          const steps=rnd(2,12),distance=a===-steps?steps+1:steps;
          return task('התחילו במספר # על ישר המספרים. זוזו @ יחידות ימינה. מהו המספר הנגדי למספר שהגעתם אליו?|Start at # on the number line. Move @ units right. What is the opposite of the number you reach?|Начни в точке # на числовой прямой. Переместись на @ единиц вправо. Какое число противоположно полученному?|ابدأ عند # على خطّ الأعداد وتحرك @ وحدات إلى اليمين. ما العدد المعاكس للعدد الذي وصلت إليه؟|Sur la droite graduée, pars de # et avance de @ unités vers la droite. Quel est l’opposé du nombre obtenu ?|Почни в точці # на числовій прямій. Перемістися на @ одиниць праворуч. Яке число протилежне отриманому?',-a-distance,[a,distance]);
        }
        return task('מה המספר הנגדי של #?|What is the opposite of #?|Какое число противоположно #?|ما العدد المعاكس للعدد #؟|Quel est l’opposé de # ?|Яке число протилежне числу #?',-a,[a],{board:'line',choices:[a,-a,0,1-a]});
      }),
      lab('cold-night','easy','התקררות בלילה|Night chill|Ночное похолодание|برودة الليل|Nuit froide|Нічне похолодання',()=>{
        const a=rnd(1,9),b=rnd(1,13);
        return task('בערב נמדדו # ובבוקר @. בכמה מעלות ירדה הטמפרטורה?|It was # in the evening and @ in the morning. By how many degrees did it drop?|Вечером было #, утром @. На сколько градусов стало холоднее?|كانت الحرارة # مساءً و@ صباحًا. كم درجة انخفضت؟|Il faisait # le soir et @ le matin. De combien de degrés la température a-t-elle baissé ?|Увечері було #, вранці @. На скільки градусів похолодало?',a+b,[a+'°C','−'+b+'°C'],{board:'line'});
      }),
      lab('game-penalty','medium','קנס במשחק|Game penalty|Штраф в игре|خصم النقاط|Pénalité de jeu|Штраф у грі',()=>{
        const a=rnd(5,15),b=rnd(5,9),n=rnd(5,9);
        return task('מתחילים עם # נקודות. כל טעות מורידה @ נקודות. מה הניקוד אחרי % טעויות בלבד?|Start with # points. Each error costs @ points. What is the score after % errors and no gains?|На старте # очков. За ошибку снимают @ очков. Какой счёт после % ошибок без выигрышей?|تبدأ برصيد # نقطة وتخسر @ نقطة لكل خطأ. ما الرصيد بعد % أخطاء دون أي مكسب؟|Tu as # points. Chaque erreur coûte @ points. Quel est ton score après % erreurs sans aucun gain ?|На старті # очок. За помилку знімають @ очок. Який рахунок після % помилок без виграшів?',a-b*n,[a,b,n],{board:'line'});
      }),
      lab('reverse-sum','medium','מציאת ההתחלה|Starting value|Начальное число|قيمة البداية|Valeur de départ|Початкове число',()=>{
        const a=signed(3,22),b=rnd(2,19);
        return algebra(missing,a,`□ − (−${b}) = ${a+b}`);
      }),
      lab('signed-factor','hard','גורם חסר|Missing factor|Неизвестный множитель|عامل مفقود|Facteur manquant|Невідомий множник',()=>{
        const a=signed(2,12),b=rnd(2,9),c=rnd(2,14);
        return algebra(missing,a,`(−${b}) × □ + ${c} = ${c-b*a}`);
      }),
      lab('signed-group','hard','סוגריים וסימנים|Brackets and signs|Скобки и знаки|الأقواس والإشارات|Parenthèses et signes|Дужки й знаки',()=>{
        const a=rnd(2,16),b=rnd(2,6),c=rnd(2,9),d=rnd(2,5);
        return algebra(calculate,b*(a+c)-d,`(−${b}) × (−${a} − ${c}) − ${d}`);
      })
    ];
    case 'angles':return [
      lab('vertical-opposite','easy','זוויות קודקודיות|Vertical angles|Вертикальные углы|زاويتان متقابلتان بالرأس|Angles opposés|Вертикальні кути',()=>{
        const a=rnd(10,20)*5,rad=a*Math.PI/360,dx=95*Math.cos(rad),dy=95*Math.sin(rad);
        const visual=diagram('זוויות קודקודיות',guide(`M${160-dx} ${105-dy}l${2*dx} ${2*dy}M${160-dx} ${105+dy}l${2*dx} ${-2*dy}`)+dimension(108,110,a+'°')+dimension(212,110,'?'));
        return task(angle,a,[],{visual,choices:[a,a===90?a+15:180-a,a/2,360-a]});
      }),
      lab('bisect','easy','חוצה זווית|Angle bisector|Биссектриса|منصف الزاوية|Bissectrice|Бісектриса',()=>{
        const a=rnd(22,62),rad=a*Math.PI/180;
        const visual=diagram('חוצה זווית',guide(`M267 167H147l${120*Math.cos(2*rad)} ${-120*Math.sin(2*rad)}M147 167l${120*Math.cos(rad)} ${-120*Math.sin(rad)}`)+dimension(147+75*Math.cos(rad/2),171-75*Math.sin(rad/2),'?'));
        return task('הקרן הפנימית חוצה זווית של #. כמה מעלות בכל חלק?|The inner ray bisects an angle of #. How many degrees is each half?|Луч делит угол # пополам. Сколько градусов в каждой части?|ينصف الشعاع الداخلي زاوية قياسها #. كم درجة في كل نصف؟|La demi-droite intérieure partage un angle de # en deux angles égaux. Combien de degrés mesure chacun ?|Промінь ділить кут # навпіл. Скільки градусів у кожній частині?',a,[2*a+'°'],{visual});
      }),
      lab('turn-gap','medium','סביב נקודה|Around a point|Вокруг точки|حول نقطة|Autour d’un point|Навколо точки',()=>{
        const a=rnd(10,15)*5,b=rnd(17,21)*5;
        const ray=t=>guide(`M160 105l${98*Math.cos(t*Math.PI/180)} ${-98*Math.sin(t*Math.PI/180)}`);
        const tag=(t,v)=>dimension(160+65*Math.cos(t*Math.PI/180),110-65*Math.sin(t*Math.PI/180),v);
        const visual=diagram('זוויות סביב נקודה',ray(0)+ray(a)+ray(a+b)+ray(270)+tag(a/2,a+'°')+tag(a+b/2,b+'°')+tag((270+a+b)/2,'?')+tag(315,'90°'));
        return task(angle,270-a-b,[],{visual});
      }),
      lab('triangle-outside','medium','זווית חיצונית|Exterior angle|Внешний угол|زاوية خارجية|Angle extérieur|Зовнішній кут',()=>{
        const a=rnd(8,13)*5,b=rnd(10,14)*5;
        const left=1/Math.tan(a*Math.PI/180),right=1/Math.tan(b*Math.PI/180),height=Math.min(134,167/(left+right)),x=40+height*left,end=x+height*right;
        const visual=diagram('זווית חיצונית במשולש',outline(`M40 168H${end}L${x} ${168-height}Z`)+guide(`M${end} 168H305`)+dimension(88,157,a+'°')+dimension(end-43,157,b+'°')+dimension(end+17,148,'?'));
        return task(angle,180-b,[],{visual});
      }),
      lab('trapezoid-corner','hard','פינת המרובע|Fourth angle|Четвёртый угол|الزاوية الرابعة|Quatrième angle|Четвертий кут',()=>{
        const a=rnd(10,15)*5,b=rnd(11,16)*5;
        const x=30+110/Math.tan(a*Math.PI/180),y=290-110/Math.tan(b*Math.PI/180);
        const visual=diagram('מרובע',outline(`M30 160H290L${y} 50H${x}Z`)+dimension(73,146,a+'°')+dimension(247,146,b+'°')+dimension(x+24,75,(180-a)+'°')+dimension(y-19,75,'?'));
        return task(angle,180-b,[],{visual});
      }),
      lab('base-from-apex','hard','שתי זוויות שוות|Equal base angles|Углы при основании|زاويتا القاعدة|Angles à la base|Кути при основі',()=>{
        const a=2*rnd(27,48),h=134,w=h*Math.tan(a*Math.PI/360);
        const visual=diagram('משולש שווה שוקיים',outline(`M${160-w} 171H${160+w}L160 ${171-h}Z`)+dimension(160,83,a+'°')+dimension(160-w+38,158,'?')+dimension(160+w-38,158,'?'));
        return task('במשולש שווה שוקיים, כמה מעלות בכל זווית בסיס?|How many degrees is each base angle of this isosceles triangle?|Сколько градусов в каждом угле при основании равнобедренного треугольника?|كم درجة قياس كل زاوية عند قاعدة المثلث المتساوي الساقين؟|Combien de degrés mesure chaque angle à la base de ce triangle isocèle ?|Скільки градусів у кожному куті при основі рівнобедреного трикутника?',(180-a)/2,[],{visual});
      })
    ];
    case 'transforms':return [
      lab('flip-x','easy','שיקוף בציר האופקי|Horizontal mirror|Отражение по оси x|انعكاس حول محور x|Symétrie d’axe x|Відбиття відносно осі x',()=>{
        const x=signed(),y=signed();
        return task('משקפים את הנקודה ביחס לציר x. מה שיעור ה־y החדש?|Reflect the point across the x-axis. What is the new y-coordinate?|Отрази точку относительно оси x. Чему равна новая координата y?|اعكس النقطة حول محور x. ما الإحداثي الصادي الجديد؟|Prends le symétrique par rapport à l’axe des abscisses. Quelle est sa nouvelle ordonnée ?|Відобрази точку відносно осі x. Яка нова координата y?',-y,[],{visual:point(x,y),choices:[y,-y,0]});
      }),
      lab('glide-down','easy','הזזה למטה|Slide down|Сдвиг вниз|إزاحة للأسفل|Décalage vers le bas|Зсув униз',()=>{
        const x=signed(),y=signed(),d=rnd(2,8);
        return task('מזיזים את הנקודה # יחידות למטה. מה שיעור ה־y החדש?|Slide the point down # units. What is its new y-coordinate?|Смести точку вниз на # ед. Какова новая координата y?|حرّك النقطة # وحدات للأسفل. ما الإحداثي الصادي الجديد؟|Descends le point de # unités. Quelle est sa nouvelle ordonnée ?|Зсунь точку вниз на # од. Яка нова координата y?',y-d,[d],{visual:point(x,y)});
      }),
      lab('quarter-turn','medium','רבע סיבוב|Quarter turn|Четверть оборота|ربع دورة|Quart de tour|Чверть оберту',()=>{
        const x=signed(2,5),y=signed(6,8);
        return task('מסובבים את הנקודה ב־90° עם כיוון השעון סביב הראשית. מה שיעור ה־y החדש?|Turn the point 90° clockwise about the origin. What is its new y-coordinate?|Поверни точку на 90° по часовой стрелке вокруг начала координат. Какова новая координата y?|أدر النقطة 90° مع عقارب الساعة حول نقطة الأصل. ما الإحداثي الصادي الجديد؟|Tourne le point de 90° dans le sens horaire autour de l’origine. Quelle est sa nouvelle ordonnée ?|Поверни точку на 90° за годинниковою стрілкою навколо початку координат. Яка нова координата y?',-x,[],{visual:point(x,y),choices:[x,y,-x,-y]});
      }),
      lab('mirror-line','medium','מציאת קו השיקוף|Find the mirror|Ось симметрии|محور الانعكاس|Axe de symétrie|Вісь симетрії',()=>{
        const x=rnd(-4,4),d=rnd(2,5),y=signed();
        return task('הנקודות הן תמונות ראי זו של זו. באיזה ערך של x עובר קו השיקוף האנכי?|The points are mirror images. At what x-value is the vertical mirror line?|Точки зеркально симметричны. Чему равна координата x вертикальной оси симметрии?|النقطتان متناظرتان. ما قيمة x على محور الانعكاس الرأسي؟|Les points sont symétriques. Quelle est l’abscisse de l’axe vertical de symétrie ?|Точки дзеркально симетричні. Яка координата x вертикальної осі симетрії?',x,[],{visual:coordinatePicture([[x-d,y],[x+d,y]])});
      }),
      lab('slide-flip','hard','הזזה ושיקוף|Slide and reflect|Сдвиг и отражение|إزاحة وانعكاس|Translation et symétrie|Зсув і відбиття',()=>{
        const x=signed(),y=signed(),n=rnd(2,8);
        return task('מזיזים # יחידות ימינה ואז משקפים בציר y. מה שיעור ה־x בסוף?|Move # units right, then reflect across the y-axis. What is the final x-coordinate?|Сдвинь на # ед. вправо, затем отрази относительно оси y. Какова итоговая координата x?|تحرّك # وحدات يمينًا ثم اعكس حول محور y. ما الإحداثي السيني النهائي؟|Décale de # unités vers la droite puis prends le symétrique par rapport à l’axe des ordonnées. Quelle est l’abscisse finale ?|Зсунь на # од. праворуч, а потім відобрази відносно осі y. Яка кінцева координата x?',-x-n,[n],{visual:point(x,y)});
      }),
      lab('congruent-pair','hard','משולשים חופפים|Congruent triangles|Равные треугольники|مثلثان متطابقان|Triangles superposables|Рівні трикутники',()=>{
        const k=rnd(1,7),a=3*k,b=4*k,c=5*k;
        if(edition>=10){
          // A clockwise quarter turn takes the horizontal leg to a vertical one.
          const visual=diagram('משולשים חופפים',outline('M27 49V130H135Z')+corner(27,130)+outline('M272 77H191V185Z')+guide('M204 77v13h-13')+dimension(14,95,a)+dimension(78,151,b)+dimension(95,79,c)+dimension(174,136,'?'));
          return task('המשולש הימני התקבל מסיבוב המשולש השמאלי ברבע סיבוב עם כיוון השעון ומהזזה. מה אורך הצלע המסומנת בסימן שאלה?|The left triangle was turned 90° clockwise and moved to the right. How long is the side marked with a question mark?|Левый треугольник повернули на 90° по часовой стрелке и перенесли вправо. Чему равна длина стороны со знаком вопроса?|دُوّر المثلث الأيسر ربع دورة مع عقارب الساعة ثم نُقل إلى اليمين. ما طول الضلع المميّز بعلامة استفهام؟|On a tourné le triangle de gauche d’un quart de tour dans le sens des aiguilles d’une montre, puis on l’a déplacé vers la droite. Quelle est la longueur du côté marqué d’un point d’interrogation ?|Лівий трикутник повернули на 90° за годинниковою стрілкою і перенесли праворуч. Яка довжина сторони зі знаком питання?',b,[],{visual});
        }
        const visual=diagram('משולשים חופפים',outline('M27 49V130H135Z')+corner(27,130)+outline('M191 77H272V185Z')+guide('M259 77v13h13')+dimension(14,95,a)+dimension(78,151,b)+dimension(95,79,c)+dimension(289,136,'?'));
        return task('המשולשים חופפים. מה אורך הניצב הארוך במשולש הימני?|The triangles are congruent. How long is the longer leg of the triangle on the right?|Треугольники равны. Чему равен больший катет треугольника справа?|المثلثان متطابقان. ما طول الضلع القائم الأطول في المثلث الأيمن؟|Les triangles sont superposables. Quel est le plus long côté de l’angle droit du triangle de droite ?|Трикутники рівні. Яка довжина більшого катета трикутника праворуч?',b,[],{visual,choices:[a,b,c]});
      })
    ];
    case 'powers':return [
      lab('power-index','easy','מה המעריך?|Find the exponent|Показатель степени|أوجد الأس|Quel exposant ?|Показник степеня',()=>{
        const a=rnd(2,4),b=rnd(2,5);
        return task('באיזו חזקה צריך להעלות את # כדי לקבל @?|To what power must you raise # to get @?|В какую степень нужно возвести #, чтобы получить @?|إلى أي أس نرفع # لنحصل على @؟|À quelle puissance faut-il élever # pour obtenir @ ?|До якого степеня слід піднести #, щоб отримати @?',b,[a,a**b],{choices:[2,3,4,5]});
      }),
      lab('expression-sign','easy','סימן החזקה|Signs and powers|Знак степени|إشارة القوة|Signe de la puissance|Знак степеня',()=>{
        const a=rnd(2,9),b=pick([2,3]),value=(-a)**b;
        // Contrast a negative base with a minus applied after squaring.
        if(edition>=10)return b===2 && rnd(0,1)?algebra(calculate,-(a*a),'−'+a+'²'):algebra(calculate,value,'(−'+a+')'+(b===2?'²':'³'));
        return task(calculate,value,[],{expression:`(−${a})${b===2?'²':'³'}`,choices:[value,-value,a,-a]});
      }),
      lab('radical-sum','medium','שורש של סכום|Root of a sum|Корень суммы|جذر مجموع|Racine d’une somme|Корінь суми',()=>{
        const a=rnd(5,15),b=rnd(6,a*a-6);
        return algebra(calculate,a,`√(${b} + ${a*a-b})`);
      }),
      lab('cell-growth','medium','הכפלת תאים|Cell growth|Деление клеток|تضاعف الخلايا|Division cellulaire|Поділ клітин',()=>{
        const a=rnd(3,9),b=rnd(3,7);
        return task('בתרבית יש # תאים. מספר התאים מוכפל פי שניים בכל שעה. כמה תאים יהיו אחרי @ שעות?|A culture starts with # cells. The number doubles each hour. How many cells after @ hours?|В начале в колонии # клеток. Каждый час их число удваивается. Сколько клеток будет через @ ч?|نبدأ بـ # خلايا ويتضاعف عددها كل ساعة. كم خلية ستكون لدينا بعد @ ساعات؟|Une culture contient # cellules. Leur nombre double chaque heure. Combien y en aura-t-il après @ heures ?|Спочатку в колонії # клітин. Щогодини їхня кількість подвоюється. Скільки клітин буде через @ год?',a*2**b,[a,b]);
      }),
      lab('square-frame','hard','מסגרת של פסיפס|Mosaic border|Рамка мозаики|إطار الفسيفساء|Cadre de mosaïque|Рамка мозаїки',()=>{
        const n=rnd(6,17);
        return task('בפסיפס ריבועי # אריחים שווים, באותו מספר שורות ועמודות. כמה אריחים יש במסגרת החיצונית בעובי אריח אחד?|A square mosaic of # equal tiles has as many rows as columns. How many tiles make up the outer border one tile wide?|В квадратной мозаике из # одинаковых плиток поровну рядов и столбцов. Сколько плиток во внешней рамке шириной в одну плитку?|في لوحة مربعة # بلاطة متساوية في صفوف وأعمدة متساوية العدد. كم بلاطة في الإطار الخارجي بعرض بلاطة واحدة؟|Une mosaïque carrée de # carreaux identiques a autant de lignes que de colonnes. Combien de carreaux forment le bord extérieur large d’un carreau ?|У квадратній мозаїці з # однакових плиток порівну рядів і стовпців. Скільки плиток у зовнішній рамці завширшки в одну плитку?',4*n-4,[n*n],{board:'grid'});
      }),
      lab('nested-power','hard','סדר חישוב|Order of calculation|Порядок действий|ترتيب العمليات|Priorités de calcul|Порядок дій',()=>{
        const a=rnd(2,6),b=rnd(2,5),c=rnd(3,11);
        return algebra(calculate,(a-b)**2-c**2,`(${a} − √${b*b})² − ${c}²`);
      })
    ];
    case 'area':return [
      lab('rebuild-width','easy','מציאת הרוחב|Missing width|Найди ширину|العرض المفقود|Largeur inconnue|Знайди ширину',()=>{
        const a=rnd(7,16),b=rnd(3,a-2);
        return task('שטח המלבן # יחידות ריבועיות. מה רוחבו?|The rectangle covers # square units. What is its width?|Площадь прямоугольника равна # кв. ед. Какова его ширина?|مساحة المستطيل # وحدة مربعة. ما عرضه؟|L’aire du rectangle est de # unités carrées. Quelle est sa largeur ?|Площа прямокутника дорівнює # кв. од. Яка його ширина?',b,[a*b],{visual:diagram('מלבן',outline('M53 49H267V161H53Z')+dimension(160,181,a)+dimension(33,108,'?'))});
      }),
      lab('square-diamond','easy','ריבוע מוטה|Tilted square|Квадрат под углом|مربع مائل|Carré incliné|Нахилений квадрат',()=>{
        const a=rnd(3,17);
        return task('הצורה היא ריבוע. מה היקפו?|This shape is a square. What is its perimeter?|Это квадрат. Каков его периметр?|هذا الشكل مربع. ما محيطه؟|Cette figure est un carré. Quel est son périmètre ?|Це квадрат. Який його периметр?',4*a,[],{visual:diagram('ריבוע',outline('M160 22L243 105L160 188L77 105Z')+dimension(216,53,a))});
      }),
      lab('notched-field','medium','שטח בצורת מדרגה|Step-shaped field|Ступенчатая фигура|شكل مدرّج|Aire en escalier|Східчаста фігура',()=>{
        const a=rnd(11,16),b=rnd(7,10),w=rnd(4,7),h=rnd(3,5);
        return task(area,a*b-w*h,[],{visual:diagram('שטח צורת מדרגה',outline('M53 40H175V100H267V170H53Z')+dimension(160,193,a)+dimension(32,110,b)+dimension(223,89,w)+dimension(192,70,h)+guide('M175 100V170'))});
      }),
      lab('triangle-height','medium','גובה חסר|Missing height|Высота треугольника|الارتفاع المفقود|Hauteur manquante|Висота трикутника',()=>{
        const a=rnd(4,9)*2,b=rnd(4,12);
        return task('שטח המשולש # יחידות ריבועיות. מה הגובה המסומן?|The triangle covers # square units. What is the marked height?|Площадь треугольника равна # кв. ед. Чему равна отмеченная высота?|مساحة المثلث # وحدة مربعة. ما الارتفاع المحدد؟|L’aire du triangle est de # unités carrées. Quelle est la hauteur indiquée ?|Площа трикутника дорівнює # кв. од. Яка позначена висота?',b,[a*b/2],{visual:diagram('גובה במשולש',outline('M43 165H277L132 32Z')+guide('M132 32V165')+corner(132,165)+dimension(160,186,a)+dimension(150,110,'?'))});
      }),
      lab('cutout-frame','hard','שטח המסגרת|Picture frame|Площадь рамки|مساحة الإطار|Aire du cadre|Площа рамки',()=>{
        const a=rnd(16,23),b=rnd(10,15),d=rnd(2,4);
        const visual=diagram('מסגרת',`<path data-outline class="diagram-outline" fill-rule="evenodd" d="M47 27H273V172H47ZM76 56H244V143H76Z"/>`+dimension(160,193,a)+dimension(29,105,b));
        return task('למסגרת רוחב אחיד של # יחידות בכל צד. מה שטחה ללא הפתח שבמרכז?|The frame is # units wide on every side. What is its area excluding the opening?|Ширина рамки со всех сторон # ед. Какова площадь рамки без отверстия?|عرض الإطار # وحدات من كل جانب. ما مساحته دون الفتحة؟|Le cadre mesure # unités de large de chaque côté. Quelle est son aire sans l’ouverture ?|Ширина рамки з усіх боків # од. Яка площа рамки без отвору?',a*b-(a-2*d)*(b-2*d),[d],{visual});
      }),
      lab('perimeter-notch','hard','היקף עם מגרעת|Perimeter with a notch|Периметр с вырезом|محيط مع تجويف|Périmètre avec encoche|Периметр із вирізом',()=>{
        const a=rnd(12,18),b=rnd(8,11),w=rnd(3,6),h=rnd(3,6);
        return task(perimeter,2*(a+b+h),[],{visual:diagram('היקף מלבן עם מגרעת',outline('M44 36H118V98H202V36H276V170H44Z')+dimension(160,192,a)+dimension(26,108,b)+dimension(160,85,w)+dimension(219,70,h))});
      })
    ];
    case 'algebra':return [
      lab('negative-square','easy','הצבה וריבוע|Substitute and square|Подстановка и квадрат|التعويض والتربيع|Substitution et carré|Підстановка і квадрат',()=>{
        const a=rnd(2,9),b=rnd(2,7);
        return algebra('חשבו את הביטוי כאשר #.|Evaluate when #.|Вычисли значение при #.|احسب قيمة التعبير عندما #.|Calcule pour #.|Обчисли значення, якщо #.',a*a-a*b,`x² + ${b}x`,[`x = −${a}`]);
      }),
      lab('table-machine','easy','מכונת מספרים|Number machine|Числовая машина|آلة الأعداد|Machine à nombres|Числова машина',()=>{
        const a=rnd(2,8),b=rnd(1,12),n=rnd(4,12);
        const visual=diagram('מכונת מספרים',outline('M93 64H227V146H93Z')+guide('M46 105H91l-10 -7m10 7l-10 7M229 105H274l-10 -7m10 7l-10 7')+dimension(26,110,n)+dimension(160,110,`${a}x + ${b}`)+dimension(293,110,'?'));
        return task('המספר שנכנס למכונה הוא x. מה המספר שיוצא?|The input is x. What number comes out?|На входе число x. Какое число будет на выходе?|العدد الداخل هو x. ما العدد الخارج؟|Le nombre qui entre est x. Quel nombre sort ?|На вході число x. Яке число буде на виході?',a*n+b,[],{visual});
      }),
      lab('constant-term','medium','האיבר החופשי|Constant term|Свободный член|الحد الثابت|Terme constant|Вільний член',()=>{
        const a=rnd(2,8),b=rnd(2,9),c=rnd(2,9);
        return algebra('מה האיבר החופשי אחרי פישוט הביטוי?|What is the constant term after simplifying?|Чему равен свободный член после упрощения?|ما الحد الثابت بعد التبسيط؟|Quel est le terme constant après simplification ?|Який вільний член після спрощення?',c-a*b,`${a}(x − ${b}) + ${c}`);
      }),
      lab('hidden-term','medium','השלמת זהות|Complete an identity|Закончи тождество|إكمال متطابقة|Compléter une identité|Доповни тотожність',()=>{
        const a=rnd(2,8),b=rnd(2,8),c=rnd(2,7);
        return algebra(identity,b,`${a}(□x − ${c}) = ${a*b}x − ${a*c}`);
      }),
      lab('tile-pattern','hard','דגם גפרורים|Matchstick pattern|Узор из спичек|نمط أعواد الثقاب|Motif d’allumettes|Візерунок із сірників',()=>{
        const n=rnd(8,30);
        const visual=diagram('ריבועים צמודים',Array.from({length:4},(_,i)=>guide(`M${40+60*i} 75h60v60h-60Z`)).join(''));
        return task('כל גפרור הוא צלע אחת. מרחיבים את השורה ל־# ריבועים צמודים עם צלע משותפת בין שכנים. כמה גפרורים דרושים בסך הכול?|One match makes one side. Extend the row to # squares with neighbours sharing a side. How many matches in total?|Сторона равна одной спичке. Продли ряд до # квадратов с общей стороной у соседей. Сколько спичек нужно всего?|كل ضلع عود ثقاب واحد. مدّ الصف إلى # مربعًا بحيث يشترك كل مربعين متجاورين في ضلع. كم عودًا نحتاج إجمالًا؟|Un côté vaut une allumette. Prolonge la rangée jusqu’à # carrés voisins partageant un côté. Combien d’allumettes en tout ?|Сторона дорівнює одному сірнику. Продовж ряд до # квадратів зі спільною стороною в сусідів. Скільки сірників потрібно всього?',3*n+1,[n],{visual});
      }),
      lab('minus-brackets','hard','מינוס לפני סוגריים|Subtracting brackets|Минус перед скобками|السالب قبل الأقواس|Signe moins et parenthèses|Мінус перед дужками',()=>{
        const a=rnd(3,9),b=rnd(2,7),c=rnd(2,7);
        return algebra(identity,a-b*c,`${a}x − ${b}(${c}x − 1) = □x + ${b}`);
      })
    ];
    case 'volume':return [
      lab('cube-face','easy','מפאה לנפח|Face to volume|От грани к объёму|من الوجه إلى الحجم|De la face au volume|Від грані до об’єму',()=>{
        const a=rnd(2,12);
        return task('שטח פאה אחת של קובייה הוא # סמ״ר. מה נפח הקובייה בסמ״ק?|One face of a cube has area # cm². What is the volume in cm³?|Площадь грани куба # см². Каков объём куба в см³?|مساحة وجه واحد للمكعب # سم². ما حجم المكعب بالسم³؟|Une face du cube a une aire de # cm². Quel est le volume en cm³ ?|Площа грані куба # см². Який об’єм куба в см³?',a**3,[a*a],{visual:diagram('קובייה',outline('M77 65H201V189H77Z')+guide('M77 65L127 24H251L201 65M251 24V148L201 189')+dimension(139,133,a*a+' cm²'))});
      }),
      lab('box-height','easy','גובה התיבה|Box height|Высота коробки|ارتفاع الصندوق|Hauteur de la boîte|Висота коробки',()=>{
        const a=rnd(5,11),b=rnd(2,8),c=rnd(2,7);
        return task('נפח התיבה # סמ״ק. מה גובהה בס״מ?|The box has volume # cm³. What is its height in cm?|Объём коробки # см³. Какова её высота в см?|حجم الصندوق # سم³. ما ارتفاعه بالسم؟|Le volume de la boîte est de # cm³. Quelle est sa hauteur en cm ?|Об’єм коробки # см³. Яка її висота в см?',b,[a*b*c],{visual:box(a,'?',c)});
      }),
      lab('tiny-cubes','medium','אריזת קוביות|Packing cubes|Укладка кубиков|تعبئة المكعبات|Ranger des cubes|Пакування кубиків',()=>{
        const d=rnd(2,5),a=rnd(4,8),b=rnd(2,4),c=rnd(2,4);
        return task('מידות התיבה הפנימיות בס״מ. כמה קוביות שצלע כל אחת # ס״מ ימלאו אותה בדיוק?|The inside measurements are in cm. How many cubes of side # cm fill this box exactly?|Внутренние размеры указаны в см. Сколько кубиков с ребром # см полностью заполнят коробку?|الأبعاد الداخلية بالسم. كم مكعبًا طول حرفه # سم يملأ الصندوق تمامًا؟|Les dimensions intérieures sont en cm. Combien de cubes d’arête # cm remplissent exactement la boîte ?|Внутрішні розміри подано в см. Скільки кубиків з ребром # см повністю заповнять коробку?',a*b*c,[d],{visual:box(a*d,b*d,c*d)});
      }),
      lab('tank-rise','medium','מפלס במכל|Water level|Уровень воды|مستوى الماء|Niveau d’eau|Рівень води',()=>{
        const a=rnd(4,9)*5,b=rnd(2,6)*5,h=rnd(2,12);
        return task('מוסיפים לתיבה # סמ״ק מים בלי גלישה. מידות התיבה בס״מ. בכמה ס״מ עולה מפלס המים?|Pour # cm³ of water into the box without overflow. Its dimensions are in cm. How many cm does the level rise?|В сосуд долили # см³ воды без перелива. Размеры в см. На сколько см поднялся уровень воды?|نضيف # سم³ من الماء دون فيضان. الأبعاد بالسم. كم سم يرتفع مستوى الماء؟|On ajoute # cm³ d’eau sans débordement. Les dimensions sont en cm. De combien de cm le niveau monte-t-il ?|У посудину долили # см³ води без переливання. Розміри в см. На скільки см піднявся рівень води?',h,[a*b*h],{visual:box(a,20,b)});
      }),
      lab('open-box','hard','קופסה ללא מכסה|Open box|Коробка без крышки|صندوق بلا غطاء|Boîte sans couvercle|Коробка без кришки',()=>{
        const a=rnd(6,13),b=rnd(3,8),c=rnd(3,7);
        return task('מידות התיבה בס״מ. מה השטח הכולל של התחתית וארבע הדפנות בסמ״ר, בלי מכסה?|Measurements are in cm. What is the total area of the bottom and four walls in cm², without a lid?|Размеры даны в см. Чему равна общая площадь дна и четырёх стенок в см² без крышки?|الأبعاد بالسم. ما مجموع مساحات القاعدة والجوانب الأربعة بالسم² دون الغطاء؟|Les dimensions sont en cm. Quelle est l’aire du fond et des quatre parois en cm², sans couvercle ?|Розміри подано в см. Яка загальна площа дна й чотирьох стінок у см² без кришки?',a*c+2*b*(a+c),[],{visual:box(a,b,c)});
      }),
      lab('prism-depth','hard','אורך מנסרה|Prism length|Длина призмы|طول المنشور|Longueur du prisme|Довжина призми',()=>{
        const a=2*rnd(2,6),b=rnd(3,9),c=rnd(6,17);
        const visual=diagram('מנסרה משולשת',outline('M49 86V171H161Z')+corner(49,171)+guide('M49 86L154 25L266 110L161 171M154 25V110H266M49 171L154 110')+dimension(28,132,a)+dimension(105,193,b)+dimension(225,159,'?'));
        return task('נפח המנסרה המשולשת הישרה # סמ״ק. מצאו את האורך המסומן בס״מ.|This right triangular prism has volume # cm³. Find the marked length in cm.|Объём прямой треугольной призмы # см³. Найди отмеченную длину в см.|حجم المنشور الثلاثي القائم # سم³. أوجد الطول المحدد بالسم.|Ce prisme droit à base triangulaire a un volume de # cm³. Trouve la longueur indiquée en cm.|Об’єм прямої трикутної призми # см³. Знайди позначену довжину в см.',c,[a*b*c/2],{visual});
      })
    ];
    case 'probability':return [
      lab('spinner','easy','גלגל מזל|Spinner|Колесо удачи|عجلة الحظ|Roue de la chance|Колесо фортуни',()=>{
        const total=pick([4,5,10]),count=rnd(1,total-1),turn=2*Math.PI/total;
        const body=Array.from({length:total},(_,i)=>{
          const a=i*turn,b=a+turn;
          return `<path class="${i<count?'diagram-cut':'diagram-guide'}" d="M160 105L${160+85*Math.cos(a)} ${105+85*Math.sin(a)}A85 85 0 0 1 ${160+85*Math.cos(b)} ${105+85*Math.sin(b)}Z"/>`+dimension(160+57*Math.cos(a+turn/2),110+57*Math.sin(a+turn/2),i<count?'★':'○');
        }).join('');
        return task('כל הגזרות שוות בסיכוייהן. מה הסיכוי באחוזים לקבל כוכב בסיבוב אחד?|All sectors are equally likely. What is the chance of a star on one spin, in percent?|Все секторы равновероятны. Какова вероятность звезды в процентах за один оборот?|القطاعات متساوية الاحتمال. ما احتمال الحصول على نجمة في دورة واحدة بالنسبة المئوية؟|Tous les secteurs sont équiprobables. Quel est le pourcentage de chances d’obtenir une étoile en un tour ?|Усі сектори рівноймовірні. Яка ймовірність зірки у відсотках за одне обертання?',100*count/total,[],{visual:diagram('גלגל מזל',body)});
      }),
      lab('survey-tally','easy','שכיחות יחסית|Relative frequency|Относительная частота|التكرار النسبي|Fréquence relative|Відносна частота',()=>{
        if(edition>=10){
          // Extend the outcome charts in the grade 6 probability worksheets.
          const count=rnd(3,14),items=worksheetShuffle(Array.from({length:20},(_,i)=>i<count?'★':pick(['●','◆'])));
          const visual=diagram('תוצאות',items.map((v,i)=>dimension(60+50*(i%5),49+42*Math.floor(i/5),v)).join(''));
          return task('כל סימן מייצג סיבוב אחד של גלגל מזל. בכמה אחוזים מ־20 הסיבובים התקבל כוכב?|Each symbol shows one spin of a spinner. What percentage of the 20 spins landed on a star?|Каждый знак показывает результат одного вращения колеса. В скольких процентах из 20 вращений выпала звезда?|يمثّل كل رمز دورة واحدة للعجلة. ما النسبة المئوية للمرات التي ظهرت فيها نجمة من بين 20 دورة؟|Chaque symbole représente un tour de roue. Sur les 20 tours, quel pourcentage a donné une étoile ?|Кожен символ показує результат одного обертання колеса. У скількох відсотках із 20 обертань випала зірка?',5*count,[],{visual});
        }
        const count=rnd(3,8),items=worksheetShuffle(Array.from({length:15},(_,i)=>i<count?'★':pick(['●','◆'])));
        const visual=diagram('תוצאות',items.map((v,i)=>dimension(60+50*(i%5),60+50*Math.floor(i/5),v)).join(''));
        return task('כל סימן הוא תוצאה אחת. מה השכיחות של הכוכב?|Each symbol records one result. How many times did the star appear?|Каждый знак обозначает один результат. Сколько раз выпала звезда?|كل رمز يمثّل نتيجة واحدة. كم مرة ظهرت النجمة؟|Chaque symbole indique un résultat. Combien de fois l’étoile apparaît-elle ?|Кожен знак позначає один результат. Скільки разів з’явилася зірка?',count,[],{visual,choices:[count-1,count,count+1,15]});
      }),
      lab('rain-free','medium','ימים יבשים|Dry days|Дни без дождя|أيام بلا مطر|Jours sans pluie|Дні без дощу',()=>{
        const n=pick([20,25,50]),r=rnd(3,n-2);
        return task('ירד גשם ב־# ימים מתוך @ ימי מעקב. מה אחוז הימים ללא גשם?|It rained on # of the @ days observed. What percentage of days had no rain?|Из @ дней наблюдений дождливых было #. Какой процент дней был без дождя?|هطل المطر في # يومًا من أصل @ يومًا. ما النسبة المئوية للأيام بلا مطر؟|Il a plu pendant # des @ jours observés. Quel pourcentage de jours ont été sans pluie ?|З @ днів спостережень дощових було #. Який відсоток днів був без дощу?',100*(n-r)/n,[r,n]);
      }),
      lab('free-throws','medium','קליעות מוצלחות|Successful throws|Удачные броски|الرميات الناجحة|Tirs réussis|Влучні кидки',()=>{
        const n=rnd(2,9)*10,k=rnd(2,9);
        return task('באימון נרשמו # זריקות ו־@ הצלחה. כמה זריקות נכנסו לסל?|A player made @ of # shots in practice. How many shots went in?|На тренировке выполнено # бросков, из них @ точных. Сколько было попаданий?|من # رمية في التدريب نجحت @ منها. كم رمية دخلت السلة؟|Sur # tirs à l’entraînement, @ sont réussis. Combien de paniers ont été marqués ?|На тренуванні виконано # кидків, із них @ влучних. Скільки було влучань?',n*k/10,[n,k*10+'%']);
      }),
      lab('two-sessions','hard','שני אימונים|Two sessions|Две тренировки|حصتان تدريبيتان|Deux séances|Два тренування',()=>{
        const a=rnd(2,7),b=rnd(2,10);
        return task('באימון ראשון היו # פגיעות מתוך @ ניסיונות. בשני היו % פגיעות מתוך 12. מה אחוז הפגיעות בשניהם יחד?|The first session had # hits in @ tries. The second had % hits in 12 tries. What was the combined hit percentage?|На первой тренировке # попаданий из @ попыток, на второй % из 12. Каков общий процент попаданий?|في التدريب الأول # إصابات من @ محاولة، وفي الثاني % من 12. ما النسبة المئوية للإصابات في التدريبين معًا؟|À la première séance, # réussites sur @ essais. À la seconde, % sur 12. Quel est le pourcentage global de réussite ?|На першому тренуванні # влучань із @ спроб, на другому % із 12. Який загальний відсоток влучань?',5*(a+b),[a,8,b]);
      }),
      lab('missing-total','hard','כמה השתתפו?|Survey size|Число участников|عدد المشاركين|Taille du sondage|Кількість учасників',()=>{
        const n=rnd(3,12),k=rnd(1,4);
        return task('בסקר, # תלמידים בחרו בטניס. הם @ מכלל המשתתפים. כמה השתתפו בסקר?|In a survey, # students chose tennis. They were @ of all participants. How many took part?|В опросе за теннис проголосовали # человек. Это @ всех участников. Сколько человек участвовало?|اختار # طالبًا التنس في استطلاع. وهم @ من المشاركين. كم شخصًا شارك؟|Dans un sondage, # élèves ont choisi le tennis, soit @ des participants. Combien d’élèves ont participé ?|В опитуванні теніс обрали # осіб. Це @ усіх учасників. Скільки осіб узяло участь?',n*5,[n*k,k*20+'%']);
      })
    ];
    case 'pythagoras':return [
      lab('ladder','easy','הסולם והקיר|Ladder and wall|Лестница и стена|السلم والجدار|Échelle et mur|Драбина й стіна',()=>{
        const [a,b,c]=triple();
        const visual=diagram('סולם נשען על קיר',outline('M105 30V169H214Z')+corner(105,169)+dimension(82,105,'?')+dimension(161,191,a)+dimension(179,83,c));
        return task('הסולם נשען על קיר ניצב לקרקע. לאיזה גובה הוא מגיע במטרים? המידות במטרים.|A ladder rests against a wall perpendicular to the ground. All lengths are in metres. How high does it reach?|Лестница опирается на стену, перпендикулярную земле. Все размеры в метрах. На какую высоту достаёт лестница?|يستند السلّم إلى جدار عمودي على الأرض. الأبعاد بالأمتار. إلى أي ارتفاع يصل؟|L’échelle repose contre un mur perpendiculaire au sol. Les longueurs sont en mètres. Quelle hauteur atteint-elle ?|Драбина спирається на стіну, перпендикулярну до землі. Розміри в метрах. Якої висоти сягає драбина?',b,[],{visual});
      }),
      lab('garden-diagonal','easy','אלכסון המגרש|Field diagonal|Диагональ поля|قطر الملعب|Diagonale du terrain|Діагональ поля',()=>{
        const [a,b,c]=triple();
        const visual=diagram('מלבן ואלכסון',outline('M56 43H264V167H56Z')+guide('M56 43L264 167')+dimension(36,109,a)+dimension(160,189,b)+dimension(170,94,'?'));
        return task('מה אורך אלכסון המלבן ביחידות אורך?|How many units long is the diagonal of the rectangle?|Какова длина диагонали прямоугольника?|ما طول قطر المستطيل بوحدات الطول؟|Quelle est la longueur de la diagonale du rectangle ?|Яка довжина діагоналі прямокутника?',c,[],{visual});
      }),
      lab('rope-border','medium','גידור משולש|Triangle fence|Забор вокруг участка|سياج مثلث|Clôture triangulaire|Трикутна огорожа',()=>{
        const [a,b,c]=triple();
        const visual=diagram('היקף משולש ישר זווית',outline('M56 43V167H264Z')+corner(56,167)+dimension(36,109,a)+dimension(160,189,b));
        return task(perimeter,a+b+c,[],{visual});
      }),
      lab('shortcut','medium','דרך קיצור|Shortcut|Короткий путь|طريق مختصر|Raccourci|Короткий шлях',()=>{
        const [a,b,c]=triple();
        const visual=diagram('קיצור דרך',outline('M55 36V170H265Z')+corner(55,170)+dimension(34,110,a)+dimension(159,190,b)+dimension(44,28,'A')+dimension(282,175,'B'));
        return task('כמה מטרים חוסכים בהליכה ישירה מ־A ל־B במקום לאורך שני הניצבים? המידות במטרים.|How many metres do you save going directly from A to B instead of along both legs? All lengths are in metres.|Сколько метров можно сэкономить, пройдя от A до B напрямую вместо пути по обоим катетам? Длины в метрах.|كم مترًا توفّر بالسير مباشرة من A إلى B بدلًا من السير على الضلعين القائمين؟ الأطوال بالأمتار.|Combien de mètres gagne-t-on de A à B en allant tout droit au lieu de suivre les deux côtés de l’angle droit ? Les longueurs sont en mètres.|Скільки метрів можна заощадити, йдучи від A до B навпростець замість руху вздовж обох катетів? Довжини в метрах.',a+b-c,[],{visual});
      }),
      lab('two-diagonals','hard','הלוך וחזור|Round trip|Туда и обратно|ذهاب وإياب|Aller-retour|Туди й назад',()=>{
        const [a,b,c]=pick([[3,4,5],[6,8,10],[5,12,13],[9,12,15],[8,15,17]]);
        const x=-rnd(1,a-1),y=-rnd(Math.max(1,b-8),Math.min(b-1,8));
        const visual=coordinatePicture([[x,y],[x+a,y+b]],{pythagoras:true});
        return task('רחפן טס בין הנקודות בקו ישר וחוזר באותה דרך. כמה יחידות רשת הוא טס בסך הכול?|A drone flies straight between the two points and back along the same path. How many grid units in total?|Дрон летит по прямой между точками и возвращается тем же путём. Сколько единиц сетки он пролетит всего?|تطير طائرة مسيّرة بخط مستقيم بين النقطتين وتعود على المسار نفسه. كم وحدة شبكة تقطع إجمالًا؟|Un drone vole en ligne droite entre les points et revient par le même chemin. Combien d’unités parcourt-il en tout ?|Дрон летить навпростець між точками й повертається тим самим шляхом. Скільки одиниць сітки він пролетить загалом?',2*c,[],{visual});
      }),
      lab('roof-height','hard','גובה הגג|Roof height|Высота крыши|ارتفاع السقف|Hauteur du toit|Висота даху',()=>{
        const [a,b,c]=triple();
        const visual=diagram('גובה גג משולש',outline('M52 169H268L160 31Z')+guide('M160 31V169')+corner(160,169)+dimension(87,90,c)+dimension(232,90,c)+dimension(160,190,2*b)+dimension(175,120,'?'));
        return task('חתך הגג הוא משולש שווה שוקיים. מה הגובה המסומן?|The roof section is an isosceles triangle. What is its marked height?|Сечение крыши — равнобедренный треугольник. Чему равна указанная высота?|مقطع السقف مثلث متساوي الساقين. ما الارتفاع المحدد؟|La coupe du toit est un triangle isocèle. Quelle est la hauteur indiquée ?|Переріз даху — рівнобедрений трикутник. Яка позначена висота?',a,[],{visual});
      })
    ];
    case 'equations':return [
      lab('negative-solution','easy','פתרון שלילי|Negative solution|Отрицательный корень|حل سالب|Solution négative|Від’ємний корінь',()=>{
        const a=rnd(2,16),b=rnd(3,14);
        return algebra(solve,-b,`${a} − x = ${a+b}`);
      }),
      lab('equation-check','easy','איזה ערך מתאים?|Which value fits?|Какое число подходит?|أي قيمة تناسب؟|Quelle valeur convient ?|Яке число підходить?',()=>{
        const x=signed(2,12),a=rnd(2,7),b=rnd(2,8);
        return task(solve,x,[],{expression:`${a}x − ${b} = ${a*x-b}`,choices:[x,-x,x-1,x+1]});
      }),
      lab('shared-bill','medium','חלוקת חשבון|Splitting a bill|Делим счёт|تقاسم الفاتورة|Partager l’addition|Ділимо рахунок',()=>{
        const n=rnd(3,8),cost=rnd(10,23),gift=rnd(2,9);
        return task('אחרי הנחה של # ₪, חילקו @ חברים את החשבון שווה בשווה. כל אחד שילם % ₪. כמה שקלים היה החשבון לפני ההנחה?|After a discount of # ₪, @ friends split the bill equally. Each paid % ₪. How many shekels was the original bill?|После скидки # ₪ счёт поровну разделили @ друзей. Каждый заплатил % ₪. Сколько шекелей стоил заказ до скидки?|بعد خصم # شيكل، تقاسم @ أصدقاء الفاتورة بالتساوي. دفع كل منهم % شيكل. كم شيكلًا كانت الفاتورة قبل الخصم؟|Après une réduction de # ₪, @ amis partagent la note également. Chacun paie % ₪. Quel était le montant initial en shekels ?|Після знижки # ₪ рахунок порівну поділили @ друзів. Кожен заплатив % ₪. Скільки шекелів коштувало замовлення до знижки?',n*cost+gift,[gift,n,cost]);
      }),
      lab('equation-quotient','medium','משוואה עם חילוק|Equation with division|Уравнение с делением|معادلة فيها قسمة|Équation et division|Рівняння з діленням',()=>{
        const a=rnd(2,8),b=rnd(2,9),c=signed(2,8);
        return algebra(solve,a*c+b,`(x − ${b}) ÷ ${a} = ${c}`);
      }),
      lab('two-rect-sides','hard','מידות מלבן|Rectangle sides|Стороны прямоугольника|ضلعا مستطيل|Côtés du rectangle|Сторони прямокутника',()=>{
        const x=rnd(5,13),n=rnd(2,8);
        const visual=diagram('מלבן',outline('M55 41H265V169H55Z')+dimension(31,109,'x')+dimension(160,192,`x + ${n}`));
        return task('היקף המלבן # ס״מ. מה אורך הצלע הקצרה בס״מ?|The perimeter is # cm. How long is the shorter side in cm?|Периметр прямоугольника # см. Какова длина меньшей стороны в см?|محيط المستطيل # سم. ما طول الضلع الأقصر بالسم؟|Le périmètre du rectangle est de # cm. Quelle est la longueur du petit côté en cm ?|Периметр прямокутника # см. Яка довжина меншої сторони в см?',x,[4*x+2*n],{visual});
      }),
      lab('equation-both-groups','hard','סוגריים בשני האגפים|Brackets on both sides|Скобки с обеих сторон|أقواس في الطرفين|Deux parenthèses|Дужки з обох боків',()=>{
        const a=rnd(2,7),b=rnd(1,6),c=rnd(1,6);
        return algebra(solve,a*b+(a-1)*c,`${a}(x − ${b}) = ${a===2?'':a-1}(x + ${c})`);
      })
    ];
    case 'graphs':return [
      lab('first-peak','easy','מתי השיא?|Time of the peak|Время максимума|وقت الذروة|Heure du maximum|Час максимуму',()=>{
        const n=rnd(6,13),a=rnd(1,4),values=Array.from({length:6},()=>rnd(2,8));
        values[a]=rnd(9,14);
        if(edition>=10)return task('כמה שעות חלפו מהמדידה הראשונה עד שהטמפרטורה הגיעה לשיא?|How many hours passed between the first reading and the highest temperature?|Сколько часов прошло от первого измерения до самой высокой температуры?|كم ساعة مرّت من أول قياس حتى بلغت درجة الحرارة أعلى قيمة لها؟|Combien d’heures se sont écoulées entre la première mesure et la température maximale ?|Скільки годин минуло від першого вимірювання до найвищої температури?',a,[],{visual:graph(values,'°C',n)});
        return task('באיזו שעה הייתה הטמפרטורה הגבוהה ביותר?|At what hour was the temperature highest?|В котором часу температура была самой высокой?|في أي ساعة كانت الحرارة الأعلى؟|À quelle heure la température était-elle la plus élevée ?|О котрій годині температура була найвищою?',n+a,[],{visual:graph(values,'°C',n),choices:[n+1,n+2,n+3,n+4]});
      }),
      lab('level-readings','easy','מעל הסף|Above the mark|Выше отметки|فوق العتبة|Au-dessus du seuil|Вище позначки',()=>{
        const a=rnd(4,11),n=rnd(1,4);
        const values=worksheetShuffle(Array.from({length:6},(_,i)=>i<n?a+rnd(1,5):a-rnd(0,3)));
        return task('בכמה נקודות מסומנות מדדו יותר מ־# ס״מ?|At how many marked points was the reading greater than # cm?|В скольких отмеченных точках показание было больше # см?|في كم نقطة محددة كانت القراءة أكبر من # سم؟|En combien de points marqués la valeur dépasse-t-elle # cm ?|У скількох позначених точках показник був вищим за # см?',n,[a],{visual:graph(values,'cm')});
      }),
      lab('hiking-break','medium','עצירה בטיול|Hiking break|Привал|استراحة في الرحلة|Pause en randonnée|Привал у поході',()=>{
        const a=rnd(2,5),n=rnd(1,3),length=rnd(1,3);
        const values=Array.from({length:7},(_,i)=>a*(i<n?i:Math.max(n,i-length)));
        return task('הגרף מציג מרחק מצטבר בטיול. כמה שעות נמשכה העצירה?|The graph shows total distance walked. How many hours did the break last?|График показывает пройденный путь. Сколько часов длился привал?|يبيّن الرسم المسافة التراكمية المقطوعة. كم ساعة استغرقت الاستراحة؟|Le graphique montre la distance cumulée parcourue. Combien d’heures la pause a-t-elle duré ?|Графік показує пройдений шлях. Скільки годин тривав привал?',length,[],{visual:graph(values,'km')});
      }),
      lab('daily-range','medium','טווח מדידות|Range of readings|Размах измерений|مدى القياسات|Étendue des relevés|Розмах показників',()=>{
        const a=rnd(5,14),b=rnd(17,27),values=worksheetShuffle([a,b,rnd(a+1,b-1),rnd(a+1,b-1),rnd(a+1,b-1)]);
        return task('בכמה מעלות הייתה המדידה הגבוהה ביותר גדולה מהנמוכה ביותר?|How many degrees apart were the highest and lowest readings?|На сколько градусов различаются максимум и минимум?|كم درجة بين أعلى قراءة وأدنى قراءة؟|Combien de degrés séparent les températures maximale et minimale ?|На скільки градусів відрізняються найвище й найнижче значення?',b-a,[],{visual:graph(values,'°C',8)});
      }),
      lab('water-pumped','hard','מילוי מכל|Filling a tank|Наполнение бака|ملء خزان|Remplissage d’une cuve|Наповнення бака',()=>{
        const a=rnd(3,7),b=rnd(3,8),c=rnd(2,5),d=rnd(3,9),e=rnd(1,5);
        const last=a+b-c+d-e;
        const values=[a,a+b,a+b-c,a+b-c+d,edition>=10?Math.max(0,last):last];
        return task('כמות המים במכל משתנה. ממלאים ומרוקנים בנפרד. כמה ליטרים הוסיפו בסך הכול בכל העליות?|The graph shows water in a tank. Filling and draining happen separately. How many litres were added across all rising intervals?|График показывает объём воды в баке. Воду наливают и сливают по очереди. Сколько всего литров долили за все периоды роста?|يمثّل الرسم كمية الماء في خزان. تتم التعبئة والتفريغ بشكل منفصل. كم لترًا أضيف خلال جميع فترات الارتفاع؟|Le graphique montre le volume d’eau d’une cuve. On remplit et on vide séparément. Combien de litres ont été ajoutés sur toutes les périodes de hausse ?|Графік показує об’єм води в баку. Воду доливають і зливають по черзі. Скільки всього літрів долили за всі періоди зростання?',b+d,[],{visual:graph(values,'L')});
      }),
      lab('fastest-hour','hard','השעה המהירה|Fastest hour|Самый быстрый час|أسرع ساعة|Heure la plus rapide|Найшвидша година',()=>{
        const lengths=worksheetShuffle([rnd(1,4),rnd(1,4),rnd(1,4),rnd(1,4),rnd(5,9)]),values=[0];
        for(const length of lengths) values.push(values.at(-1)+length);
        return task('הגרף מציג מרחק מצטבר. באיזו שעה התחיל קטע השעה שבו עברו את המרחק הגדול ביותר?|The graph shows total distance travelled. At what hour did the one-hour interval with the greatest distance begin?|График показывает пройденный путь. В котором часу начался часовой отрезок, за который прошли больше всего?|يمثّل الرسم المسافة التراكمية. في أي ساعة بدأت فترة الساعة التي قُطعت فيها أطول مسافة؟|Le graphique montre la distance cumulée. À quelle heure commence l’intervalle d’une heure où la distance parcourue est la plus grande ?|Графік показує пройдений шлях. О котрій годині почався годинний відрізок, за який подолали найбільшу відстань?',8+lengths.indexOf(Math.max(...lengths)),[],{visual:graph(values,'km',8)});
      })
    ];
    default:return [];
  }
}

// Suggest one useful first step. Keep the numbers and final calculation for the learner.
function middleLabHint(cat,key){
  if(key==='lab-sort')return null;
  if(key==='lab-quadrant')
    return 'התחילו ברביע הימני העליון ומספרו נגד כיוון השעון.|Start at the top right and number the quadrants counterclockwise.|Начни с правой верхней четверти и нумеруй против часовой стрелки.|ابدأ بالربع العلوي الأيمن ورقّم الأرباع عكس اتجاه عقارب الساعة.|Pars du quadrant en haut à droite et numérote les quadrants dans le sens inverse des aiguilles d’une montre.|Почни з правої верхньої чверті й нумеруй проти годинникової стрілки.';
  if(key==='lab-halfway'||key==='lab-mirror-line')
    return 'סמנו על הציר האופקי את שני ערכי ה־x. איפה האמצע ביניהם?|Mark both x-values on the horizontal axis. Where is the midpoint?|Отметь оба значения x на горизонтальной оси. Где середина между ними?|حدّد قيمتَي x على المحور الأفقي. أين تقع نقطة المنتصف بينهما؟|Place les deux valeurs de x sur l’axe horizontal. Où est le milieu entre elles ?|Познач обидва значення x на горизонтальній осі. Де середина між ними?';
  if(key==='lab-opposite'||key==='lab-cold-night'||key==='lab-game-penalty')
    return 'סמנו את האפס ואת המספר הראשון על ישר המספרים. לאיזה כיוון תתקדמו וכמה צעדים?|Mark zero and the first number on the number line. Which way will you go, and how many steps?|Отметь ноль и первое число на прямой. В какую сторону пойдёшь и сколько шагов сделаешь?|حدّد الصفر والعدد الأول على خط الأعداد. في أي اتجاه ستتحرّك وكم خطوة؟|Place zéro et le premier nombre sur la droite graduée. Dans quel sens vas-tu avancer et de combien de pas ?|Познач нуль і перше число на прямій. У який бік підеш і скільки кроків зробиш?';
  if(key==='lab-vertical-opposite'||key==='lab-bisect'||key==='lab-base-from-apex')
    return 'חפשו זוג זוויות שוות וסמנו אותן באותו צבע בטיוטה.|Find a pair of equal angles and mark both in the same color on your sketch.|Найди пару равных углов и отметь их одним цветом на рисунке.|ابحث عن زاويتين متساويتين وميّزهما باللون نفسه في رسمك.|Repère deux angles égaux et marque-les de la même couleur sur ton dessin.|Знайди пару рівних кутів і познач їх одним кольором на малюнку.';
  if(key==='lab-congruent-pair')
    return 'מצאו את הזווית הישרה בכל משולש. לאיזה כיוון יפנה הניצב האופקי אחרי רבע סיבוב?|Find both right angles. Which way will the horizontal leg point after a quarter turn?|Найди оба прямых угла. Куда будет направлен горизонтальный катет после поворота на 90°?|حدّد الزاوية القائمة في كل مثلث. إلى أين سيتّجه الضلع الأفقي بعد ربع دورة؟|Repère les deux angles droits. Où pointera le côté horizontal après un quart de tour ?|Знайди обидва прямі кути. Куди буде спрямований горизонтальний катет після повороту на 90°?';
  if(cat==='pythagoras')
    return 'מצאו משולש ישר זווית. הצלע שמול הזווית הישרה היא היתר. ריבוע היתר שווה לסכום ריבועי הניצבים.|Find a right triangle. The hypotenuse faces the right angle. Its square equals the sum of the squares of the legs.|Найди прямоугольный треугольник. Напротив прямого угла лежит гипотенуза. Её квадрат равен сумме квадратов катетов.|ابحث عن مثلث قائم الزاوية. الوتر يقابل الزاوية القائمة ومربعه يساوي مجموع مربعي الضلعين الآخرين.|Repère un triangle rectangle. L’hypoténuse est en face de l’angle droit. Son carré est la somme des carrés des deux autres côtés.|Знайди прямокутний трикутник. Навпроти прямого кута лежить гіпотенуза. Її квадрат дорівнює сумі квадратів катетів.';
  if(key==='lab-expression-sign')
    return 'בדקו אם סימן המינוס נמצא בתוך הסוגריים. אילו מספרים מוכפלים זה בזה?|Check whether the minus sign is inside parentheses. Which factors are multiplied together?|Проверь, стоит ли минус внутри скобок. Какие множители перемножаются?|تحقّق إن كانت إشارة السالب داخل القوسين. ما العوامل التي تضربها معًا؟|Vérifie si le signe moins est entre parenthèses. Quels facteurs multiplies-tu ?|Перевір, чи стоїть мінус у дужках. Які множники перемножуєш?';
  if(key==='lab-square-frame')
    return 'מצאו כמה אריחים יש בצלע אחת. ספרו כל אריח בפינה רק פעם אחת.|Find the number of tiles along one side. Count each corner tile only once.|Найди число плиток вдоль одной стороны. Учитывай каждую угловую плитку только один раз.|جد عدد البلاطات على ضلع واحد. احسب كل بلاطة في الزاوية مرة واحدة فقط.|Trouve le nombre de carreaux sur un côté. Ne compte chaque coin qu’une seule fois.|Знайди кількість плиток уздовж однієї сторони. Врахуй кожну кутову плитку лише один раз.';
  if(key==='lab-radical-sum'||key==='lab-nested-power'||key==='lab-cube-face')
    return 'חשבו על ריבוע. איזה מספר כפול עצמו נותן את השטח שלו?|Picture a square. What number times itself gives its area?|Представь квадрат. Какое число при умножении на себя даёт его площадь?|تخيّل مربعًا. ما العدد الذي إذا ضربته في نفسه يعطي مساحته؟|Imagine un carré. Quel nombre multiplié par lui-même donne son aire ?|Уяви квадрат. Яке число при множенні на себе дає його площу?';
  if(key==='lab-square-diamond'||key==='lab-perimeter-notch'||key==='lab-two-rect-sides')
    return 'עברו באצבע על כל הגבול פעם אחת. אילו אורכים חוזרים?|Trace the whole outline once. Which lengths repeat?|Обведи весь контур один раз. Какие длины повторяются?|تتبّع حدود الشكل كلها مرة واحدة. ما الأطوال التي تتكرّر؟|Suis tout le contour une fois. Quelles longueurs se répètent ?|Обведи весь контур один раз. Які довжини повторюються?';
  if(key==='lab-open-box')
    return 'שרטטו פריסה ללא מכסה. אילו דפנות שוות בשטחן?|Sketch the unfolded box without a lid. Which walls have equal areas?|Нарисуй развёртку коробки без крышки. У каких стенок одинаковая площадь?|ارسم شبكة الصندوق دون غطاء. أي الجوانب متساوية المساحة؟|Dessine le patron de la boîte sans couvercle. Quelles parois ont la même aire ?|Намалюй розгортку коробки без кришки. Які стінки мають однакову площу?';
  if(key==='lab-tile-pattern')
    return 'ציירו עוד ריבוע בשורה. איזו צלע כבר קיימת?|Draw one more square in the row. Which side is already there?|Нарисуй ещё один квадрат в ряду. Какая сторона уже есть?|ارسم مربعًا آخر في الصف. أي ضلع موجود بالفعل؟|Dessine un carré de plus dans la rangée. Quel côté est déjà tracé ?|Намалюй ще один квадрат у ряду. Яка сторона вже є?';
  if(key==='lab-shared-bill')
    return 'חשבו תחילה כמה שילמו כל החברים יחד אחרי ההנחה.|First find how much everyone paid altogether after the discount.|Сначала узнай, сколько все друзья вместе заплатили после скидки.|احسب أولًا المبلغ الذي دفعه الأصدقاء معًا بعد الخصم.|Calcule d’abord ce que les amis ont payé en tout après la réduction.|Спочатку з’ясуй, скільки всі друзі разом заплатили після знижки.';
  switch(cat){
    case 'coordinates':
      return 'ספרו רווחים בין קווי הרשת. בדקו את המרחק האופקי ואת המרחק האנכי בנפרד.|Count spaces between grid lines. Check horizontal and vertical distances separately.|Считай промежутки между линиями сетки. Проверь расстояния по горизонтали и вертикали отдельно.|عدّ المسافات بين خطوط الشبكة. افحص المسافتين الأفقية والعمودية كلًّا على حدة.|Compte les intervalles du quadrillage. Mesure séparément les distances horizontales et verticales.|Рахуй проміжки між лініями сітки. Перевір відстані по горизонталі й вертикалі окремо.';
    case 'negatives':
      return 'סמנו את הסימן של כל מספר. זכרו שחיסור מספר שלילי שקול לחיבור המספר הנגדי לו.|Mark the sign of each number. Subtracting a negative is like adding its opposite.|Отметь знак каждого числа. Вычесть отрицательное число — значит прибавить противоположное ему число.|حدّد إشارة كل عدد. طرح عدد سالب يعادل جمع معكوسه الجمعي.|Repère le signe de chaque nombre. Soustraire un nombre négatif revient à ajouter son opposé.|Познач знак кожного числа. Відняти від’ємне число означає додати протилежне йому число.';
    case 'angles':
      return 'בדקו אילו זוויות משלימות יחד ל־180° או ל־360°. סמנו את הזווית החסרה.|Which angles together make 180° or 360°? Mark the missing angle.|Какие углы в сумме дают 180° или 360°? Отметь неизвестный угол.|أي زوايا مجموعها 180° أو 360°؟ حدّد الزاوية المجهولة.|Quels angles donnent ensemble 180° ou 360° ? Marque l’angle inconnu.|Які кути в сумі дають 180° або 360°? Познач невідомий кут.';
    case 'transforms':
      return 'שרטטו צירים וסמנו את הנקודה אחרי כל תנועה. בדקו באיזה צד של כל ציר היא נמצאת.|Sketch the axes and mark the point after each move. Check which side of each axis it lands on.|Начерти оси и отмечай точку после каждого движения. По какую сторону от каждой оси она оказалась?|ارسم المحورين وحدّد النقطة بعد كل حركة. في أي جهة من كل محور تقع؟|Trace les axes et place le point après chaque mouvement. De quel côté de chaque axe se trouve-t-il ?|Накресли осі й позначай точку після кожного руху. З якого боку від кожної осі вона опинилася?';
    case 'powers':
      return 'כתבו את הכפל החוזר שלב אחר שלב. איזה גורם חוזר וכמה פעמים?|Write out the repeated multiplication. Which factor repeats, and how many times?|Распиши умножение по шагам. Какой множитель повторяется и сколько раз?|اكتب الضرب المتكرّر خطوة خطوة. ما العامل الذي يتكرّر وكم مرة؟|Écris la multiplication en détail. Quel facteur se répète et combien de fois ?|Розпиши множення крок за кроком. Який множник повторюється і скільки разів?';
    case 'area':
      return 'היעזרו במלבן. סמנו את הבסיס ואת הגובה המאונך לו ובדקו איזה חלק מהמלבן דרוש.|Use a rectangle. Mark its base and perpendicular height. Which part of the rectangle do you need?|Используй прямоугольник. Отметь основание и перпендикулярную ему высоту. Какая часть прямоугольника нужна?|استعن بمستطيل. حدّد القاعدة والارتفاع العمودي عليها. أي جزء من المستطيل تحتاج إليه؟|Aide-toi d’un rectangle. Marque sa base et la hauteur perpendiculaire. De quelle partie du rectangle as-tu besoin ?|Скористайся прямокутником. Познач основу й перпендикулярну до неї висоту. Яка частина прямокутника потрібна?';
    case 'algebra':
      return 'כתבו כפל מפורש ליד כל משתנה. שמרו על הסימן של כל איבר כשאתם פותחים סוגריים או מציבים מספר.|Write the multiplication signs next to variables. Keep track of each sign when expanding or substituting.|Поставь знаки умножения рядом с переменными. Следи за знаками при раскрытии скобок или подстановке.|اكتب علامات الضرب بجانب المتغيّرات. انتبه لإشارة كل حد عند فكّ الأقواس أو التعويض.|Écris les signes de multiplication à côté des variables. Surveille les signes quand tu développes ou remplaces une variable.|Запиши знаки множення біля змінних. Стеж за знаками, коли розкриваєш дужки чи підставляєш число.';
    case 'volume':
      return 'מצאו את שטח הבסיס. נפח הגוף מתקבל מכפל שטח הבסיס בגובה המאונך לו.|Find the base area. Multiply it by the perpendicular height to get the volume.|Найди площадь основания. Умножь её на высоту, перпендикулярную основанию, чтобы получить объём.|أوجد مساحة القاعدة. اضربها في الارتفاع العمودي عليها لتحصل على الحجم.|Calcule l’aire de la base. Multiplie-la par la hauteur perpendiculaire pour obtenir le volume.|Знайди площу основи. Помнож її на перпендикулярну до основи висоту, щоб отримати об’єм.';
    case 'probability':
      return 'סמנו מהו השלם ומהו החלק המבוקש. אם יש שתי קבוצות, ספרו את שתיהן.|Identify the whole and the part you need. If there are two groups, include both.|Определи целое и нужную часть. Если групп две, учти обе.|حدّد الكل والجزء المطلوب. إذا كانت هناك مجموعتان فاحسبهما معًا.|Repère le tout et la partie recherchée. S’il y a deux groupes, compte les deux.|Визнач ціле й потрібну частину. Якщо груп дві, врахуй обидві.';
    case 'equations':
      return 'נסו לבודד את הנעלם. בצעו את אותה הפעולה בשני אגפי המשוואה.|Try to isolate the unknown. Apply the same operation to both sides of the equation.|Попробуй оставить неизвестное отдельно. Выполняй одно и то же действие с обеими частями уравнения.|حاول عزل المجهول. أجرِ العملية نفسها على طرفي المعادلة.|Essaie d’isoler l’inconnue. Effectue la même opération des deux côtés de l’équation.|Спробуй залишити невідоме окремо. Виконуй ту саму дію з обома частинами рівняння.';
    case 'graphs':
      return 'קראו את הגרף משמאל לימין. רשמו את הגובה של כל נקודה והשוו בין ערכים סמוכים.|Read left to right. Write down the height of each point and compare neighboring values.|Читай график слева направо. Запиши высоту каждой точки и сравни соседние значения.|اقرأ الرسم من اليسار إلى اليمين. سجّل ارتفاع كل نقطة وقارن بين القيم المتجاورة.|Lis le graphique de gauche à droite. Note la hauteur de chaque point et compare les valeurs voisines.|Читай графік зліва направо. Запиши висоту кожної точки й порівняй сусідні значення.';
    default:return null;
  }
}
