/* Общее ядро трёх вариантов: лоты, ИИ-подбор, правая панель, страница лота */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rub=n=>n?n.toLocaleString('ru-RU')+' ₽':'Цена не указана';
const mln=n=>!n?'Цена не указана':n>=1e6?(n/1e6).toLocaleString('ru-RU',{maximumFractionDigits:2})+' млн ₽':Math.round(n/1e3)+' тыс. ₽';
const LOTS=[
{id:'suv',t:'Hyundai Santa Fe, 2022',c:'Транспорт',m:'Аукцион',r:'Екатеринбург',p:2340000,img:'suv.jpg',cut:'c-suv.webp',s:18760,bids:14,sber:1,enc:'Залогов и ограничений в реестре не найдено.',sp:[['Год','2022'],['Пробег','48 200 км'],['Двигатель','2,5 л, бензин'],['Привод','Полный'],['Владельцев','1, лизинговая компания']]},
{id:'house',t:'Дом 320 м² с гаражом на два авто',c:'Недвижимость',m:'Аукцион',r:'Сочи',p:28400000,img:'house.jpg',cut:'c-house.webp',s:94300,bids:6,enc:'Обременений нет, прописанных лиц нет.',sp:[['Площадь','320 м²'],['Участок','14 соток'],['Год постройки','2021'],['Стены','Монолит, газоблок'],['Коммуникации','Газ, вода, 15 кВт']]},
{id:'truck',t:'Тягач Volvo с полуприцепом, 2019',c:'Транспорт',m:'Публичное предложение',r:'Пермь',p:6100000,img:'truck2.jpg',cut:'c-truck.webp',s:26400,bids:3,st:2,enc:'Есть отметка о залоге, снимается после оплаты.',sp:[['Год','2019'],['Пробег','612 000 км'],['Мощность','500 л. с.'],['Полуприцеп','Рефрижератор, 2018'],['Состояние','На ходу']]},
{id:'exc',t:'Гусеничный экскаватор, 2019',c:'Спецтехника',m:'Публичное предложение',r:'Тюмень',p:5200000,img:'excavator.jpg',cut:'c-exc.webp',s:97400,bids:5,st:3,enc:'Ограничений не найдено.',sp:[['Год','2019'],['Наработка','7 340 моточасов'],['Масса','33 т'],['Ковш','1,6 м³'],['Состояние','Рабочее, износ гусениц 40%']]},
{id:'dusk',t:'Загородный дом 540 м²',c:'Недвижимость',m:'Публичное предложение',r:'Московская область',p:64000000,img:'dusk.jpg',s:180000,bids:2,st:1,enc:'Обременений нет.',sp:[['Площадь','540 м²'],['Участок','32 сотки'],['Этажей','2'],['Отделка','Под ключ'],['Коммуникации','Центральные']]},
{id:'flat',t:'Квартира 64 м², 2 комнаты',c:'Недвижимость',m:'Прямая продажа',r:'Челябинск',p:5900000,img:'apartment.jpg',s:432000,bids:0,enc:'Обременений нет, никто не прописан.',sp:[['Площадь','64 м²'],['Этаж','9 из 16'],['Год дома','2018'],['Ремонт','Современный'],['Санузел','Раздельный']]},
{id:'line',t:'Автоматическая сборочная линия',c:'Оборудование',m:'Публичное предложение',r:'Самара',p:12900000,img:'factory.jpg',s:61200,bids:1,st:4,enc:'Ограничений не найдено.',sp:[['Год','2020'],['Длина','48 м'],['Питание','380 В'],['Комплект','Паспорта, запчасти'],['Демонтаж','За счёт покупателя']]},
{id:'hall',t:'Производственное здание 1 200 м²',c:'Недвижимость',m:'Аукцион',r:'Екатеринбург',p:18400000,img:'industrial.jpg',s:35600,bids:9,enc:'Обременений нет.',sp:[['Площадь','1 200 м²'],['Потолки','9 м'],['Мощность','150 кВт'],['Ворота','4 × 4,5 м'],['Участок','0,4 га']]},
{id:'land',t:'Земельный участок 12 га',c:'Земля',m:'Аукцион',r:'Курганская область',p:7800000,img:'land.jpg',s:140400,bids:4,enc:'Действует сервитут на проезд вдоль границы.',sp:[['Площадь','12 га'],['Назначение','Сельхоз'],['Подъезд','Асфальт до границы'],['Межевание','Есть'],['Электричество','200 м']]},
{id:'store',t:'Склад 1 800 м² с участком',c:'Недвижимость',m:'Прямая продажа',r:'Челябинская область',p:14600000,img:'warehouse.jpg',s:518400,bids:0,enc:'Действует договор аренды до марта 2027 года.',sp:[['Площадь','1 800 м²'],['Класс','B+'],['Потолки','8 м'],['Полы','Антипыль, 5 т/м²'],['Участок','0,6 га']]},
{id:'crane',t:'Экскаватор карьерный, 2017',c:'Спецтехника',m:'Аукцион',r:'Кемерово',p:7400000,img:'heavy.jpg',s:-72000,auc:Date.now()-38*6e4,live:1,bids:3,sber:1,enc:'Ограничений не найдено.',sp:[['Год','2017'],['Наработка','11 200 моточасов'],['Масса','48 т'],['Ковш','2,4 м³'],['Состояние','Рабочее']]},
{id:'office',t:'Офис 230 м² в бизнес-центре',c:'Недвижимость',m:'Прямая продажа',r:'Москва',p:31000000,img:'office.jpg',s:604800,bids:0,enc:'Обременений нет.',sp:[['Площадь','230 м²'],['Этаж','4 из 9'],['Класс','A'],['Парковка','3 места'],['Отделка','Готов к въезду']]}];
/* Лоты без фото: взяты с aitorgi.ru 29 декабря 2026 */
const RL=(id,t,c,r,p,big,end,auc,docs,x={})=>({id,t,c,m:p?'Аукцион':'Другой способ',r,p,big,end,auc,docs,bids:0,real:1,enc:'В карточке источника об обременениях не сказано. Проверьте извещение и проект договора.',sp:[],...x});
LOTS.push(
RL('voronezh','Нежилое помещение','Недвижимость','Воронеж',27089,'20,6 м²','2027-01-14T00:00+03:00','2027-01-18T10:00+03:00',13,{num:'26000036960000000001-1',org:'МБОУ СОШ № 45',addr:'Воронеж, ул. 9 Января, дом 46',beg:'2026-12-26T00:00+03:00',scans:3,sp:[['Площадь','20,6 м²'],['Тип','Нежилое помещение']]}),
RL('superb','Skoda Superb, 2018','Транспорт','Москва',1328689,'2018','2027-01-20T15:00+03:00',null,10,{forms:1,sp:[['Марка','Skoda'],['Год','2018']]}),
RL('promavto','Специальный PROMAVTO NEXT 47951F-3','Спецтехника','Липецкая область',6169540,'2021','2027-01-15T10:00+03:00','2027-01-18T08:00+03:00',7,{sp:[['Марка','NEXT'],['Год','2021']]}),
RL('garage','Гараж','Недвижимость','Омская область',106920,'Гараж','2027-01-20T06:00+03:00','2027-01-22T07:00+03:00',4,{sp:[['Тип','Гараж']]}),
RL('water','Концессионное соглашение: холодное водоснабжение Козетского поселения','Финансы и права','Республика Адыгея',0,'Права','2027-01-25T00:00+03:00',null,4,{deal:'Права',sp:[['Вид сделки','Концессия']]}),
RL('bus','Автобус ГАЗ-32212, 2017','Транспорт','Иркутская область',300000,'2017','2027-01-14T19:00+03:00',null,10,{forms:1,sp:[['Марка','ГАЗ'],['Год','2017']]}),
RL('vitara','Suzuki Grand Vitara, 2008','Транспорт','Москва',675000,'2008','2027-02-05T15:00+03:00',null,10,{forms:1,sp:[['Марка','Suzuki'],['Год','2008']]}));
const T0=Date.now(),MSK={timeZone:'Europe/Moscow'};
LOTS.forEach((l,i)=>{l.end=l.end?new Date(l.end):new Date(T0+l.s*1e3);l.s=(l.end-T0)/1e3;l.auc=l.auc?new Date(l.auc):l.m==='Аукцион'&&!l.real?new Date(+l.end+3*864e5):null;l.beg=new Date(l.beg||+l.end-24*864e5);l.docs??=7;l.forms??=l.real?0:2;l.photo=l.img?3+i%4:0;l.deal??='Продажа';l.year=+(l.sp.find(x=>x[0]==='Год')||[])[1]||0;l.src=l.sber?'Сберлизинг':'ГИС Торги';l.num??=(l.real?'':'пример-'+(1000+i*37));l.city=l.r;l.org??=l.sber?'Сберлизинг':l.real?'Указан в источнике':'Организатор торгов';l.addr??=l.r;l.st0=l.live?'Идут торги':l.m==='Прямая продажа'?'В продаже':'Приём открыт'});
const CATS=['Недвижимость','Земля','Транспорт','Спецтехника','Оборудование','Финансы и права','Прочее','Весь каталог'];
const SLUG={'Недвижимость':'realty','Земля':'land','Транспорт':'transport','Спецтехника':'spec','Оборудование':'equipment','Финансы и права':'rights','Прочее':'other'};
const TABS=['Все','Аукционы','Прямая продажа','Самые дешёвые','Самые дорогие','Лоты Сберлизинга'];
const till=l=>l.live?'идут торги':l.s>1728e2?`приём ${timer(l)}`:`ещё ${timer(l)}`;
const byId=id=>LOTS.find(l=>l.id===id),dep=l=>Math.round(l.p*.1);
const day=(d,o={day:'numeric',month:'long'})=>d.toLocaleDateString('ru-RU',{...MSK,...o}),tme=d=>d.toLocaleTimeString('ru-RU',{...MSK,hour:'2-digit',minute:'2-digit'});
const clock=l=>{const s=Math.max(0,l.s-Math.floor((Date.now()-T0)/1000)),d=Math.floor(s/86400),z=x=>String(x).padStart(2,'0');return (d?d+' дн ':'')+z(Math.floor(s%86400/3600))+':'+z(Math.floor(s%3600/60))+':'+z(s%60)};
const timer=l=>l.live?'приём завершён':l.s>1728e2?`<span class="tm">до ${day(l.end)}</span>`:`<span class="tm" data-t="${l.id}">${clock(l)}</span>`;
setInterval(()=>$$('[data-t]').forEach(e=>e.textContent=clock(byId(e.dataset.t))),1000);
/* этапы публичного предложения */
const steps=l=>Array.from({length:8},(_,i)=>Math.round(l.p*(1+(l.st-i)*.1)));
const stepBars=l=>{const a=steps(l),mx=a[0];return `<div class="bars">${a.map((v,i)=>`<div class="${i<l.st?'was':i===l.st?'now':'next'}"><i style="height:${Math.round(v/mx*100)}%"></i><b>${(v/1e6).toLocaleString('ru-RU',{maximumFractionDigits:1,minimumFractionDigits:1})}</b></div>`).join('')}</div>`};
const spark=l=>{const a=steps(l),mx=a[0],mn=a[7],x=i=>i*20,y=v=>4+(1-(v-mn)/(mx-mn))*30;let d='M0 '+y(a[0]);for(let i=1;i<8;i++)d+=`H${x(i)}V${y(a[i])}`;return `<svg class="spark" viewBox="-4 0 152 38" aria-hidden="true"><path d="${d}H146"/><circle cx="${x(l.st)}" cy="${y(a[l.st])}" r="4"/></svg>`};
const ico={ai:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c.9 5.6 4.4 9.1 10 10-5.6.9-9.1 4.4-10 10-.9-5.6-4.4-9.1-10-10 5.6-.9 9.1-4.4 10-10Z"/></svg>',up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m-6 6 6-6 6 6"/></svg>',fold:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 5h16v14H4zM15 5v14M8 9.5l2.5 2.5L8 14.5"/></svg>',back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19 12H5m6-6-6 6 6 6"/></svg>',heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 20S4 15.2 4 9.3C4 6.5 6 5 8 5c1.8 0 3.2 1 4 2.5C12.8 6 14.2 5 16 5c2 0 4 1.5 4 4.3C20 15.2 12 20 12 20Z"/></svg>'};

const I=(d,w=1.7)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
ico.bub='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.500 12V7a3 3 0 0 0-3-3h-11a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3H8v3.500l4-3.500h5.500a3 3 0 0 0 3-3Z"/><path fill="currentColor" stroke="none" d="M12 6c.45 2.800 1.700 4.050 4.500 4.500-2.800.45-4.050 1.700-4.500 4.500-.45-2.800-1.700-4.050-4.500-4.500 2.800-.45 4.050-1.700 4.500-4.500Z"/></svg>';
Object.assign(ico,{map:I('M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4Zm0 0v13m6-10.5v13'),flt:I('M4 7h9m4 0h3M4 17h3m4 0h9M15 4.5v5M9 14.5v5'),cmp:I('M5 20V10m7 10V4m7 16v-7'),bell:I('M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9Zm4 11.5h4'),doc:I('M7 3h7l4 4v14H7zM14 3v4h4M10 12h5m-5 4h5'),x:I('m6 6 12 12M18 6 6 18'),menu:I('M4 7h16M4 12h16M4 17h16'),grid:I('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'),rows:I('M4 6h16M4 12h16M4 18h16'),pin:I('M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z'),down:I('M12 4v11m-5-4.5 5 5 5-5M5 20h14'),mic:I('M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3m-3 0h6')});
const tone=l=>['v','l','k'][LOTS.indexOf(l)%3];
const pic=(l,o='')=>l.img?`<img src="img/${l.img}" alt="" ${o}>`:`<div class="np ${tone(l)}" ${o}><span>${l.c}</span><b>${l.big}</b><small>Организатор не добавил фото</small></div>`;
const thumb=l=>l.img?`<img src="img/${l.img}" alt="">`:`<i class="nt ${tone(l)}">${l.t[0]}</i>`;

/* состояние */
let cur=null,saved=new Set(['house','dusk']),watch=new Set(['truck','suv','line','land']),cmp=new Set(),runId=0;
const F0={cat:'',reg:'',mode:'',deal:'',state:'',min:'',max:'',end:'',year:'',photo:false,docs:false,forms:false,ids:null,label:'',tab:'Все',sort:'По подборке'};let F={...F0},view='grid';
const wait=ms=>new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion:reduce)').matches?0:ms));
const askForm=(ph,big)=>`<form class="ask ${big||''}" data-ask><span class="ask-i">${ico.ai}</span><input name="q" aria-label="Запрос для ИИ-подбора" placeholder="${ph}" autocomplete="off"><button type="button" class="ask-m" data-mic aria-label="Голосовой ввод" aria-pressed="false" title="Надиктовать голосом">${ico.mic}</button><button aria-label="Подобрать лоты">${big?'<span>Подобрать</span>':''}${ico.up}</button></form>`;
const EX=['Внедорожник до 3 млн','Склад в Челябинской области','Экскаватор до 6 млн','Дом у моря'];

/* разбор запроса */
function parse(q){const s=q.toLowerCase().replace(/ё/g,'е'),f={chips:[]};
 const C=[['Спецтехника',/экскават|погрузч|бульдоз|спецтех|трактор|кран\b/],['Транспорт',/авто|машин|skoda|шкода|suzuki|сузуки|внедорож|тягач|грузов|фур|kia|hyundai|volvo|транспорт|легков/],['Земля',/земл|участок|участк|га\b|соток/],['Оборудование',/оборуд|станок|станк|лини/],['Финансы и права',/права треб|долг|дебитор/],['Недвижимость',/дом|квартир|склад|офис|здани|помещен|недвиж|коттедж/]];
 for(const [c,r] of C)if(r.test(s)){f.c=c;break}
 const W=[[/внедорож|hyundai/,['suv','vitara'],'Внедорожник'],[/тягач|фур|грузов|volvo/,['truck'],'Тягач'],[/экскават/,['exc','crane'],'Экскаватор'],[/склад/,['store'],'Склад'],[/гараж/,['garage'],'Гараж'],[/автобус/,['bus'],'Автобус'],[/skoda|шкода|suzuki|сузуки/,['superb','vitara'],'Легковой автомобиль'],[/квартир/,['flat'],'Квартира'],[/офис/,['office'],'Офис'],[/дом|коттедж/,['house','dusk'],'Дом'],[/производ|здани|цех/,['hall'],'Здание']];
 for(const [r,ids,n] of W)if(r.test(s)){f.ids=ids;f.n=n;break}
 if(f.n||f.c)f.chips.push(f.n||f.c);
 const p=s.match(/(?:до|за|меньше|не дороже)\s*([\d.,\s]+)\s*(млн|миллион|тыс|т\.?р)?/);if(p){let n=parseFloat(p[1].replace(/\s/g,'').replace(',','.'));if(n){if(/тыс|т/.test(p[2]||''))n*=1e3;else if(p[2]||n<1000)n*=1e6;f.max=n;f.chips.push('до '+mln(n))}}
 const R=[[/челяб/,/Челяб/,'Челябинская обл.'],[/екат|свердл/,/Екат/,'Екатеринбург'],[/моск/,/Моск/,'Москва и область'],[/сочи|мор[яюе]/,/Сочи/,'Сочи'],[/тюмен/,/Тюмен/,'Тюмень'],[/ворон/,/Ворон/,'Воронеж'],[/омск/,/Омск/,'Омская обл.'],[/липец/,/Липец/,'Липецкая обл.'],[/перм/,/Перм/,'Пермь'],[/самар/,/Самар/,'Самара'],[/курган/,/Курган/,'Курганская обл.'],[/кемер/,/Кемер/,'Кемерово']];
 for(const [a,b,n] of R)if(a.test(s)){f.r=b;f.chips.push(n);break}
 if(/аукцион/.test(s)){f.m='Аукцион';f.chips.push('Аукцион')}if(/прям/.test(s)){f.m='Прямая продажа';f.chips.push('Прямая продажа')}
 return f}
const hit=(l,f)=>(!f.ids||f.ids.includes(l.id))&&(f.ids||!f.c||l.c===f.c)&&(!f.max||l.p&&l.p<=f.max)&&(!f.r||f.r.test(l.r))&&(!f.m||l.m===f.m);

/* панель помощника */
const mini=l=>`<a class="mini" href="#lot-${l.id}" data-lot="${l.id}">${thumb(l)}<span><b>${l.t}</b><small>${mln(l.p)}, ${l.r}</small></span></a>`;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let aiUp=false;
function say(h,who='bot'){const d=document.createElement('div');d.className='msg '+who;d.innerHTML=h;$('#log').append(d);if(who==='bot'&&aiUp&&!document.body.classList.contains('ai-open'))document.body.classList.add('ai-new');$('#log').scrollTo({top:1e6,behavior:'smooth'});return d}
function openAI(v,focus){document.body.classList.toggle('ai-open',v);$$('#rail,.aib').forEach(b=>b.setAttribute('aria-expanded',v));$('#rail').inert=v;$('.ai-in').inert=!v;if(v)document.body.classList.remove('ai-new');if(v&&focus)$('#ai input').focus()}
function quick(){const q=R.v==='cabinet'?cabQ():cur?['Какие обременения?','Какой задаток?','Что нужно для заявки?']:['Как вернуть задаток?','Нужна ли электронная подпись?','Как участвовать?'];$('#quick').innerHTML=q.map(x=>`<button data-q="${x}">${x}</button>`).join('')}
async function ask(q){q=q.trim();if(!q)return;const qa=answer(q);if(qa&&!cur&&R.v!=='cabinet'){openAI(true);say(esc(q),'me');await wait(300);say('<p>'+qa+'</p>');return}const id=++runId;openAI(true);say(esc(q),'me');const f=parse(q);
 if(cur&&!f.max&&!f.r&&!/найд|подбер|покаж|ищу/i.test(q))return lotAnswer(q,id);
 if(R.v==='cabinet'&&/дальше|срок|когда|документ|задат|срочн|сегодня|поднимать|побед|вернут|ставк/i.test(q))return cabAnswer(q,id);
 say('<p>Ищу подходящие лоты, покажу на странице поиска.</p>');await wait(500);if(id===runId){openAI(false);goFind(q)}}
async function lotAnswer(q,id){const l=byId(cur),s=q.toLowerCase(),d=say('<div class="work"><span>Читаю документы лота</span></div>');await wait(700);if(id!==runId)return;let a,src;
 if(/обремен|залог|огранич|аренд/.test(s)){a=l.enc;src='Выписка из реестра, стр. 2'}
 else if(/сколько|итог|всего|расход|задат|стоит/.test(s)){if(l.real){a='В карточке источника задаток не указан. Он есть в извещении и проекте договора, откройте раздел «Документы».';src='Карточка лота'}else a=`Задаток ${rub(dep(l))}, он войдёт в оплату. ${l.m==='Аукцион'?`Если цена вырастет на пять шагов по 5%, выйдет около ${rub(Math.round(l.p*1.25))}.`:`Итого ${rub(l.p)} без оформления.`}`;src=src||'Договор о задатке, п. 2.1'}
 else if(/заявк|нужно|документ|участв/.test(s)){a='Понадобятся паспорт, заявка по форме организатора и чек об оплате задатка. Для аукциона нужна ещё электронная подпись.';src='Условия участия, разд. 3'}
 else if(/осмотр|посмотр|приех/.test(s)){a=`Осмотр в городе ${l.r} по записи, с понедельника по пятницу.`;src='Извещение, п. 5'}
 else if(/вернут|возврат/.test(s)){a='Задаток возвращают в течение 5 рабочих дней, если вы не победили.';src='Договор о задатке, п. 4.2'}
 else{a='В документах примера ответа нет. Спросите про обременения, задаток, осмотр или заявку.';src=''}
 d.innerHTML=`<p>${a}</p>${src?`<small class="src">${src}</small>`:''}`;$('#log').scrollTo({top:1e6,behavior:'smooth'})}

