// Original activities following the early-grade Examples sheets. The same visual
// puzzle can have different number ranges and operations in different grades.
function earlyLabs(grade,cat,edition=10) {
  const g='אבג'.indexOf(grade)+1;
  if(!g)return [];
  const add=cat==='add', unit=[0,1,10,100][g];
  // Grade 2 focuses on multiples of 2, 4, 5 and 10, and telling time
  // in quarters of an hour. Keep saved assignments on their original ranges.
  const gradeTwo=g===2 && edition>=10;
  const factor=()=>gradeTwo?pick([2,4,5]):rnd(2,g===2?5:9);
  const missing='איזה מספר חסר?|Which number is missing?|Какого числа не хватает?|ما العدد الناقص؟|Quel nombre manque ?|Якого числа бракує?';
  const equal='השלימו כך ששני הצדדים יהיו שווים.|Make both sides equal.|Уравняй обе части.|اجعل الطرفين متساويين.|Complète pour obtenir une égalité.|Зрівняй обидві частини.';
  const finish='מה המספר בסוף המסלול?|What number ends the trail?|Какое число в конце пути?|ما العدد في نهاية المسار؟|Quel nombre termine le parcours ?|Яке число в кінці шляху?';
  const count='כמה נקודות יש בסך הכול?|How many dots in all?|Сколько всего точек?|كم نقطة في المجموع؟|Combien de points en tout ?|Скільки всього крапок?';
  const line=(answer,expression,prompt=missing,board='line')=>task(prompt,answer,[],{expression,board});
  const track=(...steps)=>steps.join('  →  ');
  const nearby=(n,d=1)=>[n-d,n,n+d];
  const grid=(cols,rows,shade)=>worksheetGrid(cols,rows,()=>'', '',shade);
  const dots=(x,y,n,columns=5,cross=0)=>'<g fill="#257a78">'+Array.from({length:n},(_,i)=>{
    const u=x+(i%columns)*23, v=y+Math.floor(i/columns)*23;
    return `<circle cx="${u}" cy="${v}" r="8" ${i<n-cross?'data-counter=""':''}/>`+
      (i>=n-cross?worksheetLine(u-9,v-9,u+9,v+9,'#ca462b',4)+worksheetLine(u-9,v+9,u+9,v-9,'#ca462b',4):'');
  }).join('')+'</g>';
  const entry=(id,diff,title,make)=>lab('early-'+g+'-'+cat+'-'+id,diff,title,make);

  // addition-substraction-pic-1, solving-exercises-ways-2, num-diff-1-3
  if(add||cat==='sub')return [
    entry('trail','easy','מסלול קפיצות|Jump trail|Дорожка прыжков|مسار القفزات|Parcours de sauts|Стежка стрибків',()=>{
      const a=rnd(1,3)*unit,b=rnd(1,3)*unit,c=rnd(1,3)*unit;
      return add?line(a+b+c,track(a,'+ '+b,'+ '+c,'□'),finish):line(a,track(a+b+c,'− '+b,'− '+c,'□'),finish);
    }),
    g===1?entry('dots','medium',add?'דומינו|Domino|Домино|دومينو|Domino|Доміно':'מה נשאר?|What’s left?|Что осталось?|ماذا بقي؟|Que reste-t-il ?|Що лишилося?',()=>{
      const a=rnd(1,5),b=rnd(1,5);
      const visual=worksheetDiagram(add?dots(39,98,a)+worksheetLine(160,52,160,145)+dots(188,98,b):dots(114,86,a+b,5,b));
      return task(add?count:'כמה נקודות לא נמחקו?|How many dots are not crossed out?|Сколько точек не зачёркнуто?|كم نقطة لم تُشطب؟|Combien de points ne sont pas barrés ?|Скільки крапок не закреслено?',add?a+b:a,[],{visual,board:'ten'});
    }):entry('bridge','medium','דרך העשרת|Cross a ten|Переход через десяток|عبور العشرة|Passer la dizaine|Перехід через десяток',()=>{
      const mid=rnd(2,g===2?8:95)*10,r=rnd(1,7),rest=rnd(1,9-r);
      return add?line(rest,`${mid-r} + ${r+rest} = ${mid} + □`,equal):line(rest,`${mid+r} − ${r+rest} = ${mid} − □`,equal);
    }),
    entry('balance','hard','שיווי משקל|Balance the scales|Весы|الميزان|La balance|Терези',()=>{
      const a=rnd(1,g===1?8:unit*4),b=rnd(2,g===1?9:unit*5),c=rnd(1,b-1);
      return add?line(a+b-c,`${a} + ${b} = □ + ${c}`,equal):line(a+c,`${a+b} − ${b} = □ − ${c}`,equal);
    })
  ];

  // equations-1-1, creating-exercises-2, equations3-3
  if(cat==='unknown')return [
    entry('reverse','easy','מתחילים מהסוף|Work backwards|Обратный путь|المسار العكسي|Chemin inverse|Зворотний шлях',()=>{
      const a=rnd(1,4)*unit,b=rnd(1,4)*unit;
      return line(a,track('□','+ '+b,a+b),'באיזה מספר התחלנו?|Which number did we start with?|С какого числа начали?|بأي عدد بدأنا؟|Quel était le nombre de départ ?|З якого числа почали?');
    }),
    entry('twins','medium','תאומים|Number twins|Числа-близнецы|التوأمان|Nombres jumeaux|Числа-близнюки',()=>{
      const a=g===1?rnd(1,9):g===2?rnd(6,49):rnd(25,420);
      return line(a,`□ + □ = ${a*2}`,'אותו מספר בשתי המשבצות. מהו?|Both boxes hold the same number. What is it?|В обоих окнах одно число. Какое?|في المربعين العدد نفسه. ما هو؟|Les deux cases ont le même nombre. Lequel ?|В обох клітинках одне число. Яке?');
    }),
    entry('chain','hard','שתי פעולות|Two moves|Два действия|خطوتان|Deux étapes|Дві дії',()=>{
      const a=rnd(2,g===1?9:10),b=g===1?rnd(1,8):gradeTwo?factor():rnd(2,g===2?5:10),drop=rnd(1,a);
      // Avoid undoing the first move completely in a two-step challenge.
      const c=edition>=10 && g===1 && drop===b ? drop%a+1 : drop;
      const expr=g===1?track('□','+ '+b,'− '+c,a+b-c):track('□','× '+b,'− '+c,a*b-c);
      return line(a,expr);
    })
  ];
  // 100table-1, even-odd, create-num-3-3, place-value
  if(cat==='place')return [
    entry('between','easy','מי אני?|Who am I?|Кто я?|من أنا؟|Qui suis-je ?|Хто я?',()=>{
      const a=rnd(2,[0,19,98,9998][g]);
      return task('איזה מספר שלם נמצא בין # לבין @?|Which whole number is between # and @?|Какое целое число между # и @?|ما العدد الصحيح بين # و @؟|Quel nombre entier est entre # et @ ?|Яке ціле число між # та @?',a,[a-1,a+1],{board:'line'});
    }),
    entry('chart','medium','חלון בלוח|Number window|Окошко таблицы|نافذة الأعداد|Fenêtre de nombres|Віконце таблиці',()=>{
      const step=g===3?100:10, start=(g===1?0:rnd(1,7)*step*10)+rnd(0,7)*step+rnd(1,7),gap=rnd(0,8);
      const at=(r,c)=>start+r*step+c;
      return task(missing,at(Math.floor(gap/3),gap%3),[],{visual:worksheetGrid(3,3,(r,c)=>r*3+c===gap?'?':at(r,c),'')});
    }),
    g===1?entry('pair','hard','מי זוגי?|Find the even number|Чётное число|العدد الزوجي|Le nombre pair|Парне число',()=>{
      const n=2*rnd(2,9);
      return task('איזה מספר אפשר לחלק לזוגות בלי שארית?|Which number can be grouped into pairs with none left over?|Какое число можно разбить на пары без остатка?|أي عدد يمكن تقسيمه إلى أزواج دون باقٍ؟|Quel nombre peut-on grouper par deux sans reste ?|Яке число можна розбити на пари без остачі?',n,[],{expression:worksheetShuffle(nearby(n)).join('   •   '),choices:nearby(n),board:'ten'});
    }):entry('swap','hard','החלפת ספרות|Digit swap|Меняем цифры|تبديل الأرقام|Échange de chiffres|Міняємо цифри',()=>{
      const a=rnd(1,9),b=a%9+1,base=g===2?100*rnd(1,8):100*rnd(10,95);
      return task('החליפו בין ספרת העשרות לספרת היחידות במספר #. מה התקבל?|Swap the tens and ones digits in #. What number do you get?|Поменяй местами десятки и единицы числа #. Что получилось?|بدّل رقمي الآحاد والعشرات في #. ما العدد الناتج؟|Échange les chiffres des dizaines et des unités de #. Quel nombre obtiens-tu ?|Поміняй місцями десятки й одиниці числа #. Що вийшло?',base+10*b+a,[base+10*a+b]);
    })
  ];

  // multiplication-board, distributive-2-3, division-law, miluli-division-3
  if(cat==='mul')return [
    entry('array','easy','שורות וטורים|Rows and columns|Ряды и столбцы|صفوف وأعمدة|Lignes et colonnes|Рядки й стовпці',()=>{
      const c=gradeTwo?factor():rnd(2,g===2?5:10),r=rnd(2,g===2?4:7);
      return task(count,c*r,[],{visual:worksheetDiagram(dots(160-(c-1)*11.5,100-(r-1)*11.5,r*c,c)),board:'grid'});
    }),
    entry('table','medium','פינה בלוח הכפל|Multiplication corner|Уголок таблицы умножения|ركن جدول الضرب|Table de multiplication|Куточок таблиці множення',()=>{
      const a=rnd(2,g===2?4:8),b=rnd(2,g===2?4:8),x=rnd(1,3),y=rnd(1,3);
      const rows=gradeTwo?pick([[2,4,5],[4,5,10]]):[b,b+1,b+2];
      const visual=worksheetGrid(4,4,(r,c)=>!r?(!c?'×':a+c-1):!c?rows[r-1]:r===x&&c===y?'?':(a+c-1)*rows[r-1],'',(r,c)=>!r||!c);
      return task(missing,(a+y-1)*rows[x-1],[],{visual,board:'grid'});
    }),
    entry('split','hard','פירוק מכפלה|Split a product|Разбиваем произведение|تفكيك الضرب|Décomposer un produit|Розкладаємо добуток',()=>{
      const a=factor(),b=g===2?5:10*rnd(1,9),c=rnd(1,g===2?5:9);
      return line(a*c,`${a} × ${b+c} = ${a} × ${b} + □`,equal,'grid');
    })
  ];
  if(cat==='div')return [
    entry('teams','easy','קבוצות שוות|Equal teams|Равные команды|فرق متساوية|Équipes égales|Рівні команди',()=>{
      const r=gradeTwo?factor():rnd(2,g===2?4:6),c=rnd(2,g===2?5:8);
      const visual=worksheetDiagram(dots(160-(r-1)*11.5,100-(c-1)*11.5,r*c,r));
      return task('כל נקודה היא שחקן. מחלקים את כולם ל־# קבוצות שוות. כמה שחקנים בכל קבוצה?|Each dot is a player. Make # equal teams. How many players per team?|Каждая точка — игрок. Раздели всех на # равных команд. Сколько игроков в команде?|كل نقطة لاعب. قسّم اللاعبين إلى # فرق متساوية. كم لاعبًا في كل فريق؟|Chaque point est un joueur. Forme # équipes égales. Combien de joueurs par équipe ?|Кожна крапка — гравець. Поділи всіх на # рівних команд. Скільки гравців у команді?',c,[r],{visual,board:'grid'});
    }),
    entry('packs','medium','אריזת מתנות|Gift boxes|Коробки подарков|علب الهدايا|Coffrets cadeaux|Коробки подарунків',()=>{
      const a=rnd(3,g===2?6:9),b=gradeTwo?pick([2,4,5,10]):rnd(2,g===2?5:10);
      return task('אורזים # עפרונות, @ בכל קופסה. כמה קופסאות צריך?|Pack # pencils, @ in each box. How many boxes do you need?|Разложи карандаши по @ в коробку. Всего их #. Сколько нужно коробок?|نوزّع # قلمًا في علب، في كل علبة @ أقلام. كم علبة نحتاج؟|Range # crayons par boîtes de @. Combien de boîtes faut-il ?|Розклади олівці по @ у коробку. Усього їх #. Скільки потрібно коробок?',a,[a*b,b],{board:'grid'});
    }),
    g===2?entry('mirror','hard','כפל וחילוק|Fact families|Связь действий|الضرب والقسمة|Opérations inverses|Зв’язок дій',()=>{
      const a=rnd(3,9),b=gradeTwo?pick([2,4,5,10]):rnd(2,9);
      return line(b,`${a} × ${b} = ${a*b}     ${a*b} ÷ □ = ${a}`,missing,'grid');
    }):entry('left','hard','שוק הפרחים|Flower market|Цветочный рынок|سوق الزهور|Marché aux fleurs|Квітковий ринок',()=>{
      const a=rnd(3,9),b=rnd(3,9),r=rnd(1,a-1);
      return task('יש # פרחים. מכינים כמה שיותר זרים של @ פרחים. כמה פרחים יישארו מחוץ לזרים?|Make as many bunches of @ as possible from # flowers. How many flowers are left over?|Всего цветов — #. Собери как можно больше букетов по @ цветов. Сколько цветов останется?|لدينا # زهرة. نصنع أكبر عدد ممكن من الباقات، في كل منها @ زهرات. كم زهرة تبقى؟|Avec # fleurs, fais le plus possible de bouquets de @ fleurs. Combien de fleurs restent ?|Усього квітів — #. Склади якомога більше букетів по @ квіток. Скільки квіток залишиться?',r,[a*b+r,a],{board:'grid'});
    })
  ];
  // divisibility-rule-2nd, division-signs-3, addition-substraction-evaluation
  if(cat==='divisibility')return [
    entry('spots','easy','חלוקה לזוגות|Making pairs|Составляем пары|تكوين أزواج|Former des paires|Складаємо пари',()=>{
      const list=Array.from({length:g===2?4:6},()=>rnd(10,g===2?99:999));
      if(edition>=10){
        // Distinct entries avoid "count it once or twice?" and both parities
        // must occur. Ask for the count, without a second list of numbers.
        const even=rnd(1,list.length-1),values=[];
        list.forEach((n,i)=>{
          let value=n-n%2+Number(i>=even);
          while(values.includes(value))value=value>=(g===2?98:998)?10+value%2:value+2;
          values.push(value);
        });
        return task('כמה מספרים זוגיים יש ברשימה?|How many numbers in the list are even?|Сколько в списке чётных чисел?|كم عددًا زوجيًا في القائمة؟|Combien y a-t-il de nombres pairs dans la liste ?|Скільки в списку парних чисел?',even,[],{expression:worksheetShuffle(values).join('  •  ')});
      }
      return task('כמה מהמספרים זוגיים?|How many of these numbers are even?|Сколько здесь чётных чисел?|كم عدد الأعداد الزوجية هنا؟|Combien de ces nombres sont pairs ?|Скільки тут парних чисел?',list.filter(n=>n%2===0).length,[],{expression:list.join('  •  '),choices:Array.from({length:list.length+1},(_,i)=>i)});
    }),
    entry('five','medium','קפיצות של חמש|Counting in fives|Шаги по пять|قفزات خمسية|De cinq en cinq|Кроки по п’ять',()=>{
      const target=rnd(4,g===2?18:196)*5, n=target-rnd(1,4);
      return task('מהו המספר הקטן ביותר שגדול מ־# ומתחלק ב־5?|What is the smallest multiple of 5 greater than #?|Какое наименьшее число больше # и делится на 5?|ما أصغر عدد أكبر من # ويقبل القسمة على 5؟|Quel est le plus petit multiple de 5 supérieur à # ?|Яке найменше число більше за # і ділиться на 5?',target,[n],{board:'line'});
    }),
    entry('ten','hard','עד העשרת|Fill a ten|До десятка|أكمل العشرة|Vers la dizaine|До десятка',()=>{
      const a=rnd(1,9),n=rnd(2,g===2?9:99)*10+a;
      return task('כמה צריך להוסיף ל־# כדי להגיע לעשרת הבאה?|How much must you add to # to reach the next multiple of 10?|Сколько нужно прибавить к # до следующего десятка?|كم نضيف إلى # للوصول إلى مضاعف العدد 10 التالي؟|Combien faut-il ajouter à # pour atteindre la dizaine suivante ?|Скільки слід додати до # до наступного десятка?',10-a,[n],{board:'ten'});
    })
  ];
  if(cat==='rounding'){
    const step=g===2?10:100;
    return [
      entry('near','easy','מי קרוב יותר?|Which is closer?|Что ближе?|أيّهما أقرب؟|Le plus proche|Що ближче?',()=>{
        const a=rnd(1,8)*step,d=rnd(1,step/2-1),n=a+(rnd(0,1)?step-d:d);
        return task('איזה מספר קרוב יותר ל־#?|Which number is closer to #?|Какое число ближе к #?|أي عدد أقرب إلى #؟|Quel nombre est le plus proche de # ?|Яке число ближче до #?',n-a<step/2?a:a+step,[n],{choices:[a,a+step],expression:a+'    •    '+(a+step),board:'line'});
      }),
      ...['+','−'].map((op,i)=>entry(i?'est-sub':'est-add',i?'hard':'medium',i?'אומדן הפרש|Estimate a difference|Оценка разности|تقدير الفرق|Estimer une différence|Оцінка різниці':'אומדן סכום|Estimate a sum|Оценка суммы|تقدير المجموع|Estimer une somme|Оцінка суми',()=>{
        const a=rnd(4,6)*step,b=rnd(1,3)*step,jitter=()=>rnd(1,step/5)*pick([-1,1]),ans=i?a-b:a+b;
        const prompt=g===2
          ? 'עגלו את התוצאה לעשרת הקרובה.|Round the result to the nearest ten.|Округли результат до десятков.|قرّب الناتج إلى أقرب عشرة.|Arrondis le résultat à la dizaine la plus proche.|Округли результат до десятків.'
          : 'עגלו את התוצאה למאה הקרובה.|Round the result to the nearest hundred.|Округли результат до сотен.|قرّب الناتج إلى أقرب مئة.|Arrondis le résultat à la centaine la plus proche.|Округли результат до сотень.';
        return task(prompt,ans,[],{expression:`${a+jitter()} ${op} ${b+jitter()} ≈ ?`,choices:nearby(ans,step),board:'line'});
      }))
    ];
  }
  // PEMDAS-beginners, sharsheret, math-order-3
  if(cat==='order')return [
    entry('multiply','easy','הכפל קודם|Multiply first|Сначала умножь|الضرب أولًا|Multiplier d’abord|Спочатку помнож',()=>{
      const a=rnd(2,9),b=rnd(2,g===2?5:9),c=factor();
      return line(a+b*c,`${a} + ${b} × ${c} = □`);
    }),
    entry('group','medium','בתוך הסוגריים|Inside parentheses|В скобках|داخل القوسين|Entre parenthèses|У дужках',()=>{
      const a=rnd(2,5),b=rnd(1,5),c=factor();
      return line((a+b)*c,`(${a} + ${b}) × ${c} = □`);
    }),
    entry('largest','hard','שתי דרכים|Two paths|Два пути|طريقان|Deux chemins|Два шляхи',()=>{
      const a=rnd(2,gradeTwo?5:7),b=rnd(2,5),c=factor(),base=`${a} + ${b}`;
      return line((a+b)*c,worksheetShuffle([`(${base}) × ${c}`,`${base} × ${c}`]).join('   •   '),'חשבו את שני התרגילים וכתבו את התוצאה הגדולה יותר.|Solve both and enter the larger result.|Вычисли оба значения и запиши большее.|احسب العبارتين واكتب الناتج الأكبر.|Calcule les deux expressions et écris le plus grand résultat.|Обчисли обидва вирази й запиши більший результат.');
    })
  ];

  // miluli-a, miluli-comparison, miluli-division-multiplication, two-step-miluli.
  // A missing start, a price, a change or a comparison calls for a different model.
  if(cat==='word'){
    const stories=[
      entry('garden','easy','גינת הכיתה|Class garden|Наш сад|حديقة الصف|Jardin de la classe|Наш сад',()=>{
        const a=rnd(5,10),b=gradeTwo?pick([2,4,5,10]):rnd(5,10);
        if(g===1)return task('בגינה # פרחים אדומים ו־@ פרחים צהובים. כמה פרחים יש בגינה בסך הכול?|There are # red flowers and @ yellow flowers in the garden. How many flowers in all?|В саду # красных и @ жёлтых цветов. Сколько всего цветов?|في الحديقة # زهور حمراء و@ زهور صفراء. كم زهرة في الحديقة؟|Au jardin, il y a # fleurs rouges et @ fleurs jaunes. Combien de fleurs en tout ?|У саду # червоних і @ жовтих квітів. Скільки всього квітів?',a+b,[a,b],{board:'ten'});
        if(g===2)return task('שתלנו # שורות של פרחים, @ בכל שורה. כמה פרחים שתלנו?|We planted # rows of @ flowers each. How many flowers did we plant?|Мы посадили # рядов по @ цветов. Сколько всего цветов посадили?|زرعنا # صفوف من الزهور، في كل صف @ زهور. كم زهرة زرعنا؟|On a planté # rangées de @ fleurs. Combien de fleurs a-t-on plantées ?|Ми посадили # рядів по @ квітів. Скільки всього квітів посадили?',a*b,[a,b],{board:'grid'});
        const c=rnd(5,9);
        return task('שתלנו # שורות של שתילים, @ בכל שורה. בסך הכול % שתילים לא נקלטו. כמה שתילים נקלטו?|We planted # rows of @ seedlings each. In the whole garden, % did not take root. How many took root?|Посадили # рядов по @ саженцев. Во всём саду не прижилось % саженцев. Сколько прижилось?|زرعنا # صفوف في كل منها @ شتلات. لم تنجح زراعة % شتلات في الحديقة كلها. كم شتلة نمت؟|On a planté # rangées de @ plants. Dans tout le jardin, % plants n’ont pas pris. Combien ont pris ?|Посадили # рядів по @ саджанців. В усьому саду не прижилося % саджанців. Скільки прижилося?',a*b-c,[a,b,c],{board:'grid'});
      }),
      entry('bridge','medium','על הגשר|On the bridge|На мосту|على الجسر|Sur le pont|На мосту',()=>{
        const a=rnd(5,10),b=rnd(5,10),c=rnd(5,9);
        if(g===1)return task('מהגשר ירדו # ילדים. נשארו עליו עוד @ ילדים. כמה ילדים היו על הגשר בהתחלה?|After # children left the bridge, @ were still on it. How many were there at first?|С моста ушли # детей. Осталось ещё @ детей. Сколько детей было на мосту сначала?|غادر الجسر # أطفال وبقي عليه @ أطفال. كم طفلًا كان على الجسر في البداية؟|Après le départ de # enfants, il en reste @ sur le pont. Combien étaient-ils au début ?|З мосту пішли # дітей. Залишилося ще @ дітей. Скільки дітей було на мосту спочатку?',a+b,[a,b],{board:'ten'});
        if(g===2)return task('על הגשר היו # ילדים. עוד כמה עלו, ואז היו עליו @ ילדים. כמה הצטרפו?|There were # children on the bridge. More joined and now there are @. How many joined?|На мосту было # детей. После прихода других стало @. Сколько детей пришло?|كان على الجسر # أطفال. انضم آخرون فأصبح عددهم @. كم طفلًا انضم؟|Sur le pont, il y avait # enfants. D’autres arrivent et ils sont maintenant @. Combien sont arrivés ?|На мосту було # дітей. Коли підійшли інші, стало @. Скільки дітей прийшло?',b+10,[a,10+a+b],{board:'line'});
        return task('על הגשר היו # אנשים. לאחר ש־@ ירדו ועוד כמה עלו, היו עליו % אנשים. כמה עלו?|There were # people on the bridge. First @ left, then others joined. Now there are %. How many joined?|На мосту было # человек. Ушло @, затем пришли другие. Стало %. Сколько пришло?|كان على الجسر # شخصًا. غادر @ ثم صعد آخرون. أصبح العدد %. كم شخصًا صعد؟|Il y avait # personnes sur le pont. Après @ départs et quelques arrivées, elles sont %. Combien sont arrivées ?|На мосту було # людей. Пішло @, потім прийшли інші. Стало %. Скільки людей прийшло?',c,[20+a,b,20+a-b+c],{board:'line'});
      }),
      entry('market','medium','דוכן הפירות|Fruit stand|Фруктовая лавка|كشك الفواكه|Étal de fruits|Фруктова ятка',()=>{
        const a=rnd(g===1?2:5,9),b=rnd(5,9);
        if(g===1)return task('מחיר שקית אגסים # שקלים. שילמתי 10 שקלים. כמה שקלים אקבל בחזרה?|Pears cost # shekels a bag. I pay 10 shekels for one bag. How much change do I get in shekels?|Пакет груш стоит # шекелей. Я даю 10 шекелей за пакет. Сколько шекелей сдачи я получу?|ثمن كيس الكمثرى # شواكل. دفعت 10 شواكل لكيس واحد. كم شيكلًا أستردّ؟|Un sac de poires coûte # shekels. Je donne 10 shekels pour un sac. Combien de shekels me rend-on ?|Пакет груш коштує # шекелів. Я даю 10 шекелів за пакет. Скільки шекелів решти отримаю?',10-a,[a],{board:'ten'});
        if(g===2)return task('שקית אגסים עולה # שקלים. שקית תפוחים עולה ב־@ שקלים פחות. כמה שקלים עולה שקית תפוחים?|A bag of pears costs # shekels. Apples cost @ shekels less per bag. What is the price of a bag of apples in shekels?|Пакет груш стоит # шекелей. Пакет яблок на @ шекелей дешевле. Сколько шекелей стоит пакет яблок?|سعر كيس الكمثرى # شيكلًا. سعر كيس التفاح أقلّ بـ @ شواكل. كم شيكلًا ثمن كيس التفاح؟|Un sac de poires coûte # shekels. Un sac de pommes coûte @ shekels de moins. Quel est son prix en shekels ?|Пакет груш коштує # шекелів. Пакет яблук на @ шекелів дешевший. Скільки шекелів коштує пакет яблук?',a+10-b,[a+10,b]);
        return task('מחיר # שקיות אגסים זהות הוא @ שקלים בסך הכול. כמה שקלים יעלו 3 שקיות כאלה?|For # identical bags of pears we pay @ shekels in total. How many shekels will 3 bags cost?|За # одинаковых пакетов груш заплатили @ шекелей. Сколько шекелей стоят 3 таких пакета?|دفعنا ثمن # أكياس متطابقة من الكمثرى @ شيكلًا بالمجموع. كم شيكلًا ثمن 3 أكياس؟|On paie @ shekels en tout pour # sacs de poires identiques. Combien de shekels coûtent 3 sacs ?|За # однакових пакетів груш заплатили @ шекелів. Скільки шекелів коштують 3 такі пакети?',3*b,[a,a*b]);
      }),
      entry('album','hard','אלבום המדבקות|Sticker album|Альбом наклеек|ألبوم الملصقات|Album d’autocollants|Альбом наліпок',()=>{
        const a=rnd(3,7),b=rnd(2,5),c=rnd(1,4);
        if(g===1)return task('באלבום יש # מדבקות. הוספתי עוד @ ואז נתתי לחבר 1. כמה נשארו לי?|I have # stickers in my album. I add @, then give 1 away. How many do I have left?|В альбоме наклеек — #. Я добавил ещё @, потом подарил одну. Сколько осталось?|في ألبومي # ملصقات. أضفت @ ثم أهديت ملصقًا واحدًا. كم بقي؟|J’ai # autocollants. J’en ajoute @ puis j’en donne 1. Combien m’en reste-t-il ?|В альбомі наліпок — #. Я додав ще @, потім подарував одну. Скільки залишилося?',a+b-1,[a,b],{board:'ten'});
        if(g===2)return task('בדף הראשון יש # מדבקות ובדף השני @. כמה צריך להוסיף לשני כדי שיהיה בו אותו מספר כמו בראשון?|Page one has # stickers and page two has @. How many must we add to page two to match page one?|На первой странице наклеек — #, на второй — @. Сколько добавить на вторую, чтобы стало поровну?|عدد الملصقات في الصفحة الأولى # وفي الثانية @. كم نضيف للثانية ليتساوى العددان؟|La première page a # autocollants et la deuxième @. Combien en ajouter sur la deuxième pour avoir autant que sur la première ?|На першій сторінці наліпок — #, на другій — @. Скільки додати на другу, щоб стало порівну?',a+10-b,[20+a,10+b]);
        return task('באלבום יש # מקומות למדבקות. מילאנו @ דפים של % מדבקות כל אחד. כמה מקומות נשארו ריקים?|The album has # spaces. We filled @ pages with % stickers each. How many spaces are still empty?|В альбоме # мест. Мы заполнили @ страниц, по % наклеек на каждой. Сколько мест свободно?|في الألبوم # مكانًا. ملأنا @ صفحات، في كل صفحة % ملصقات. كم مكانًا بقي فارغًا؟|L’album a # places. On a rempli @ pages de % autocollants chacune. Combien de places restent libres ?|В альбомі # місць. Ми заповнили @ сторінок, по % наліпок на кожній. Скільки місць вільно?',c*(b+3),[(a+c)*(b+3),a,b+3],{board:'grid'});
      })
    ];
    return stories;
  }

  // clock-reading-beginners, clock-reading-advanced, measurement-1,
  // time-conversion, volume-weight-conversion-1.
  if(cat==='clock')return [
    entry('next','easy','בעוד שעה|An hour later|Через час|بعد ساعة|Une heure plus tard|За годину',()=>{
      const h=rnd(1,12),n=h%12+1;
      return task('מה תהיה השעה בעוד שעה אחת?|What hour will the clock show one hour later?|Который час будет через час?|كم ستكون الساعة بعد ساعة واحدة؟|Quelle heure indiquera l’horloge une heure plus tard ?|Котра година буде за годину?',n,[],{visual:worksheetClock(h,0),clockStart:h,choices:[h,n,n%12+1]});
    }),
    entry('previous','medium','שעה קודם|An hour earlier|Час назад|قبل ساعة|Une heure plus tôt|Годину тому',()=>{
      const h=rnd(1,12);
      return task('מה הראה השעון לפני שעה אחת?|What hour did the clock show one hour ago?|Какой час был час назад?|كم كانت الساعة قبل ساعة واحدة؟|Quelle heure indiquait l’horloge il y a une heure ?|Котра година була годину тому?',h===1?12:h-1,[],{visual:worksheetClock(h,0),clockStart:h,choices:[h===1?12:h-1,h,h%12+1]});
    }),
    entry('wait','hard','עד ההצגה|Showtime|До спектакля|موعد العرض|Avant le spectacle|До вистави',()=>{
      const h=rnd(1,8),d=rnd(1,4);
      return task('ההצגה תתחיל בשעה #. כמה שעות נשארו לפי השעון?|The show starts at #. How many hours are left according to the clock?|Спектакль начнётся в #. Сколько часов осталось по часам?|يبدأ العرض الساعة #. كم ساعة بقيت حسب الساعة؟|Le spectacle commence à #. D’après l’horloge, combien d’heures reste-t-il ?|Вистава почнеться о #. Скільки годин лишилося за годинником?',d,[(h+d)+':00'],{visual:worksheetClock(h,0)});
    })
  ];
  if(cat==='measurement'&&g===1){
    const ruler=(start,len,other=0)=>{
      let body=worksheetLine(20,119,300,119);
      for(let i=0;i<=10;i++){
        const x=20+i*28;
        body+=worksheetLine(x,110,x,128)+dimension(x,149,i);
      }
      const strip=(s,n,y,color)=>`<rect x="${20+s*28}" width="${n*28}" y="${y}" height="19" rx="3" fill="${color}"/>`;
      return worksheetDiagram(body+strip(start,len,83,'#298678')+(other?strip(0,other,52,'#9764ba'):''));
    };
    return [
      entry('ribbon','easy','מדידת סרט|Measure a ribbon|Измеряем ленту|قياس شريط|Mesurer un ruban|Вимірюємо стрічку',()=>{
        const n=rnd(2,10);
        return task('מה אורך הסרט בסנטימטרים?|How long is the ribbon in centimetres?|Сколько сантиметров в длине ленты?|كم طول الشريط بالسنتيمتر؟|Combien de centimètres mesure le ruban ?|Скільки сантиметрів завдовжки стрічка?',n,[],{visual:ruler(0,n),board:'line'});
      }),
      entry('offset','medium','לא מתחילים באפס|A different start|Старт не с нуля|بداية مختلفة|Départ décalé|Старт не з нуля',()=>{
        const a=rnd(1,5),n=rnd(2,10-a);
        return task('הסרט מתחיל בסימון #. מה אורכו בסנטימטרים?|The ribbon starts at mark #. How many centimetres long is it?|Лента начинается у отметки #. Какова её длина в сантиметрах?|يبدأ الشريط عند العلامة #. ما طوله بالسنتيمتر؟|Le ruban commence au repère #. Quelle est sa longueur en centimètres ?|Стрічка починається на позначці #. Яка її довжина в сантиметрах?',n,[a],{visual:ruler(a,n),board:'line'});
      }),
      entry('compare','hard','שני סרטים|Two ribbons|Две ленты|شريطان|Deux rubans|Дві стрічки',()=>{
        const a=rnd(2,6),b=rnd(a+1,10);
        return task('בכמה סנטימטרים הסרט העליון ארוך מהתחתון?|How many centimetres longer is the top ribbon than the bottom one?|На сколько сантиметров верхняя лента длиннее нижней?|بكم سنتيمتر يزيد طول الشريط العلوي عن السفلي؟|De combien de centimètres le ruban du haut dépasse-t-il celui du bas ?|На скільки сантиметрів верхня стрічка довша за нижню?',b-a,[],{visual:ruler(0,a,b),board:'line'});
      })
    ];
  }
  if(cat==='measurement')return [
    entry('until','easy','עד השעה הבאה|Until the next hour|До целого часа|حتى الساعة التالية|Avant l’heure suivante|До цілої години',()=>{
      const m=pick(g===2?[15,30,45]:[5,10,20,25,35,40,50,55]);
      return task('כמה דקות נשארו עד השעה העגולה הבאה?|How many minutes until the next full hour?|Сколько минут до следующего полного часа?|كم دقيقة تبقى حتى الساعة الكاملة التالية؟|Combien de minutes avant la prochaine heure pile ?|Скільки хвилин до наступної повної години?',60-m,[],{visual:worksheetClock(rnd(1,12),m),board:'line'});
    }),
    g===2?entry('coins','medium','בקופה|At the till|На кассе|عند الصندوق|À la caisse|На касі',()=>{
      const a=rnd(2,5),b=rnd(2,5);
      return task('בקופה # מטבעות של 5 שקלים ו־@ מטבעות של 2 שקלים. כמה שקלים בקופה?|In the till there are # five-shekel coins and @ two-shekel coins. How many shekels in all?|Монет по 5 шекелей — #, по 2 шекеля — @. Сколько всего шекелей?|لدينا # عملات من فئة 5 شواكل و@ عملات من فئة شيكلين. كم شيكلًا بالمجموع؟|Il y a # pièces de 5 shekels et @ pièces de 2 shekels. Combien de shekels en tout ?|Монет по 5 шекелів — #, по 2 шекелі — @. Скільки всього шекелів?',5*a+2*b,[a,b],{board:'grid'});
    }):entry('mass','medium','על המאזניים|On the scales|На весах|على الميزان|Sur la balance|На вагах',()=>{
      const grams=pick([125,200,250,300,350,400,500,650,750]);
      return task('בשקית # גרם אורז. כמה גרם נוסיף כדי להגיע לקילוגרם אחד?|A bag holds # grams of rice. How many grams must we add to reach one kilogram?|В пакете # г риса. Сколько граммов добавить до килограмма?|في الكيس # غرامًا من الأرز. كم غرامًا نضيف ليصبح الوزن كيلوغرامًا؟|Le sac contient # g de riz. Combien de grammes faut-il ajouter pour atteindre un kilogramme ?|У пакеті # г рису. Скільки грамів додати до кілограма?',1000-grams,[grams]);
    }),
    entry('ride','hard','זמן הנסיעה|Train ride|Поездка|رحلة بالقطار|Trajet en train|Поїздка',()=>{
      const h=rnd(8,14),a=pick(gradeTwo?[30,45]:[30,40,45,50]),b=pick(gradeTwo?[15,30]:[10,15,20,25]),hours=g===2?1:rnd(2,4);
      return task('הרכבת יצאה בשעה # והגיעה בשעה @ באותו יום. כמה דקות נמשכה הנסיעה?|A train leaves at # and arrives at @ on the same day. How many minutes is the trip?|Поезд вышел в # и прибыл в @ в тот же день. Сколько минут длилась поездка?|غادر القطار الساعة # ووصل الساعة @ في اليوم نفسه. كم دقيقة استغرقت الرحلة؟|Le train part à # et arrive à @ le même jour. Combien de minutes dure le trajet ?|Поїзд вирушив о # і прибув о @ того ж дня. Скільки хвилин тривала поїздка?',60*hours-a+b,[h+':'+a,(h+hours)+':'+b],{board:'line'});
    })
  ];

  // polygons, triangles, squares and angle-types. Mark vertices directly,
  // so counting tasks do not depend on recognising a shape's name.
  if(cat==='shapes'){
    const polygon=(cx,cy,n,r,marked=0)=>{
      const vertices=Array.from({length:n},(_,i)=>{
        const theta=2*Math.PI*(i+(n===4?0.5:0))/n;
        return [cx+r*Math.sin(theta),cy-r*Math.cos(theta)];
      });
      return outline('M'+vertices.map(p=>p.join(' ')).join('L')+'Z')+
        vertices.slice(0,marked).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#b2441b"/>`).join('');
    };
    const sides=()=>worksheetShuffle([3,4,5,6,7,8].slice(0,3+g));
    const pair=(a,b)=>worksheetDiagram(polygon(84,103,a,62)+polygon(235,103,b,62));
    return [
      entry('marks','easy','קודקודים ללא סימון|Unmarked corners|Без отметок|رؤوس غير محدّدة|Sommets sans point|Без позначок',()=>{
        const n=rnd(4,5+g),marked=rnd(1,n-1);
        return task('בכמה קודקודים אין נקודה?|How many vertices have no dot?|Сколько вершин без точки?|كم رأسًا ليس عليه نقطة؟|Combien de sommets n’ont pas de point ?|Скільки вершин без крапки?',n-marked,[],{visual:worksheetDiagram(polygon(160,102,n,79,marked))});
      }),
      g===3?entry('triangle','medium','צלעות שוות|Equal sides|Равные стороны|أضلاع متساوية|Côtés égaux|Рівні сторони',()=>{
        const a=rnd(5,9),base=pick([a-2,a,a+2]),half=base*5,h=Math.sqrt(100*a*a-half*half);
        const visual=worksheetDiagram(outline(`M${160-half} 152L160 ${152-h}L${160+half} 152Z`)+
          dimension(160-half/2-15,152-h/2,a)+dimension(160+half/2+15,152-h/2,a)+dimension(160,174,base));
        return task('אורך אחת הצלעות הוא # ס״מ. כמה צלעות באורך זה יש במשולש?|One side is # cm long. How many sides have this length?|Длина одной стороны # см. Сколько сторон такой длины у треугольника?|طول أحد الأضلاع # سم. كم ضلعًا بهذا الطول في المثلث؟|Un côté mesure # cm. Combien de côtés du triangle ont cette longueur ?|Довжина однієї сторони # см. Скільки сторін такої довжини має трикутник?',a===base?3:2,[a],{visual,choices:[1,2,3]});
      }):entry('sides','medium','שני מצולעים|Two polygons|Два многоугольника|مضلّعان|Deux polygones|Два многокутники',()=>{
        const [a,b]=sides();
        return task('כמה צלעות יש לשני המצולעים יחד?|How many sides do the two polygons have altogether?|Сколько всего сторон у двух многоугольников?|كم ضلعًا للمضلّعين معًا؟|Combien de côtés les deux polygones ont-ils en tout ?|Скільки всього сторін у двох многокутників?',a+b,[],{visual:pair(a,b)});
      }),
      g===3?entry('rectangles','hard','משפחת המרובעים|Quadrilaterals|Четырёхугольники|الأشكال الرباعية|Quadrilatères|Чотирикутники',()=>{
        const figures=['M-28 -28h56v56h-56Z','M-39 -20h78v40h-78Z','M-20 -24H20L41 24H-41Z','M-20 -25H36L20 25H-36Z','M0 -23L38 0L0 23L-38 0Z'];
        const list=Array.from({length:6},()=>rnd(0,4));
        const visual=worksheetDiagram(list.map((k,i)=>`<g transform="translate(${56+i%3*104},${54+Math.floor(i/3)*100})">${outline(figures[k])}</g>`).join(''));
        return task('בכמה מרובעים יש ארבע זוויות ישרות?|How many of these quadrilaterals have four right angles?|У скольких четырёхугольников все четыре угла прямые?|كم شكلًا رباعيًّا له أربع زوايا قائمة؟|Combien de quadrilatères ont quatre angles droits ?|Скільки чотирикутників мають чотири прямі кути?',list.filter(i=>i<2).length,[],{visual});
      }):entry('difference','hard','הפרש צלעות|Compare sides|Разница в числе сторон|فرق الأضلاع|Écart de côtés|Різниця кількості сторін',()=>{
        const [a,b]=sides();
        return task('מה ההפרש בין מספרי הצלעות של שני המצולעים?|How much larger is the greater number of sides than the smaller one?|На сколько сторон у одного многоугольника больше, чем у другого?|ما الفرق بين عددَي أضلاع المضلّعين؟|Quelle est la différence entre les nombres de côtés des deux polygones ?|На скільки сторін в одного многокутника більше, ніж в іншого?',Math.abs(a-b),[],{visual:pair(a,b)});
      })
    ];
  }
  if(cat==='angles'){
    const angle=(degrees,i)=>{
      const a=degrees*Math.PI/180,x=45+103*i,y=118;
      const drawing=worksheetLine(x,y,x+51,y)+worksheetLine(x,y,x+51*Math.cos(a),y-51*Math.sin(a))+
        `<path d="M${x+18} ${y}A18 18 0 0 0 ${x+18*Math.cos(a)} ${y-18*Math.sin(a)}" fill="none" stroke="#a94819" stroke-width="2"/>`;
      const figure=edition>=10?worksheetFigure((x-48)+' 42 104 104',drawing):drawing;
      return figure+dimension(x+10,153,i+1);
    };
    return [
      ['right','זווית ישרה|Right angle|Прямой угол|زاوية قائمة|Angle droit|Прямий кут','איזו זווית היא ישרה?|Which is the right angle?|Какой угол прямой?|أي زاوية قائمة؟|Quel angle est droit ?|Який кут прямий?'],
      ['acute','זווית חדה|Acute angle|Острый угол|زاوية حادة|Angle aigu|Гострий кут','איזו זווית קטנה מזווית ישרה? כתבו את מספרה.|Which angle is smaller than a right angle? Give its number.|Какой угол меньше прямого? Укажи номер.|أي زاوية أصغر من الزاوية القائمة؟ اكتب رقمها.|Quel angle est plus petit qu’un angle droit ? Donne son numéro.|Який кут менший за прямий? Укажи номер.'],
      ['widest','מפתח הזווית|Angle size|Величина угла|قياس الزاوية|Ouverture d’un angle|Величина кута','איזו זווית היא הגדולה ביותר? כתבו את מספרה.|Which angle is largest? Give its number.|Какой угол наибольший? Укажи номер.|أي زاوية هي الأكبر؟ اكتب رقمها.|Quel angle est le plus grand ? Donne son numéro.|Який кут найбільший? Укажи номер.']
    ].map(([id,title,prompt],index)=>entry(id,['easy','medium','hard'][index],title,()=>{
      const angles=worksheetShuffle(index===2?[110,130,145]:[pick([30,45,60]),90,pick([115,125,135,145])]);
      const target=index===0?90:index===1?Math.min(...angles):Math.max(...angles);
      return task(prompt,angles.indexOf(target)+1,[],{visual:worksheetDiagram(angles.map(angle).join('')),choices:[1,2,3]});
    }));
  }
  // rec-area-1, data-2-2
  if(cat==='area')return [
    entry('part','easy','שטח צבוע|Shaded area|Закрашенная площадь|المساحة الملوّنة|Aire coloriée|Зафарбована площа',()=>{
      const cols=rnd(3,7),rows=rnd(2,4),k=rnd(1,cols-1);
      return task('שטח כל משבצת הוא יחידה אחת. מה השטח הצבוע?|Each square has area 1. What is the shaded area?|Площадь клетки равна 1. Чему равна закрашенная площадь?|مساحة كل مربع وحدة واحدة. ما المساحة الملوّنة؟|Chaque case a une aire de 1. Quelle est l’aire coloriée ?|Площа клітинки дорівнює 1. Яка площа зафарбованої частини?',k*rows,[],{visual:grid(cols,rows,(r,c)=>c<k),board:'grid'});
    }),
    entry('repair','medium','משלימים רצפה|Tile the floor|Дополни пол|تبليط الأرض|Finir le sol|Доповни підлогу',()=>{
      const cols=rnd(4,7),rows=rnd(3,5),x=rnd(1,cols-1),y=rnd(1,rows-1);
      return task('המשבצות הצבועות כבר מרוצפות. כמה אריחים חסרים למלבן שלם?|Shaded squares are already tiled. How many tiles will complete the rectangle?|Цветные клетки уже покрыты плиткой. Сколько ещё плиток нужно для полного прямоугольника?|وُضع البلاط في المربعات الملوّنة. كم بلاطة نحتاج لإكمال المستطيل؟|Les cases coloriées sont déjà carrelées. Combien de carreaux manque-t-il pour finir le rectangle ?|Кольорові клітинки вже вкрито плиткою. Скільки ще плиток потрібно для повного прямокутника?',x*y,[],{visual:grid(cols,rows,(r,c)=>c>=x||r>=y),board:'grid'});
    }),
    entry('rows','hard','מספר השורות|How many rows?|Сколько рядов?|عدد الصفوف|Nombre de rangées|Скільки рядів?',()=>{
      const cols=gradeTwo?factor():rnd(3,8),rows=rnd(2,7);
      return task('במלבן # משבצות, @ בכל שורה. כמה שורות יש בו?|A rectangle has # squares, @ in each row. How many rows are there?|В прямоугольнике # клеток, по @ в ряду. Сколько рядов?|في المستطيل # مربعًا، في كل صف @ مربعات. كم صفًّا فيه؟|Un rectangle a # cases, @ par rangée. Combien de rangées a-t-il ?|У прямокутнику # клітинок, по @ у ряду. Скільки рядів?',rows,[cols*rows,cols],{board:'grid'});
    })
  ];
  if(cat==='data'){
    const poll=(a,b,c,type='bars')=>({kind:'survey',type,values:[a,b,c],fruit:['🍓','🍌','🍇']});
    return [
      entry('lead','easy','הפרש קולות|Vote gap|Разница голосов|فارق الأصوات|Écart des votes|Різниця голосів',()=>{
        const a=rnd(2,6),b=rnd(1,5);
        return task('בכמה קולות קיבל התות יותר מהבננה?|How many more votes did 🍓 get than 🍌?|На сколько голосов больше у 🍓, чем у 🍌?|بكم صوتًا تفوقت 🍓 على 🍌؟|Combien de voix 🍓 a-t-elle de plus que 🍌 ?|На скільки голосів більше у 🍓, ніж у 🍌?',b,[],{visual:poll(a+b,a,rnd(1,8),'pictures')});
      }),
      entry('except','medium','הקולות האחרים|Other votes|Остальные голоса|الأصوات الأخرى|Autres votes|Інші голоси',()=>{
        const values=worksheetShuffle([2,4,6,8]);
        return task('כמה קולות קיבלו הבננה והענבים יחד?|How many votes did 🍌 and 🍇 get together?|Сколько голосов у 🍌 и 🍇 вместе?|كم صوتًا حصلت عليه 🍌 و🍇 معًا؟|Combien de voix ont obtenu 🍌 et 🍇 ensemble ?|Скільки голосів у 🍌 та 🍇 разом?',values[1]+values[2],[],{visual:poll(...values.slice(0,3))});
      }),
      entry('tie','hard','תיקו בסקר|A tie in the poll|Равенство голосов|تعادل في التصويت|Égalité des votes|Порівну голосів',()=>{
        const a=rnd(1,3)*2,b=rnd(1,4-a/2)*2;
        return task('כמה קולות חדשים חסרים לענבים כדי להשתוות לבננה?|How many new votes does 🍇 need to tie with 🍌?|Сколько ещё голосов нужно 🍇, чтобы сравняться с 🍌?|كم صوتًا جديدًا تحتاج 🍇 لتتعادل مع 🍌؟|Combien de voix manque-t-il à 🍇 pour égaler 🍌 ?|Скільки ще голосів потрібно 🍇, щоб зрівнятися з 🍌?',b,[],{visual:poll(pick([2,4,6,8]),a+b,a)});
      })
    ];
  }

  // fractions-2-2, frac-estimation-2-3, frac-comparison-3
  if(cat==='fractions_half'||cat==='fractions_unit'){
    const denominator=()=>pick(g===2?[2,4]:[3,4,5,6,7,8,9]);
    return [
      entry('strip','easy','חלק מהרצועה|Part of a strip|Часть полоски|جزء من شريط|Part d’une bande|Частина смужки',()=>{
        // Use the shading exercise from fractions-2-2 for the next step
        // after halves and quarters. Keep cells large enough for a phone.
        const paint=edition>=10 && g===3;
        const d=paint?pick([3,4,5,6]):denominator(),n=rnd(2,g===2?4:5);
        if(paint)return task(worksheetPrompts.shadeCells,n,['1/'+d],{visual:{kind:'shadeCells',columns:d,cells:d*n}});
        return task('כמה משבצות הן # מכל הרצועה?|How many squares make up # of the whole strip?|Сколько клеток составляют # всей полоски?|كم مربّعًا يساوي # من الشريط كله؟|Combien de cases représentent # de la bande entière ?|Скільки клітинок становлять # усієї смужки?',n,['1/'+d],{visual:grid(d,n,()=>false),board:'fraction'});
      }),
      entry('tray','medium','מגש עוגיות|Cookie tray|Противень печенья|صينية الكعك|Plateau de biscuits|Таця печива',()=>{
        const d=denominator(),n=rnd(2,g===2?6:9);
        return task('על מגש # עוגיות. שמרנו @ מהן למחר. כמה עוגיות שמרנו?|There are # cookies on a tray. We save @ of them for tomorrow. How many do we save?|На подносе печенья — # штук. На завтра оставили @ от всего количества. Сколько штук оставили?|على الصينية # قطعة كعك. احتفظنا بـ @ منها للغد. كم قطعة احتفظنا بها؟|Il y a # biscuits sur un plateau. On en garde @ pour demain. Combien en garde-t-on ?|На таці печива — # штук. На завтра залишили @ усієї кількості. Скільки штук залишили?',n,[d*n,'1/'+d],{board:'fraction'});
      }),
      entry('all','hard','משחזרים את השלם|Find the whole|Найди целое|إيجاد الكل|Retrouver le tout|Знайди ціле',()=>{
        const d=denominator(),n=rnd(2,g===2?6:9);
        return task('בציור רואים # מכל הנקודות. כמה נקודות יש בסך הכול, כולל אלה שבציור?|The picture shows # of all the dots. How many dots are there in total, including those shown?|На рисунке показана # всех точек. Сколько точек всего, включая показанные?|يظهر في الرسم # من كل النقاط. كم نقطة لدينا بالمجموع بما فيها الظاهرة؟|L’image montre # de tous les points. Combien y a-t-il de points en tout, y compris ceux dessinés ?|На малюнку показано # усіх крапок. Скільки крапок усього, включно з намальованими?',d*n,['1/'+d],{visual:worksheetDiagram(dots(160-(Math.min(n,5)-1)*11.5,90,n)),board:'fraction'});
      })
    ];
  }
  if(cat==='fractions')return [
    entry('parts','easy','חלקים שנשארו|Parts left|Оставшиеся части|الأجزاء المتبقية|Parts restantes|Частини, що лишились',()=>{
      const d=rnd(3,9),a=rnd(1,d-1),cells=worksheetShuffle(Array.from({length:d},(_,i)=>i)).slice(0,a);
      return task('כל משבצת היא # מהשלם. כמה חלקים כאלה נשארו ללא צבע?|Each square is # of the whole. How many such parts are unshaded?|Каждая клетка — # целого. Сколько таких частей не закрашено?|كل مربّع يساوي # من الكل. كم جزءًا كهذا بقي دون تلوين؟|Chaque case vaut # du tout. Combien de ces parts restent sans couleur ?|Кожна клітинка — # цілого. Скільки таких частин не зафарбовано?',d-a,['1/'+d],{visual:grid(d,1,(r,c)=>cells.includes(c)),board:'fraction'});
    }),
    entry('larger','medium','אותו מונה|Same numerator|Общий числитель|البسط نفسه|Même numérateur|Однаковий чисельник',()=>{
      const a=rnd(3,7),b=rnd(a+1,10),n=rnd(1,a-1),values=worksheetShuffle([a,b]);
      if(edition>=10){
        const expression=values.map((d,i)=>`(${i+1})  ${n}/${d}`).join('      ');
        return task(worksheetPrompts.compareFractions,values.indexOf(a)+1,[],{expression,choices:[1,2]});
      }
      return task('איזה שבר גדול יותר? כתבו את המכנה שלו.|Which fraction is larger? Enter its denominator.|Какая дробь больше? Запиши её знаменатель.|أي كسر أكبر؟ اكتب مقامه.|Quelle fraction est la plus grande ? Écris son dénominateur.|Який дріб більший? Запиши його знаменник.',a,[],{expression:values.map(d=>n+'/'+d).join('   •   '),choices:values,board:'fraction'});
    }),
    entry('half','hard','משלימים לחצי|Make a half|Дополни до половины|أكمل النصف|Faire la moitié|Доповни до половини',()=>{
      const cols=rnd(3,8),n=rnd(1,cols-1);
      return task('כמה משבצות נוספות צריך לצבוע כדי שמחצית מהמלבן תהיה צבועה?|How many more squares must be shaded to cover half the rectangle?|Сколько ещё клеток нужно закрасить, чтобы получилась половина прямоугольника?|كم مربعًا إضافيًّا نلوّن ليصبح نصف المستطيل ملوّنًا؟|Combien de cases faut-il encore colorier pour couvrir la moitié du rectangle ?|Скільки ще клітинок зафарбувати, щоб отримати половину прямокутника?',cols-n,[],{visual:grid(cols,2,(r,c)=>r*cols+c<n),board:'fraction'});
    })
  ];
  return [];
}

// Follow the action in the question, especially when the clock or picture
// shows the starting point rather than the result.
function earlyLabHint(cat,key,grade){
  const id=key.split('-').pop();
  switch(cat){
    case 'add':
    case 'sub':
      if(id==='trail')return 'התחילו במספר הראשון ובצעו קפיצה אחת בכל פעם.|Start at the first number and make one jump at a time.|Начни с первого числа и двигайся по одному шагу.|ابدأ بالعدد الأول واقفز قفزة واحدة كل مرة.|Pars du premier nombre et fais un saut à la fois.|Почни з першого числа й роби по одному кроку.';
      if(id==='balance'||id==='bridge')return 'חשבו את הצד השמאלי. איזה מספר ישלים את הצד הימני לאותה תוצאה?|Calculate the left side. What number makes the right side equal to it?|Вычисли левую часть. Какое число даст такой же результат справа?|احسب الطرف الأيسر. ما العدد الذي يجعل الطرف الأيمن مساويًا له؟|Calcule le côté gauche. Quel nombre donne le même résultat à droite ?|Обчисли ліву частину. Яке число дасть такий самий результат праворуч?';
      break;
    case 'word':
      if(id==='market'&&grade==='ג')return 'מצאו קודם כמה עולה שקית אחת.|First find the price of one bag.|Сначала найди цену одного пакета.|جد سعر كيس واحد أولًا.|Trouve d’abord le prix d’un sachet.|Спочатку знайди ціну одного пакета.';
      if(id==='garden'&&grade==='ג')return 'חשבו כמה שתילים שתלנו בכל השורות יחד. כמה מהם לא נקלטו?|How many seedlings were planted in all? How many did not take root?|Сколько всего саженцев посадили? Сколько из них не прижилось?|كم شتلة زُرعت في المجموع؟ كم شتلة لم تنمُ؟|Combien de plants a-t-on plantés en tout ? Combien n’ont pas pris ?|Скільки всього саджанців посадили? Скільки з них не прижилося?';
      if(id==='album'&&grade==='ג')return 'חשבו כמה מדבקות כבר יש בדפים המלאים.|Find how many stickers are on the full pages.|Сколько наклеек на заполненных страницах?|كم ملصقًا على الصفحات الممتلئة؟|Combien d’autocollants y a-t-il sur les pages pleines ?|Скільки наліпок на заповнених сторінках?';
      if(id==='bridge'&&grade==='ג')return 'כמה אנשים נשארו על הגשר לפני שעלו אנשים נוספים?|How many people were left on the bridge before more joined them?|Сколько людей осталось на мосту до того, как пришли другие?|كم شخصًا بقي على الجسر قبل أن يصعد آخرون؟|Combien de personnes restaient sur le pont avant l’arrivée des autres ?|Скільки людей залишилося на мосту до приходу інших?';
      return 'דמיינו את הסיפור. מה ידוע לכם ומה צריך למצוא?|Picture the story. What do you know? What do you need to find?|Представь ситуацию. Что известно? Что нужно найти?|تخيّل القصة. ماذا تعرف؟ وماذا عليك أن تجد؟|Imagine la scène. Que sais-tu ? Que dois-tu trouver ?|Уяви ситуацію. Що відомо? Що треба знайти?';
    case 'unknown':
      if(id==='twins')return 'חלקו את הסכום לשתי קבוצות שוות.|Split the total into two equal groups.|Раздели сумму на две равные группы.|قسّم المجموع إلى مجموعتين متساويتين.|Partage le total en deux groupes égaux.|Поділи суму на дві рівні групи.';
      return 'התחילו בסוף המסלול ובצעו את הפעולה ההפוכה.|Start at the end of the trail and undo the last move.|Начни с конца пути и выполни обратное действие.|ابدأ من نهاية المسار واعكس الخطوة الأخيرة.|Pars de la fin du parcours et fais l’opération inverse.|Почни з кінця шляху й виконай обернену дію.';
    case 'place':
      if(id==='between')return 'התחילו במספר הקטן וספרו צעד אחד קדימה.|Start at the smaller number and count on one step.|От меньшего числа сделай один шаг вперёд.|ابدأ بالعدد الأصغر وتقدّم خطوة واحدة.|Pars du plus petit nombre et avance d’un pas.|Від меншого числа зроби один крок уперед.';
      if(id==='chart')return 'בדקו בכמה משתנים המספרים לאורך שורה שלמה.|Check the step between neighbours in a complete row.|Найди шаг между соседними числами в полном ряду.|جد الفرق بين عددين متجاورين في صف كامل.|Regarde l’écart entre deux voisins sur une ligne complète.|Знайди крок між сусідніми числами в повному рядку.';
      if(id==='swap')return 'סמנו את שתי הספרות הימניות. רק הן מחליפות מקום.|Mark the two digits on the right. Only these swap places.|Отметь две цифры справа. Меняются местами только они.|حدّد الرقمين على اليمين. بدّل مكانيهما فقط.|Repère les deux chiffres de droite. Seuls ces deux chiffres changent de place.|Познач дві цифри праворуч. Лише вони міняються місцями.';
      if(id==='pair')return 'נסו לסדר אסימונים בזוגות. נשאר אסימון לבד?|Try pairing up counters. Is one left alone?|Разложи фишки по парам. Осталась фишка без пары?|رتّب قطع العدّ في أزواج. هل بقيت قطعة وحدها؟|Groupe les jetons par deux. En reste-t-il un tout seul ?|Розклади фішки парами. Залишилася фішка без пари?';
      break;
    case 'divisibility':
      if(id==='five')return 'בדקו אילו ספרות מופיעות בסוף המספרים כשסופרים בחמישיות.|Count in fives. Which digits keep appearing at the end?|Считай пятёрками. Какие цифры повторяются в конце чисел?|عُدّ بالخمسات. ما الأرقام التي تتكرر في خانة الآحاد؟|Compte de cinq en cinq. Quels chiffres reviennent à la fin ?|Лічи п’ятірками. Які цифри повторюються в кінці чисел?';
      if(id==='ten')return 'התחילו בספרת היחידות וספרו כמה צעדים נשארו עד עשר.|Start at the ones digit and count the steps to ten.|Начни с цифры единиц и посчитай шаги до десяти.|ابدأ برقم الآحاد وعُدّ الخطوات حتى عشرة.|Pars du chiffre des unités et compte les pas jusqu’à dix.|Почни з цифри одиниць і полічи кроки до десяти.';
      return 'הסתכלו בספרת היחידות. אפשר לסדר כמות כזאת של נקודות בזוגות?|Look at the ones digit. Can you pair up that many dots?|Посмотри на цифру единиц. Можно ли разбить столько точек на пары?|انظر إلى رقم الآحاد. هل تستطيع ترتيب هذا العدد من النقاط في أزواج؟|Regarde le chiffre des unités. Peux-tu grouper autant de points par deux ?|Поглянь на цифру одиниць. Чи можна розбити стільки крапок на пари?';
    case 'rounding':
      if(id==='near')return 'השוו את המרחק בין המספר הנתון לכל אחת מהאפשרויות.|Compare the distance from the given number to each choice.|Сравни расстояния от данного числа до каждого из двух вариантов.|قارن المسافة من العدد المعطى إلى كل خيار.|Compare les distances entre le nombre donné et chaque choix.|Порівняй відстані від заданого числа до кожного варіанта.';
      return 'חשבו קודם את התוצאה. איזו אפשרות קרובה אליה ביותר?|First calculate the result. Which choice is nearest?|Сначала вычисли результат. Какой вариант к нему ближе всего?|احسب الناتج أولًا. أي خيار هو الأقرب إليه؟|Calcule d’abord le résultat. Quel choix en est le plus proche ?|Спершу обчисли результат. Який варіант до нього найближчий?';
    case 'clock':
      if(id==='previous')return 'מצאו את המחוג הקצר וחזרו מספר אחד אחורה בשעון.|Find the short hand and move back one number on the clock.|Найди короткую стрелку и сдвинь её на одно число назад.|اعثر على العقرب القصير وارجع رقمًا واحدًا على الساعة.|Repère la petite aiguille et recule d’un nombre sur le cadran.|Знайди коротку стрілку й пересунь її на одне число назад.';
      return 'התחילו במחוג הקצר. כל צעד קדימה למספר הבא הוא שעה.|Start at the short hand. Each step forward to the next number is one hour.|Начни с короткой стрелки. Каждый шаг вперёд до следующего числа — час.|ابدأ بالعقرب القصير. كل خطوة إلى الرقم التالي تساوي ساعة.|Pars de la petite aiguille. Chaque pas vers le nombre suivant dure une heure.|Почни з короткої стрілки. Кожен крок уперед до наступного числа — година.';
    case 'measurement':
      if(grade==='א')return 'ספרו את הרווחים בין הסימנים מקצה הסרט עד הקצה השני.|Count the spaces between the marks from one end of the ribbon to the other.|Считай промежутки между делениями от одного края ленты до другого.|عُدّ الفراغات بين العلامات من طرف الشريط إلى الطرف الآخر.|Compte les espaces entre les graduations d’un bout du ruban à l’autre.|Лічи проміжки між поділками від одного краю стрічки до іншого.';
      if(id==='until')return 'מהמחוג הארוך ספרו קדימה בחמישיות עד 12.|From the long hand, count forward in fives until you reach 12.|От длинной стрелки считай вперёд пятёрками до отметки 12.|ابدأ بالعقرب الطويل وعُدّ بالخمسات حتى علامة 12.|Pars de la grande aiguille et compte de cinq en cinq jusqu’au 12.|Від довгої стрілки лічи вперед п’ятірками до позначки 12.';
      if(id==='coins')return 'חשבו בנפרד את השווי של כל סוג מטבעות.|Find the total value of each kind of coin separately.|Посчитай отдельно стоимость монет каждого вида.|احسب قيمة كل نوع من العملات على حدة.|Calcule séparément la valeur totale de chaque sorte de pièces.|Обчисли окремо загальну вартість монет кожного виду.';
      if(id==='mass')return 'בקילוגרם אחד יש אלף גרם. כמה חסר בשקית?|One kilogram is a thousand grams. How much is missing from the bag?|В одном килограмме тысяча граммов. Сколько не хватает в пакете?|الكيلوغرام الواحد يساوي ألف غرام. كم ينقص الكيس؟|Un kilogramme vaut mille grammes. Combien manque-t-il dans le sac ?|В одному кілограмі тисяча грамів. Скільки бракує в пакеті?';
      return 'סמנו את שעת היציאה ואת שעת ההגעה על ציר זמן.|Mark departure and arrival on a timeline.|Отметь отправление и прибытие на линии времени.|حدّد وقتَي المغادرة والوصول على خط الزمن.|Place le départ et l’arrivée sur une ligne du temps.|Познач відправлення й прибуття на шкалі часу.';
    case 'shapes':
      if(id==='rectangles')return 'בדקו את כל הפינות בכל צורה. גם ריבוע הוא מלבן.|Check every corner of each shape. A square is also a rectangle.|Проверь все углы каждой фигуры. Квадрат тоже прямоугольник.|افحص كل زاوية في كل شكل. المربع مستطيل أيضًا.|Vérifie chaque angle. Un carré est aussi un rectangle.|Перевір усі кути кожної фігури. Квадрат теж є прямокутником.';
      if(id==='triangle')return 'קראו את האורך הרשום ליד כל צלע וספרו את הצלעות המתאימות.|Read the length by each side and count the matching sides.|Прочитай длину каждой стороны и сосчитай подходящие стороны.|اقرأ طول كل ضلع وعُدّ الأضلاع المطابقة.|Lis la longueur de chaque côté et compte ceux qui conviennent.|Прочитай довжину кожної сторони й порахуй відповідні сторони.';
      return 'התחילו בפינה אחת ועברו עם האצבע סביב כל צורה פעם אחת.|Start at a corner and trace each shape once with your finger.|Начни с угла и обведи пальцем каждую фигуру один раз.|ابدأ من زاوية وتتبّع حدود كل شكل بإصبعك مرة واحدة.|Pars d’un sommet et fais une fois le tour de chaque figure avec ton doigt.|Почни з кута й обведи пальцем кожну фігуру один раз.';
    case 'angles':
      if(id==='widest')return 'דמיינו שהזוויות הן מניפות. איזו מהן פתוחה הכי הרבה?|Imagine the angles as fans. Which opens the widest?|Представь углы как веера. Какой раскрыт шире всех?|تخيّل الزوايا مراوح يدوية. أيها مفتوح أكثر؟|Imagine des éventails. Lequel est le plus ouvert ?|Уяви кути як віяла. Яке розкрите найширше?';
      return 'השוו את הפתח של כל זווית לפינה של דף נייר.|Compare the opening of each angle with the corner of a sheet of paper.|Сравни каждый угол с углом листа бумаги.|قارن فتحة كل زاوية بزاوية ورقة مستطيلة.|Compare l’ouverture de chaque angle à un coin de feuille.|Порівняй кожен кут із кутом аркуша паперу.';
    case 'area':
      return 'בדקו כמה משבצות יש בכל שורה.|Check how many squares fit in each row.|Посмотри, сколько клеток в каждом ряду.|تحقّق من عدد المربّعات في كل صف.|Cherche combien de cases il y a par ligne.|Перевір, скільки клітинок у кожному рядку.';
    case 'data':
      return 'מצאו את שני הפירות שבשאלה ורשמו את מספר הקולות של כל אחד.|Find the two fruits in the question and write down each vote count.|Найди два фрукта из вопроса и запиши число голосов за каждый.|حدّد نوعَي الفاكهة في السؤال واكتب عدد الأصوات لكل منهما.|Repère les deux fruits de la question et note les votes de chacun.|Знайди два фрукти із запитання та запиши кількість голосів за кожен.';
    case 'fractions_half':
    case 'fractions_unit':
      return 'המספר שמתחת לקו השבר אומר כמה חלקים שווים יש בשלם.|The bottom number tells you how many equal parts make one whole.|Число под чертой показывает, сколько равных частей в целом.|العدد تحت خط الكسر يبيّن عدد الأجزاء المتساوية التي تكوّن الكل.|Le nombre sous la barre indique combien de parts égales forment un tout.|Число під рискою показує, скільки рівних частин у цілому.';
    case 'fractions':
      if(id==='larger')return 'חלקו שני פסים באותו אורך לפי המכנים וצבעו אותו מספר חלקים בכל פס.|Divide two equal strips using the denominators. Shade the same number of parts on each.|Раздели одинаковые полоски по знаменателям. Закрась поровну частей на каждой.|قسّم شريطين متساويين حسب المقامين ولوّن العدد نفسه من الأجزاء في كل شريط.|Partage deux bandes identiques selon les dénominateurs. Colorie le même nombre de parts sur chacune.|Поділи однакові смужки за знаменниками. Зафарбуй однакову кількість частин на кожній.';
      return 'ספרו בנפרד את המשבצות הצבועות ואת המשבצות הריקות.|Count the shaded and empty squares separately.|Посчитай закрашенные и пустые клетки отдельно.|عُدّ المربعات الملوّنة والفارغة كلًا على حدة.|Compte séparément les cases coloriées et les cases vides.|Полічи зафарбовані й порожні клітинки окремо.';
  }
  return null;
}
