/* Поиск 0.2: разбор запроса в свободной форме, близкие варианты, подсказки */
const LOW=s=>s.toLowerCase().replace(/ё/g,'е');
const REAL=LOTS.filter(l=>l.c==='Недвижимость').map(l=>l.id),TRAN=LOTS.filter(l=>l.c==='Транспорт').map(l=>l.id);
LOTS.forEach(l=>{const a=(l.sp.find(x=>x[0]==='Площадь')||[])[1];if(a){const n=parseFloat(a.replace(/\s/g,'').replace(',','.'));l.ar=/га/.test(a)?n*1e4:n}const pk=(l.sp.find(x=>x[0]==='Пробег')||[])[1];if(pk)l.km=+pk.replace(/\D/g,'');l.free=/не найден|нет[,.]/i.test(l.enc)&&!l.real;l.hay=LOW([l.t,l.c,l.m,l.r,l.addr,l.src,l.org,l.enc,...l.sp.map(x=>x.join(' '))].join(' '))});
const PURP=[['Под склад',/под склад\S*|(?:для )?хранени\S*|хранить/,['store','hall']],['Под производство',/(?:под |для )?производств\S*|(?:под )?цех\S*|под завод/,['hall','store']],['Для стройки',/для стройк\S*|строительн\S* техник\S*|котлован\S*|копать/,['exc','crane']],['Коммерческая',/коммерческ\S*/,['office','voronezh','store','hall']],['Для бизнеса',/для бизнес\S*|(?:под )?магазин\S*|под кафе/,['office','voronezh','store']],['Жильё',/жиль\S*|для семьи|для жизни|пожить/,['flat','house','dusk']],['Для перевозок',/(?:для |под )?(?:грузо)?перевоз\S*|возить груз\S*/,['truck','bus']]];
const TYPE=[['Оборудование',/оборудован\S*|стан(?:ок|к)\S*|сборочн\S* лини\S*|конвейер\S*/,['line']],['Внедорожник',/внедорож\S*|кроссовер\S*|джип\S*/,['suv','vitara']],['Тягач',/тягач\S*|фур[аыуе]\S*|грузовик\S*|рефрижератор\S*|камаз\S*/,['truck']],['Автобус',/(?:микро)?автобус\S*|маршрутк\S*/,['bus']],['Экскаватор',/экскаватор\S*/,['exc','crane']],['Спецтехника',/спецтехник\S*|бульдозер\S*|погрузчик\S*|трактор\S*/,['exc','crane','promavto']],['Автомобиль',/автомобил\S*|авто(?![а-я])|машин[аыуе]\S*|легков\S*|седан\S*|тачк\S*/,['suv','superb','vitara']],['Гараж',/гараж\S*/,['garage']],['Квартира',/квартир\S*|двушк\S*|однушк\S*|студи[яю]\S*/,['flat']],['Дом',/(?<![а-я])дом(?:а|у|ик|ом|е)?(?![а-я])|коттедж\S*|дач[аиу]\S*|вилл\S*/,['house','dusk']],['Офис',/офис\S*/,['office']],['Склад',/склад\S*|ангар\S*/,['store']],['Здание',/здани\S*/,['hall','store']],['Помещение',/(?:нежил\S* )?помещени\S*/,['voronezh','office','store','hall']],['Земля',/земл\S*|земельн\S*|участ(?:ок|к)\S*|сельхоз\S*|ижс|(?<![а-я])поле(?![а-я])/,['land']],['Недвижимость',/недвижимост\S*/,REAL],['Транспорт',/транспорт\S*/,TRAN],['Права и концессии',/концесси\S*|водоснабж\S*|дебитор\S*|прав[ао] требован\S*/,['water']]];
const REGS=[['Москва и область',/(?:в |под )?москв\S*|подмосков\S*|московск\S*/,/Моск/],['Екатеринбург',/екатеринбург\S*|екб|свердловск\S*/,/Екат/],['Челябинская область',/челябинск\S*|челяб\S*/,/Челяб/],['Пермь',/перм[иьс]\S*/,/Перм/],['Тюмень',/тюмен\S*/,/Тюмен/],['Самара',/самар\S*/,/Самар/],['Курганская область',/курган\S*/,/Курган/],['Кемерово',/кемеров\S*|кузбасс\S*/,/Кемер/],['Омская область',/(?<!т)омск\S*/,/Омск/],['Воронеж',/воронеж\S*/,/Ворон/],['Липецкая область',/липецк\S*/,/Липец/],['Иркутская область',/иркутск\S*/,/Иркут/],['Адыгея',/адыге\S*/,/Адыг/],['Сочи',/сочи|(?:у |на |рядом с )?мор[яюе](?![а-я])|на юге/,/Сочи/],['Урал',/(?:на )?урал\S*/,/Екат|Челяб|Перм|Тюмен|Курган/],['Сибирь',/(?:в )?сибир\S*/,/Кемер|Омск|Иркут/]];
const STOP=/^(нужн|надо|найд|найт|хочу|хотел|ищу|ищем|купит|куплю|подбер|подобр|покаж|чтоб|котор|недорог|дешев|подешев|дорог|хорош|больш|маленьк|небольш|можно|какой|какие|какая|есть|рядом|около|город|област|край|район|цена|цене|рубл|срочн|быстр|вариант|лот|торг|аукцион|продаж|имуществ|объект|что|нибудь|лучше|желат|пример|только|очень|мне|для|под|или|где|все|сейчас|этой|этом|заявк|прием|закан|закры|интерес|сниж|упал|успе|новы|свой|своей|свои|соб|стар|ниже|выше|максим|миним|бюджет|предел|квадрат|метр|млн|милл|тыс|год|года|лет|конц|недел|сегодн|завтр|скор|дома|человек|типа|пожал|привет|здрав|спасиб|просто|может|быть|сдел|удобн|сраз|либо|также|тоже|этих|него|ней|них|меня|нас|наш|буду|будет|было|как|при|над|без|про)/;
const MON=['янв','фев','мар','апр','ма[йя]','июн','июл','авг','сен','окт','ноя','дек'];
const mskDay=d=>d.toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'}),plus=n=>mskDay(new Date(Date.now()+n*864e5));

function read(q){const c=[],un=[];let s=' '+LOW(q).replace(/[«»"!?;]/g,' ').replace(/\s+/g,' ')+' ',sort=0;
 const cut=r=>{const m=s.match(r);if(!m)return null;s=s.replace(m[0],' '.repeat(1));return m};
 const add=(k,label,test,src,x={})=>c.push({k,label,test,src:src.trim(),...x});let m;
 s=s.replace(/полмиллион\S*/g,'500 тыс').replace(/пол(?:тора|утора) миллион\S*/g,'1,5 млн').replace(/(?<![а-я])(два|двух|три|трех|четыре\S*|пять|пяти|шест\S*|сем[ьи]|восем\S*|девят\S*|десят\S*|двадцат\S*|сто|ста) (?=миллион|млн|тысяч|тыс|сот|га)/g,(_,w)=>[['дв',2],['тр',3],['чет',4],['пят',5],['шес',6],['сем',7],['вос',8],['дев',9],['дес',10],['ст',100]].concat([['двад',20]]).sort((a,b)=>b[0].length-a[0].length).find(x=>w.startsWith(x[0]))[1]+' ').replace(/(?<![а-я])(до|от|за|около|дешевле|дороже) миллион[а-я]*/g,'$1 1 млн');
 const km=s.match(/(?:с )?пробег\S*[^\d]{0,12}[\d ]+(?:тыс\S*)? ?(?:км|километр\S*)?/);if(km){s=s.replace(km[0],' ');let n=parseFloat(km[0].replace(/[^\d]/g,''));if(/тыс/.test(km[0]))n*=1e3;add('km','Пробег до '+n.toLocaleString('ru-RU')+' км',l=>l.km&&l.km<=n,km[0],{fact:l=>'пробег '+l.km.toLocaleString('ru-RU')+' км',miss:l=>l.km?'пробег '+l.km.toLocaleString('ru-RU')+' км':'пробег не указан'})}
 /* номер лота */
 if(m=cut(/(?:лот\S*|id|№)?\s*((?:пример-\d+)|\d{12,}(?:-\d+)?)|(?:лот|№)\s*№?\s*(\d{3,})(?!\d|\s*(?:м|т|г|р))/)){const id=m[1]||m[2];add('num','Лот '+id,l=>(LOW(l.num||'')+' '+l.hay).includes(id),m[0])}
 /* сроки */
 const before=(label,to,src)=>add('time',label,l=>!l.live&&l.end>Date.now()&&mskDay(l.end)<=to,src,{fact:l=>'приём до '+day(l.end)+(mskDay(l.end)===plus(0)?', '+tme(l.end):'')});
 if(m=cut(new RegExp('(?:до|раньше) (\\d{1,2}) ('+MON.join('|')+')[а-я]*'))){const mo=MON.findIndex(x=>new RegExp('^'+x).test(m[2])),now=new Date();let y=now.getFullYear();if(mo<now.getMonth())y++;before('Приём до '+m[1]+' '+['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'][mo],`${y}-${String(mo+1).padStart(2,'0')}-${m[1].padStart(2,'0')}`,m[0])}
 else if(m=cut(/(?:до )?нового года|в этом году/))before('До Нового года',new Date().getFullYear()+'-12-31',m[0]);
 else if(m=cut(/сегодня\S*/))before('Приём закрывается сегодня',plus(0),m[0]);else if(m=cut(/завтра/))before('Приём до завтра',plus(1),m[0]);
 else if(m=cut(/(?:на |в )?(?:этой |ближайш\S* )?недел[еюи]/))before('Приём закрывается за неделю',plus(7),m[0]);else if(m=cut(/срочно|скоро закр\S*|успеть|вот-вот/))before('Приём скоро закроется',plus(3),m[0]);
 /* числа: цена, площадь, год */
 const U='(млрд|млн|миллион[а-я]*|тыс[а-я]*\\.?|т\\.?\\s?р|₽|руб[а-я]*|м2|м²|кв\\.?\\s*м[а-я]*|квадрат[а-я]*(?: метр[а-я]*)?|метр[а-я]*|м(?![а-я])|сот(?:ок|к[а-я]*)|га(?![а-я])|гектар[а-я]*|год[а-я]*|г(?![а-я])|лет)',D='(\\d[\\d ]*(?:[.,]\\d+)?)';
 s=s.replace(new RegExp(D+'\\s*[-–—]\\s*'+D+'\\s*'+U,'g'),'от $1 $3 до $2 $3').replace(new RegExp('от '+D+'\\s*до '+D+'\\s*'+U,'g'),'от $1 $3 до $2 $3');
 const LE='не дороже|не больше|не более|дешевле|меньше|максимум|в пределах|бюджет|до|за|старше',GE='не дешевле|не меньше|не менее|не старше|больше|более|минимум|дороже|свыше|новее|после|от|с';
 const NR=new RegExp('(?:(?<![а-я])(не старше|не дороже|не больше|не более|не дешевле|не меньше|не менее|дешевле|меньше|максимум|в пределах|бюджет|до|за|старше|больше|более|минимум|дороже|свыше|новее|после|от|с|около|примерно|в районе)\\s+)?'+D+'\\s*'+U+'?');
 for(let i=0;i<6&&(m=s.match(NR));i++){const pre=m[1]||'',u=(m[3]||'').replace(/\s|\./g,''),n0=parseFloat(m[2].replace(/ /g,'').replace(',','.')),le=new RegExp('^('+LE+')$').test(pre),ge=new RegExp('^('+GE+')$').test(pre),ap=/около|примерно|районе/.test(pre);s=s.replace(m[0],' ');let n=n0;
  if(/^(год|г$)/.test(u)||!u&&n>1980&&n<2031){add('year',ge?`Не старше ${n} года`:le?`До ${n} года`:n+' год',l=>l.year&&(ge?l.year>=n:le?l.year<=n:l.year===n),m[0],{fact:l=>l.year?l.year+' год':'',miss:l=>l.year?l.year+' год':'год не указан'});continue}
  if(u==='лет'){const y=new Date().getFullYear()-n;add('year',`Не старше ${n} лет`,l=>l.year>=y,m[0],{fact:l=>l.year+' год',miss:l=>l.year?l.year+' год':'год не указан'});continue}
  if(/^(м2|м²|м$|квм|квадрат|метр|сот|га|гектар)/.test(u)){const k=/^сот/.test(u)?100:/^га|^гектар/.test(u)?1e4:1,v=n*k,un=k===100?' соток':k===1e4?' га':' м²',t=n.toLocaleString('ru-RU')+un;add('area',ge?'От '+t:le?'До '+t:'Около '+t,l=>l.ar&&(ge?l.ar>=v:le?l.ar<=v:l.ar>v*.65&&l.ar<v*1.4),m[0],{fact:l=>(l.sp.find(x=>x[0]==='Площадь')||[])[1],miss:l=>l.ar?(l.sp.find(x=>x[0]==='Площадь')||[])[1]:'площадь не указана'});continue}
  if(/^млрд/.test(u))n*=1e9;else if(/^(млн|милл)/.test(u))n*=1e6;else if(/^(тыс|тр)/.test(u))n*=1e3;else if(!u){if(pre&&n<1000)n*=1e6;else if(n<1e4){continue}}
  const t=mln(n);add('price',ge?'От '+t:ap?'Около '+t:'До '+t,l=>l.p&&(ge?l.p>=n:ap?l.p>n*.75&&l.p<n*1.25:l.p<=n),m[0],{miss:l=>!l.p?'цена не указана':l.p>n?'дороже на '+mln(l.p-n):'дешевле на '+mln(n-l.p)})}
 /* способ и порядок */
 if(m=cut(/без торгов|без аукцион\S*|прям\S* продаж\S*|сразу купить|фиксированн\S* цен\S*/))add('mode','Прямая продажа',l=>l.m==='Прямая продажа',m[0],{fact:()=>'прямая продажа',miss:l=>l.m.toLowerCase()});
 else if(m=cut(/цена (?:снижается|падает)|со? снижени\S*(?: цен\S*)?|подешевел\S*|публичн\S* предложени\S*/))add('mode','Цена снижается',l=>l.m==='Публичное предложение',m[0],{fact:()=>'цена снижается',miss:l=>l.m.toLowerCase()});
 else if(m=cut(/(?:на )?аукцион\S*/))add('mode','Аукцион',l=>l.m==='Аукцион',m[0],{fact:()=>'аукцион',miss:l=>l.m.toLowerCase()});
 if(m=cut(/сам\S* деш[а-я]+|подешевле|недорог\S*/))sort=1;else if(m=cut(/сам\S* дорог\S*/))sort=-1;
 if(m=cut(/без (?:обременени\S*|залог\S*|ограничени\S*|долг\S*)|чист\S* документ\S*/))add('enc','Без обременений',l=>l.free,m[0],{fact:()=>'обременений нет',miss:l=>l.real?'обременения не проверены':'есть обременения'});
 if(m=cut(/с фото\S*|есть фото\S*/))add('photo','С фото',l=>l.photo,m[0],{miss:()=>'без фото'});
 if(m=cut(/полн\S* привод\S*|4х4|4x4/))add('drive','Полный привод',l=>/полный/.test(l.hay),m[0],{fact:()=>'полный привод',miss:()=>'привод не указан'});
 if(m=cut(/на ходу|рабоч\S* состояни\S*/))add('run','На ходу',l=>/на ходу|рабочее/.test(l.hay),m[0],{fact:()=>'на ходу',miss:()=>'состояние не указано'});
 if(m=cut(/(?:от )?сберлизинг\S*|(?:из |от )?лизинг\S*/))add('src','Сберлизинг',l=>l.sber,m[0],{fact:()=>'из лизинга',miss:()=>'не из лизинга'});
 /* регион */
 const rg=[];for(const [n,r,t] of REGS)if(m=cut(r))rg.push([n,t,m[0]]);
 if(rg.length)add('reg',rg.map(x=>x[0]).join(' или '),l=>rg.some(x=>x[1].test(l.r)),rg[0][2],{miss:l=>'другое место: '+l.r});
 else if((m=q.match(/(?:^|\s)(во?)\s+([А-ЯЁ][а-яё]{3,}(?:[-\s][А-ЯЁ][а-яё]+)?)/))){s=s.replace(LOW(m[2]),' ');add('reg',m[1]+' '+m[2],()=>false,m[0],{miss:l=>'другое место: '+l.r})}
 /* назначение и вид: побеждает первый в тексте */
 let ty=null;for(const [n,r,ids] of TYPE){const x=s.match(r);if(x&&(!ty||x.index<ty.i))ty={n,ids,i:x.index,src:x[0]}}
 const pu=PURP.map(([n,r,ids])=>{const x=s.match(r);return x&&{n,ids,src:x[0]}}).filter(Boolean)[0];
 if(pu&&ty){const b=pu.src.includes(ty.src.trim())?pu.ids:ty.ids.filter(i=>pu.ids.includes(i));if(b.length&&!pu.src.includes(ty.src.trim())){ty.ids=b;add('type',ty.n+', '+pu.n.toLowerCase(),l=>b.includes(l.id),ty.src+' '+pu.src,{miss:l=>l.c.toLowerCase()})}else add('type',pu.n,l=>pu.ids.includes(l.id),pu.src);s=s.replace(ty.src,' ').replace(pu.src,' ')}
 else if(pu||ty){const x=pu||ty;add('type',x.n,l=>x.ids.includes(l.id),x.src);s=s.replace(x.src,' ')}
 /* прочие слова ищем в описаниях */
 const W=[['вольво','volvo'],['хендай','hyundai'],['хундай','hyundai'],['хендэ','hyundai'],['санта','santa'],['шкода','skoda'],['сузуки','suzuki'],['газель','газ-']];
 s.split(/[^a-zа-я0-9-]+/).filter(w=>w.length>3&&!STOP.test(w)).slice(0,5).forEach(w=>{const st=(W.find(x=>w.startsWith(x[0]))||[0,w.slice(0,Math.max(4,w.length-2))])[1];const pr=(LOW(q).match(new RegExp('(?:^|\\s)(с|со|без|у|в|на) '+w))||[])[1],no=pr==='без';if(LOTS.some(l=>l.hay.includes(st)))add('word',cap((pr?pr+' ':'')+w),l=>l.hay.includes(st)!==no,(pr?pr+' ':'')+w,{miss:()=>no?`есть «${w}»`:`в описании нет «${w}»`});else un.push(w)});
 if(answer(q)&&c.every(x=>x.k==='word'))c.length=0;
 const lq=LOW(q),at=x=>{const i=lq.indexOf(x.src);return i<0?999:i};c.sort((a,b)=>at(a)-at(b));
 return {text:q.trim(),c,un,sort}}
const QA=[[/сколько стоит участ|плат\S* за участ|комисси|участие плат/,'Условия оплаты указаны в извещении лота. Чаще всего нужны задаток и электронная подпись. Тарифы самого сервиса мы ещё уточним с заказчиком.'],[/верн|возврат/,'Если вы не победили, задаток обычно возвращают в течение 5 рабочих дней. Точный срок указан в договоре о задатке.'],[/что такое задат|зачем задат|сколько.*задат|размер.*задат/,'Задаток подтверждает серьёзность участника. Чаще всего это 5–20% цены, точная сумма есть в извещении. Победителю он идёт в оплату.'],[/подпис|эцп|эп(?![а-я])/,'Для электронных аукционов обычно нужна квалифицированная электронная подпись. Для прямой продажи хватает паспорта и заявки.'],[/публичн.*предлож|чем отлич|разниц/,FAQ_TXT()],[/как (?:участв|купить|пода|начать|проход)|что нужно/,'Выберите лот, начните заявку в кабинете и внесите задаток до конца приёма. Документы и сроки помощник покажет на странице лота.'],[/безопасн|обман|мошен|проверя/,'Лоты приходят из ГИС Торги и от лизинговых компаний. Перед заявкой проверьте извещение, организатора и обременения: они собраны на странице лота.']];
function FAQ_TXT(){return 'На аукционе цену поднимают участники. В публичном предложении она снижается по расписанию. При прямой продаже цена фиксирована.'}
const answer=q=>{const s=LOW(q);if(!/\?|^как |^что |^чем |^сколько |^когда |^нужн[аоы] ли|^можно ли|^зачем |возврат|верн[уе]/.test(s))return '';const a=QA.find(x=>x[0].test(s));return a?a[1]:''};

/* состояние поиска */
let Q=null;
const fits=(l,q=Q)=>!q||q.c.every(x=>x.test(l));
const setQ=t=>{t=(t||'').trim();Q=t?read(t):null;if(Q)Q.ans=answer(t)};
const nears=()=>{if(!Q||!Q.c.length)return [];const ty=Q.c.find(x=>x.k==='type');return mix.filter(l=>pass(l,F)&&!fits(l)).map(l=>({l,ms:Q.c.filter(x=>!x.test(l))})).filter(x=>(!ty||ty.test(x.l))&&x.ms.length<=Math.max(1,Q.c.length-1)&&!x.ms.some(m=>m.k==='num')).sort((a,b)=>a.ms.length-b.ms.length||!!b.l.img-!!a.l.img).slice(0,3)};
const facts=l=>Q?[...new Set(Q.c.filter(x=>x.fact).map(x=>x.fact(l)).filter(Boolean))].join(', '):'';
const srFit=(l,q)=>pass(l,{...F0,...q})&&(!q.text||fits(l,read(q.text)));
const found=n=>`${n} ${word(n,'лот','лота','лотов')}`;
const hashQ=()=>Q?'find-'+encodeURIComponent(Q.text):F.cat?'catalog-'+SLUG[F.cat]:'catalog';
function goFind(t){t=(t||'').trim();if(!t)return;const c=F.cat&&R.v==='catalog'?F.cat:'';F={...F0,cat:c};setQ(t);if(Q.c.some(x=>x.k==='type'))F.cat='';if(view==='cal')view='grid';nav('find-'+encodeURIComponent(t))}
const more=()=>{if(!Q||!Q.c.length)return [];const n=list().length;if(n<2)return [];const has=k=>Q.c.some(x=>x.k===k),o=[];if(!has('price')){const p=list().map(l=>l.p).filter(Boolean).sort((a,b)=>a-b),v=p[Math.floor((p.length-1)/2)];if(v)o.push('до '+(v>=1e6?Math.ceil(v/1e6)+' млн':Math.ceil(v/1e5)*100+' тыс'))}if(!has('enc'))o.push('без обременений');if(!has('mode'))o.push('без торгов');if(!has('reg'))o.push('на Урале');if(!has('time'))o.push('приём до нового года');return o.filter(x=>{const q=read(Q.text+', '+x),k=mix.filter(l=>pass(l,F)&&fits(l,q)).length;return k>0&&k<n}).slice(0,3)};

/* поле поиска с живым разбором и голосовым вводом */
const finder=(big,ph)=>`<form class="fd${big?' big':''}" data-find role="search"><div class="fd-b"><textarea name="q" rows="1" aria-label="Опишите, что ищете" placeholder="${ph||''}" autocomplete="off" enterkeyhint="search">${!big&&Q?esc(Q.text):''}</textarea><button type="button" class="fd-x" data-fclr aria-label="Очистить"${!big&&Q?'':' hidden'}>${ico.x}</button><button type="button" class="fd-m" data-mic aria-label="Голосовой ввод" aria-pressed="false" title="Надиктовать голосом">${ico.mic}</button><button class="fd-go"><span>Найти</span>${ico.up}</button></div><div class="fd-l" aria-live="polite"></div></form>`;
const EXQ=['Склад под производство до 20 млн','Машина не старше 2018 года','Дом у моря с гаражом','Экскаватор до 6 млн без залога','Что закрывается на этой неделе'];
let micSess=null,micIdx=0;
function stopMic(){if(!micSess)return;const s=micSess;micSess=null;s.abort();if(s.btn.isConnected){s.btn.classList.remove('rec');s.btn.setAttribute('aria-pressed','false');s.btn.setAttribute('aria-label','Голосовой ввод')}}
function toggleMic(btn){
 if(micSess&&micSess.btn===btn){stopMic();return}
 stopMic();
 const form=btn.closest('form'),field=form&&form.q;if(!field)return;
 const apply=tx=>{field.value=tx;if(field.tagName==='TEXTAREA'){grow(field);live(form)}};
 const runDemo=msg=>{
  const phrase=EXQ[micIdx++%EXQ.length],words=phrase.split(' ');let i=0,tm;
  btn.classList.add('rec');btn.setAttribute('aria-pressed','true');btn.setAttribute('aria-label','Остановить запись');
  toast(msg||'Слушаю… (демо голосового ввода)');
  micSess={btn,abort:()=>clearInterval(tm)};
  tm=setInterval(()=>{
   if(!field.isConnected){stopMic();return}
   apply(words.slice(0,++i).join(' '));
   if(i>=words.length){stopMic();field.focus()}
  },220);
 };
 const SRClass=window.SpeechRecognition||window.webkitSpeechRecognition;
 const canReal=SRClass&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1');
 if(!canReal){runDemo();return}
 try{
  const sr=new SRClass();sr.lang='ru-RU';sr.interimResults=true;sr.continuous=false;
  let gotResult=false;
  btn.classList.add('rec');btn.setAttribute('aria-pressed','true');btn.setAttribute('aria-label','Остановить запись');
  toast('Говорите, я слушаю…');
  micSess={btn,abort:()=>{try{sr.abort()}catch{}}};
  sr.onresult=ev=>{gotResult=true;const tx=[...ev.results].map(r=>r[0].transcript).join('').trim();if(tx)apply(tx)};
  sr.onerror=ev=>{
   const err=ev.error;stopMic();
   if(err==='not-allowed'||err==='service-not-allowed'||err==='audio-capture')runDemo('Нет доступа к микрофону — пример голосового ввода');
   else if(err==='no-speech')toast('Речь не распознана, попробуйте ещё раз');
  };
  sr.onend=()=>{if(micSess&&micSess.btn===btn)stopMic();if(gotResult&&field.isConnected)field.focus()};
  sr.start();
 }catch{stopMic();runDemo()}
}
function live(f){const v=f.q.value.trim(),b=$('.fd-l',f);$('.fd-x',f).hidden=!v;if(v.length<3){b.innerHTML='';f.classList.remove('on');return}const r=read(v),a=answer(v);let ls=r.c.length?mix.filter(l=>fits(l,r)):[];const n=ls.length;let nr=0;if(r.c.length&&!n){const o=Q;Q=r;ls=nears().map(x=>x.l);Q=o;nr=1}
 if(!r.c.length&&!a){b.innerHTML=v.length>7?'<p class="fd-h">Добавьте, что это за имущество, где оно или сколько стоит.</p>':'';f.classList.toggle('on',v.length>7);return}
 b.innerHTML=`${r.c.length?`<div class="fd-c">${r.c.map(x=>`<span>${esc(x.label)}</span>`).join('')}</div>`:''}${a&&!r.c.length?`<p class="fd-a">${a}</p>`:''}${ls.length?`<p class="fd-h">${nr?'Точного совпадения нет, самые близкие':'Подходит '+found(n)}</p>${ls.slice(0,3).map(l=>`<a href="#lot-${l.id}" data-lot="${l.id}">${thumb(l)}<b>${l.t}</b><small>${l.r}</small><strong>${mln(l.p)}</strong></a>`).join('')}`:''}`;f.classList.add('on')}
const grow=t=>{t.style.height='auto';t.style.height=Math.min(t.scrollHeight,120)+'px'};
document.addEventListener('input',e=>{const f=e.target.closest('[data-find]');if(!f)return;grow(e.target);clearTimeout(f._t);f._t=setTimeout(()=>live(f),160)});
document.addEventListener('keydown',e=>{const f=e.target.closest?.('[data-find]');if(!f)return;if(e.key==='Enter'&&!e.shiftKey&&e.target.tagName==='TEXTAREA'){e.preventDefault();f.requestSubmit()}if(e.key==='Escape'){stopMic();$('.fd-l',f).innerHTML='';f.classList.remove('on')}});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-find]');if(!f)return;e.preventDefault();stopMic();clearTimeout(f._t);const v=f.q.value.trim()||f.q.dataset.ex||'';if(v){f.q.blur();goFind(v)}else f.q.focus()});
document.addEventListener('click',e=>{const t=s=>e.target.closest(s);let x;if(x=t('[data-mic]')){toggleMic(x);return}if(x=t('[data-fclr]')){stopMic();const f=x.closest('form');f.q.value='';live(f);grow(f.q);f.q.focus();return}
 if(x=t('[data-fq]')){goFind(x.dataset.fq);return}if(x=t('[data-add]')){goFind(Q.text+', '+x.dataset.add);return}
 if(x=t('[data-uq]')){const c=Q.c[+x.dataset.uq],r=LOW(Q.text),i=r.indexOf(LOW(c.src));let tx=i<0?'':(Q.text.slice(0,i)+Q.text.slice(i+c.src.length)).replace(/\s+/g,' ').replace(/^[\s,]+|[\s,]+$/g,'').replace(/ ,/g,',').replace(/,\s*,/g,',');if(i<0){const rest=Q.c.filter(y=>y!==c);tx=rest.map(y=>y.label).join(', ')}if(tx&&read(tx).c.length)goFind(tx);else{Q=null;nav(hashQ())}return}
 if(!t('[data-find]'))$$('.fd.on').forEach(f=>{f.classList.remove('on');$('.fd-l',f).innerHTML=''})});

/* страницы 0.2 */
const near3=()=>LOTS.filter(l=>!l.live&&l.img&&l.end>Date.now()).sort((a,b)=>a.end-b.end).slice(0,6);
const tile=(l,i=0,ex='')=>`<article class="card rv" style="--i:${i%3}"><a href="#lot-${l.id}" data-lot="${l.id}"><div class="ph">${pic(l)}</div><h3>${l.t}</h3></a><p><b>${mln(l.p)}</b>, ${l.r}. ${cap(till(l))}</p>${ex}<div class="ov"><button data-save="${l.id}" aria-pressed="${saved.has(l.id)}" aria-label="Сохранить">${ico.heart}</button><button data-watch="${l.id}" aria-pressed="${watch.has(l.id)}" aria-label="Следить">${ico.bell}</button><button data-cmp="${l.id}" aria-pressed="${cmp.has(l.id)}" aria-label="Сравнить">${ico.cmp}</button></div></article>`;
const icoCal=I('M5 6h14v14H5zM5 10h14M9 3.500V7m6-3.500V7');
const homeV=()=>`<section class="hero h2v"><img class="sl on" src="img/dusk.jpg" alt=""><div class="hc"><h1>Имущество на&nbsp;торгах и&nbsp;в&nbsp;прямой продаже</h1><p class="hsub">Опишите, что&nbsp;ищете&nbsp;— ИИ&nbsp;найдёт среди 47&nbsp;879&nbsp;лотов</p><div class="modes"><button data-hm="ai" aria-pressed="${hm==='ai'}">${ico.ai}Спросить ИИ</button><button data-hm="f" aria-pressed="${hm==='f'}">${ico.flt}Фильтры</button><button data-nav="map">${ico.map}На карте</button></div><div id="hb">${heroBox()}</div></div></section>
<section class="hsec"><h2>Или выберите раздел</h2><div class="cats">${CATS.map((c,i)=>`<button data-cat="${c}" class="${i===2?'on':''}"><img src="img/${CI[i]}.jpg" alt=""><span>${c}</span></button>`).join('')}</div></section>
<section class="hsec hp2"><div class="hh"><h2>Скоро закончится приём</h2></div><div class="grid ev">${near3().map((l,i)=>tile(l,i)).join('')}</div><div class="more"><button class="cta2" data-nav="catalog">Посмотреть все лоты</button></div></section>
<section class="two2"><a href="#how" data-nav="how"><h3>Впервые на торгах?</h3><p>Три шага, документы и частые вопросы</p></a><a href="#org" data-nav="org"><h3>Продаёте имущество?</h3><p>Кабинет организатора торгов</p></a></section>`;
const catV=()=>`<section class="sp"><h1>${F.tab==='Лоты Сберлизинга'?'Лоты Сберлизинга':F.cat||'Все лоты'}</h1>${finder(0,F.cat?`Что найти в разделе «${F.cat}»?`:'Опишите, что ищете')}<div id="offers"></div></section>`;
function offers2(anim){const box=$('#offers');if(!box)return;const run=()=>{const a=list(),t=TAGS(),qs=Q?Q.c:[],n=a.length,nr=Q&&n<3?nears():[],ad=more(),any=qs.length||t.length,h=$('.sp h1');
 if(Q)h.textContent=Q.ans&&!qs.length?'Ответ':!qs.length?'Ничего не нашлось':n?(n===1?'Нашёлся 1 лот':`${n%10===1&&n%100!==11?'Нашёлся':'Нашлось'} ${found(n)}`):'Точного совпадения нет';
 const why=l=>{const f=facts(l);return f?`<p class="why">${ico.ai}<span>${cap(f)}</span></p>`:''};
 box.innerHTML=`${Q&&Q.ans?`<div class="an2"><p>${Q.ans}</p><button class="lnk" data-nav="how">Подробнее, как купить</button></div>`:''}
 ${Q&&!qs.length&&!Q.ans?`<div class="empty"><h3>Попробуйте описать иначе</h3><p>Подойдёт любое описание: что это, где, сколько стоит, какого года или площади.</p><div class="hx dk">${EXQ.slice(0,3).map(x=>`<button data-fq="${x}">${x}</button>`).join('')}</div></div>`:''}
 ${Q&&!qs.length?'':`<div class="b2"><div class="tg">${qs.map((x,i)=>`<button data-uq="${i}">${esc(x.label)}<i aria-hidden="true">×</i><span class="sr">убрать условие</span></button>`).join('')}${t.filter(([k])=>k!=='cat'||Q).map(([k,x])=>`<button data-un="${k}">${esc(x)}<i aria-hidden="true">×</i><span class="sr">убрать условие</span></button>`).join('')}${any?'':`<span class="cnt">${F.cat==='Транспорт'?'5 411 лотов':F.cat?found(n)+' в примере':F.tab!=='Все'?found(n):'47 879 лотов'}</span>`}</div>
 <div class="br"><button data-dlg="filters">${ico.flt}Фильтры</button><label class="srt"><span class="sr">Сортировка</span><select data-f="sort">${['По подборке','Сначала дешевле','Сначала дороже'].map(x=>`<option${x===F.sort?' selected':''}>${x}</option>`).join('')}</select></label><div class="vw">${[['grid','Плиткой',ico.grid],['rows','Списком',ico.rows],['cal','Календарём',icoCal]].map(([k,x,i])=>`<button data-view="${k}" aria-pressed="${view===k}" aria-label="${x}" title="${x}">${i}</button>`).join('')}<button data-nav="map" aria-label="На карте" title="На карте">${ico.map}</button></div></div></div>`}
 ${ad.length?`<div class="rf"><span>Уточнить:</span>${ad.map(x=>`<button data-add="${x}">${x}</button>`).join('')}</div>`:''}
 ${Q&&Q.un.length&&qs.length?`<p class="lead un">В описаниях лотов нет ${Q.un.length>1?'слов':'слова'} ${Q.un.map(x=>'«'+esc(x)+'»').join(', ')}, искал без ${Q.un.length>1?'них':'него'}.</p>`:''}
 ${n&&(!Q||qs.length)?(view==='cal'?'<div id="cal"></div>':view==='rows'?`<div class="rows">${a.map(row).join('')}</div>`:`<div class="grid ev">${a.map((l,i)=>tile(l,i,why(l))).join('')}</div>`):''}
 ${nr.length?`<div class="nr"><h2>${n?'Похожие, но не всё совпало':'Самые близкие варианты'}</h2><div class="grid ev">${nr.map(({l,ms},i)=>tile(l,i,`<p class="why ms"><span>${cap(ms.map(m=>m.miss?m.miss(l):'').filter(Boolean).join(', ')||'другие условия')}</span></p>`)).join('')}</div></div>`:!n&&!(Q&&!qs.length)?'<div class="empty"><h3>Таких лотов в примере нет</h3><p>Уберите одно из условий или измените запрос.</p></div>':''}
 ${Q&&qs.length?`<div class="sv"><div><h3>Сообщить, когда появятся новые?</h3><p>Сохраним запрос и пришлём подходящие лоты.</p></div><button class="cta" data-dlg="search">${ico.bell}Следить за поиском</button></div>`:!Q&&n>8&&view!=='cal'?'<nav class="pg" aria-label="Страницы"><button class="on">1</button><button>2</button><button>3</button><span>…</span><button>3 990</button></nav>':''}`;
 if(view==='cal'&&$('#cal'))cal();$$('.sp textarea').forEach(grow);reveal()};
 if(anim&&document.startViewTransition&&!document.hidden)document.startViewTransition(run);else run();tray()}
const howV=()=>`<section class="pgx"><h1>Как купить</h1><div class="how">${steps3.map(([t,p,im,ui],i)=>`<div class="rv" style="--i:${i}"><div class="hp"><img src="img/${im}.jpg" alt="">${ui}</div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div></section><section class="sec faq" id="faq"><h2>Частые вопросы</h2><div>${FAQ.map(([q,a],i)=>`<details${i?'':' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section><section class="two2"><button data-openai><h3>Спросить помощника</h3><p>Ответит про задаток, документы и сроки</p></button><a href="tel:+78005507577"><h3>8 800 550-75-77</h3><p>Поговорить с человеком</p></a></section>`;
const orgV=()=>`<section class="orgb o2"><img src="img/office.jpg" alt=""><div><h1>Организаторам торгов</h1><p>Лоты, заявки участников, документы и поддержка в одном кабинете.</p><button class="cta" data-dlg="login" data-role="org">Кабинет организатора</button><a href="tel:+78005507577">8 800 550-75-77</a></div></section>`;
