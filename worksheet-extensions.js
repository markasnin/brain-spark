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

function expandSkillQuestion(grade,cat,diff,key,make){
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
    return localizedExercise(grade,cat,diff,appliedId,appliedSkills);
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
  const q=make();
  if(key==='operation' && rnd(0,3)===0){
    const other=make();
    const smaller=rnd(0,1)===1;
    const expressions=[q,other].map(item=>'⁦'+item.text.replace(/\s*=\s*\?$/,'')+'⁩');
    const instructions=smaller?compareCalculationCopy.small:compareCalculationCopy.large;
    const texts=instructions.map(s=>s+'\n'+expressions.join('     •     '));
    return {...q,text:texts[0],dir:'auto',localized:texts.slice(1,4),extraLocalizations:{fr:texts[4],uk:texts[5]},answer:Math[smaller?'min':'max'](q.answer,other.answer),variantKey:cat+(smaller?':lower-result':':higher-result')};
  }
  if(rnd(0,4)!==0 || !Number.isFinite(q.answer)) return q;
  if(q.visual?.kind==='shadeCells'){
    // The matching worksheet asks for both a shaded part and its complement.
    const rest=q.visual.cells-q.answer;
    const cells=worksheetGrid(q.visual.columns,q.visual.cells/q.visual.columns,()=>'', '',(r,c)=>r*q.visual.columns+c<q.answer);
    const labels=['כמה משבצות עדיין לא צבועות?','How many cells are still unshaded?','Сколько клеток ещё не закрашено?','كم مربّعًا بقي دون تلوين؟','Combien de cases restent à colorier ?','Скільки клітинок ще не зафарбовано?'];
    return {...q,visual:cells,answer:rest,text:labels[0],localized:labels.slice(1,4),extraLocalizations:{fr:labels[4],uk:labels[5]},variantKey:'shade:complement'};
  }
  return workedAnswerCheck({...q,grade});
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
function expandedChoices(choices,grade,cat){
  return choices.map(choice=>choice.make
    ? {...choice,make:()=>expandSkillQuestion(grade,cat,choice.diff,choice.key,choice.make)}
    : choice);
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
