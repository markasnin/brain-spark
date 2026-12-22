// Bank 8. Entries are appended, never interleaved with saved assignment indices.
// Only the generator may draw random numbers. The catalog is also used by parents.
function lab(key, diff, caption, generate) {
  return {key:'lab-'+key,diff,caption,generate};
}

function task(prompt,answer,values=[],options={}) {
  const {expression,choices,...props}=options;
  const texts=prompt.split('|').map((copy,language)=>{
    const text=copy.replace(/[#@%]/g,token=>{
      const v=values['#@%'.indexOf(token)];
      if(v==null)return token;
      const value=Array.isArray(v)?v[language]:v;
      return '\u2066'+value+'\u2069';
    }).replaceAll('％','%');
    return expression ? text+'\n'+expression.split('\n').map(line=>'\u2066'+line+'\u2069').join('\n') : text;
  });
  if(choices)props.choices=worksheetShuffle([...new Set(choices)]);
  return {type:'num',dir:'auto',text:texts[0],localized:texts.slice(1,4),
    extraLocalizations:{fr:texts[4],uk:texts[5]},answer,...props};
}

// Inspired by num-order, creating-exercises, fractions-number-line and negative-numbers.
// The requested rank is the answer. Ordering is an optional way to find it.
function orderingLab(grade,cat){
  const g='אבגדהוז'.indexOf(grade)+1;
  if(cat!==['','place','place','place','place','decimals','decimals','negatives'][g])return [];
  const small='איזה מספר הוא השני בסדר עולה?|Which number is the second smallest?|Какое число второе по возрастанию?|ما ثاني أصغر عدد؟|Quel est le deuxième plus petit nombre ?|Яке число друге в порядку зростання?';
  const large='איזה מספר הוא השני בגודלו?|Which number is the second largest?|Какое число второе по убыванию?|ما ثاني أكبر عدد؟|Quel est le deuxième plus grand nombre ?|Яке число друге в порядку спадання?';
  return [lab('sort','medium','סידור כרטיסים|Order the cards|Расставь карточки|ترتيب البطاقات|Ordonner les cartes|Впорядкуй картки',()=>{
    const count=g<=4?4:5;
    const step=g===4?pick([1,10,100]):1;
    const base=[0,rnd(1,11),10*rnd(1,8),100*rnd(10,98),1000*rnd(1,98),10*rnd(0,9),100*rnd(0,9),-rnd(3,9)][g];
    const scale=g===5?10:g===6?100:1;
    const values=worksheetShuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,count).map(n=>(base+n*step)/scale);
    if(g===7 && values.every(n=>n>=0))values[0]=base;
    const ordered=[...values].sort((a,b)=>a-b);
    const slot=g===1||rnd(0,1)===0?1:count-2;
    return task(slot===1?small:large,ordered[slot],[],{
      expression:values.join('   ·   '),orderCards:{values,slot},board:'line'
    });
  })];
}

const labCatalog=new Map();
function labChoices(grade,cat){
  const key=grade+'.'+cat;
  if(!labCatalog.has(key)){
    const bank=grade==='ז'?middleLabs:'דהו'.includes(grade)?upperLabs:earlyLabs;
    const entries=[...bank(grade,cat),...orderingLab(grade,cat)];
    labCatalog.set(key,entries.map(({key,diff,caption,generate})=>{
      const msg=labHint(grade,cat,key);
      registerSkillCaption(grade+'.'+cat+'.'+key,caption);
      return {key,diff,label:caption.split('|')[0],make:()=>({
        ...generate(),grade,cat,diff,variantKey:grade+':'+cat+':'+key,pts:ptsForQ(cat,diff),
        hint:{type:'text',msg}
      })};
    }));
  }
  return labCatalog.get(key);
}


// Hints are registered once per skill so changing the interface language
// during a round can also translate a hint already on screen.
function labHint(grade,cat,key){
  let text;
  if(key.endsWith('-dots')){
    text='געו בכל נקודה שלא נמחקה כדי לסמן אותה. ספרו בקול תוך כדי הסימון.|Tap each dot without a cross. Count aloud as you mark the dots.|Касайся точек без крестика. Считай вслух, отмечая каждую точку.|المس كل نقطة غير مشطوبة. عُدّ بصوت عالٍ وأنت تحدّد النقاط.|Touche chaque point non barré. Compte à voix haute en les marquant.|Торкайся кожної незакресленої крапки. Рахуй уголос, позначаючи крапки.';
  }else if(key==='lab-sort'){
    text='מצאו את המספר הקטן ביותר בכל פעם. בדקו איזה כרטיס נמצא במקום המסומן.|Pick the smallest remaining number each time. Check the card in the marked spot.|Каждый раз выбирай наименьшее из оставшихся чисел. Посмотри на отмеченную ячейку.|اختر أصغر عدد متبقٍ كل مرة. انظر إلى البطاقة في الخانة المحددة.|Choisis à chaque fois le plus petit nombre restant. Regarde la case marquée.|Щоразу вибирай найменше з решти чисел. Подивися на позначену клітинку.';
  }else{
    const coach=grade==='ז'?middleLabHint:'דהו'.includes(grade)?upperLabHint:earlyLabHint;
    text=coach(cat,key,grade);
  }
  if(!text)text=labCoaching[key]||labCoaching[cat];
  if(!text)return variantHint[0];
  const [he,...other]=text.split('|');
  uiTranslations.set(he,other);
  return he;
}

const labCoaching={
  'lab-two-discounts':'חשבו קודם את המחיר אחרי ההנחה הראשונה. מאיזה מחיר מחשבים את ההנחה השנייה?|Find the price after the first discount. Which price does the second discount apply to?|Найди цену после первой скидки. От какой цены считать вторую скидку?|احسب السعر بعد الخصم الأول. على أي سعر تطبّق الخصم الثاني؟|Calcule le prix après la première remise. Sur quel prix applique-t-on la seconde ?|Знайди ціну після першої знижки. Від якої ціни рахувати другу знижку?',
  'lab-market-stall':'כמה מרוויחים ממכירה של סימנייה אחת? השוו בין מחיר המכירה לעלות ההכנה.|How much profit does one bookmark earn? Compare its selling price with the cost of making it.|Какую прибыль приносит одна закладка? Сравни цену продажи и затраты на изготовление.|ما ربح بيع فاصل كتاب واحد؟ قارن سعر البيع بتكلفة الصنع.|Combien rapporte un seul marque-page ? Compare le prix de vente au coût de fabrication.|Який прибуток дає одна закладка? Порівняй ціну продажу з витратами на виготовлення.',
  'lab-scooter':'בשעה יש 60 דקות. איזה חלק משעה נמשכה הרכיבה?|An hour has 60 minutes. What fraction of an hour did the ride take?|В часе 60 минут. Какую часть часа заняла поездка?|الساعة 60 دقيقة. ما الكسر الذي يمثّل مدة الرحلة بالساعات؟|Une heure dure 60 minutes. Quelle fraction d’heure a duré le trajet ?|У годині 60 хвилин. Яку частину години тривала поїздка?',
  'lab-print-lab':'מצאו כמה עמודים המדפסת מדפיסה בדקה אחת.|Find how many pages the printer prints in one minute.|Узнай, сколько страниц принтер печатает за минуту.|جد عدد الصفحات التي تطبعها الطابعة في دقيقة واحدة.|Trouve le nombre de pages imprimées en une minute.|Знайди кількість сторінок, які принтер друкує за хвилину.',
  'lab-pizza-pan':'כמה משולשים אכל כל אחד? המירו כל שבר למספר משולשים.|How many slices did each person eat? Turn each fraction into a number of slices.|Сколько кусков съел каждый? Вырази каждую долю в кусках.|كم شريحة أكل كل منهما؟ حوّل كل كسر إلى عدد من الشرائح.|Combien de parts chacun a-t-il mangées ? Convertis chaque fraction en nombre de parts.|Скільки шматочків з’їв кожен? Перетвори кожен дріб на кількість шматочків.',
  'lab-music-practice':'חשבו כמה דקות נמשך האימון בשלושת הימים ביחד בעזרת הממוצע.|Use the average to find the total minutes of practice over three days.|По среднему времени найди общее время занятий за три дня.|استخدم المتوسط لحساب مجموع دقائق التدريب خلال ثلاثة أيام.|Utilise la moyenne pour trouver le total des minutes sur les trois jours.|За середнім часом знайди загальну кількість хвилин занять за три дні.',
  add:'נסו לפרק את המספרים ולחבר תחילה חלקים שיוצרים עשרת שלמה.|Split the numbers and look for parts that make a full ten.|Разложи числа на части. Какие части дают полный десяток?|فكّك الأعداد وابحث عن أجزاء تكوّن عشرة كاملة.|Décompose les nombres. Quelles parties forment une dizaine entière ?|Розклади числа на частини. Які з них утворюють повний десяток?',
  sub:'שרטטו קפיצות לאחור. אפשר לבדוק את התוצאה בעזרת חיבור.|Sketch jumps backwards. Use addition to check the difference.|Нарисуй шаги назад. Проверь разность сложением.|ارسم قفزات إلى الخلف. تحقّق من الفرق بالجمع.|Dessine des sauts en arrière. Vérifie la différence par une addition.|Намалюй кроки назад. Перевір різницю додаванням.',
  mul:'סמנו שורות שוות בלוח המשבצות. כמה יש בשורה וכמה שורות יש?|Mark equal rows on the grid. How many in a row? How many rows?|Отметь одинаковые ряды на сетке. Сколько клеток в ряду? Сколько рядов?|لوّن صفوفًا متساوية في الشبكة. كم مربعًا في الصف؟ وكم صفًا؟|Colorie des rangées égales sur la grille. Combien de cases par rangée ? Combien de rangées ?|Познач однакові ряди на сітці. Скільки клітинок у ряді? Скільки рядів?',
  div:'בדקו בכפל כמה יש בכל הקבוצות המלאות יחד. האם נשאר משהו?|Multiply to check the total in the full groups. Is anything left over?|Умножением проверь, сколько всего в полных группах. Есть ли остаток?|استخدم الضرب لإيجاد المجموع في المجموعات الكاملة. هل بقي شيء؟|Multiplie pour vérifier le total des groupes complets. Reste-t-il quelque chose ?|Множенням перевір, скільки всього в повних групах. Чи є остача?',
  unknown:'איזה צד אפשר לחשב קודם? הציבו את המספר שמצאתם ובדקו ששני הצדדים שווים.|Which side can you work out first? Put your number back in and check both sides match.|Какую сторону можно вычислить сначала? Подставь своё число и проверь равенство.|أي طرف يمكنك حسابه أولًا؟ عوّض بالعدد وتأكد من تساوي الطرفين.|Quel côté peux-tu calculer en premier ? Remplace la case par ton nombre et vérifie l’égalité.|Яку частину можна обчислити спочатку? Підстав своє число й перевір рівність.',
  order:'סמנו את הפעולה הראשונה. התחילו בסוגריים, וחשבו כפל וחילוק לפני חיבור וחיסור.|Mark the first step. Start inside brackets and do multiplication and division before addition and subtraction.|Отметь первое действие. Начни со скобок. Умножение и деление выполняй до сложения и вычитания.|حدّد أول خطوة. ابدأ بما بين القوسين ونفّذ الضرب والقسمة قبل الجمع والطرح.|Repère la première opération. Commence par les parenthèses et fais les multiplications et divisions avant les additions et soustractions.|Познач першу дію. Почни з дужок. Виконуй множення й ділення перед додаванням і відніманням.',
  word:'געו במספרים החשובים בסיפור. ציירו מה כל מספר מייצג והקיפו את מה שמחפשים.|Tap the important numbers. Draw what each one stands for and circle what you need to find.|Отметь важные числа. Нарисуй, что означает каждое из них, и обведи то, что нужно найти.|اضغط على الأعداد المهمة. ارسم ما يمثّله كل عدد وضع دائرة حول المطلوب.|Touche les nombres importants. Dessine ce que représente chacun et entoure ce que tu cherches.|Познач важливі числа. Намалюй, що означає кожне, й обведи те, що треба знайти.'
};
