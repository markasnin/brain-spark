// Original story patterns adapted from the comparison, picture-story, multi-step,
// percentage and rate worksheets in Examples/grade_1 through grade_6.
// Placeholder values come from the same calculation used for the answer.
const storyExercises = {
  pairs: [
    n=>[[n+1+n%3,n],1+n%3],
    'יש @ מכחולים ו־# כוסות. שמים מכחול אחד בכל כוס. כמה מכחולים נשארים בלי כוס?|There are @ brushes and # cups. Put one brush in each cup. How many brushes have no cup?|Есть кисточки и стаканы. Кисточек @, стаканов #. Положи по одной кисточке в стакан. Сколько кисточек останется без стакана?|لدينا @ فُرَش و# أكواب. نضع فرشاة واحدة في كل كوب. كم فرشاة تبقى بلا كوب؟|Il y a @ pinceaux et # pots. On met un pinceau dans chaque pot. Combien de pinceaux restent sans pot ?|Є пензлики та склянки. Пензликів @, склянок #. Поклади по одному пензлику в кожну склянку. Скільки пензликів залишиться без склянки?'
  ],
  relay: [
    n=>[[n,2*n+1],n+1],
    'במרוץ שליחים המסלול כולו באורך # מטרים. הרצה הראשונה עברה @ מטרים. כמה מטרים נשארו לרץ הבא?|A relay course is # metres long. The first runner covers @ metres. How many metres are left for the next runner?|Длина эстафеты # метров. Первая участница пробежала @ метров. Сколько метров осталось следующему участнику?|طول مسار التتابع # مترًا. قطعت العدّاءة الأولى @ أمتار. كم مترًا بقي للعدّاء التالي؟|Un parcours de relais mesure # mètres. La première coureuse parcourt @ mètres. Combien de mètres reste-t-il au suivant ?|Довжина естафети # метрів. Перша учасниця пробігла @ метрів. Скільки метрів залишилося наступному учаснику?'
  ],
  invitations: [
    n=>[[3*n,2*n],5*n],
    'הכיתה הכינה @ הזמנות בבוקר ועוד # אחר הצהריים. כמה מעטפות צריך כדי להכניס הזמנה אחת לכל מעטפה?|A class made @ invitations in the morning and # more in the afternoon. How many envelopes do they need for one invitation each?|Утром класс сделал @ приглашений, а после обеда ещё #. Сколько нужно конвертов, если класть по одному приглашению в каждый?|صنع الصف @ دعوات صباحًا و# دعوات أخرى بعد الظهر. كم ظرفًا يحتاج إذا وضع دعوة واحدة في كل ظرف؟|Une classe prépare @ invitations le matin et # l’après-midi. Combien faut-il d’enveloppes pour mettre une invitation dans chacune ?|Уранці клас зробив @ запрошень, а після обіду ще #. Скільки потрібно конвертів, якщо класти по одному запрошенню в кожний?'
  ],
  equalPacks: [
    n=>[[n,3*n+1+n%3],1+n%3],
    'צריך להכין @ שקיות ובהן שלוש עוגיות בכל אחת. יש # עוגיות. כמה עוגיות יישארו אחרי מילוי כל השקיות?|Fill @ bags with three cookies each. There are # cookies. How many cookies will be left after all the bags are filled?|Нужно наполнить @ пакетов, по три печенья в каждом. Всего печений #. Сколько останется после наполнения всех пакетов?|نملأ @ أكياس بثلاث قطع بسكويت في كل كيس. لدينا # قطعة. كم قطعة تبقى بعد ملء الأكياس؟|On remplit @ sachets avec trois biscuits chacun. Il y a # biscuits. Combien en reste-t-il après avoir rempli les sachets ?|Треба наповнити @ пакетів, по три печива в кожному. Усього печива #. Скільки залишиться після наповнення пакетів?'
  ],
  missingSeats: [
    n => [[n,n],10-n],
    'באוטובוס 10 מקומות. # תפוסים. כמה מקומות פנויים?|A bus has 10 seats. # are taken. How many are free?|В автобусе 10 мест. Занято: #. Сколько мест свободно?|في الحافلة 10 مقاعد. عدد المقاعد المشغولة #. كم مقعدًا فارغًا؟|Un bus a 10 places. Il y en a # de prises. Combien sont libres ?|В автобусі 10 місць. Зайнято: #. Скільки місць вільно?'
  ],
  hidden: [
    n => [[n,10],10-n],
    'יש 10 חרוזים. רואים @ חרוזים, והשאר מתחת לכוס. כמה מתחת לכוס?|There are 10 beads. You see @ beads. The rest are under a cup. How many are under the cup?|Всего 10 бусин. Видно @. Остальные под чашкой. Сколько их под чашкой?|هناك 10 خرزات. ترى @ منها والباقي تحت كوب. كم خرزة تحت الكوب؟|Il y a 10 perles. Tu en vois @. Les autres sont sous un gobelet. Combien sont cachées ?|Усього 10 намистин. Видно @. Решта під чашкою. Скільки їх під чашкою?'
  ],
  arrivals: [
    n => [[n,2],n+2],
    'על הענף יש @ ציפורים. עוד שתיים נוחתות. כמה ציפורים על הענף עכשיו?|There are @ birds on a branch. Two more land. How many birds are there now?|На ветке сидят птицы. Их @. Прилетели ещё две. Сколько птиц стало?|على الغصن @ من الطيور. هبط طائران آخران. كم طائرًا على الغصن الآن؟|Il y a @ oiseaux sur une branche. Deux autres se posent. Combien sont-ils maintenant ?|На гілці сидять птахи. Їх @. Прилетіли ще два. Скільки птахів стало?'
  ],
  catchUp: [
    n => [[12+n,14+2*n],n+2],
    'לקבוצה אחת @ נקודות ולשנייה #. כמה נקודות חסרות לראשונה כדי להשוות?|One team has @ points and another has #. How many more points does the first team need to tie?|У первой команды @ очков, у второй #. Сколько очков не хватает первой до ничьей?|للفريق الأول @ نقطة وللثاني #. كم نقطة يحتاج الأول ليتعادل معه؟|Une équipe a @ points et une autre en a #. Combien de points manque-t-il à la première pour égaliser ?|У першої команди @ очок, у другої #. Скільки очок бракує першій до нічиєї?'
  ],
  packs: [
    n => [[n,3*n],3*n],
    'אורזים @ ערכות. בכל ערכה עיפרון אחד ושני טושים. כמה כלי כתיבה צריך?|Pack @ kits with one pencil and two markers in each. How many writing tools do you need?|Нужно собрать наборы. Всего их @. В каждом карандаш и два фломастера. Сколько всего предметов нужно?|نجهّز @ مجموعات. في كل مجموعة قلم رصاص وقلمان للتلوين. كم قلمًا نحتاج في المجموع؟|On prépare @ trousses avec un crayon et deux feutres dans chacune. Combien faut-il de crayons et de feutres en tout ?|Треба зібрати набори. Усього їх @. У кожному олівець і два фломастери. Скільки всього предметів потрібно?'
  ],
  teams: [
    n => [[4*n,4],n],
    'יש @ שחקנים. בכל קבוצה ארבעה שחקנים. כמה קבוצות אפשר להרכיב?|There are @ players. Each team needs four players. How many teams can they form?|Всего игроков: @. В каждой команде по четыре игрока. Сколько команд получится?|لدينا @ لاعبًا. في كل فريق أربعة لاعبين. كم فريقًا نستطيع تكوينه؟|Il y a @ joueurs. Chaque équipe compte quatre joueurs. Combien d’équipes peut-on former ?|Усього гравців: @. У кожній команді по чотири гравці. Скільки команд вийде?'
  ],
  batches: [
    n => [[n,3*n],3*n],
    'צריך שלושה לימונים לקנקן אחד. כמה לימונים צריך ל־@ קנקנים?|One jug of lemonade takes three lemons. How many lemons do you need for @ jugs?|На один кувшин лимонада нужны три лимона. Сколько лимонов нужно, если кувшинов @?|نحتاج إلى ثلاث ليمونات لكل إبريق. كم ليمونة نحتاج لملء @ أباريق؟|Il faut trois citrons pour un pichet. Combien faut-il de citrons pour @ pichets ?|На один глечик лимонаду потрібно три лимони. Скільки лимонів потрібно, якщо глечиків @?'
  ],
  extras: [
    n => [[4*n+1+n%3,4],1+n%3],
    'יש @ תמונות. בכל עמוד נכנסות ארבע תמונות. כמה תמונות יהיו בעמוד האחרון אם ממלאים תחילה את שאר העמודים?|An album holds four photos on each page. You have @ photos. Fill each page before starting the next. How many photos go on the last page?|В альбоме по четыре фото на странице. Всего фото: @. Страницы заполняют по порядку. Сколько фото будет на последней странице?|يسع كلّ وجه من الألبوم أربع صور. لدينا @ صورة. نملأ كل صفحة قبل البدء بالتالية. كم صورة في الصفحة الأخيرة؟|Un album contient quatre photos par page. Tu as @ photos. Tu remplis chaque page avant de passer à la suivante. Combien de photos y aura-t-il sur la dernière page ?|В альбомі по чотири фото на сторінці. Усього фото: @. Сторінки заповнюють по черзі. Скільки фото буде на останній сторінці?'
  ],
  buses: [
    n => [[8*n+1,8],n+1],
    'יש להסיע @ ילדים. בכל רכב שמונה מקומות לילדים. כמה רכבים צריך לפחות?|A group of @ children needs a ride. Each van has eight seats for children. What is the fewest vans they need?|На экскурсию едут дети. Их @. В каждом микроавтобусе восемь мест для детей. Сколько микроавтобусов нужно как минимум?|يحتاج @ طفلًا إلى وسيلة نقل. في كل حافلة صغيرة ثمانية مقاعد للأطفال. ما أقل عدد من الحافلات اللازمة؟|Il faut transporter @ enfants. Chaque minibus a huit places pour les enfants. Combien de minibus faut-il au minimum ?|На екскурсію їдуть діти. Їх @. У кожному мікроавтобусі вісім місць для дітей. Скільки мікроавтобусів потрібно щонайменше?'
  ],
  change: [
    n => [[n,5*n],3*n],
    'שני כרטיסים עולים @ שקלים כל אחד. שילמו # שקלים. כמה שקלים מקבלים בחזרה?|Two tickets cost @ shekels each. You pay # shekels. How many shekels do you get back?|Два билета стоят по @ шекелей. За них дали # шекелей. Сколько шекелей сдачи?|ثمن كل تذكرة @ شيكل. اشتريت تذكرتين ودفعت # شيكل. كم شيكلًا تسترجع؟|Deux billets coûtent @ shekels chacun. Tu donnes # shekels. Combien de shekels te rend-on ?|Два квитки коштують по @ шекелів. За них дали # шекелів. Скільки шекелів решти?'
  ],
  shelves: [
    n => [[4*n,2*n+3],2*n+3],
    'על המדף השלישי @ ספרים. על השני יש חצי מכך. על הראשון שלושה יותר מאשר על השני. כמה ספרים על הראשון?|The third shelf has @ books. The second has half as many. The first has three more than the second. How many books are on the first shelf?|На третьей полке @ книг. На второй вдвое меньше. На первой на три больше, чем на второй. Сколько книг на первой полке?|على الرف الثالث @ كتابًا. على الثاني نصف هذا العدد. على الأول ثلاثة كتب أكثر من الثاني. كم كتابًا على الرف الأول؟|La troisième étagère contient @ livres. La deuxième en contient la moitié. La première en a trois de plus que la deuxième. Combien y en a-t-il sur la première ?|На третій полиці @ книжок. На другій удвічі менше. На першій на три більше, ніж на другій. Скільки книжок на першій полиці?'
  ],
  ribbon: [
    n => [[n,n-0.75],n-0.75],
    'גליל סרט באורך @ מטרים. גזרו חצי מטר ואחר כך עוד רבע מטר. כמה מטרים נשארו?|A ribbon is @ metres long. Cut off half a metre, then another quarter of a metre. How many metres are left?|Длина ленты в метрах: @. Отрезали полметра, затем ещё четверть метра. Сколько метров осталось?|طول الشريط @ أمتار. قصصنا نصف متر ثم ربع متر آخر. كم مترًا بقي؟|Un ruban mesure @ mètres. On coupe un demi-mètre, puis un quart de mètre. Combien de mètres reste-t-il ?|Довжина стрічки в метрах: @. Відрізали пів метра, а потім ще чверть метра. Скільки метрів залишилося?'
  ],
  fundraiser: [
    n => [[n,4*n+2],6*n-2],
    'נמכרו @ כרטיסים בעשרה שקלים לכרטיס. החומרים עלו # שקלים. כמה שקלים נותרו אחרי התשלום?|A class sells @ tickets for ten shekels each. Materials cost # shekels. How many shekels are left after paying for materials?|Класс продал билеты по десять шекелей. Билетов было @. Материалы стоят # шекелей. Сколько шекелей останется после оплаты?|باع الصف @ تذاكر، ثمن الواحدة عشرة شواكل. تكلفة المواد # شيكل. كم شيكلًا يبقى بعد دفع التكلفة؟|Une classe vend @ billets à dix shekels chacun. Le matériel coûte # shekels. Combien de shekels reste-t-il après cet achat ?|Клас продав квитки по десять шекелів. Квитків було @. Матеріали коштують # шекелів. Скільки шекелів залишиться після оплати?'
  ],
  discount: [
    n => [[100,100-5*n],5*n],
    'מחיר תיק ירד מ־@ שקלים ל־# שקלים. מה אחוז ההנחה?|A bag was reduced from @ shekels to # shekels. What was the percentage discount?|Старая цена рюкзака в шекелях: @. Новая цена: #. Сколько процентов составила скидка?|انخفض ثمن حقيبة من @ شيكل إلى # شيكل. ما نسبة الخصم؟|Un sac passe de @ à # shekels. Quel est le pourcentage de réduction ?|Стара ціна рюкзака в шекелях: @. Нова ціна: #. Скільки відсотків становила знижка?'
  ],
  hike: [
    n => [[3*n,4*n],4*n],
    'הלכנו @ קילומטרים, שהם שלושה רבעים מהמסלול. מה אורך המסלול כולו בקילומטרים?|We walked @ kilometres. That is three quarters of the trail. How long is the whole trail in kilometres?|Мы прошли @ километров. Это три четверти маршрута. Сколько километров во всём маршруте?|مشينا @ كيلومترًا، أي ثلاثة أرباع المسار. كم كيلومترًا يبلغ طول المسار كله؟|Nous avons parcouru @ kilomètres, soit les trois quarts du trajet. Quelle est la longueur totale en kilomètres ?|Ми пройшли @ кілометрів. Це три чверті маршруту. Скільки кілометрів у всьому маршруті?'
  ],
  rate: [
    n => [[2*n,6*n],6*n],
    'ממטרה ממלאת דלי ב־@ ליטרים בשתי דקות בקצב קבוע. כמה ליטרים תזרים בשש דקות?|A sprinkler delivers @ litres in two minutes at a steady rate. How many litres will it deliver in six minutes?|За две минуты из крана вытекает @ литров. Скорость потока постоянна. Сколько литров вытечет за шесть минут?|يتدفّق @ لترًا من الماء في دقيقتين بمعدل ثابت. كم لترًا يتدفّق في ست دقائق؟|Un arroseur fournit @ litres en deux minutes à débit constant. Combien de litres fournira-t-il en six minutes ?|За дві хвилини з крана витікає @ літрів. Швидкість потоку стала. Скільки літрів витече за шість хвилин?'
  ]
};

// Map stories to their actual worksheet tracks so a chosen topic keeps its meaning.
const storyTracks = {
  א:{pictureStory:'arrivals',v0:'missingSeats hidden pairs',v1:'arrivals'},
  ב:{compareStory:'catchUp',v0:'relay pairs',v1:'arrivals invitations',c0:'batches',c1:'teams',c2:'packs equalPacks'},
  ג:{compareStory:'catchUp',multiplyCompare:'batches',c0:'teams extras',c1:'change',c2:'buses'},
  ד:{c0:'batches packs',c1:'extras equalPacks',c2:'fundraiser shelves'},
  ה:{c0:'rate',c1:'ribbon',c2:'fundraiser shelves'},
  ו:{wholeStory:'hike',c0:'discount',c1:'shelves',c2:'hike',rate:'rate'}
};

const storyCountForms={
  ru:{градусов:['градус','градуса'],очков:['очко','очка'],книг:['книга','книги'],метров:['метр','метра'],километров:['километр','километра'],шекелей:['шекель','шекеля'],литров:['литр','литра'],часов:['час','часа'],дней:['день','дня'],бусин:['бусина','бусины'],приглашений:['приглашение','приглашения'],пакетов:['пакет','пакета']},
  uk:{градусів:['градус','градуси'],очок:['очко','очки'],книжок:['книжка','книжки'],метрів:['метр','метри'],кілометрів:['кілометр','кілометри'],шекелів:['шекель','шекелі'],літрів:['літр','літри'],годин:['година','години'],днів:['день','дні'],намистин:['намистина','намистини'],запрошень:['запрошення','запрошення'],пакетів:['пакет','пакети']}
};
const storyPlurals={ru:new Intl.PluralRules('ru'),uk:new Intl.PluralRules('uk')};
function inflectStoryCounts(text,language){
  return text.replace(/(\d+) (\p{L}+)/gu,(phrase,count,noun)=>{
    const forms=storyCountForms[language][noun];
    if(!forms)return phrase;
    const plural=storyPlurals[language].select(Number(count));
    return count+' '+(plural==='one'?forms[0]:plural==='few'?forms[1]:noun);
  });
}
function localizedExercise(grade,cat,diff,id,bank=storyExercises,n=rnd(2,grade==='א'?7:9)){
  const [build,copy]=bank[id];
  const [values,answer]=build(n);
  const texts=copy.split('|').map((line,index)=>{
    const text=line.replace(/[@#]/g,token=>values[token==='@'?0:1]);
    return index===2||index===5?inflectStoryCounts(text,index===2?'ru':'uk'):text;
  });
  const q={type:'num',grade,cat,diff,answer,text:texts[0],localized:texts.slice(1,4),
    extraLocalizations:{fr:texts[4],uk:texts[5]},pts:ptsForQ(cat,diff),
    explanation:variantHint[0],hint:{type:'text',msg:variantHint[0]},variantKey:'story:'+id};
  if(id==='candles' && grade==='א') q.visual=worksheetGrid(values[0],1,(r,c)=>c<2?'💨':'🕯️','');
  if(id==='arrivals' && grade==='א') q.visual=worksheetGrid(values[0]+2,1,()=> '🐦','');
  return q;
}

// A worked-answer check follows the true/false tasks in square-and-rectangle-4.pdf.
// Keep the original prompt and diagram together. Change only what the pupil submits.
const checkAnswerCopy=[
  'תשובה שהוצעה: @. בדקו אותה. כתבו 1 אם היא נכונה, או 0 אם היא שגויה.',
  'Suggested answer: @. Check it. Enter 1 if it is right, or 0 if it is wrong.',
  'Предложен ответ: @. Проверь его. Введи 1, если он верный, или 0, если неверный.',
  'الإجابة المقترحة: @. تحقّق منها. اكتب 1 إذا كانت صحيحة أو 0 إذا كانت خاطئة.',
  'Réponse proposée : @. Vérifie-la. Écris 1 si elle est juste, ou 0 si elle est fausse.',
  'Запропонована відповідь: @. Перевір її. Введи 1, якщо вона правильна, або 0, якщо неправильна.'
];
function workedAnswerCheck(q){
  const correct=rnd(0,1);
  const step=Number.isInteger(q.answer)?1:0.1;
  const sign=q.answer>step && rnd(0,1)?-1:1;
  const proposed=q.fraction
    ? (q.fraction[0]+(correct?0:1))+'/'+q.fraction[1]
    : String(Number((q.answer+(correct?0:sign*step)).toFixed(8)));
  const actual=q.fraction?q.fraction.join('/'):String(q.answer);
  const texts=['he','en','ru','ar','fr','uk'].map((lang,i)=>{
    const base=q.extraLocalizations?.[lang]||q.localized?.[i-1]||interfaceText(q.text,lang);
    const prompt=usesTriangle(q)?triangleText(base,q.text):base;
    return prompt+'\n'+checkAnswerCopy[i].replace('@','⁦'+proposed+'⁩');
  });
  // For reviews, diagrams still describe the original calculation. Its numerical
  // answer belongs in the feedback, while the answer field expects the verdict.
  return {...q,workedCheck:true,type:'num',text:texts[0],localized:texts.slice(1,4),
    extraLocalizations:{fr:texts[4],uk:texts[5]},dir:'auto',fraction:null,
    picture:q.picture||arithmeticPictureData(q),answer:correct,hint:{type:'text',msg:variantHint[0]},explanation:'⁦'+actual+(correct?' = ':' ≠ ')+proposed+'⁩',
    variantKey:(q.variantKey||q.cat+':'+q.diff)+':check'};
}

// Additional scenarios follow the comparison, equal-group, multistep and rate worksheets.
const furtherStories = {
  frames: [n=>[[2*n,n],6*n], "מסגרת מלבנית אורכה @ ס״מ ורוחבה # ס״מ. כמה ס״מ של סרט צריך כדי להקיף אותה?|A frame is @ cm long and # cm wide. How many centimetres of ribbon go around it?|Размеры рамки — @ см и # см. Сколько сантиметров ленты нужно по краю?|طول إطار @ سم وعرضه # سم. كم سنتيمترًا من الشريط يحيط به؟|Un cadre mesure @ cm sur # cm. Quelle longueur de ruban faut-il pour en faire le tour, en cm ?|Розміри рамки — @ см і # см. Скільки сантиметрів стрічки потрібно по краю?"],
  seed: [n=>[[3*n,n],2*n], "במשתלה @ עציצים. בשליש מהם צומחת נענע. בכמה עציצים אין נענע?|A nursery has @ pots. Mint grows in one third. How many pots have no mint?|В питомнике @ горшков. В трети растёт мята. Сколько горшков без мяты?|في المشتل @ أصيصًا. ينمو النعناع في ثلثها. كم أصيصًا بلا نعناع؟|Il y a @ pots. Un tiers contient de la menthe. Combien de pots sont sans menthe ?|У розсаднику @ горщиків. У третині росте м’ята. Скільки горщиків без м’яти?"],
  stack: [n=>[[n*(n+1),n],n+1], "קופסה מכילה @ קוביות זהות. בכל שכבה # קוביות. כמה שכבות מלאות יש?|A box contains @ identical cubes with # cubes in each layer. How many full layers are there?|В коробке @ кубиков, по # в каждом слое. Сколько полных слоёв?|في صندوق @ مكعبًا، في كل طبقة # مكعبات. كم طبقة كاملة فيه؟|Une boîte contient @ cubes, avec # cubes par couche. Combien y a-t-il de couches complètes ?|У коробці @ кубиків, по # у кожному шарі. Скільки повних шарів?"],
  turn: [n=>[[5*n],90-5*n], "רובוט צריך לפנות רבע סיבוב. הוא כבר הסתובב @ מעלות. כמה מעלות נשארו?|A robot must turn a quarter turn. It has turned @ degrees. How many degrees are left?|Роботу нужна четверть оборота. Он уже повернулся на @ градусов. Сколько градусов осталось?|يحتاج الروبوت إلى ربع دورة. دار @ درجة. كم درجة بقيت؟|Un robot doit faire un quart de tour. Il a tourné de @ degrés. Combien de degrés reste-t-il ?|Роботу потрібна чверть оберту. Він уже повернувся на @ градусів. Скільки градусів залишилося?"],
  tent: [n=>[[3*n,6],n], "שטח דופן משולשת של אוהל הוא @ מ״ר. אורך הבסיס שישה מטרים. מה הגובה במטרים?|A triangular tent wall has area @ square metres and base six metres. What is its height in metres?|Площадь треугольной стенки палатки — @ м², основание — шесть метров. Чему равна высота в метрах?|مساحة واجهة خيمة مثلثة @ مترًا مربعًا وقاعدتها ستة أمتار. ما ارتفاعها بالأمتار؟|Une paroi triangulaire a une aire de @ m² et une base de six mètres. Quelle est sa hauteur en mètres ?|Площа трикутної стінки намету — @ м², основа — шість метрів. Яка висота в метрах?"],
  balance: [n=>[[2*n+3],n], "שתי קופסאות זהות ומשקולת של 3 ק״ג שוקלות יחד @ ק״ג. כמה ק״ג שוקלת קופסה אחת?|Two identical boxes and a 3 kg weight weigh @ kg altogether. How many kilograms does one box weigh?|Две одинаковые коробки и гиря в 3 кг весят вместе @ кг. Сколько килограммов весит одна коробка?|كتلة صندوقين متماثلين وثقل كتلته 3 كغ معًا @ كغ. ما كتلة صندوق واحد بالكيلوغرام؟|Deux boîtes identiques et un poids de 3 kg pèsent ensemble @ kg. Combien pèse une boîte, en kg ?|Дві однакові коробки та гиря масою 3 кг разом важать @ кг. Скільки кілограмів важить одна коробка?"],
  mirror: [n=>[[n],2*n], "נקודה במרחק @ יחידות מציר השיקוף. מה המרחק בינה לבין הנקודה המשתקפת?|A point is @ units from a mirror line. How far is it from its reflection, in units?|Точка находится в @ единицах от оси симметрии. Каково расстояние до её отражения?|تبعد نقطة @ وحدات عن محور الانعكاس. ما المسافة بينها وبين صورتها بالوحدات؟|Un point est à @ unités de l’axe de symétrie. À combien d’unités se trouve son image du point de départ ?|Точка лежить за @ одиниць від осі симетрії. Яка відстань від неї до її відображення?"],
  scale: [n=>[[2*n],5*n], "במפה כל שני סנטימטרים מייצגים חמישה קילומטרים. שביל במפה אורכו @ ס״מ. כמה ק״מ אורכו במציאות?|On a map every two centimetres stand for five kilometres. A trail measures @ cm on the map. How long is it in kilometres?|На карте два сантиметра соответствуют пяти километрам. Длина тропы на карте — @ см. Сколько это километров?|على الخريطة كل سنتيمترين يمثلان خمسة كيلومترات. طول مسار على الخريطة @ سم. ما طوله بالكيلومترات؟|Sur une carte, deux centimètres représentent cinq kilomètres. Un sentier mesure @ cm sur la carte. Quelle est sa longueur en kilomètres ?|На карті два сантиметри відповідають п’яти кілометрам. Довжина стежки на карті — @ см. Скільки це кілометрів?"],
  queue: [n=>[[n],n+1], "לפניך בתור @ ילדים. מה המקום שלך בתור?|There are @ children ahead of you. What is your place in line?|Перед тобой в очереди детей: @. На каком ты месте?|أمامك في الصف @ أطفال. ما ترتيبك؟|Il y a @ enfants devant toi. À quelle place es-tu ?|Перед тобою в черзі дітей: @. На якому ти місці?"],
  gloves: [n=>[[2*n],n], "יש @ כפפות. כמה זוגות אפשר לסדר?|There are @ gloves. How many pairs can you make?|Всего перчаток: @. Сколько получится пар?|لدينا @ قفازات. كم زوجًا نكوّن؟|Tu as @ gants. Combien de paires peux-tu former ?|Усього рукавичок: @. Скільки вийде пар?"],
  candles: [n=>[[n+2],n], "על העוגה @ נרות. שניים כבו. כמה עדיין דולקים?|There are @ candles on a cake. Two go out. How many are still lit?|На торте свечей: @. Две погасли. Сколько ещё горит?|على الكعكة @ شمعات. انطفأت شمعتان. كم شمعة ما زالت مضاءة؟|Il y a @ bougies sur un gâteau. Deux s’éteignent. Combien brûlent encore ?|На торті свічок: @. Дві згасли. Скільки ще горить?"],
  bridge: [n=>[[2*n+1,n],n+1], "לגשר צריך @ קוביות. כבר הנחת #. כמה עוד צריך?|A bridge needs @ blocks. You have placed #. How many more do you need?|Для моста нужно кубиков: @. Уже поставили #. Сколько ещё нужно?|يحتاج الجسر إلى @ مكعبًا. وضعت #. كم بقي؟|Il faut @ cubes pour un pont. Tu en as posé #. Combien en manque-t-il ?|Для мосту потрібно кубиків: @. Уже поклали #. Скільки ще потрібно?"],
  double: [n=>[[n],2*n+1], "בשורה אחת @ כיסאות. בשורה השנייה כיסא אחד יותר. כמה כיסאות בשתי השורות?|One row has @ chairs. The next has one more. How many chairs are in both rows?|В первом ряду стульев: @. Во втором на один больше. Сколько всего стульев?|في الصف الأول @ كراسٍ وفي الثاني كرسي إضافي. كم كرسيًا في الصفين؟|Une rangée compte @ chaises. La suivante en a une de plus. Combien y en a-t-il en tout ?|У першому ряду стільців: @. У другому на один більше. Скільки стільців разом?"],
  album: [n=>[[3*n+1],n+1], "בכל עמוד מקום לשלוש תמונות. לכמה עמודים צריך @ תמונות?|Each page holds three photos. How many pages do you need for @ photos?|На странице помещаются три фото. Сколько страниц понадобится для @ фото?|تتسع الصفحة لثلاث صور. كم صفحة تحتاج لوضع @ صورة؟|Une page contient trois photos. Combien de pages faut-il pour @ photos ?|На сторінці вміщується три фото. Скільки сторінок потрібно для @ фото?"],
  tiles: [n=>[[n],3*n-1], "בפסיפס שלוש שורות של @ אריחים. אריח אחד חסר. כמה אריחים כבר הונחו?|A mosaic has space for three rows of @ tiles. One tile is missing. How many tiles are in place?|В мозаике три ряда по @ плиток. Одной не хватает. Сколько плиток уже уложили?|في الفسيفساء ثلاثة صفوف، في كل صف @ بلاطات. تنقص بلاطة واحدة. كم بلاطة وُضعت؟|Une mosaïque a trois rangées de @ carreaux. Il en manque un. Combien sont en place ?|У мозаїці три ряди по @ плиток. Однієї бракує. Скільки плиток уже поклали?"],
  lap: [n=>[[n,n*4+1+n%3],1+n%3], "אורך הקפה @ מטרים. רצת # מטרים. כמה מטרים עברת אחרי ארבע הקפות?|One lap is @ metres. You run # metres. How far past four laps are you, in metres?|Длина круга — @ м. Ты пробежал # м. На сколько метров это больше четырёх кругов?|طول الدورة @ أمتار. ركضت # مترًا. بكم متر تجاوزت أربع دورات؟|Un tour mesure @ mètres. Tu cours # mètres. De combien de mètres dépasses-tu quatre tours ?|Довжина кола — @ м. Ти пробіг # м. На скільки метрів це більше за чотири кола?"],
  tickets: [n=>[[5*n+3],n], "כרטיס עולה חמישה שקלים. כמה כרטיסים אפשר לקנות ב־@ שקלים לכל היותר?|A ticket costs five shekels. What is the most tickets you can buy with @ shekels?|Билет стоит пять шекелей. Сколько билетов можно купить на @ шекелей?|ثمن التذكرة خمسة شواكل. ما أكبر عدد تذاكر تشتريه بمبلغ @ شيكلًا؟|Un billet coûte cinq shekels. Combien peux-tu en acheter au maximum avec @ shekels ?|Квиток коштує п’ять шекелів. Скільки квитків можна купити за @ шекелів?"],
  roundTrip: [n=>[[3*n,n],5*n], "הדרך לפארק אורכה @ ק״מ. בדרך חזרה קיצרת את המסלול ב־# ק״מ. כמה ק״מ עברת בסך הכול?|The route to the park is @ km. Your route home is # km shorter. How many kilometres do you travel in all?|Путь до парка — @ км. Обратный путь на # км короче. Сколько километров пройдено всего?|الطريق إلى الحديقة @ كم. طريق العودة أقصر بمقدار # كم. كم كيلومترًا قطعت إجمالًا؟|Le trajet aller mesure @ km. Le retour est plus court de # km. Quelle distance parcours-tu en tout, en km ?|Шлях до парку — @ км. Зворотний шлях на # км коротший. Скільки кілометрів пройдено разом?"],
  pages: [n=>[[4*n,n],2*n], "בספר @ עמודים. קראת רבע ממנו ואז עוד # עמודים. כמה נותרו?|A book has @ pages. You read a quarter of it and then # more pages. How many are left?|В книге @ страниц. Ты прочитал четверть книги и ещё # страниц. Сколько осталось?|في الكتاب @ صفحة. قرأت ربعه ثم # صفحات أخرى. كم صفحة بقيت؟|Un livre a @ pages. Tu en lis un quart, puis encore # pages. Combien en reste-t-il ?|У книжці @ сторінок. Ти прочитав чверть книжки і ще # сторінок. Скільки залишилося?"],
  tank: [n=>[[3*n],4*n], "מכל מלא בשלושה רבעים ומכיל @ ליטרים. כמה ליטרים נכנסים במכל מלא?|A tank is three quarters full and holds @ litres of water. How many litres can it hold when full?|Бак заполнен на три четверти. В нём @ литров воды. Сколько литров вмещает полный бак?|خزان ممتلئ إلى ثلاثة أرباعه وفيه @ لترًا. كم لترًا يتسع له عند امتلائه؟|Un réservoir rempli aux trois quarts contient @ litres. Quelle est sa capacité en litres ?|Бак заповнений на три чверті. У ньому @ літрів води. Скільки літрів уміщує повний бак?"],
  walk: [n=>[[n*15],n], "ההליכה נמשכה @ דקות. כמה רבעי שעה עברו?|A walk lasts @ minutes. How many quarter hours is that?|Прогулка длилась @ минут. Сколько это четвертей часа?|دام المشي @ دقيقة. كم ربع ساعة مضى؟|Une balade dure @ minutes. Combien de quarts d’heure cela fait-il ?|Прогулянка тривала @ хвилин. Скільки це чвертей години?"],
  votes: [n=>[[3*n],5*n], "שלוש חמישיות מהכיתה בחרו בטיול. אלה @ תלמידים. כמה תלמידים בכיתה?|Three fifths of the class chose a hike. That is @ pupils. How many pupils are in the class?|Три пятых класса выбрали поход. Это @ учеников. Сколько учеников в классе?|اختار ثلاثة أخماس الصف رحلة، وعددهم @. كم تلميذًا في الصف؟|Les trois cinquièmes de la classe ont choisi une balade, soit @ élèves. Combien y a-t-il d’élèves dans la classe ?|Три п’ятих класу обрали похід. Це @ учнів. Скільки учнів у класі?"],
  fill: [n=>[[n*6],n*2], "שני ברזים ממלאים יחד שלושה ליטרים בדקה. תוך כמה דקות ימלאו @ ליטרים?|Two taps together deliver three litres per minute. How many minutes will they take to fill @ litres?|Два крана вместе дают три литра в минуту. За сколько минут наберётся @ литров?|يملأ صنبوران معًا ثلاثة لترات في الدقيقة. كم دقيقة يحتاجان لملء @ لترًا؟|Deux robinets versent ensemble trois litres par minute. En combien de minutes versent-ils @ litres ?|Два крани разом дають три літри за хвилину. За скільки хвилин набереться @ літрів?"],
  sale: [n=>[[8*n],10*n], "אחרי הנחה של 20% המחיר הוא @ שקלים. מה היה המחיר לפני ההנחה?|After a 20% discount the price is @ shekels. What was the original price in shekels?|После скидки 20% цена составляет @ шекелей. Какой была цена до скидки?|بعد خصم 20% أصبح السعر @ شيكلًا. كم كان السعر قبل الخصم؟|Après une remise de 20 %, le prix est de @ shekels. Quel était le prix initial en shekels ?|Після знижки 20% ціна становить @ шекелів. Якою була ціна до знижки?"],
  lift: [n=>[[n,2*n+1],n+1], "המעלית יצאה מקומה ⁦−@⁩ ועלתה # קומות. לאיזו קומה הגיעה?|A lift starts on floor ⁦−@⁩ and goes up # floors. Which floor does it reach?|Лифт поднялся с этажа ⁦−@⁩ на # этажей. На каком этаже он оказался?|بدأ المصعد من الطابق ⁦−@⁩ وصعد # طوابق. إلى أي طابق وصل؟|Un ascenseur part de l’étage ⁦−@⁩ et monte de # étages. À quel étage arrive-t-il ?|Ліфт піднявся з поверху ⁦−@⁩ на # поверхів. На якому поверсі він опинився?"],
  club: [n=>[[4*n+6],n], "דמי ההרשמה הם שישה שקלים וכל מפגש עולה ארבעה שקלים. שילמת @ שקלים. בכמה מפגשים השתתפת?|Joining a club costs six shekels plus four per session. You paid @ shekels. How many sessions did you attend?|Взнос в клуб — шесть шекелей, каждое занятие стоит ещё четыре. Всего уплачено @ шекелей. Сколько было занятий?|رسم الاشتراك ستة شواكل وكل لقاء بأربعة شواكل. دفعت @ شيكلًا. كم لقاءً حضرت؟|L’inscription coûte six shekels et chaque séance en coûte quatre. Tu as payé @ shekels. À combien de séances as-tu participé ?|Вступний внесок — шість шекелів, кожне заняття коштує ще чотири. Сплачено @ шекелів. Скільки було занять?"],
};
const furtherTracks = {
  א:{pictureStory:'candles',v0:'queue bridge',v1:'candles double'},
  ב:{compareStory:'double bridge',v0:'queue bridge',v1:'candles double',c0:'gloves tiles',c1:'gloves album',c2:'tiles tickets'},
  ג:{compareStory:'roundTrip double',multiplyCompare:'tiles lap',c0:'gloves tiles',c1:'tickets bridge',c2:'album roundTrip'},
  ד:{c0:'tiles lap',c1:'album tickets',c2:'roundTrip tickets'},
  ה:{c0:'fill walk',c1:'pages tank',c2:'roundTrip pages'},
  ו:{wholeStory:'votes tank',rate:'fill walk',c0:'sale',c1:'pages votes',c2:'tank sale'},
  ז:{'negatives:c0':'lift','negatives:c1':'lift','equations:c0':'club balance','equations:c1':'club balance','area:c0':'tent','volume:c0':'stack','angles:c0':'turn','transforms:c0':'mirror'}
};
// Comparison, ordering, and clue exercises follow comparison-1-1,
// num-order-1-1, who-am-i-1-1 and miluli-comparison-2-1.
const worksheetPairInstructions = {
  match:'באיזה תרגיל התשובה היא @? כתבו 1 או 2.|Which exercise has the answer @? Enter 1 or 2.|В каком задании ответ @? Введи 1 или 2.|في أي تمرين الإجابة @؟ اكتب 1 أو 2.|Dans quel exercice la réponse est-elle @ ? Écris 1 ou 2.|У якому завданні відповідь @? Введи 1 або 2.',
  greater:'באיזה תרגיל התשובה גדולה יותר? כתבו 1 או 2.|Which exercise has the greater answer? Enter 1 or 2.|В каком задании ответ больше? Введи 1 или 2.|أي تمرين إجابته أكبر؟ اكتب 1 أو 2.|Quel exercice donne le plus grand résultat ? Écris 1 ou 2.|У якому завданні відповідь більша? Введи 1 або 2.',
  gap:'בכמה התשובה הגדולה גדולה מהקטנה?|How much greater is the larger answer than the smaller one?|На сколько больший ответ больше меньшего?|بكم تزيد الإجابة الكبرى على الصغرى؟|Quelle est la différence entre le plus grand résultat et le plus petit ?|На скільки більша відповідь перевищує меншу?',
  between:'איזה מספר שלם נמצא בדיוק באמצע בין שתי התשובות?|Which whole number is exactly halfway between the two answers?|Какое целое число лежит ровно посередине между ответами?|أي عدد صحيح يقع في المنتصف تمامًا بين الإجابتين؟|Quel nombre entier est exactement à mi-chemin entre les deux réponses ?|Яке ціле число лежить рівно посередині між відповідями?'
};
function worksheetPair(grade,cat,diff,make,edition=9){
  const first=make();
  const pattern=q=>q.text.replace(/\b[IVXLCDM]+\b/g,'#').replace(/[−-]?\d+(?:[.,]\d+)*/g,'#');
  // Compare the same task and unit. Interactive shading needs its own answer field.
  if(first.visual?.kind==='shadeCells'||!Number.isFinite(first.answer))return first;
  for(let attempt=0;attempt<8;attempt++){
    const second=make();
    if(second.visual?.kind==='shadeCells'||!Number.isFinite(second.answer)||
      second.answer===first.answer)continue;
    const values=[first.answer,second.answer];
    const comparable=pattern(second)===pattern(first);
    const modes=comparable?['match','greater']:['match'];
    if(comparable && (edition<10 || !'אבג'.includes(grade)) && values.every(Number.isSafeInteger)){
      modes.push('gap');
      if((edition<10 || 'הוז'.includes(grade)) && (first.answer+second.answer)%2===0)modes.push('between');
    }
    const mode=pick(modes),target=rnd(0,1);
    const answers={match:target+1,greater:first.answer>second.answer?1:2,
      gap:Math.abs(first.answer-second.answer),between:(first.answer+second.answer)/2};
    const parts=[first,second].map(q=>({...q,grade,cat}));
    const instructions=worksheetPairInstructions[mode].split('|');
    const texts=['he','en','ru','ar','fr','uk'].map((lang,i)=>{
      const prompts=parts.map((q,j)=>{
        const base=q.extraLocalizations?.[lang]||q.localized?.[i-1]||interfaceText(q.text,lang);
        return (j?'② ':'① ')+(usesTriangle(q)?triangleText(base,q.text):base);
      });
      const targetText=parts[target].fraction?.join('/')||String(values[target]);
      return [instructions[i].replace('@','⁦'+targetText+'⁩'),...prompts].join('\n');
    });
    return {type:'num',grade,cat,diff,dir:'auto',text:texts[0],localized:texts.slice(1,4),
      extraLocalizations:{fr:texts[4],uk:texts[5]},answer:answers[mode],pts:first.pts,
      visual:{kind:'worksheetPair',parts},variantKey:(first.variantKey||cat)+':pair:'+mode,
      explanation:'① ⁦'+(first.fraction?.join('/')||first.answer)+'⁩ · ② ⁦'+(second.fraction?.join('/')||second.answer)+'⁩',hint:{type:'text',msg:variantHint[0]}};
  }
  return first;
}
// Sources by grade: miluli-a-2-1, miluli-comparison-2-2, two-step-miluli-3,
// miluliot3-4, Multi-step-miluli-questions-5-2, percentage-miluli-6-2,
// and grade 7 monthly worksheet 5 (weighted scores).
const situationSets = {
  'א': {
    tracks:["word:v0","word:v1"], values:n=>[n+1+n%3,n],
    stem:"בבוקר היו בחנות @ עפיפונים. נמכרו # מהם.|A shop had @ kites this morning. It sold # of them.|Утром в магазине было @ воздушных змеев. Продали #.|كان في المتجر @ طائرات ورقية صباحًا. بيع منها #.|Ce matin, le magasin avait @ cerfs-volants. Il en a vendu #.|Уранці в магазині було @ повітряних зміїв. Продали #.",
    tasks:[
      ['tokenShop-left',(a,b)=>a-b,"כמה עפיפונים נשארו?|How many kites are left?|Сколько змеев осталось?|كم طائرة بقيت؟|Combien de cerfs-volants reste-t-il ?|Скільки зміїв залишилося?"],
      ['tokenShop-delivery',(a,b)=>a-b+3,"הגיעו עוד שלושה עפיפונים. כמה יש עכשיו?|Three more kites arrive. How many are there now?|Привезли ещё три змея. Сколько их теперь?|وصلت ثلاث طائرات أخرى. كم أصبح عددها؟|Trois autres arrivent. Combien y en a-t-il maintenant ?|Привезли ще три змії. Скільки їх тепер?"],
      ['tokenShop-restore',(a,b)=>b,"כמה עפיפונים צריך להביא כדי שיהיו שוב כמו בבוקר?|How many new kites would bring the shop back to its morning total?|Сколько змеев нужно привезти, чтобы их стало столько же, сколько утром?|كم طائرة نضيف ليعود العدد كما كان صباحًا؟|Combien faut-il en apporter pour retrouver le nombre du matin ?|Скільки зміїв треба привезти, щоб їх стало стільки ж, як уранці?"],
    ]
  },
  'ב': {
    tracks:["word:compareStory","word:v0"], values:n=>[3*n,n+1],
    stem:"באוסף של נטע @ בולים. לאמיר יש # בולים פחות.|Neta has @ stamps. Amir has # fewer stamps than Neta.|У Неты @ марок. У Амира на # меньше.|لدى نيتا @ طابعًا. لدى أمير أقل منها بمقدار # طوابع.|Neta a @ timbres. Amir en a # de moins qu’elle.|У Нети @ марок. В Аміра на # менше.",
    tasks:[
      ['stamps-collection',(a,b)=>a-b,"כמה בולים יש לאמיר?|How many stamps does Amir have?|Сколько марок у Амира?|كم طابعًا لدى أمير؟|Combien de timbres a Amir ?|Скільки марок в Аміра?"],
      ['stamps-together',(a,b)=>2*a-b,"כמה בולים יש לשניהם יחד?|How many stamps do they have altogether?|Сколько марок у них вместе?|كم طابعًا لديهما معًا؟|Combien de timbres ont-ils en tout ?|Скільки марок у них разом?"],
      ['stamps-overtake',(a,b)=>b+1,"כמה בולים צריך אמיר לקבל כדי שיהיה לו בול אחד יותר מלנטע?|How many stamps must Amir get to have one more than Neta?|Сколько марок нужно получить Амиру, чтобы у него стало на одну больше, чем у Неты?|كم طابعًا يحتاج أمير ليصبح لديه طابع واحد أكثر من نيتا؟|Combien de timbres faut-il donner à Amir pour qu’il en ait un de plus que Neta ?|Скільки марок має отримати Амір, щоб їх стало на одну більше, ніж у Нети?"],
    ]
  },
  'ג': {
    tracks:["word:c1","word:c2"], values:n=>[2*n+4,3*n+5],
    stem:"כריך עולה @ שקלים ומיץ עולה # שקלים.|A sandwich costs @ shekels and a juice costs # shekels.|Бутерброд стоит @ шекелей, сок — # шекелей.|ثمن شطيرة @ شواكل وثمن عصير # شواكل.|Un sandwich coûte @ shekels et un jus coûte # shekels.|Бутерброд коштує @ шекелів, сік — # шекелів.",
    tasks:[
      ['cafe-change',(a,b)=>100-a-b,"שילמת 100 שקלים עבור כריך ומיץ. כמה שקלים תקבלו כעודף?|You pay 100 shekels for one of each. How many shekels change do you get?|За бутерброд и сок дали 100 шекелей. Сколько шекелей сдачи получишь?|دفعت 100 شيكل مقابل شطيرة وعصير. كم شيكلًا تسترد؟|Tu donnes 100 shekels pour un sandwich et un jus. Combien te rend-on ?|За бутерброд і сік дали 100 шекелів. Скільки шекелів решти отримаєш?"],
      ['cafe-picnic',(a,b)=>2*a+b,"כמה שקלים יעלו שני כריכים ומיץ אחד?|How many shekels will two sandwiches and one juice cost?|Сколько шекелей стоят два бутерброда и один сок?|كم شيكلًا تدفع لقاء شطيرتين وعصير واحد؟|Combien coûtent deux sandwichs et un jus en shekels ?|Скільки шекелів коштують два бутерброди й один сік?"],
      ['cafe-swap',(a,b)=>b-a,"החלפת כריך אחד במיץ. בכמה שקלים התייקרה ההזמנה?|You swap one sandwich for a juice. By how many shekels does the price go up?|Один бутерброд заменили соком. На сколько шекелей подорожал заказ?|استبدلت شطيرة بعصير. بكم شيكل زاد السعر؟|Tu remplaces un sandwich par un jus. De combien de shekels le prix augmente-t-il ?|Один бутерброд замінили соком. На скільки шекелів подорожчало замовлення?"],
    ]
  },
  'ד': {
    tracks:["word:c0","word:c2"], values:n=>[100*n,10*(n+1)],
    stem:"במטע @ עצים. בכל חורף נוטעים עוד # עצים.|An orchard has @ trees. Each winter another # trees are planted.|В саду @ деревьев. Каждую зиму сажают ещё # деревьев.|في البستان @ شجرة. في كل شتاء تُزرع # شجرة أخرى.|Un verger compte @ arbres. Chaque hiver on en plante # de plus.|У саду @ дерев. Щозими садять ще # дерев.",
    tasks:[
      ['orchard-forecast',(a,b)=>a+3*b,"כמה עצים יהיו אחרי שלושה חורפים?|How many trees will there be after three winters?|Сколько деревьев будет через три зимы?|كم شجرة ستكون بعد ثلاثة فصول شتاء؟|Combien y aura-t-il d’arbres après trois hivers ?|Скільки дерев буде після трьох зим?"],
      ['orchard-pause',(a,b)=>a+2*b,"במשך שלושה חורפים נטעו כרגיל מלבד חורף אחד שבו לא נטעו כלל. כמה עצים יש בסוף?|Over three winters, planting stopped for one winter. How many trees are there at the end?|За три зимы одну зиму пропустили. Сколько деревьев стало в конце?|خلال ثلاثة فصول شتاء توقفت الزراعة شتاءً واحدًا. كم شجرة بقيت في النهاية؟|Pendant trois hivers, on saute un hiver de plantation. Combien y a-t-il d’arbres à la fin ?|За три зими одну зиму пропустили. Скільки дерев стало наприкінці?"],
      ['orchard-gain',(a,b)=>4*b,"בכמה יגדל מספר העצים בארבעה חורפים?|By how many trees will the orchard grow in four winters?|На сколько деревьев увеличится сад за четыре зимы?|بكم شجرة يزيد عدد الأشجار خلال أربعة فصول شتاء؟|De combien d’arbres le verger grandira-t-il en quatre hivers ?|На скільки дерев збільшиться сад за чотири зими?"],
    ]
  },
  'ה': {
    tracks:["word:c2"], values:n=>[2*n+2,n%3+2],
    stem:"בהופעה השנייה נמכרו @ כרטיסים. בהופעה הראשונה נמכרו # כרטיסים יותר מבשנייה, ובשלישית נמכרו פי שניים מבשנייה.|The second concert sold @ tickets. The first sold # more than the second. The third sold twice as many as the second.|На второй концерт продали @ билетов. На первый — на # больше, чем на второй, а на третий — вдвое больше, чем на второй.|بيع للحفل الثاني @ تذكرة. بيع للأول أكثر منه بمقدار # تذاكر، وللثالث ضعف عدد تذاكر الثاني.|Le deuxième concert a vendu @ billets. Le premier en a vendu # de plus que le deuxième, et le troisième deux fois autant que le deuxième.|На другий концерт продали @ квитків. На перший — на # більше, ніж на другий, а на третій — удвічі більше, ніж на другий.",
    tasks:[
      ['concert-all',(a,b)=>4*a+b,"כמה כרטיסים נמכרו בשלוש ההופעות יחד?|How many tickets were sold across all three concerts?|Сколько билетов продали на все три концерта?|كم تذكرة بيعت للحفلات الثلاث معًا؟|Combien de billets ont été vendus en tout ?|Скільки квитків продали на всі три концерти?"],
      ['concert-gap',(a,b)=>a-b,"בכמה כרטיסים עלתה ההופעה השלישית על הראשונה?|How many more tickets did the third concert sell than the first?|На сколько больше билетов продали на третий концерт, чем на первый?|بكم تذكرة تجاوز الحفل الثالث الأول؟|Combien de billets de plus a-t-on vendus pour le troisième que pour le premier ?|На скільки більше квитків продали на третій концерт, ніж на перший?"],
      ['concert-doubleBill',(a,b)=>3*a+b,"כמה כרטיסים נמכרו בהופעה הראשונה ובשלישית יחד?|How many tickets did the first and third concerts sell together?|Сколько билетов продали на первый и третий концерты вместе?|كم تذكرة بيعت للحفلين الأول والثالث معًا؟|Combien de billets ont été vendus pour le premier et le troisième réunis ?|Скільки квитків продали разом на перший і третій концерти?"],
    ]
  },
  'ו': {
    tracks:["word:c0","percent:c0","percent:c1"], values:n=>[20*n,(n%3+1)*2*n],
    stem:"בסקר השתתפו @ ילדים. # בחרו בשחייה, וכל השאר בחרו בכדורגל.|A poll had @ voters. Exactly # chose swimming and everyone else chose football.|В опросе участвовали @ детей. Плавание выбрали #, остальные — футбол.|شارك @ طفلًا في استطلاع. اختار # السباحة واختار الباقون كرة القدم.|Un sondage a réuni @ enfants. Parmi eux, # ont choisi la natation et les autres le football.|В опитуванні взяли участь @ дітей. Плавання обрали #, решта — футбол.",
    tasks:[
      ['poll-share',(a,b)=>100*b/a,"כמה אחוזים בחרו בשחייה?|What percentage chose swimming?|Сколько процентов выбрали плавание?|ما النسبة المئوية لمن اختاروا السباحة؟|Quel pourcentage a choisi la natation ?|Скільки відсотків обрали плавання?"],
      ['poll-other',(a,b)=>100*(a-b)/a,"כמה אחוזים בחרו בכדורגל?|What percentage chose football?|Сколько процентов выбрали футбол?|ما النسبة المئوية لمن اختاروا كرة القدم؟|Quel pourcentage a choisi le football ?|Скільки відсотків обрали футбол?"],
      ['poll-switch',(a,b)=>a/2-b,"כמה ילדים צריכים לעבור מכדורגל לשחייה כדי שמחצית מהילדים יבחרו בשחייה?|How many voters must switch from football to swimming for half to choose swimming?|Сколько детей должны сменить футбол на плавание, чтобы плавание выбрала половина?|كم طفلًا يجب أن يغيّر اختياره من كرة القدم إلى السباحة حتى يختار نصف الأطفال السباحة؟|Combien d’enfants doivent passer du football à la natation pour que la moitié choisisse la natation ?|Скільки дітей мають змінити футбол на плавання, щоб плавання обрала половина?"],
    ]
  },
  'ז': {
    tracks:["algebra:c0"], values:n=>[n+2,n%3+2],
    stem:"במשחק מחזור מקבלים @ נקודות על כל בקבוק ו־# נקודות על כל פחית.|A recycling game awards @ points per bottle and # points per can.|В игре за бутылку дают @ очков, за банку — #.|في لعبة تدوير تحصل على @ نقاط لكل زجاجة و# نقاط لكل علبة.|Un jeu de recyclage rapporte @ points par bouteille et # par canette.|У грі за пляшку дають @ очок, а за бляшанку — #.",
    tasks:[
      ['recycling-score',(a,b)=>3*a+2*b,"מה הניקוד עבור שלושה בקבוקים ושתי פחיות?|What is the score for three bottles and two cans?|Сколько очков дадут за три бутылки и две банки?|ما مجموع نقاط ثلاث زجاجات وعلبتين؟|Quel est le score pour trois bouteilles et deux canettes ?|Скільки очок дадуть за три пляшки і дві бляшанки?"],
      ['recycling-trade',(a,b)=>2*a-b,"החלפת פחית אחת בשני בקבוקים. בכמה נקודות גדל הניקוד?|Replace one can with two bottles. By how many points does the score increase?|Одну банку заменили двумя бутылками. На сколько очков вырос результат?|استبدلت علبة واحدة بزجاجتين. بكم نقطة زاد المجموع؟|Tu remplaces une canette par deux bouteilles. De combien de points le score augmente-t-il ?|Одну бляшанку замінили двома пляшками. На скільки очок зріс результат?"],
      ['recycling-pair',(a,b)=>a+b,"אוספים מספר שווה של בקבוקים ופחיות. בביטוי לניקוד הכולל, מה המקדם של מספר הזוגות?|Collect equal numbers of bottles and cans. In the expression for the total score, what is the coefficient of the number of pairs?|Бутылок и банок поровну. Каков коэффициент при числе пар в выражении для суммы очков?|جمعت أعدادًا متساوية من الزجاجات والعلب. ما معامل عدد الأزواج في عبارة مجموع النقاط؟|Tu as autant de bouteilles que de canettes. Quel est le coefficient du nombre de paires dans l’expression du score ?|Пляшок і бляшанок порівну. Який коефіцієнт при кількості пар у виразі для суми очок?"],
    ]
  },
};
// Worksheet models for the 2026–27 grade plans.
const gradeStorySets = {
  // miluli-a-1-1.pdf
  'א': {
    tracks:["word:v0","word:v1"],
    values:n=>[n,rnd(2,9)],
    stem:"בקן אחד @ ביצים ובקן אחר # ביצים.|One nest holds @ eggs and another holds #.|В одном гнезде яиц: @, в другом: #.|عدد البيض في العش الأول @ وفي الثاني #.|Nombre d’œufs dans le premier nid : @. Dans le second : #.|В одному гнізді яєць: @, у другому: #.",
    tasks:[
      ['nest-total',(a,b)=>a+b,"כמה ביצים יש בשני הקנים יחד?|How many eggs are in the two nests together?|Сколько всего яиц в двух гнёздах?|كم بيضة في العشين معًا؟|Combien y a-t-il d’œufs dans les deux nids en tout ?|Скільки всього яєць у двох гніздах?"],
      ['nest-hatch',(a,b)=>a+b-2,"מכל קן בקע אפרוח אחד. כמה ביצים עדיין לא בקעו?|One chick hatched in each nest. How many eggs are still unhatched?|В каждом гнезде вылупилось по птенцу. Сколько яиц осталось целыми?|فقس فرخ واحد في كل عش. كم بيضة لم تفقس بعد؟|Un poussin a éclos dans chaque nid. Combien d’œufs restent à éclore ?|У кожному гнізді вилупилося по пташеняті. Скільки яєць ще цілі?"],
      ['nest-ten',(a,b)=>10-a,"כמה ביצים חסרות בקן הראשון כדי שיהיו בו עשר?|How many more eggs would make ten in the first nest?|Сколько яиц не хватает до десяти в первом гнезде?|كم بيضة تنقص العش الأول ليصبح فيه عشر بيضات؟|Combien d’œufs manque-t-il au premier nid pour en avoir dix ?|Скільки яєць бракує до десяти в першому гнізді?"]
    ]
  },
  // miluli-comparison-2-1.pdf
  'ב': {
    tracks:["word:compareStory","word:c1"],
    values:n=>[2*n+20,rnd(11,20)],
    stem:"לקבוצה הכחולה @ נקודות ולקבוצה האדומה # נקודות.|Blue has @ points and Red has # points.|У синих @ очков, у красных # очков.|رصيد الفريق الأزرق @ نقطة ورصيد الأحمر # نقطة.|Les Bleus ont @ points et les Rouges en ont #.|У синіх @ очок, у червоних # очок.",
    tasks:[
      ['score-lead',(a,b)=>a-b,"בכמה נקודות מובילה הקבוצה הכחולה?|By how many points is Blue ahead?|На сколько очков синие впереди?|بكم نقطة يتقدّم الأزرق؟|De combien de points les Bleus mènent-ils ?|На скільки очок сині попереду?"],
      ['score-pass',(a,b)=>a-b+1,"רק האדומים צוברים נקודות. כמה הם צריכים כדי להוביל בנקודה אחת?|Only Red scores now. How many points does Red need to lead by one?|Теперь очки получают только красные. Сколько им нужно, чтобы повести на одно очко?|الأحمر وحده يسجّل الآن. كم نقطة يحتاج ليتقدّم بنقطة واحدة؟|Seuls les Rouges marquent maintenant. Combien de points leur faut-il pour mener d’un point ?|Тепер очки здобувають лише червоні. Скільки їм треба, щоб повести на одне очко?"],
      ['score-correction',(a,b)=>a-b-2,"נקודה אחת נרשמה לכחולים בטעות. מעבירים אותה לאדומים. מה ההפרש עכשיו?|One point was credited to Blue by mistake. Move it to Red. What is the gap now?|Одно очко по ошибке записали синим. Его передают красным. Какова теперь разница?|سُجّلت نقطة للأزرق بالخطأ فنُقلت إلى الأحمر. ما الفرق الآن؟|Un point attribué aux Bleus par erreur passe aux Rouges. Quel est le nouvel écart ?|Одне очко помилково записали синім. Його передають червоним. Яка тепер різниця?"]
    ]
  },
  // two-step-miluli-3.pdf
  'ג': {
    tracks:["word:c1","word:c2"],
    values:n=>[n+2,rnd(3,9)],
    stem:"באולם @ שורות ובהן # כיסאות בכל שורה.|A hall has @ rows of # seats each.|Рядов в зале: @. В каждом по # мест.|في القاعة @ صفوف، وفي كل صف # مقاعد.|La salle compte @ rangées de # sièges chacune.|Рядів у залі: @. У кожному по # місць.",
    tasks:[
      ['hall-aisle',(a,b)=>a*(b-1),"מוציאים כיסא מכל שורה כדי ליצור מעבר. כמה כיסאות נשארים?|Remove one seat from each row for an aisle. How many seats remain?|Из каждого ряда убрали по одному стулу для прохода. Сколько стульев осталось?|أُزيل مقعد من كل صف لفتح ممر. كم مقعدًا بقي؟|On enlève un siège par rangée pour créer un passage. Combien de sièges reste-t-il ?|З кожного ряду прибрали один стілець для проходу. Скільки стільців залишилося?"],
      ['hall-last',(a,b)=>(a-1)*b+2,"כל השורות מלאות מלבד האחרונה, שבה יושבים שני אנשים. כמה אנשים יושבים באולם?|Every row is full except the last, where two people sit. How many people are seated?|Все ряды полны, кроме последнего, где сидят двое. Сколько всего зрителей сидят в зале?|امتلأت كل الصفوف عدا الأخير الذي يجلس فيه شخصان. كم شخصًا يجلس في القاعة؟|Toutes les rangées sont pleines sauf la dernière, où deux personnes sont assises. Combien de personnes sont assises ?|Усі ряди повні, крім останнього, де сидять двоє. Скільки людей сидить у залі?"],
      ['hall-guests',(a,b)=>a*b-5,"חמישה כיסאות שמורים לצוות. לכמה אורחים יש מקום?|Five seats are reserved for staff. How many guests can sit down?|Пять мест оставили для сотрудников. Сколько гостей смогут сесть?|حُجزت خمسة مقاعد للطاقم. كم ضيفًا يمكنه الجلوس؟|Cinq sièges sont réservés au personnel. Combien d’invités peuvent s’asseoir ?|П’ять місць залишили для працівників. Скільки гостей зможуть сісти?"]
    ]
  },
  // rectangle-1-4.pdf
  'ד': {
    tracks:["area:v0"],
    values:n=>[n+2,rnd(3,10)],
    stem:"פסיפס מלבני מורכב מ־@ שורות של # אריחים ריבועיים זהים.|A rectangular mosaic has @ rows of # identical square tiles.|В прямоугольной мозаике @ рядов, в каждом по # одинаковых квадратных плиток.|تتكوّن فسيفساء مستطيلة من @ صفوف، في كل صف # بلاطات مربعة متطابقة.|Une mosaïque rectangulaire compte @ rangées de # carreaux carrés identiques.|У прямокутній мозаїці @ рядів, у кожному по # однакових квадратних плиток.",
    tasks:[
      ['mosaic-middle',(a,b)=>(a-2)*(b-2),"כמה אריחים אינם נוגעים בשפה החיצונית?|How many tiles do not touch the outer edge?|Сколько плиток не касаются внешнего края?|كم بلاطة لا تلامس الحافة الخارجية؟|Combien de carreaux ne touchent pas le bord extérieur ?|Скільки плиток не торкаються зовнішнього краю?"],
      ['mosaic-frame',(a,b)=>2*a+2*b-4,"צובעים את האריחים שבשפה החיצונית. כמה אריחים צובעים?|Paint the tiles touching the outer edge. How many tiles get painted?|Закрась все плитки вдоль внешнего края. Сколько плиток будет закрашено?|نلوّن البلاطات الملامسة للحافة الخارجية. كم بلاطة نلوّن؟|On peint les carreaux du bord extérieur. Combien en peint-on ?|Зафарбуй усі плитки вздовж зовнішнього краю. Скільки плиток зафарбовано?"],
      ['mosaic-notch',(a,b)=>a*b-4,"מסירים מפינה ריבוע של שני אריחים על שני אריחים. כמה אריחים נשארים?|Remove a two-by-two square of tiles from one corner. How many tiles remain?|Из угла убрали квадрат размером две плитки на две. Сколько плиток осталось?|نزيل من الزاوية مربعًا أبعاده بلاطتان في بلاطتين. كم بلاطة تبقى؟|On enlève dans un coin un carré de deux carreaux sur deux. Combien de carreaux reste-t-il ?|З кута прибрали квадрат розміром дві плитки на дві. Скільки плиток залишилося?"]
    ]
  },
  // average-properties.pdf
  'ה': {
    tracks:["data:average"],
    values:n=>[2*n+8,2*rnd(2,10)],
    stem:"מספר המבקרים ביום ראשון היה @ וביום שני #.|Visitor counts were @ on Sunday and # on Monday.|В воскресенье посетителей было @, а в понедельник #.|كان عدد الزوار يوم الأحد @ ويوم الاثنين #.|Il y a eu @ visiteurs dimanche et # lundi.|У неділю відвідувачів було @, а в понеділок #.",
    tasks:[
      ['visits-redistribute',(a,b)=>(a+b)/2,"מתקנים את הרישום ומעבירים שני מבקרים מיום ראשון ליום שני. מה הממוצע היומי המתוקן?|Two visitors recorded on Sunday belong on Monday. After correcting the counts, what is the daily mean?|Двух посетителей воскресенья надо записать на понедельник. Каково среднее за день после исправления?|نُقل زائران من سجل الأحد إلى سجل الاثنين لتصحيح خطأ. ما المتوسط اليومي بعد التصحيح؟|Deux visiteurs comptés dimanche doivent figurer lundi. Quelle est la moyenne quotidienne après correction ?|Двох відвідувачів неділі слід записати на понеділок. Яке середнє за день після виправлення?"],
      ['visits-next',(a,b)=>(a+b)/2,"כמה מבקרים צריכים לבוא ביום שלישי כדי שהממוצע לשלושת הימים יהיה זהה לממוצע של היומיים הראשונים?|How many Tuesday visitors would keep the three-day mean equal to the first two days’ mean?|Сколько посетителей должно прийти во вторник, чтобы среднее за три дня осталось таким же, как за первые два?|كم زائرًا يجب أن يأتي يوم الثلاثاء ليبقى متوسط الأيام الثلاثة مساويًا لمتوسط اليومين الأولين؟|Combien de visiteurs mardi garderaient la moyenne des trois jours égale à celle des deux premiers ?|Скільки відвідувачів має прийти у вівторок, щоб середнє за три дні залишилося таким, як за перші два?"],
      ['visits-extra',(a,b)=>(a+b+6)/2,"עוד שישה מבקרים הגיעו ביום שני. מה הממוצע החדש ליומיים?|Six more visitors arrive on Monday. What is the new two-day mean?|В понедельник пришли ещё шесть посетителей. Каково новое среднее за два дня?|وصل ستة زوار آخرين يوم الاثنين. ما متوسط اليومين الجديد؟|Six visiteurs de plus arrivent lundi. Quelle est la nouvelle moyenne sur deux jours ?|У понеділок прийшли ще шестеро відвідувачів. Яке нове середнє за два дні?"]
    ]
  },
  // percentage-miluli-6-1.pdf
  'ו': {
    tracks:["percent:c0","percent:c1"],
    values:n=>[100*n,5*rnd(2,10)],
    stem:"מחירו המקורי של אוהל הוא @ שקלים. החנות מציעה הנחה של #%.|A tent originally costs @ shekels. The shop offers #% off.|Палатка стоила @ шекелей. Магазин предлагает скидку #%.|السعر الأصلي للخيمة @ شيكل. يعرض المتجر خصمًا بنسبة #%.|Une tente coûte initialement @ shekels. Le magasin offre une remise de # %.|Намет коштував @ шекелів. Магазин пропонує знижку #%.",
    tasks:[
      ['tent-saved',(a,b)=>a*b/100,"כמה שקלים חוסכים בקנייה?|How many shekels do you save?|Какова экономия в шекелях?|كم شيكلًا توفّر عند الشراء؟|Combien de shekels économise-t-on ?|Скільки шекелів можна заощадити?"],
      ['tent-receipt',(a,b)=>a-a*b/100,"מה המחיר בשקלים אחרי ההנחה?|What price in shekels goes on the receipt?|Какую цену в шекелях укажут в чеке?|ما السعر بالشيكل بعد الخصم؟|Quel prix en shekels figure sur le ticket ?|Яку ціну в шекелях буде вказано в чеку?"],
      ['tent-delivery',(a,b)=>a*b/100-10,"משלוח עולה עשרה שקלים. בכמה שקלים המחיר לאחר ההנחה כולל המשלוח נמוך מהמחיר המקורי?|Delivery costs ten shekels. How many shekels below the original price is the discounted price with delivery?|Доставка стоит десять шекелей. На сколько шекелей цена со скидкой и доставкой ниже первоначальной?|التوصيل يكلف عشرة شواكل. بكم شيكل يقلّ السعر بعد الخصم مع التوصيل عن السعر الأصلي؟|La livraison coûte dix shekels. De combien de shekels le prix remisé avec livraison est-il inférieur au prix initial ?|Доставка коштує десять шекелів. На скільки шекелів ціна зі знижкою та доставкою нижча за початкову?"]
    ]
  },
  // Ministry Grade 7 plan, May: contextual linear equations
  'ז': {
    tracks:["equations:c2"],
    values:n=>{const price=rnd(2,10);return [n,price,n+price*rnd(2,12)];},
    stem:"מחיר כניסה לסדנה הוא @ שקלים ועוד # שקלים לכל אריח שמכינים.|A workshop charges @ shekels for entry plus # shekels for each tile made.|Вход в мастерскую стоит @ шекелей, а за каждую изготовленную плитку платят ещё # шекелей.|رسم دخول الورشة @ شيكل ويضاف # شيكل لكل بلاطة تصنعها.|L’entrée à un atelier coûte @ shekels, puis chaque carreau fabriqué coûte # shekels.|Вхід до майстерні коштує @ шекелів, а за кожну виготовлену плитку платять ще # шекелів.",
    tasks:[
      ['tile-invoice',(a,b,c)=>(c-a)/b,"החשבון היה $ שקלים. כמה אריחים הוכנו?|The bill was $ shekels. How many tiles were made?|Счёт составил $ шекелей. Сколько плиток изготовили?|بلغت الفاتورة $ شيكل. كم بلاطة صُنعت؟|La facture est de $ shekels. Combien de carreaux ont été fabriqués ?|Рахунок становив $ шекелів. Скільки плиток виготовили?"],
      ['tile-partners',(a,b,c)=>(c-a)/b-1,"שני חברים שילמו יחד $ שקלים, כולל דמי כניסה משותפים פעם אחת. אחד הכין אריח אחד. כמה הכין השני?|Two friends paid $ shekels together, including just one shared entry fee. One made one tile. How many did the other make?|Двое друзей заплатили вместе $ шекелей, включая одну общую плату за вход. Один сделал одну плитку. Сколько сделал другой?|دفع صديقان معًا $ شيكل بما في ذلك رسم دخول مشترك واحد. صنع الأول بلاطة واحدة. كم صنع الآخر؟|Deux amis paient ensemble $ shekels, avec un seul droit d’entrée partagé. L’un fabrique un carreau. Combien l’autre en fabrique-t-il ?|Двоє друзів разом заплатили $ шекелів, включно з однією спільною платою за вхід. Один зробив одну плитку. Скільки зробив інший?"],
      ['tile-free',(a,b,c)=>(c-a)/b+1,"האריח הראשון חינם ודמי הכניסה נשארים כרגיל. החשבון היה $ שקלים. כמה אריחים הוכנו?|The first tile is free and the entry fee still applies. The bill was $ shekels. How many tiles were made?|Первая плитка бесплатна, вход оплачивается как обычно. Счёт составил $ шекелей. Сколько плиток изготовили?|البلاطة الأولى مجانية ورسم الدخول كالمعتاد. بلغت الفاتورة $ شيكل. كم بلاطة صُنعت؟|Le premier carreau est gratuit et l’entrée reste payante. La facture est de $ shekels. Combien de carreaux ont été fabriqués ?|Перша плитка безкоштовна, за вхід платять як завжди. Рахунок становив $ шекелів. Скільки плиток виготовили?"]
    ]
  }
};
// Models follow the local grade worksheets and the Grade 7 coordinate-plane plan.
const appliedWorksheetSets = {
  // sequences-1-1.pdf
  'א': {
    tracks:["place:sequence"],
    values:n=>[n,rnd(1,2)],
    stem:"צפרדע עומדת על המספר @. כל קפיצה היא # צעדים קדימה.|A frog stands on number @. Each jump moves it forward # spaces.|Лягушка стоит на числе @. Длина прыжка вперёд: #.|يقف ضفدع عند العدد @. طول كل قفزة إلى الأمام # خانات.|Une grenouille est sur le nombre @. Chaque saut avance de # cases.|Жабка стоїть на числі @. Довжина стрибка вперед: #.",
    tasks:[
      ['frog-third',(a,b)=>a+3*b,"על איזה מספר תנחת אחרי שלוש קפיצות?|Which number will it land on after three jumps?|На какое число она попадёт после трёх прыжков?|عند أي عدد ستهبط بعد ثلاث قفزات؟|Sur quel nombre arrivera-t-elle après trois sauts ?|На яке число вона потрапить після трьох стрибків?"],
      ['frog-before',(a,b)=>a-b,"היא הגיעה למספר הזה בקפיצה אחת. על איזה מספר עמדה לפני הקפיצה?|It reached its current number in one jump. Which number was it on just before that jump?|Она попала на своё нынешнее число одним прыжком. На каком числе она стояла перед прыжком?|وصل إلى عدده الحالي بقفزة واحدة. عند أي عدد كان قبل القفزة؟|Elle est arrivée sur son nombre actuel en un saut. Sur quel nombre était-elle juste avant ?|Вона потрапила на своє теперішнє число одним стрибком. На якому числі вона стояла перед стрибком?"]
    ]
  },
  // data-2-2.pdf
  'ב': {
    tracks:["data:totalTable"],
    values:n=>[n+10,rnd(3,10)],
    stem:"בסקר כיתתי כל ילד הצביע פעם אחת. לציור @ קולות ולשירה # קולות.|In a class poll everyone voted once. Drawing got @ votes and singing got #.|В классе каждый голосовал один раз. За рисование: @, за пение: #.|صوّت كل طفل مرة واحدة. أصوات الرسم: @، وأصوات الغناء: #.|Chaque élève a voté une fois. Dessin : @ voix. Chant : # voix.|У класі кожен голосував один раз. За малювання: @, за спів: #.",
    tasks:[
      ['poll-pairs',(a,b)=>Math.floor((a+b)/2),"בדיאגרמה כל כוכב שלם מייצג שני קולות. כמה כוכבים שלמים אפשר לצייר לכל הקולות יחד? השאירו קול בודד בצד אם צריך.|Each whole star in a chart represents two votes. How many whole stars can show the combined votes? Leave a single vote aside if needed.|Одна целая звезда обозначает два голоса. Сколько целых звёзд получится из всех голосов? Непарный голос оставь отдельно.|تمثّل كل نجمة كاملة صوتين. كم نجمة كاملة ترسم لجميع الأصوات معًا؟ اترك الصوت المنفرد جانبًا إن لزم.|Une étoile entière représente deux voix. Combien d’étoiles entières peut-on tracer pour l’ensemble des voix ? Laisse de côté une voix isolée si nécessaire.|Одна ціла зірка позначає два голоси. Скільки цілих зірок вийде з усіх голосів? Непарний голос залиш окремо."],
      ['poll-transfer',(a,b)=>a-b-2,"קול אחד עובר מציור לשירה. בכמה קולות הציור מוביל עכשיו?|One vote moves from drawing to singing. By how many votes does drawing now lead?|Один голос перенесли от рисования к пению. На сколько голосов рисование теперь впереди?|انتقل صوت واحد من الرسم إلى الغناء. بكم صوت يتقدّم الرسم الآن؟|Une voix passe du dessin au chant. De combien de voix le dessin est-il maintenant en tête ?|Один голос перенесли від малювання до співу. На скільки голосів малювання тепер попереду?"]
    ]
  },
  // distributive-3.pdf
  'ג': {
    tracks:["mul:distribute"],
    values:n=>[n,rnd(2,7)],
    stem:"על כל אחד מ־@ מגשים יש # חרוזים כחולים ושלושה חרוזים לבנים.|Each of @ trays holds # blue beads and three white beads.|Лотков: @. В каждом синих бусин: #, а белых три.|عدد الصواني @. في كل صينية # خرزات زرقاء وثلاث خرزات بيضاء.|Il y a @ plateaux. Chacun contient # perles bleues et trois blanches.|Лотків: @. У кожному синіх намистин: #, а білих три.",
    tasks:[
      ['tray-combine',(a,b)=>a*(b+3),"כמה חרוזים יש בסך הכול בשני הצבעים?|How many beads of both colours are on all the trays?|Сколько всего бусин обоих цветов на всех лотках?|كم خرزة من اللونين على الصواني كلها؟|Combien de perles des deux couleurs y a-t-il en tout ?|Скільки всього намистин обох кольорів на всіх лотках?"],
      ['tray-repack',(a,b)=>a*(b+2),"מוציאים חרוז לבן אחד מכל מגש. כמה חרוזים נשארים בכל המגשים יחד?|Remove one white bead from every tray. How many beads remain across all trays?|С каждого лотка сняли одну белую бусину. Сколько всего бусин осталось?|أزل خرزة بيضاء واحدة من كل صينية. كم خرزة تبقى على الصواني كلها؟|On retire une perle blanche de chaque plateau. Combien de perles reste-t-il en tout ?|З кожного лотка зняли одну білу намистину. Скільки всього намистин залишилося?"]
    ]
  },
  // miluli-fractions-1-4.pdf
  'ד': {
    tracks:["fractions:wholeTimes","word:c2"],
    values:n=>{const groups=rnd(3,9);return [n*groups,groups];},
    stem:"מחלקים @ שתילים שווה בשווה בין # ערוגות.|Share @ seedlings equally among # garden beds.|Рассаду распределили поровну. Всего растений: @. Грядок: #.|وُزّعت @ شتلة بالتساوي على # أحواض.|On partage @ plants à parts égales entre # plates-bandes.|Розсаду розподілили порівну. Усього рослин: @. Грядок: #.",
    tasks:[
      ['beds-two',(a,b)=>2*a/b,"כמה שתילים יש בשתי ערוגות יחד?|How many seedlings are in two beds together?|Сколько растений на двух грядках вместе?|كم شتلة في حوضين معًا؟|Combien de plants y a-t-il dans deux plates-bandes réunies ?|Скільки рослин на двох грядках разом?"],
      ['beds-remaining',(a,b)=>a-a/b,"השקו ערוגה אחת בלבד. כמה שתילים עדיין צריך להשקות?|Only one bed has been watered. How many seedlings still need water?|Полили только одну грядку. Сколько растений ещё надо полить?|سُقي حوض واحد فقط. كم شتلة ما زالت بحاجة إلى الري؟|Une seule plate-bande a été arrosée. Combien de plants reste-t-il à arroser ?|Полили лише одну грядку. Скільки рослин ще треба полити?"]
    ]
  },
  // perimeter-area-5.pdf
  'ה': {
    tracks:["area:perimeter"],
    values:n=>[n+2,rnd(3,10)],
    stem:"שני מלבנים זהים שאורכי צלעותיהם @ ס״מ ו־# ס״מ מוצמדים לאורך צלע שלמה שאורכה # ס״מ.|Two identical rectangles measure @ cm by # cm. They are joined along a whole side of length # cm.|Два одинаковых прямоугольника размером @ см на # см соединяют вдоль целой стороны длиной # см.|مستطيلان متطابقان أبعادهما @ سم و# سم. نصل بينهما على امتداد ضلع كامل طوله # سم.|Deux rectangles identiques de @ cm sur # cm sont accolés le long d’un côté entier de # cm.|Два однакові прямокутники розміром @ см на # см з’єднують уздовж цілої сторони завдовжки # см.",
    tasks:[
      ['joined-outline',(a,b)=>4*a+2*b,"מה היקף הצורה החדשה בסנטימטרים?|What is the outside perimeter in centimetres?|Каков внешний периметр в сантиметрах?|ما المحيط الخارجي بالسنتيمترات؟|Quel est le périmètre extérieur en centimètres ?|Який зовнішній периметр у сантиметрах?"],
      ['joined-saving',(a,b)=>2*b,"בכמה סנטימטרים קטן ההיקף החיצוני מסכום ההיקפים של שני המלבנים הנפרדים?|How many centimetres shorter is the outside perimeter than the sum of the two separate perimeters?|На сколько сантиметров внешний периметр меньше суммы двух отдельных периметров?|بكم سنتيمتر يقلّ المحيط الخارجي عن مجموع محيطي المستطيلين المنفصلين؟|De combien de centimètres le périmètre extérieur est-il inférieur à la somme des deux périmètres séparés ?|На скільки сантиметрів зовнішній периметр менший за суму двох окремих периметрів?"]
    ]
  },
  // box-volume.pdf
  'ו': {
    tracks:["volume:c0"],
    values:n=>[n,rnd(3,12),rnd(2,8)],
    stem:"בתיבה יש @ שכבות זהות של קוביות יחידה. בכל שכבה # שורות ובכל שורה $ קוביות.|A box holds @ identical layers of unit cubes. Each layer has # rows of $ cubes.|В коробке @ одинаковых слоёв единичных кубиков. Рядов в слое: #. Кубиков в ряду: $.|في صندوق @ طبقات متطابقة من مكعبات الوحدة. في كل طبقة # صفوف وفي كل صف $ مكعبات.|Une boîte contient @ couches identiques de cubes unités. Chaque couche a # rangées de $ cubes.|У коробці @ однакових шарів одиничних кубиків. Рядів у шарі: #. Кубиків у ряду: $.",
    tasks:[
      ['box-remove',(a,b,c)=>(a-1)*b*c,"מסירים את השכבה העליונה. כמה קוביות נשארות?|Remove the top layer. How many cubes remain?|Сняли верхний слой. Сколько кубиков осталось?|نزيل الطبقة العليا. كم مكعبًا يبقى؟|On retire la couche du dessus. Combien de cubes reste-t-il ?|Зняли верхній шар. Скільки кубиків залишилося?"],
      ['box-deepen',(a,b,c)=>a*b,"מאריכים כל שורה בקובייה אחת בכל השכבות. כמה קוביות צריך להוסיף בסך הכול?|Extend every row in every layer by one cube. How many cubes must be added altogether?|Каждый ряд в каждом слое удлинили на один кубик. Сколько всего кубиков добавили?|نضيف مكعبًا واحدًا إلى كل صف في كل طبقة. كم مكعبًا نضيف إجمالًا؟|On prolonge chaque rangée de chaque couche d’un cube. Combien faut-il ajouter de cubes au total ?|Кожен ряд у кожному шарі подовжили на один кубик. Скільки всього кубиків додали?"]
    ]
  },
  // Ministry Grade 7 coordinate-plane plan
  'ז': {
    tracks:["coordinates:c1","coordinates:c2"],
    values:n=>[n,rnd(2,12)],
    stem:"רובוט נמצא @ יחידות משמאל לציר האנכי ו־# יחידות מעל הציר האופקי.|A robot is @ units left of the vertical axis and # units above the horizontal axis.|Робот находится на @ ед. левее вертикальной оси и на # ед. выше горизонтальной.|يقع روبوت على بُعد @ وحدات يسار المحور الرأسي و# وحدات فوق المحور الأفقي.|Un robot se trouve à @ unités à gauche de l’axe vertical et à # unités au-dessus de l’axe horizontal.|Робот перебуває на @ од. ліворуч від вертикальної осі та на # од. вище горизонтальної.",
    tasks:[
      ['robot-mirror',(a,b)=>a,"משקפים את מיקומו ביחס לציר האנכי. מהו שיעור ה־x של דמותו?|Reflect its position across the vertical axis. What is the new x-coordinate?|Отрази положение робота относительно вертикальной оси. Чему равна новая координата x?|اعكس موقعه حول المحور الرأسي. ما الإحداثي السيني الجديد؟|On réfléchit sa position par rapport à l’axe vertical. Quelle est la nouvelle abscisse ?|Відобрази положення робота симетрично відносно вертикальної осі. Чому дорівнює нова координата x?"],
      ['robot-return',(a,b)=>a+b,"הוא מגיע לראשית הצירים במסלול הקצר ביותר לאורך קווי הרשת בלבד. כמה יחידות עבר?|It takes a shortest route to the origin using only horizontal and vertical grid lines. How many units does it travel?|Робот идёт к началу координат кратчайшим путём только по линиям сетки. Сколько единиц он пройдёт?|يسلك أقصر طريق إلى نقطة الأصل على خطوط الشبكة الأفقية والرأسية فقط. ما طول الطريق بالوحدات؟|Il rejoint l’origine par le plus court chemin en suivant uniquement les lignes du quadrillage. Combien d’unités parcourt-il ?|Робот іде до початку координат найкоротшим шляхом лише по лініях сітки. Скільки одиниць він пройде?"]
    ]
  }
};
function situationQuestion(grade,cat,diff,set){
  const [a,b,c]=set.values(rnd(2,grade==='א'?6:9));
  const [id,solve,copy]=pick(set.tasks);
  const endings=copy.split('|');
  const texts=set.stem.split('|').map((stem,i)=>{
    const text=(stem+' '+endings[i]).replaceAll('@',a).replaceAll('#',b).replaceAll('$',c);
    return i===2||i===5?inflectStoryCounts(text,i===2?'ru':'uk'):text;
  });
  return {type:'num',grade,cat,diff,dir:'auto',text:texts[0],localized:texts.slice(1,4),
    extraLocalizations:{fr:texts[4],uk:texts[5]},answer:solve(a,b,c),pts:ptsForQ(cat,diff),
    hint:{type:'text',msg:variantHint[0]},variantKey:'story:'+id};
}
// Number-chart steps, place-value decompositions, fraction equivalences and
// calculation chains follow the corresponding worksheet tracks.
const worksheetChains = {
  'place:sequence':(a,b)=>[[a+6,a+4,a+2,"▲"].join(" , "),a],
  'place:board20':(a,b)=>[`${a} + 10 = ▲`,a+10],
  'place:board50':(a,b)=>[`${a+30} − 10 − 10 = ▲`,a+10],
  'place:board100':(a,b)=>[`${a+70} − 10 + 1 = ▲`,a+61],
  'place:digit':(a,b)=>[`${a*100+b*10+a} = ${a} × 100 + ▲ × 10 + ${a}`,b],
  'add:hundreds':(a,b)=>[`${a*100} + 100 + 100 = ▲`,a*100+200],
  'sub:hundreds':(a,b)=>[`${(a+2)*100} − 100 − 100 = ▲`,a*100],
  'mul:distribute':(a,b)=>[`${a} × 19 = ${a} × 20 − ▲`,a],
  'mul:shift':(a,b)=>[`${a} × 10 × 10 = ▲`,a*100],
  'div:remainder':(a,b)=>[`${b*(a+1)-1} = ${a} × ${b} + ▲`,b-1],
  'order:power':(a,b)=>[`${a}² + ${a}² = ▲`,2*a*a],
  'fractions:common':(a,b)=>[`1/${a} = ▲/${a*b}`,b],
  'fractions:fractionSum':(a,b)=>[`1/${a} + ${b}/${a} + 1/${a} = ▲/${a}`,b+2],
  'fractions:fractionDifference':(a,b)=>[`1 − 1/${a} = ▲/${a}`,a-1],
  'fractions:wholeTimes':(a,b)=>[`${a*b} × 1/${b} + 1 = ▲`,a+1],
  'fractions:fractionProduct':(a,b)=>[`1/${a} × ${a}/${a+1} = 1/▲`,a+1],
  'fractions:fractionDivision':(a,b)=>[`${a}/${b} ÷ ${a} = 1/▲`,b],
  'decimals:tenths':(a,b)=>[`${a} + ${b}/10 + 1/10 = ▲`,a+(b+1)/10],
  'decimals:decimalColumn':(a,b)=>[`${a}.25 + ${b}.75 + 0.5 = ▲`,a+b+1.5],
  'decimals:decimalSub':(a,b)=>[`${a+b}.5 − ${b}.75 = ▲`,a-.25],
  'decimals:decimalProduct':(a,b)=>[`${a}.5 × 2 × 10 = ▲`,20*a+10],
  'decimals:decimalDivide':(a,b)=>[`${a*2}.4 ÷ 2 = ▲`,a+.2],
  'unknown:mixed':(a,b)=>[`${a} + ${b-1}/${b} = ▲/${b}`,a*b+b-1],
  'unknown:wholeFromPart':(a,b)=>[`▲ × 3/4 = ${3*a}`,4*a],
  'percent:percentTable':(a,b)=>[`50% × ${10*a} + 10% × ${10*a} = ▲`,6*a],
  'ratio:recipe':(a,b)=>[`2 : 5 = ${2*a} : ▲`,5*a],
  'equations:c0':(a,b)=>[`x − ${a} = ${b} − ${a+1}`,b-1],
  'equations:c1':(a,b)=>[`${b}(x + ${a}) = ${b*(a+b)}`,b],
  'equations:c2':(a,b)=>[`${a+1}x + ${b} = ${a}x + ${2*b+1}`,b+1],
  'powers:c2':(a,b)=>[`(−${a})² − (${b} − ${b-1})² = ?`,a*a-1],
};
function chainQuestion(grade,cat,diff,key,build){
  const [expression,answer]=build(rnd(2,7),rnd(2,6));
  const instructions=grade==='ז' && cat==='equations'
    ? ['מצאו את x.','Find x.','Найди x.','أوجد x.','Trouve x.','Знайди x.']
    :grade==='ז'?['חשבו.','Calculate.','Вычисли.','احسب.','Calcule.','Обчисли.']:variantInstructions.missing;
  const texts=instructions.map(s=>s+'\n⁦'+expression+'⁩');
  return {type:'num',grade,cat,diff,text:texts[0],localized:texts.slice(1,4),
    extraLocalizations:{fr:texts[4],uk:texts[5]},answer,variantKey:'chain:'+cat+':'+key,
    pts:ptsForQ(cat,diff),hint:{type:'text',msg:variantHint[0]}};
}
// Asking "which question's answer is 2?" about two sets of numbered
// diagrams makes the pupil compare option labels instead of doing maths.
const directWorksheetSkills=new Set([
  'sign','makeNumber','largest','even','compareEstimate','compareFractions','fractionBenchmark',
  'triangleType','pairLines','classifyAngle','rightAngles','transform','congruent','height'
]);
// These exercises used to vary the numbers at a fixed distance or ratio.
// Vary the quantity the child has to find. Use whole percentages and minutes.
function variedWorksheet(grade,cat,diff,key){
  const id=grade+':'+cat+':'+key;
  const make=(prompt,value,givens,props)=>({
    ...task(prompt,value,givens,props),cat,grade,diff,pts:ptsForQ(cat,diff),
    variantKey:'variation:'+id,hint:{type:'text',msg:variantHint[0]}
  });
  switch(id){
    case 'ב:fractions_half:shaded':{
      const den=pick([2,4]),rows=pick([2,3]),painted=rnd(0,den-1);
      const visual=worksheetGrid(den,rows,()=>'', '',(r,c)=>c===painted);
      return make('איזה חלק מהמלבן צבוע?|What fraction of the rectangle is shaded?|Какая часть прямоугольника закрашена?|ما الكسر الذي يمثّل الجزء الملوّن من المستطيل؟|Quelle fraction du rectangle est coloriée ?|Яку частину прямокутника зафарбовано?',1/den,[],{visual,fraction:[1,den],choices:[0.5,0.25],unitChoices:true});
    }
    case 'ב:fractions_half:shadeCells':{
      const den=pick([2,4]),groups=rnd(1,3);
      return make(worksheetPrompts.shadeCells,groups,['1/'+den],{visual:{kind:'shadeCells',cells:den*groups,columns:den}});
    }
    case 'א:measurement:c1':{
      const short=rnd(2,9),gap=rnd(1,10);
      return make('אורך הסרט הצהוב # ס״מ ואורך הסרט הירוק @ ס״מ. בכמה ס״מ הסרט הצהוב ארוך יותר?|A yellow ribbon is # cm long. A green ribbon is @ cm long. How many centimetres longer is the yellow ribbon?|Длина жёлтой ленты # см, а зелёной @ см. На сколько сантиметров жёлтая лента длиннее?|طول الشريط الأصفر # سم وطول الشريط الأخضر @ سم. بكم سنتيمترًا يزيد طول الشريط الأصفر؟|Un ruban jaune mesure # cm et un ruban vert @ cm. De combien de centimètres le ruban jaune est-il plus long ?|Довжина жовтої стрічки # см, а зеленої @ см. На скільки сантиметрів жовта стрічка довша?',gap,[short+gap,short]);
    }
    case 'ב:measurement:c2':{
      const h=rnd(9,16),mins=pick([15,30,45]);
      return make('ההצגה התחילה בשעה # והסתיימה בשעה @. כמה דקות נמשכה ההצגה?|A show started at # and ended at @. How many minutes did it last?|Спектакль начался в # и закончился в @. Сколько минут он длился?|بدأ العرض الساعة # وانتهى الساعة @. كم دقيقة استمرّ؟|Le spectacle a commencé à # et a fini à @. Combien de minutes a-t-il duré ?|Вистава почалася о # і закінчилася о @. Скільки хвилин вона тривала?',60-mins,[h+':'+mins,(h+1)+':00']);
    }
    case 'ג:place:c1':{
      const thousands=1000*rnd(1,9),hundreds=100*rnd(1,9),tens=10*rnd(1,9);
      return make(variantInstructions.missing.join('|'),hundreds,[],{expression:(thousands+hundreds+tens)+' = '+thousands+' + ▲ + '+tens});
    }
    case 'ד:word:c1':{
      const tray=pick([6,8,10,12]),left=rnd(1,tray-1);
      return make('יש # כריכים. בכל מגש מלא יש @ כריכים. כמה כריכים יישארו אחרי שממלאים כמה שיותר מגשים?|There are # sandwiches. Each full tray holds @ sandwiches. How many sandwiches are left after filling as many trays as possible?|Есть # бутербродов. На каждом полном подносе @ бутербродов. Сколько бутербродов останется, если заполнить как можно больше подносов?|لدينا # شطيرة. تتّسع كل صينية لـ @ شطائر. كم شطيرة تبقى بعد ملء أكبر عدد ممكن من الصواني؟|On a # sandwichs. Un plateau plein contient @ sandwichs. Combien en reste-t-il après avoir rempli le plus de plateaux possible ?|Є # бутербродів. На повній таці @ бутербродів. Скільки бутербродів залишиться, якщо заповнити якомога більше таць?',left,[tray*rnd(3,12)+left,tray]);
    }
    case 'ה:percent:c2':{
      const d=pick([4,5,10]),n=rnd(1,d-1);
      return make('הדביקו # מהמדבקות באלבום. איזה אחוז מהמדבקות נותר להדביק?|A child has put # of the stickers in an album. What percentage of the stickers is left to put in?|В альбом вклеили # всех наклеек. Сколько процентов осталось вклеить?|أُلصق # من الملصقات في الألبوم. ما النسبة المئوية المتبقية؟|On a collé # des autocollants dans un album. Quel pourcentage reste-t-il à coller ?|В альбом вклеїли # всіх наліпок. Скільки відсотків залишилося вклеїти?',100-100*n/d,[n+'/'+d]);
    }
    case 'ז:graphs:c1':{
      const start=rnd(3,9),rise=rnd(3,10),drop=rnd(1,start+rise-1);
      const q=curriculumQuestion(grade,cat,diff,start);
      q.visual.values=[start,start+rise,start+rise-drop];
      q.answer=drop;
      return q;
    }
    case 'ז:probability:c0':{
      const shots=pick([10,20,25,50]),hits=rnd(2,shots-1);
      return make('מתוך # זריקות לסל נקלעו @ סלים. מה אחוז הקליעות?|A player made @ out of # shots. What percentage of the shots went in?|Из # бросков @ попали в кольцо. Каков процент попаданий?|من أصل # رمية، دخلت الكرة السلّة @ مرّات. ما النسبة المئوية للرمْيات الناجحة؟|Sur # tirs, @ ont atteint le panier. Quel est le pourcentage de réussite ?|З # кидків @ влучили в кошик. Який відсоток влучань?',100*hits/shots,[shots,hits]);
    }
    case 'ז:probability:c1':{
      const band=rnd(4,16);
      return make('בסקר כל תלמיד בחר חוג אחד. # בחרו במוזיקה ו־@ בתיאטרון. בוחרים באקראי תלמיד מהסקר. מה ההסתברות באחוזים שבחר בתיאטרון?|Each student chose one club. # chose music and @ chose drama. What is the probability, as a percentage, that a randomly selected student chose drama?|Каждый ученик выбрал один кружок. Музыку выбрали #, а театр @. Какова вероятность в процентах, что случайно выбранный ученик выбрал театр?|اختار كل طالب ناديًا واحدًا. اختار # الموسيقى واختار @ المسرح. ما احتمال أن يكون طالب نختاره عشوائيًا قد اختار المسرح، بالنسبة المئوية؟|Chaque élève a choisi un club. # ont choisi la musique et @ le théâtre. Quelle est la probabilité en pourcentage qu’un élève pris au hasard ait choisi le théâtre ?|Кожен учень вибрав один гурток. Музику вибрали #, театр @. Яка ймовірність у відсотках, що випадково вибраний учень вибрав театр?',5*(20-band),[band,20-band]);
    }
    case 'ז:probability:c2':{
      const trips=pick([8,12,16,24,32]),total=trips<=16?20:40;
      return make('ב־# נסיעות האוטובוס הגיע בזמן ב־75％ מהמקרים. בכל @ הנסיעות הבאות הוא הגיע בזמן. מה אחוז הנסיעות שבהן הגיע בזמן מכלל הנסיעות?|A bus was on time for 75％ of # trips and for all @ trips after that. What percentage of all the trips were on time?|Автобус прибыл вовремя в 75％ из # поездок и во всех следующих @ поездках. Сколько процентов всех поездок завершилось вовремя?|وصلت الحافلة في الموعد في 75％ من # رحلة وفي جميع الرحلات الـ @ التالية. في أي نسبة مئوية من مجموع الرحلات وصلت في الموعد؟|Un bus est arrivé à l’heure pour 75％ de ses # trajets puis pour les @ trajets suivants. Quel pourcentage de tous les trajets était à l’heure ?|Автобус прибув вчасно у 75％ із # поїздок і в усіх наступних @ поїздках. У скількох відсотках усіх поїздок він прибув вчасно?',100-25*trips/total,[trips,total-trips]);
    }
  }
  if(cat==='probability' && /^v[012]$/.test(key)){
    const total=pick(key==='v0'?[5,10]:key==='v1'?[20,25]:[40,50]);
    const step=total===40?2:1,blue=step*rnd(1,total/step-1);
    const [prompts,,answer]=marbleProbability(blue,total-blue);
    return make(prompts.join('|'),answer,[]);
  }
  return null;
}

function expandSkillQuestion(grade,cat,diff,key,make,edition=7){
  if(edition>=9 && directWorksheetSkills.has(key))return make();
  const appliedSet=appliedWorksheetSets[grade];
  if(edition>=7 && appliedSet?.tracks.includes(cat+':'+key) && rnd(0,3)===0)
    return situationQuestion(grade,cat,diff,appliedSet);
  const storiesForGrade=gradeStorySets[grade];
  if(edition>=6 && storiesForGrade?.tracks.includes(cat+':'+key) && rnd(0,3)===0)
    return situationQuestion(grade,cat,diff,storiesForGrade);
  const chain=worksheetChains[cat+':'+key];
  if(edition>=5 && chain && rnd(0,3)===0)return chainQuestion(grade,cat,diff,key,chain);
  const set=situationSets[grade];
  if(edition>=5 && set?.tracks.includes(cat+':'+key) && rnd(0,3)===0)
    return situationQuestion(grade,cat,diff,set);
  if(edition>=4 && cat==='probability' && rnd(0,3)===0){
    const id=pick(['sameChance','extraCounters']);
    const makeChance=()=>localizedExercise(grade,cat,diff,id,worksheetSituations);
    return edition<10 && rnd(0,2)===0?worksheetPair(grade,cat,diff,makeChance):makeChance();
  }
  const topicKey=worksheetSituations[cat+':'+key]?cat+':'+key:key;
  if(edition>=4 && worksheetSituations[topicKey] && rnd(0,3)===0){
    const bank=edition>=10?currentSituations:worksheetSituations;
    return localizedExercise(grade,cat,diff,topicKey,bank,grade==='א'?rnd(2,3):rnd(2,9));
  }
  // Never nest stories, diagram labels, numerators or place-value tasks.
  const canCompare=edition<10 || key==='operation' || (cat==='order' && /^(v|c)\d$/.test(key));
  if(edition>=4 && canCompare && rnd(0,4)===0)return worksheetPair(grade,cat,diff,make,edition);
  if(edition>=3 && key==='operation' && rnd(0,4)===0)
    return operationStory(grade,cat,make());
  const track = grade==='ז' ? cat+':'+key : key;
  const subjectStories = {perimeter:'frames',recipe:'scale',wholeFromPart:'tank votes',wholeTimes:'seed',rate:'fill',wholeStory:'votes tank'};
  const more = ((cat==='word'||grade==='ז') && furtherTracks[grade]?.[track]) || subjectStories[key];
  if(edition>=3 && more && rnd(0,3)===0)
    return localizedExercise(grade,cat,diff,pick(more.split(' ')),furtherStories);
  const stories=cat==='word' && storyTracks[grade]?.[key];
  if(stories && rnd(0,2)!==0) return localizedExercise(grade,cat,diff,pick(stories.split(' ')));
  const challengeId=key==='count5'||key==='count10'?'count':key;
  if(worksheetChallenges[challengeId] && !(key==='clock' && grade==='ב') && rnd(0,3)===0){
    const n=challengeId==='count'?rnd(1,4):challengeId==='clock'?rnd(1,12):rnd(2,9);
    const task=localizedExercise(grade,cat,diff,challengeId,worksheetChallenges,n);
    if(challengeId==='clock') task.visual=worksheetClock(n,0);
    if(challengeId==='count') task.visual=worksheetGrid(5,1,(r,c)=>c<n?'●':'','');
    if(challengeId==='totalTable') task.visual=worksheetGrid(2,2,(r,c)=>r===0?c+1:(c===0?n:3*n),'');
    return task;
  }
  const appliedId=cat+':'+key;
  if(grade==='ז' && appliedSkills[appliedId] && rnd(0,2)===0)
    return localizedExercise(grade,cat,diff,appliedId,edition>=10?currentAppliedSkills:appliedSkills);
  if(grade==='ז' && appliedId==='graphs:c0' && rnd(0,2)===0){
    const start=rnd(1,5),step=rnd(2,5);
    const labels=['באיזו שעה הגיע הגרף לערך @?','At which hour did the graph reach @?','В какой час значение на графике достигло @?','في أي ساعة وصلت القيمة على الرسم إلى @؟','À quelle heure la valeur du graphique a-t-elle atteint @ ?','О котрій годині значення на графіку досягло @?'];
    const hour=rnd(1,4),values=Array.from({length:5},(_,i)=>start+i*step);
    const texts=labels.map(s=>s.replace('@',values[hour]));
    return {type:'num',grade,cat,diff,text:texts[0],localized:texts.slice(1,4),extraLocalizations:{fr:texts[4],uk:texts[5]},answer:hour,visual:{kind:'graph',values,xStart:0,axis:'y',unit:'°C'},variantKey:'graphs:read-hour',pts:ptsForQ(cat,diff),hint:{type:'text',msg:variantHint[0]}};
  }
  if(rnd(0,3)===0){
    const symbolic=symbolicWorksheet(grade,cat,diff,key);
    if(symbolic) return symbolic;
  }
  if(edition>=10){
    const varied=variedWorksheet(grade,cat,diff,key);
    if(varied)return varied;
  }
  const q=make();
  if(key==='operation' && rnd(0,3)===0){
    const other=make();
    const smaller=rnd(0,1)===1;
    const expressions=[q,other].map(item=>'⁦'+item.text.replace(/\s*=\s*\?$/,'')+'⁩');
    const instructions=smaller?compareCalculationCopy.small:compareCalculationCopy.large;
    const texts=instructions.map(s=>s+'\n'+expressions.join('     •     '));
    return {...q,text:texts[0],dir:'auto',localized:texts.slice(1,4),extraLocalizations:{fr:texts[4],uk:texts[5]},answer:Math[smaller?'min':'max'](q.answer,other.answer),variantKey:cat+(smaller?':lower-result':':higher-result')};
  }
  if((!canCompare && q.visual?.kind!=='shadeCells') || rnd(0,4)!==0 || !Number.isFinite(q.answer)) return q;
  if(q.visual?.kind==='shadeCells'){
    // The matching worksheet asks for both a shaded part and its complement.
    const rest=q.visual.cells-q.answer;
    const cells=worksheetGrid(q.visual.columns,q.visual.cells/q.visual.columns,()=>'', '',(r,c)=>r*q.visual.columns+c<q.answer);
    const labels=['כמה משבצות עדיין לא צבועות?','How many cells are still unshaded?','Сколько клеток ещё не закрашено?','كم مربّعًا بقي دون تلوين؟','Combien de cases restent à colorier ?','Скільки клітинок ще не зафарбовано?'];
    return {...q,visual:cells,answer:rest,text:labels[0],localized:labels.slice(1,4),extraLocalizations:{fr:labels[4],uk:labels[5]},variantKey:'shade:complement'};
  }
  return workedAnswerCheck({...q,grade});
}

// Source exercises include polygons, calendar-4, the volume sheets,
// ratio-6, average-properties, and mode-average-median.
const worksheetSituations = {
  sameChance:[n=>[[2*n+1,n],n+1],'בשקית @ חרוזים כחולים ו־# אדומים. כמה אדומים צריך להוסיף כדי שהסיכוי להוציא כל צבע יהיה שווה?|A bag holds @ blue beads and # red beads. How many red beads must you add to make both colours equally likely to be drawn?|В мешке @ синих бусин и # красных. Сколько красных добавить, чтобы шансы вытянуть каждый цвет сравнялись?|في كيس @ خرزات زرقاء و# حمراء. كم خرزة حمراء نضيف حتى يتساوى احتمال سحب كل لون؟|Un sac contient @ perles bleues et # rouges. Combien de rouges faut-il ajouter pour avoir autant de chances de tirer chaque couleur ?|У мішечку @ синіх намистин і # червоних. Скільки червоних додати, щоб шанси витягнути кожен колір зрівнялися?'],
  extraCounters:[n=>[[3*n,n],2*n],'על גלגל @ חלקים שווים. # מהם צהובים והשאר ירוקים. בכמה חלקים החץ יכול לעצור כדי לזכות בירוק?|A spinner has @ equal sections. Exactly # are yellow and the rest are green. How many sections give a green result?|У колеса @ равных секторов. Жёлтых — #, остальные зелёные. Сколько секторов дают зелёный результат?|في القرص @ أقسام متساوية. منها # صفراء والبقية خضراء. كم قسمًا يعطي نتيجة خضراء؟|Une roue a @ secteurs égaux. Il y en a # jaunes et les autres sont verts. Combien de secteurs donnent un résultat vert ?|Колесо має @ рівних секторів. Жовтих — #, решта зелені. Скільки секторів дають зелений результат?'],
  "corners": [n=>[[n],3*n], "לכל דגל צורת משולש. כמה קודקודים יש בסך הכול ב־@ דגלים נפרדים?|Each flag is a triangle. How many corners are there on @ separate flags altogether?|Каждый флажок треугольный. Сколько всего углов у @ отдельных флажков?|كل علم مثلث. كم رأسًا في @ أعلام منفصلة معًا؟|Chaque fanion est triangulaire. Combien de sommets ont @ fanions séparés en tout ?|Кожен прапорець трикутний. Скільки всього кутів у @ окремих прапорців?"],
  "calendar": [n=>[[n],n+14], "המפגש הראשון בחודש חל ביום @ בחודש. המפגשים מתקיימים פעם בשבוע. באיזה יום בחודש יהיה המפגש השלישי?|The first meeting is on day @ of the month. Meetings are weekly. On which day of the month is the third meeting?|Первая встреча проходит @ числа. Встречи бывают раз в неделю. Какого числа третья встреча?|اللقاء الأول يوم @ من الشهر. نلتقي كل أسبوع. في أي يوم من الشهر يكون اللقاء الثالث؟|La première réunion a lieu le @ du mois. On se réunit chaque semaine. À quelle date aura lieu la troisième réunion ?|Перша зустріч відбудеться @ числа. Зустрічі щотижня. Якого числа буде третя зустріч?"],
  "mass": [n=>[[n,1000-50*n],50*n], "קופסה עם חול שוקלת קילוגרם אחד. החול לבדו שוקל # גרם. כמה גרם שוקלת הקופסה הריקה?|A box of sand weighs one kilogram. The sand alone weighs # grams. How many grams does the empty box weigh?|Коробка с песком весит килограмм. Сам песок весит # граммов. Сколько граммов весит пустая коробка?|كتلة علبة الرمل كيلوغرام واحد. كتلة الرمل وحده # غرامًا. ما كتلة العلبة الفارغة بالغرام؟|Une boîte de sable pèse un kilogramme. Le sable seul pèse # grammes. Combien de grammes pèse la boîte vide ?|Коробка з піском важить кілограм. Сам пісок важить # грамів. Скільки грамів важить порожня коробка?"],
  "factor": [n=>[[2*n,2*n+2],2], "מהו המחלק המשותף הגדול ביותר של @ ושל #?|What is the greatest common factor of @ and #?|Чему равен наибольший общий делитель чисел @ и #?|ما أكبر قاسم مشترك للعددين @ و#؟|Quel est le plus grand diviseur commun de @ et # ?|Який найбільший спільний дільник чисел @ і #?"],
  "remainder": [n=>[[3*n+1],2], "יש @ מדבקות. כמה מדבקות צריך להוסיף כדי לחלק את כולן לשלושה ילדים שווה בשווה, בלי שארית? הוסיפו כמה שפחות.|You have @ stickers. What is the fewest you must add to share them equally among three children?|Есть @ наклеек. Сколько как минимум надо добавить, чтобы разделить их поровну между тремя детьми?|لديك @ ملصقًا. ما أقل عدد تضيفه لتوزيعها بالتساوي على ثلاثة أطفال؟|Tu as @ autocollants. Combien dois-tu en ajouter au minimum pour les partager entre trois enfants à parts égales ?|Є @ наліпок. Скільки щонайменше додати, щоб поділити їх порівну між трьома дітьми?"],
  "average": [n=>[[n+5,n+2],n+8], "הממוצע של שני מספרים הוא @. אחד מהם הוא #. מה המספר השני?|Two numbers have a mean of @. One is #. What is the other?|Среднее двух чисел равно @. Одно число равно #. Чему равно другое?|متوسط عددين هو @. أحدهما #. ما العدد الآخر؟|La moyenne de deux nombres est @. L’un est #. Quel est l’autre ?|Середнє двох чисел дорівнює @. Одне з них #. Чому дорівнює друге?"],
  "median": [n=>[[n+3,n+7],n+3], "שלושה רצים סיימו אחרי 2 דקות, # דקות ו־@ דקות. מה חציון הזמנים בדקות?|Three runners finished in 2, # and @ minutes. What is their median time in minutes?|Три бегуна финишировали за 2, # и @ минут. Чему равна медиана времени в минутах?|أنهى ثلاثة عدائين السباق في 2 و# و@ دقائق. ما وسيط الأزمنة بالدقائق؟|Trois coureurs ont mis 2, # et @ minutes. Quel est leur temps médian en minutes ?|Троє бігунів фінішували за 2, # і @ хвилин. Яка медіана часу у хвилинах?"],
  "ratio:recipe": [n=>[[n*5],2*n], "מערבבים שתי כוסות מיץ עם שלוש כוסות מים. כמה כוסות מיץ צריך להכנת @ כוסות משקה באותו יחס?|Mix two cups of juice with three cups of water. How many cups of juice make @ cups of drink in the same ratio?|Смешивают два стакана сока и три стакана воды. Сколько стаканов сока нужно для @ стаканов напитка в той же пропорции?|نخلط كوبين من العصير مع ثلاثة أكواب ماء. كم كوب عصير نحتاج لتحضير @ كوبًا بالنسبة نفسها؟|On mélange deux verres de jus et trois verres d’eau. Combien de verres de jus faut-il pour @ verres de boisson dans les mêmes proportions ?|Змішують дві склянки соку і три склянки води. Скільки склянок соку потрібно для @ склянок напою в тій самій пропорції?"],
  "equations:c2": [n=>[[n+2,3*n+2],n], "בקופה אחת @ שקלים ובשנייה # שקלים. כמה שקלים צריך להעביר מהשנייה לראשונה כדי שהסכומים יהיו שווים?|Two tills contain @ and # shekels. How many shekels must move from the second to the first to make the amounts equal?|В двух кассах @ и # шекелей. Сколько шекелей переложить из второй в первую, чтобы суммы сравнялись?|في صندوقين @ و# شواكل. كم شيكلًا ننقل من الثاني إلى الأول ليتساوى المبلغان؟|Deux caisses contiennent @ et # shekels. Combien faut-il transférer de la seconde à la première pour égaliser les sommes ?|У двох касах @ і # шекелів. Скільки перекласти з другої в першу, щоб суми зрівнялися?"],
  "volume:c0": [n=>[[n*12],n], "נפחה של תיבה @ סמ״ק. אורך הבסיס 4 ס״מ ורוחבו 3 ס״מ. מה גובה התיבה בס״מ?|A box has volume @ cm³. Its base measures 4 cm by 3 cm. What is its height in cm?|Объём коробки @ см³, основание имеет размеры 4 см на 3 см. Чему равна высота в см?|حجم صندوق @ سم³. أبعاد قاعدته 4 سم و3 سم. ما ارتفاعه بالسنتيمترات؟|Une boîte a un volume de @ cm³. Sa base mesure 4 cm sur 3 cm. Quelle est sa hauteur en cm ?|Об’єм коробки @ см³. Основа має розміри 4 см на 3 см. Яка висота в см?"],
};

const operationStories = {
  add: "במשחק צברת @ נקודות בסיבוב הראשון ו־# בשני. כמה נקודות צברת יחד?|You scored @ points in round one and # in round two. What is your total score?|Очки за первый раунд: @, за второй: #. Сколько очков всего?|سجّلت @ نقطة في الجولة الأولى و# في الثانية. ما مجموع نقاطك؟|Tu marques @ points puis # points. Quel est ton score total ?|Очки за перший раунд: @, за другий: #. Скільки очок разом?",
  sub: "צריך להגיע ל־@ נקודות. כבר צברת #. כמה נקודות עוד צריך?|Your target is @ points. You already have #. How many more do you need?|Цель — @ очков. Уже набрано #. Сколько ещё нужно?|هدفك @ نقطة. لديك #. كم نقطة أخرى تحتاج؟|Ton objectif est de @ points. Tu en as déjà #. Combien en manque-t-il ?|Мета — @ очок. Уже набрано #. Скільки ще потрібно?",
  mul: "במופע יש @ שורות ובכל שורה # כיסאות. לכמה צופים יש מקום?|A show has @ rows with # seats in each row. How many people can sit down?|В зале рядов: @. В каждом мест: #. Сколько зрителей поместится?|في القاعة @ صفوف، وفي كل صف # مقاعد. كم متفرجًا يمكنه الجلوس؟|La salle a @ rangées de # places. Combien de spectateurs peuvent s’asseoir ?|У залі рядів: @. У кожному місць: #. Скільки глядачів поміститься?",
  div: "מסדרים @ אריחים בשורות של # אריחים. כמה שורות יתקבלו?|Arrange @ tiles in rows of # tiles. How many rows can you make?|Разложи @ плиток рядами по #. Сколько получится рядов?|رتّب @ بلاطة في صفوف، في كل صف # بلاطات. كم صفًا يتكوّن؟|Dispose @ carreaux en rangées de #. Combien de rangées obtiens-tu ?|Виклади @ плиток рядами по #. Скільки вийде рядів?",
};
function operationStory(grade,cat,q){
  const [a,b]=q.text.match(/\d+/g);
  const texts=operationStories[cat].split('|').map(line=>line.replace('@',a).replace('#',b));
  return {...q,grade,text:texts[0],localized:texts.slice(1,4),extraLocalizations:{fr:texts[4],uk:texts[5]},dir:'auto',picture:arithmeticPictureData({...q,grade}),variantKey:cat+':story'};
}

// Grade 7 sources: Ministry of Education, Hatab/7.pdf (coordinates, functions,
// plane and solid geometry), and monthly worksheet 5, questions 2, 3 and 6
// (equations, missing signs, weighted scores). Keys identify the focused track.
const appliedSkills = {
  'negatives:c2':[n=>[[n],n+7],'החליפו כל עיגול בסימן חיבור או חיסור: ⁦@ ○ (−4) ○ 3⁩. מה התוצאה הגדולה ביותר שאפשר לקבל?|Replace each circle with a plus or minus: ⁦@ ○ (−4) ○ 3⁩. What is the greatest possible result?|Замени каждый кружок плюсом или минусом: ⁦@ ○ (−4) ○ 3⁩. Какой наибольший результат можно получить?|استبدل كل دائرة بعلامة جمع أو طرح: ⁦@ ○ (−4) ○ 3⁩. ما أكبر ناتج ممكن؟|Remplace chaque rond par un signe plus ou moins : ⁦@ ○ (−4) ○ 3⁩. Quel est le plus grand résultat possible ?|Заміни кожен кружечок плюсом або мінусом: ⁦@ ○ (−4) ○ 3⁩. Який найбільший результат можна отримати?'],
  'equations:c1':[n=>[[4*(n+2)],n],'ארבע שקיות זהות מכילות יחד @ גולות. בכל שקית שתי גולות אדומות והשאר כחולות. כמה גולות כחולות בשקית אחת?|Four identical bags hold @ marbles altogether. Each bag has two red marbles and the rest are blue. How many blue marbles are in one bag?|В четырёх одинаковых пакетах всего @ шариков. В каждом два красных, остальные синие. Сколько синих в одном пакете?|في أربعة أكياس متماثلة @ كرة في المجموع. في كل كيس كرتان حمراوان والباقي أزرق. كم كرة زرقاء في كيس واحد؟|Quatre sachets identiques contiennent @ billes en tout. Chacun contient deux billes rouges et les autres sont bleues. Combien de billes bleues y a-t-il dans un sachet ?|У чотирьох однакових пакетах разом @ кульок. У кожному дві червоні, решта сині. Скільки синіх в одному пакеті?'],
  'algebra:v0':[n=>[[n],3*n+8],'במשחק מקבלים שלוש נקודות לכל כוכב ושתי נקודות לכל מפתח. נאספו @ כוכבים וארבעה מפתחות. מה הניקוד?|A game awards three points per star and two per key. You collect @ stars and four keys. What is your score?|За звезду дают три очка, за ключ — два. Собрано звёзд: @, ключей: четыре. Сколько всего очков?|في لعبة تحصل على ثلاث نقاط لكل نجمة ونقطتين لكل مفتاح. جمعت @ نجوم وأربعة مفاتيح. ما مجموع نقاطك؟|Une étoile rapporte trois points et une clé deux points. Tu as @ étoiles et quatre clés. Quel est ton score ?|За зірку дають три очки, за ключ — два. Зібрано зірок: @, ключів: чотири. Скільки всього очок?'],
  'negatives:c0':[n=>[[n,3],n+3],'בלילה היו @ מעלות מתחת לאפס. בצהריים היו 3 מעלות מעל האפס. בכמה מעלות התחמם האוויר?|At night it was @ degrees below zero. At noon it was 3 degrees above zero. By how many degrees did it warm up?|Ночью было @ градусов ниже нуля, а днём 3 градуса выше нуля. На сколько градусов потеплело?|كانت الحرارة ليلًا @ درجات تحت الصفر وعند الظهر 3 درجات فوق الصفر. كم درجة ارتفعت؟|La nuit, il faisait @ degrés sous zéro. À midi, il faisait 3 degrés au-dessus de zéro. De combien de degrés la température a-t-elle augmenté ?|Уночі було @ градусів нижче нуля, а вдень 3 градуси вище нуля. На скільки градусів потепліло?'],
  'equations:c0':[n=>[[n+5],n],'הוספתי 5 למספר וקיבלתי @. מהו המספר?|I added 5 to a number and got @. What was the number?|К числу прибавили 5 и получили @. Что это за число?|أضفت 5 إلى عدد فحصلت على @. ما العدد؟|J’ajoute 5 à un nombre et j’obtiens @. Quel est ce nombre ?|До числа додали 5 й отримали @. Що це за число?'],
  'algebra:c0':[n=>[[n],4*n+2],'בכל שולחן ארבעה מקומות. מוסיפים שני כיסאות בקצה. הנוסחה היא ⁦4x + 2⁩. כמה מקומות יש כשמחברים @ שולחנות?|Each table seats four. Add two end chairs. The rule is ⁦4x + 2⁩. How many seats are there for @ tables?|За каждым столом четыре места, ещё два стула ставят по краям. Формула: ⁦4x + 2⁩. Сколько мест, если столов @?|لكل طاولة أربعة مقاعد، ونضيف كرسيين عند الطرفين. القاعدة ⁦4x + 2⁩. كم مقعدًا عند جمع @ طاولات؟|Chaque table offre quatre places. On ajoute deux chaises aux extrémités. La formule est ⁦4x + 2⁩. Combien de places pour @ tables ?|За кожним столом чотири місця, ще два стільці ставлять по краях. Формула: ⁦4x + 2⁩. Скільки місць, якщо столів @?'],
  'powers:c1':[n=>[[n*n],4*n],'פסיפס ריבועי מורכב מ־@ אריחי יחידה. מה היקפו ביחידות אורך?|A square mosaic contains @ unit tiles. What is its perimeter in units?|Квадратная мозаика состоит из @ единичных квадратов. Чему равен её периметр в единицах длины?|تتكون فسيفساء مربعة من @ مربّع وحدة. ما محيطها بوحدات الطول؟|Une mosaïque carrée contient @ carreaux de côté 1. Quel est son périmètre en unités de longueur ?|Квадратна мозаїка складається з @ одиничних квадратів. Який її периметр в одиницях довжини?'],
  'volume:c0':[n=>[[12*n],n],'תיבה בנפח @ סמ״ק. שטח הבסיס 12 סמ״ר. מה גובהה בס״מ?|A box has volume @ cm³ and base area 12 cm². What is its height in cm?|Объём коробки @ см³, площадь основания 12 см². Чему равна высота в см?|حجم صندوق @ سم³ ومساحة قاعدته 12 سم². ما ارتفاعه بالسنتيمترات؟|Une boîte a un volume de @ cm³ et une base de 12 cm². Quelle est sa hauteur en cm ?|Об’єм коробки @ см³, площа основи 12 см². Яка висота в см?'],
  'area:c0':[n=>[[3*n],n],'שטח דגל משולש @ סמ״ר. אורך הבסיס 6 ס״מ. מה גובה המשולש לבסיס הזה בס״מ?|A triangular flag has area @ cm² and base 6 cm. What is the height to this base in cm?|Площадь треугольного флага @ см², основание 6 см. Какова высота к этому основанию в см?|مساحة علم مثلث @ سم² وطول قاعدته 6 سم. ما ارتفاعه على هذه القاعدة بالسنتيمترات؟|Un drapeau triangulaire a une aire de @ cm² et une base de 6 cm. Quelle est la hauteur relative à cette base en cm ?|Площа трикутного прапорця @ см², основа 6 см. Яка висота до цієї основи в см?'],
  'probability:c0':[n=>[[10*n,3*n],70],'בסקר השתתפו @ ילדים. # בחרו בשחייה וכל היתר בריצה. איזה אחוז בחרו בריצה?|In a survey of @ children, # chose swimming. Everyone else chose running. What percentage chose running?|В опросе участвовало @ детей. Плавание выбрали #, остальные выбрали бег. Сколько процентов выбрали бег?|شارك @ طفلًا في استطلاع. اختار # منهم السباحة واختار الباقون الجري. ما النسبة المئوية لمن اختاروا الجري؟|Sur @ enfants, # ont choisi la natation et les autres la course. Quel pourcentage a choisi la course ?|В опитуванні взяли участь @ дітей. Плавання обрали #, решта обрали біг. Скільки відсотків обрали біг?'],
  'angles:c0':[n=>[[10*n,180-10*n],180-10*n],'מחוג מסתובב חצי סיבוב. הוא כבר עבר @ מעלות. כמה מעלות נשארו עד סוף חצי הסיבוב?|A pointer makes a half turn. It has already turned @ degrees. How many degrees are left?|Стрелка делает половину оборота. Она уже повернулась на @ градусов. Сколько градусов осталось?|يدور مؤشر نصف دورة. دار حتى الآن @ درجة. كم درجة بقيت ليكمل نصف الدورة؟|Une aiguille fait un demi-tour. Elle a déjà tourné de @ degrés. Combien de degrés lui reste-t-il à parcourir ?|Стрілка робить половину оберту. Вона вже повернулася на @ градусів. Скільки градусів залишилося?'],
  'coordinates:c2':[n=>[[n,n+4],4],'תחנה נמצאת בנקודה ⁦(@, −2)⁩ ותחנה שנייה בנקודה ⁦(#, −2)⁩. כמה יחידות מפרידות ביניהן?|Two stops are at ⁦(@, −2)⁩ and ⁦(#, −2)⁩. How many units apart are they?|Две остановки находятся в точках ⁦(@, −2)⁩ и ⁦(#, −2)⁩. Сколько единиц между ними?|تقع محطتان عند ⁦(@, −2)⁩ و⁦(#, −2)⁩. كم وحدة تفصل بينهما؟|Deux arrêts se trouvent en ⁦(@, −2)⁩ et ⁦(#, −2)⁩. Quelle distance les sépare en unités ?|Дві зупинки розташовані в точках ⁦(@, −2)⁩ і ⁦(#, −2)⁩. Скільки одиниць між ними?'],
  'transforms:c0':[n=>[[n],2*n],'שיקפו את הנקודה ⁦(@, 2)⁩ ביחס לציר y. מה המרחק בין הנקודה לתמונתה ביחידות רשת?|Reflect ⁦(@, 2)⁩ across the y-axis. How many grid units apart are the point and its image?|Точку ⁦(@, 2)⁩ отразили относительно оси y. Каково расстояние от точки до её образа в единицах сетки?|انعكست النقطة ⁦(@, 2)⁩ حول محور y. ما المسافة بين النقطة وصورتها بوحدات الشبكة؟|Construis le symétrique de ⁦(@, 2)⁩ par rapport à l’axe y. Quelle distance sépare les deux points en unités du quadrillage ?|Точку ⁦(@, 2)⁩ відобразили відносно осі y. Яка відстань між точкою та її образом в одиницях сітки?'],
  'pythagoras:c0':[n=>[[3*n,4*n],5*n],'מגרש מלבני ברוחב @ מטרים ובאורך # מטרים. כמה מטרים רץ מי שחוצה אותו מפינה לפינה בקו ישר?|A rectangular field is @ metres wide and # metres long. How many metres is a straight run between opposite corners?|Ширина прямоугольного поля @ метров, длина # метров. Сколько метров по прямой между противоположными углами?|عرض ملعب مستطيل @ أمتار وطوله # أمتار. كم مترًا يقطع عدّاء في خط مستقيم بين زاويتين متقابلتين؟|Un terrain rectangulaire mesure @ mètres sur # mètres. Combien de mètres parcourt-on en ligne droite entre deux coins opposés ?|Ширина прямокутного поля @ метрів, довжина # метрів. Скільки метрів по прямій між протилежними кутами?']
};
const compareCalculationCopy={
  small:['חשבו את שני התרגילים. כתבו את התוצאה הקטנה יותר. אם הן שוות, כתבו את התוצאה המשותפת.','Solve both. Enter the smaller result. If they are equal, enter that result.','Реши оба примера. Запиши меньший результат. Если они равны, запиши этот результат.','احسب الناتجين واكتب الأصغر. إذا تساويا فاكتب الناتج المشترك.','Calcule les deux résultats. Écris le plus petit. S’ils sont égaux, écris ce résultat.','Обчисли обидва вирази. Запиши менший результат. Якщо вони рівні, запиши цей результат.'],
  large:['חשבו את שני התרגילים. כתבו את התוצאה הגדולה יותר. אם הן שוות, כתבו את התוצאה המשותפת.','Solve both. Enter the larger result. If they are equal, enter that result.','Реши оба примера. Запиши больший результат. Если они равны, запиши этот результат.','احسب الناتجين واكتب الأكبر. إذا تساويا فاكتب الناتج المشترك.','Calcule les deux résultats. Écris le plus grand. S’ils sont égaux, écris ce résultat.','Обчисли обидва вирази. Запиши більший результат. Якщо вони рівні, запиши цей результат.']
};
const currentSituations={...worksheetSituations,
  factor:[n=>[[2*n,3*n],n],worksheetSituations.factor[1]],
  remainder:[n=>[[3*n+n%2+1],2-n%2],worksheetSituations.remainder[1]]
};
const currentAppliedSkills={...appliedSkills,
  'probability:c0':[n=>[[20,n],100-5*n],appliedSkills['probability:c0'][1]],
  'coordinates:c2':[n=>[[n,2*n+1],n+1],appliedSkills['coordinates:c2'][1]]
};
function expandedChoices(choices,grade,cat,edition){
  const original=choices.map(choice=>choice.make
    ? {...choice,make:()=>expandSkillQuestion(grade,cat,choice.diff,choice.key,choice.make,edition)}
    : choice);
  const deck = edition>=8 ? original.concat(labChoices(grade,cat,edition)) : original;
  // Preserve the selected skill even when its generator deals a different story.
  return deck.map((choice,index)=>choice.make ? {...choice,make:()=>{
    const q=choice.make();
    return q && {...q,skillKey:grade+':'+cat+':pick'+index};
  }} : choice);
}
// Short inverse and comparison tasks for worksheet tracks with a named skill.
// Source formats include 100table-1, clock-reading-beginners, rectangle-1-4,
// average-properties, recipe-writing1, column-6 and the unit-conversion sheets.
const worksheetChallenges={
  clock: [n=>[[n],n===12?1:n+1], 'על איזה מספר יצביע המחוג הקצר בעוד שעה?|What hour will the short hand point to one hour later?|Какой час покажет короткая стрелка через час?|إلى أي ساعة سيشير العقرب القصير بعد ساعة؟|Quelle heure indiquera la petite aiguille une heure plus tard ?|Котру годину покаже коротка стрілка через годину?'],
  average:[n=>[[n,n+4],n+6],'בשלוש קופסאות יש בממוצע # חרוזים. בראשונה @ ובשנייה שניים יותר מהממוצע. כמה חרוזים בשלישית?|Three boxes average # beads each. The first holds @. The second holds two more than the average. How many are in the third?|В трёх коробках в среднем по # бусин. В первой @, во второй на две больше среднего. Сколько в третьей?|متوسط عدد الخرزات في ثلاث علب هو #. في الأولى @ وفي الثانية خرزتان فوق المتوسط. كم خرزة في الثالثة؟|Trois boîtes contiennent en moyenne # perles chacune. La première en contient @, la deuxième deux de plus que la moyenne. Combien y en a-t-il dans la troisième ?|У трьох коробках у середньому по # намистин. У першій @, у другій на дві більше за середнє. Скільки в третій?'],
  recipe:[n=>[[n,3*n],2*n],'לכל שלושה תפוחים במתכון צריך שני אגסים. השתמשו ב־# תפוחים. כמה אגסים צריך?|A recipe uses two pears for every three apples. You use # apples. How many pears do you need?|По рецепту на каждые три яблока нужны две груши. Яблок взяли #. Сколько нужно груш?|لكل ثلاث تفاحات في الوصفة نحتاج إلى حبّتي إجاص. استخدمنا # تفاحة. كم حبّة إجاص نحتاج؟|Une recette demande deux poires pour trois pommes. On utilise # pommes. Combien faut-il de poires ?|За рецептом на кожні три яблука потрібно дві груші. Яблук узяли #. Скільки потрібно груш?'],
  perimeter:[n=>[[2*(n+3),3],n],'היקף מלבן הוא @ ס״מ. אורך אחת מצלעותיו 3 ס״מ. מה אורך הצלע הסמוכה בס״מ?|A rectangle has perimeter @ cm. One side is 3 cm. How long is the next side in cm?|Периметр прямоугольника @ см. Одна сторона 3 см. Какова длина соседней стороны в см?|محيط مستطيل @ سم. طول أحد أضلاعه 3 سم. ما طول الضلع المجاور بالسنتيمترات؟|Le périmètre d’un rectangle est de @ cm. Un côté mesure 3 cm. Quelle est la longueur du côté voisin en cm ?|Периметр прямокутника @ см. Одна сторона 3 см. Яка довжина сусідньої сторони в см?'],
  totalTable:[n=>[[n,3*n],2*n],'בטבלה מוצגים קולות לשני משחקים. כמה קולות חסרים למשחק הראשון כדי להשוות לשני?|The table shows votes for two games. How many more votes does game 1 need to tie game 2?|В таблице число голосов за две игры. Сколько голосов не хватает первой игре, чтобы догнать вторую?|يبين الجدول الأصوات للعبتين. كم صوتًا تحتاج اللعبة الأولى لتتعادل مع الثانية؟|Le tableau donne les votes pour deux jeux. Combien de voix manque-t-il au jeu 1 pour égaler le jeu 2 ?|У таблиці подано голоси за дві гри. Скільки голосів бракує першій грі, щоб зрівнятися з другою?'],
  calendar:[n=>[[7*n+3],n],'עד הטיול נשארו @ ימים. כמה שבועות שלמים יש בפרק הזמן הזה?|The trip is in @ days. How many full weeks fit in that time?|До поездки @ дней. Сколько полных недель в этом промежутке?|بقي @ يومًا حتى الرحلة. كم أسبوعًا كاملًا في هذه المدة؟|Le voyage est dans @ jours. Combien de semaines entières cela représente-t-il ?|До поїздки @ днів. Скільки повних тижнів у цьому проміжку?'],
  count:[n=>[[n],5-n],'כמה משבצות ריקות נשארו בשורה?|How many empty boxes are left in the row?|Сколько клеток в ряду осталось пустыми?|كم مربعًا فارغًا بقي في الصف؟|Combien de cases restent vides dans la rangée ?|Скільки порожніх клітинок залишилося в ряду?'],
  mass:[n=>[[n,100*n],900*n],'שק אורז שקל @ ק״ג. הוציאו ממנו # גרם. כמה גרם אורז נשארו?|A sack held @ kg of rice. You took out # g. How many grams of rice are left?|В мешке было @ кг риса. Из него взяли # г. Сколько граммов риса осталось?|كان في الكيس @ كغ من الأرز. أخذنا منه # غرامًا. كم غرامًا من الأرز بقي؟|Un sac contenait @ kg de riz. On en retire # g. Combien de grammes de riz reste-t-il ?|У мішку було @ кг рису. З нього взяли # г. Скільки грамів рису залишилося?'],
  time:[n=>[[n,60*n+15],60*n+15],'נסיעה נמשכת @ שעות ועוד רבע שעה. כמה דקות נמשכת הנסיעה?|A trip lasts @ hours and another quarter of an hour. How many minutes is that altogether?|Поездка длится @ часов и ещё четверть часа. Сколько это минут всего?|تستغرق الرحلة @ ساعات وربع ساعة أخرى. كم دقيقة تستغرق الرحلة؟|Un trajet dure @ heures et encore un quart d’heure. Combien de minutes dure-t-il en tout ?|Подорож триває @ годин і ще чверть години. Скільки це хвилин разом?'],
  capacity:[n=>[[n,1000*n],2*n],'כמה בקבוקים של חצי ליטר צריך כדי למלא מכל של @ ליטרים בדיוק?|How many half-litre bottles exactly fill a @-litre container?|Сколько полулитровых бутылок нужно, чтобы наполнить ёмкость объёмом @ литров?|كم زجاجة سعتها نصف لتر نحتاج لملء وعاء سعته @ لترات بالضبط؟|Combien de bouteilles d’un demi-litre faut-il pour remplir exactement un récipient de @ litres ?|Скільки півлітрових пляшок потрібно, щоб наповнити посудину об’ємом @ літрів?'],
  areaUnits:[n=>[[n],100*n],'אריח ריבועי שצלעו 10 ס״מ מכסה חלק מרצפה. כמה אריחים כאלה צריך כדי לכסות @ מ״ר בלי רווחים?|A square tile has side 10 cm. How many tiles cover @ m² with no gaps?|Сторона квадратной плитки 10 см. Сколько таких плиток покроют @ м² без зазоров?|طول ضلع بلاطة مربعة 10 سم. كم بلاطة نحتاج لتغطية @ م² دون فراغات؟|Un carreau carré a un côté de 10 cm. Combien en faut-il pour couvrir @ m² sans espaces ?|Сторона квадратної плитки 10 см. Скільки таких плиток укриють @ м² без проміжків?']
};

// Variations on the missing entries, number lines, equivalent fractions and
// decomposition exercises in the grade folders. All expressions are isolated LTR.
function symbolicWorksheet(grade,cat,diff,key){
  const a=rnd(2,8), b=rnd(2,6);
  let expression,answer,prompt='missing';
  switch(key){
    case 'time': expression='▲ min + 15 min = '+a+' h';answer=60*a-15;break;
    case 'capacity':expression='▲ mL + 250 mL = '+a+' L';answer=1000*a-250;break;
    case 'mass':expression='▲ g + 500 g = '+a+' kg';answer=1000*a-500;break;
    case 'areaUnits':expression='▲ cm² + 5000 cm² = '+a+' m²';answer=10000*a-5000;break;
    case 'tenths':expression=a+'.'+b+' = '+a+' + ▲/10';answer=b;break;
    case 'decimalProduct':expression='0.'+b+' × ▲ = '+(b*a/10).toFixed(1);answer=a;break;
    case 'decimalDivide':expression=(a*b/10).toFixed(1)+' ÷ ▲ = '+a;answer=b/10;break;
    case 'decimalSub':expression='▲ − '+b+'.25 = '+a+'.5';answer=a+b+.75;break;
    case 'decimalColumn':expression=a+'.75 + ▲ = '+(a+b)+'.25';answer=b-.5;break;
    case 'decimalSeq':expression=[a+'.50',a+'.45','▲',a+'.35'].join(', ');answer=a+.4;break;
    case 'factor':expression=(a*b)+' = ▲ × '+b;answer=a;break;
    case 'power':answer=rnd(2,4);expression=Array(answer).fill(a).join(' × ')+' = '+a+'^▲';break;
    case 'shift':answer=pick([10,100]);expression=a+' × ▲ = '+(answer*a);break;
    case 'distribute':expression=a+' × '+(10+b)+' = ▲ + '+a+' × '+b;answer=10*a;break;
    case 'quotient':expression='▲ ÷ '+b+' = '+(10+a);answer=b*(10+a);break;
    case 'remainder':expression=(a*b+1)+' = ▲ × '+b+' + 1';answer=a;break;
    case 'hundreds':{
      answer=100*rnd(1,9-a);
      const part=100*a,whole=part+answer;
      expression=cat==='add'?part+' + ▲ = '+whole:whole+' − ▲ = '+part;
      break;
    }
    case 'mixed':expression=(a*b+1)+'/'+b+' = ▲ + 1/'+b;answer=a;break;
    case 'reduce':expression=(2*a)+'/'+(2*(a+1))+' = '+a+'/▲';answer=a+1;break;
    case 'common':expression='1/'+a+' + 1/'+(b*a)+' = ▲/'+(b*a);answer=b+1;break;
    case 'fractionSum':expression='1/'+a+' + ▲/'+(2*a)+' = '+(b+2)+'/'+(2*a);answer=b;break;
    case 'fractionDifference':expression=(b+2)+'/'+(2*a)+' − ▲/'+(2*a)+' = 1/'+a;answer=b;break;
    case 'fractionProduct':expression='1/'+a+' × 1/'+b+' = 1/▲';answer=a*b;break;
    case 'fractionDivision':expression='1/'+a+' ÷ 1/'+(a*b)+' = ▲';answer=b;break;
    case 'wholeTimes':expression='▲ × 1/'+b+' = '+a;answer=a*b;break;
    case 'wholeFromPart':expression='1/'+b+' × ▲ = '+a;answer=a*b;break;
    case 'percentTable':expression='25% × ▲ = '+a;answer=4*a;break;
    case 'board20':case 'board50':case 'board100':{
      const limit=Number(key.slice(5)), start=rnd(1,limit-12);
      const visual=worksheetGrid(3,2,(r,c)=>r===1&&c===1?'▲':start+10*r+c,'');
      const labels=variantInstructions.missing;
      return {type:'num',grade,cat,diff,text:labels[0],localized:labels.slice(1,4),extraLocalizations:{fr:labels[4],uk:labels[5]},answer:start+11,visual,diagramUnknown:true,variantKey:'chart:'+key,pts:ptsForQ(cat,diff),hint:{type:'text',msg:variantHint[0]}};
    }
    case 'sequence':expression=[2*a+4,2*a+2,'▲',2*a-2].join(', ');answer=2*a;break;
    case 'largest':{
      const top=grade==='א'?20:grade==='ב'?100:9999;
      const start=rnd(1,top-3);
      expression=worksheetShuffle([start,start+1,start+2,start+3]).join('    •    ');answer=start;prompt='minimum';break;
    }
    default:return null;
  }
  const labels=variantInstructions[prompt].map(s=>s+'\n⁦'+expression+'⁩');
  return {type:'num',grade,cat,diff,text:labels[0],localized:labels.slice(1,4),extraLocalizations:{fr:labels[4],uk:labels[5]},answer,variantKey:'symbolic:'+key,pts:ptsForQ(cat,diff),hint:{type:'text',msg:variantHint[0]}};
}
