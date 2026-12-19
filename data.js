const MALL=(()=>{
const groups=[
[['Бумажный карман','Книги'],['Пенка и крошка','Кофейня'],['Мята и лён','Товары для дома'],['Цветочная полка','Цветы'],['Тихий объектив','Фотоуслуги'],['Ровный шов','Ателье']],
[['Городской шов','Одежда'],['Лёгкий шаг','Обувь'],['Угол света','Освещение'],['Северная нить','Одежда'],['Полка звука','Электроника'],['Берег часов','Часы и аксессуары']],
[['Тесто и дым','Пиццерия'],['Суп и ложка','Кафе'],['Маленький космос','Игрушки'],['Белый экран','Кинотеатр'],['Круг игры','Настольные игры'],['Яблочная пауза','Десерты']]];
const categories=[...new Set(groups.flat().map(x=>x[1]))].map((name,i)=>({id:'c'+i,name}));
return {center:{name:'ТЦ «Синий пролёт»',hours:'Ежедневно с 10:00 до 22:00',address:'Улица Маячных Галерей, район Верхние Террасы'},floors:groups.map((_,i)=>({id:String(i+1),name:(i+1)+' этаж'})),categories,shops:groups.flatMap((rows,i)=>rows.map(([name,cat],j)=>{const room=(i+1)*100+j+1;return {id:String(room),name,category:categories.find(c=>c.name===cat).id,floor:String(i+1),room:String(room),hours:cat==='Кинотеатр'?'12:00–22:00':'10:00–21:00',tags:[]}})),events:[],offers:[],venues:[],services:[],contacts:{},travel:{},leasing:{}};
})();
(()=>{'use strict';
const main=document.querySelector('main'), page=main?.dataset.page;
const node=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
const link=(text,href)=>{const a=node('a',text);a.href=href;return a};
if(!document.querySelector('link[href="showcase.css"]')){const sheet=node('link');sheet.rel='stylesheet';sheet.href='showcase.css';document.head.append(sheet)}
const brand=document.querySelector('.mast .brand');if(brand)brand.textContent='Синий пролёт';
if(page!=='index')document.title=document.title.split(' | ')[0]+' | '+MALL.center.name;
const note=node('p','Синий пролёт — вымышленный ТЦ. Все адреса, магазины, часы и предложения приведены для демонстрации.');note.className='wrap demo-disclosure';document.querySelector('header')?.after(note);
const foot=document.querySelector('footer');if(foot){foot.classList.add('showcase-footer');const grid=node('div');grid.className='wrap showcase-foot';const group=(title,...children)=>{const div=node('div');div.append(node('h2',title),...children);grid.append(div)};
group('Синий пролёт',node('p',MALL.center.hours),node('p','Демонстрационный проект'));group('Посетителям',link('Магазины','shops.html'),link('Карта этажей','demo-map.html'),link('Как добраться','visit.html'));group('Связь и аренда',node('p','info@blue-span.example'),node('p','Телефон не подключён'),link('Аренда помещений','lease.html'));foot.replaceChildren(grid)}
const section=(title,...text)=>{const s=node('section');s.append(node('h2',title),...text.map(x=>node('p',x)));return s};
if(page==='events'){main.replaceChildren(node('h1','События'),section('Суббота, 14:00','Мастерская открыток. Атриум, 1 этаж. Бумагу и конверты выдают на месте.'),section('Воскресенье, 16:00','Чтение вслух. Книжный уголок, 2 этаж. Вход свободный, мест 20.'))}
if(page==='offers'){main.replaceChildren(node('h1','Акции'),section('Бумажный карман','Закладка при покупке двух книг по воскресеньям. Одна закладка на чек, пока есть в наличии.'),section('Пенка и крошка','Кофе и выпечка за 290 ₽ по пятницам до 12:00. Набор действует только в кофейне.'))}
if(page==='visit'){main.replaceChildren(node('h1','Как добраться и контакты'),node('p',MALL.center.address),node('p',MALL.center.hours));for(const [id,title,copy] of [['walking','Пешком','Главный вход со стороны площади Фонарей.'],['transit','Общественным транспортом','Условная остановка «Площадь Фонарей». Вход со стороны площади.'],['driving','На автомобиле','Въезд на парковку со стороны Галерейного проезда. Парковка с 09:00 до 23:00. Первый час без оплаты, далее 150 ₽ за час; оплата в паркомате.']]){const s=section(title,copy);s.id=id;main.append(s)}main.append(section('Контакты посетителей','Стойка информации на 1 этаже, рядом с главным входом.','Доступный вход со стороны площади. Почта для макета: info@blue-span.example.'))}
if(page==='lease')main.replaceChildren(node('h1','Аренда помещений'),section('Форматы','Островки, магазины и помещения для кафе.','В обращении укажите профиль, формат и желаемую площадь. Почта для макета: leasing@blue-span.example.'));
if(page==='shops')main.addEventListener('click',()=>{});
const toggle=document.getElementById('model-toggle'), stage=document.querySelector('.model-stage');if(toggle&&stage){const mq=matchMedia('(prefers-reduced-motion: reduce)');let paused=false;const sync=()=>{stage.classList.toggle('can-spin',!mq.matches);stage.classList.toggle('paused',paused);toggle.hidden=mq.matches;toggle.textContent=paused?'Продолжить вращение':'Приостановить вращение'};toggle.addEventListener('click',()=>{paused=!paused;sync()});mq.addEventListener('change',sync);sync()}
})();
