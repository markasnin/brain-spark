// Versioned exercise bank. Entries are appended, never interleaved with saved assignment indices.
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
// A complete row or set of links is one response. Each digit identifies a
// card (1..5) in tray order, preserving the numeric scoring and retry format.
// All pupil-facing views decode it into the actual numbers or matches.
function cardSequence(indices){
  return Number(indices.map(i=>i+1).join(''));
}
function cardAnswerText(q,value=q.answer){
  const indices=String(value).split('').map(d=>Number(d)-1);
  const cards=q.orderCards?.values||q.wirePairs.right;
  if(indices.length!==cards.length || new Set(indices).size!==cards.length ||
     indices.some(i=>!Number.isInteger(i)||i<0||i>=cards.length))return '';
  const num=n=>String(n).replaceAll('-','−');
  if(q.orderCards)return indices.map(i=>num(cards[i])).join(' < ');
  return indices.map((i,j)=>num(q.wirePairs.left[j])+' → '+num(cards[i])).join('   ·   ');
}

// The left edge of the number line always represents the smallest value.
// Use close decimals and values across zero after whole-number ordering.
function orderAll(g){
  const digits=worksheetShuffle([0,1,2,3,4,5,6,7,8,9]);
  let values;
  if(g<=4){
    const base=[0,rnd(0,11),rnd(1,9)*10,rnd(10,98)*100,rnd(1,98)*1000][g];
    const step=g===4?pick([1,10,100]):1;
    values=digits.slice(0,4).map(n=>base+step*n);
    if(g===2 && base>10)values[0]-=10;
  }else if(g<=6){
    const a=rnd(1,8),b=rnd(1,8),base=rnd(0,8)*1000;
    const offsets=[100*a,100*a+10*b,10*a,100*(a+1)];
    if(g===6)offsets.push(100*a+b);
    values=worksheetShuffle(offsets.map(n=>(base+n)/1000));
  }else{
    const a=rnd(2,9),b=rnd(1,9),c=rnd(1,9);
    values=worksheetShuffle(pick([
      [-a,a,0,-a-b,a+c],[-a,-a-b,-a+0.5,b,0],[-a,a,-a+1,-a-b,a-0.5]
    ]));
  }
  if(values.every((n,i)=>!i||n>values[i-1]))values.reverse();
  const order=values.map((_,i)=>i).sort((i,j)=>values[i]-values[j]);
  return task('סדרו את המספרים מהקטן לגדול.|Order the numbers from smallest to largest.|Расположи числа от меньшего к большему.|رتّب الأعداد من الأصغر إلى الأكبر.|Range les nombres du plus petit au plus grand.|Розташуй числа від найменшого до найбільшого.',cardSequence(order),[],{
    expression:values.join('   ·   '),orderCards:{values},fullSet:true
  });
}

function matchAll(grade){
  const signed=grade==='ז';
  const total={א:10,ב:100,ג:1000}[grade];
  let left,results,prompt;
  if(signed){
    // Close positive and negative results force the signs to matter.
    const a=rnd(3,9),b=rnd(2,8),c=rnd(2,9);
    const d=rnd(2,7);
    const items=worksheetShuffle(pick([[
      ['−'+(a+b)+' + '+b,-a],
      [b+' − (−'+a+')',a+b],
      ['−'+c+' − (−'+(a+c)+')',a],
      ['−'+a+' − '+b,-a-b]
    ],[
      ['−'+a+' × '+b,-a*b],
      ['−'+a+' × (−'+b+')',a*b],
      ['−'+(a*d)+' ÷ (−'+d+')',a],
      [(a*c)+' ÷ (−'+c+')',-a]
    ],[
      ['−'+(a+b)+' + '+b,-a],
      [c+' − (−'+a+')',a+c],
      ['−'+(a*d)+' ÷ (−'+d+')',a],
      ['−'+a+' − '+c,-a-c]
    ]]));
    left=items.map(item=>item[0]);results=items.map(item=>item[1]);
    prompt='התאימו לכל תרגיל את התוצאה שלו.|Match each expression to its result.|Соедини каждый пример с его результатом.|صِل كل تعبير بناتجه.|Relie chaque calcul à son résultat.|З’єднай кожен вираз із його результатом.';
  }else{
    const digits=worksheetShuffle([1,2,3,4,5,6,7,8,9]).slice(0,grade==='א'?3:4);
    left=digits.map(d=>grade==='א'?d:grade==='ב'?10*d+rnd(1,9):100*d+10*rnd(1,9)+rnd(0,9));
    results=left.map(n=>total-n);
    prompt='חברו כל מספר למספר שמשלים אותו ל־#.|Match each number with the number that makes a sum of #.|Соедини числа так, чтобы сумма каждой пары равнялась #.|صِل الأعداد بحيث يكون مجموع كل زوج #.|Relie les nombres pour que chaque paire ait une somme de #.|З’єднай числа так, щоб сума кожної пари дорівнювала #.';
  }
  const right=worksheetShuffle([...results]);
  if(right.every((v,i)=>v===results[i]))right.push(right.shift());
  const order=results.map(v=>right.indexOf(v));
  const expression=[left,right].map(row=>row.join('   ·   ')).join('\n');
  const wirePairs=signed?{left,right,expressions:true}:{left,right,total};
  return task(prompt,cardSequence(order),signed?[]:[total],{expression,wirePairs,fullSet:true});
}

// Retain the original rank questions for previously assigned decks.
function orderingLab(grade,cat,edition=10){
  const g='אבגדהוז'.indexOf(grade)+1;
  if(cat!==['','place','place','place','place','decimals','decimals','negatives'][g])return [];
  const small='איזה מספר הוא השני בסדר עולה?|Which number is the second smallest?|Какое число второе по возрастанию?|ما ثاني أصغر عدد؟|Quel est le deuxième plus petit nombre ?|Яке число друге в порядку зростання?';
  const large='איזה מספר הוא השני בגודלו?|Which number is the second largest?|Какое число второе по убыванию?|ما ثاني أكبر عدد؟|Quel est le deuxième plus grand nombre ?|Яке число друге в порядку спадання?';
  return [lab('sort','medium','סידור כרטיסים|Order the cards|Расставь карточки|ترتيب البطاقات|Ordonner les cartes|Впорядкуй картки',()=>{
    if(edition>=10)return orderAll(g);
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

// Digit cards from the place-value and create-num exercises. The Roman
// numerals topic in grade 6 uses the same slots for a different skill.
function placeBuildLab(grade,cat){
  if(cat!=='place'||!['א','ב','ג','ד','ו'].includes(grade))return [];
  const caption=grade==='ו'
    ? 'מרומית לספרות|From Roman numerals to digits|Из римских цифр в арабские|من الأرقام الرومانية إلى الأرقام العادية|Des chiffres romains aux chiffres usuels|Від римських цифр до арабських'
    : 'בונים מספר|Build a number|Составь число|كوّن عددًا|Construire un nombre|Склади число';
  return [lab('place-build','אב'.includes(grade)?'easy':'medium',caption,()=>{
    // Every card is used exactly once. Derive the answer and the tray from
    // the same digits, even when a place has a zero.
    const build=(digits,prompt,values=[],expression)=>{
      const weights=digits.map((_,i)=>10**(digits.length-1-i));
      const placeBuild={weights,digits:worksheetShuffle(digits)};
      return task(prompt,Number(digits.join('')),values,{expression,placeBuild});
    };
    if(grade==='א'){
      const ones=rnd(2,9);
      return build([1,ones],'ספרת העשרות היא 1 וספרת היחידות היא #. מה המספר?|The tens digit is 1 and the ones digit is #. What is the number?|В разряде десятков 1, а в разряде единиц #. Какое это число?|رقم العشرات 1 ورقم الآحاد #. ما العدد؟|Le chiffre des dizaines est 1 et celui des unités est #. Quel est le nombre ?|У розряді десятків 1, а в розряді одиниць #. Яке це число?',[ones]);
    }
    const first=rnd(1,grade==='ו'?3:9);
    const [b,c,d]=worksheetShuffle([1,2,3,4,5,6,7,8,9].filter(n=>n!==first));
    if(grade==='ב'){
      const tens=rnd(0,3)?b:0;
      return build([first,tens,c],'ספרת היחידות היא #, ספרת המאות היא @ וספרת העשרות היא %. מה המספר?|The ones digit is #, the hundreds digit is @ and the tens digit is %. What is the number?|В разряде единиц #, сотен @, десятков %. Какое это число?|رقم الآحاد # ورقم المئات @ ورقم العشرات %. ما العدد؟|Le chiffre des unités est #, celui des centaines est @ et celui des dizaines est %. Quel est le nombre ?|У розряді одиниць #, сотень @, десятків %. Яке це число?',[c,first,tens]);
    }
    if(grade==='ו'){
      const tens=['','X','XX','XXX','XL','L','LX','LXX','LXXX','XC'][b];
      const ones=['','I','II','III','IV','V','VI','VII','VIII','IX'][c];
      return build([first,b,c],'בנו את המספר בספרות רגילות.|Build this number using ordinary digits.|Составь это число из арабских цифр.|كوّن هذا العدد بالأرقام العادية.|Compose ce nombre avec les chiffres usuels.|Склади це число з арабських цифр.',[],'C'.repeat(first)+tens+ones);
    }
    const prompt='איזה מספר מתקבל מהפירוק הזה?|Which number does this expanded form represent?|Какое число записано в виде этой суммы?|ما العدد الذي تمثّله هذه الصيغة التحليلية؟|Quel nombre représente cette décomposition ?|Яке число записано у вигляді цієї суми?';
    if(grade==='ג'){
      const terms=worksheetShuffle([1000*first,100*b,10*c,d]);
      return build([first,b,c,d],prompt,[],terms.join(' + '));
    }
    // Grade 4: group the thousands and hundreds, then leave one place empty.
    const tail=rnd(0,1)?[c,0]:[0,c];
    return build([first,b,...tail],prompt,[],(10*first+b)+' × 100 + '+(10*tail[0]+tail[1]));
  })];
}

// Complement pairs. Keep the two sets in the saved prompt as well as the
// interactive exercise, so reviews and printed previews retain the givens.
function complementLab(grade,cat,edition=10){
  const opposite=cat==='negatives' && grade==='ז';
  if(!opposite && (cat!=='add'||!'אבג'.includes(grade)))return [];
  const caption=opposite && edition>=10?'תרגילים במספרים מכוונים|Signed calculations|Действия с числами со знаком|عمليات على الأعداد الموجّهة|Calculs avec des nombres relatifs|Дії з числами зі знаком':
    opposite?'זוגות נגדיים|Opposite pairs|Противоположные пары|الأعداد المتعاكسة|Paires de nombres opposés|Пари протилежних чисел':
    'זוגות לסכום|Pairs that add up|Пары с заданной суммой|أزواج لها نفس المجموع|Paires à additionner|Пари із заданою сумою';
  return [lab('partners','medium',caption,()=>{
    if(edition>=10)return matchAll(grade);
    const unit=opposite?1:10**'אבג'.indexOf(grade);
    const total=opposite?0:10*unit;
    const pool=worksheetShuffle([1,2,3,4,5,6,7,8,9]).slice(0,4);
    const values=pool.map((n,i)=>opposite?(i%2?-1:1)*(10*(n-1)+rnd(1,9)):n*unit);
    const left=worksheetShuffle(values.slice(0,3));
    const right=worksheetShuffle(values.map(n=>total-n));
    const expression=[left,right].map(row=>row.join(' · ')).join('\n');
    return task('חברו זוגות שסכומם #. איזה מספר יישאר בלי זוג?|Connect pairs that add up to #. Which number will be left over?|Соедини числа в пары с суммой #. Какое число останется без пары?|صِل كل عددين مجموعهما #. ما العدد الذي سيبقى بلا زوج؟|Relie les nombres deux par deux pour obtenir #. Quel nombre restera seul ?|З’єднай числа в пари із сумою #. Яке число залишиться без пари?',total-values[3],[total],{expression,wirePairs:{left,right,total}});
  })];
}

const labCatalog=new Map();
function labChoices(grade,cat,edition=10){
  const key=grade+'.'+cat+'.'+edition;
  if(!labCatalog.has(key)){
    const bank=grade==='ז'?middleLabs:'דהו'.includes(grade)?upperLabs:earlyLabs;
    const entries=[...bank(grade,cat,edition),...orderingLab(grade,cat,edition)];
    // Saved mixed assignments draw from the exact deck used when assigned.
    if(edition>=9)entries.push(...placeBuildLab(grade,cat),...complementLab(grade,cat,edition));
    labCatalog.set(key,entries.map(({key,diff,caption,generate})=>{
      const msg=labHint(grade,cat,key,edition);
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
function labHint(grade,cat,key,edition=10){
  let text;
  if(key.endsWith('-dots')){
    text='געו בכל נקודה שלא נמחקה כדי לסמן אותה. ספרו בקול תוך כדי הסימון.|Tap each dot without a cross. Count aloud as you mark the dots.|Касайся точек без крестика. Считай вслух, отмечая каждую точку.|المس كل نقطة غير مشطوبة. عُدّ بصوت عالٍ وأنت تحدّد النقاط.|Touche chaque point non barré. Compte à voix haute en les marquant.|Торкайся кожної незакресленої крапки. Рахуй уголос, позначаючи крапки.';
  }else if(key==='lab-partners' && grade==='ז' && edition>=10){
    text='בדקו קודם את הסימן. חיסור מספר שלילי שקול לחיבור המספר הנגדי לו.|Check the sign first. Subtracting a negative number means adding its opposite.|Сначала проверь знак. Вычесть отрицательное число значит прибавить противоположное ему число.|تحقّق من الإشارة أولًا. طرح عدد سالب يعادل جمع معكوسه الجمعي.|Vérifie le signe. Soustraire un nombre négatif revient à ajouter son opposé.|Спочатку перевір знак. Відняти від’ємне число означає додати протилежне йому число.';
  }else if(key==='lab-partners'){
    text='התחילו במספר אחד. איזה מספר צריך להוסיף לו כדי להגיע לסכום המבוקש?|Start with one number. What must you add to reach the target sum?|Начни с одного числа. Что нужно прибавить, чтобы получить нужную сумму?|ابدأ بعدد واحد. ماذا تضيف إليه لتصل إلى المجموع المطلوب؟|Pars d’un nombre. Combien faut-il lui ajouter pour obtenir la somme demandée ?|Почни з одного числа. Що треба додати, щоб отримати потрібну суму?';
  }else if(key==='lab-place-build'){
    if(grade==='ו')text='פענחו בנפרד את המאות, העשרות והיחידות. זכרו ש־IV הוא 4 ו־IX הוא 9.|Read hundreds, tens and ones separately. Remember that IV is 4 and IX is 9.|Разбери сотни, десятки и единицы отдельно. Помни, что IV — это 4, а IX — это 9.|اقرأ المئات والعشرات والآحاد كلًّا على حدة. تذكّر أن IV تعني 4 وأن IX تعني 9.|Lis les centaines, les dizaines et les unités séparément. Pense à IV pour 4 et à IX pour 9.|Розбери сотні, десятки й одиниці окремо. Пам’ятай, що IV — це 4, а IX — це 9.';
    else if(grade==='ד')text='חשבו קודם את המכפלה. באיזה מקום יישאר אפס אחרי החיבור?|Multiply first. Which place will still have a zero after you add?|Сначала умножь. В каком разряде после сложения останется ноль?|اضرب أولًا. في أيّ منزلة سيبقى الصفر بعد الجمع؟|Multiplie d’abord. À quel rang restera un zéro après l’addition ?|Спочатку помнож. У якому розряді після додавання залишиться нуль?';
    else text='התחילו בספרת היחידות בצד ימין. משמאלה נמצאת ספרת העשרות.|Start with the ones digit on the right. The tens digit goes just to its left.|Начни с единиц справа. Десятки стоят слева от единиц.|ابدأ برقم الآحاد على اليمين. ضَع رقم العشرات إلى يساره مباشرةً.|Commence par les unités à droite. Les dizaines sont juste à leur gauche.|Почни з одиниць праворуч. Десятки стоять ліворуч від одиниць.';
  }else if(key==='lab-sort' && edition>=10){
    text=grade==='ז'?'משמאל לאפס נמצאים המספרים השליליים. ככל שמתרחקים שמאלה המספר קטן יותר.|Negative numbers lie to the left of zero. Further left means smaller.|Отрицательные числа находятся слева от нуля. Чем левее число, тем оно меньше.|الأعداد السالبة تقع يسار الصفر. كلما اتجهنا يسارًا صغر العدد.|Les nombres négatifs sont à gauche de zéro. Plus on va vers la gauche, plus le nombre est petit.|Від’ємні числа розташовані ліворуч від нуля. Що лівіше число, то воно менше.':
      'בחרו בכל פעם את המספר הקטן ביותר שנשאר.|Choose the smallest number still in the tray each time.|Каждый раз выбирай наименьшее из оставшихся чисел.|اختر في كل مرة أصغر عدد متبقٍّ.|Choisis à chaque fois le plus petit nombre restant.|Щоразу вибирай найменше з чисел, які залишилися.';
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
