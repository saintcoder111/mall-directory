(function(){const root=document.getElementById('mall-map');if(!root)return;
const names=[['Бумажный карман','Пенка и крошка','Мята и лён','Цветочная полка','Тихий объектив','Ровный шов'],['Городской шов','Лёгкий шаг','Угол света','Северная нить','Полка звука','Берег часов'],['Тесто и дым','Суп и ложка','Маленький космос','Белый экран','Круг игры','Яблочная пауза']];
const plans=[[[24,24,143,100],[175,24,108,100],[291,50,217,74],[24,174,196,93],[228,174,118,93],[354,174,268,93]],[[24,24,174,100],[206,24,77,100],[291,50,217,74],[24,174,149,93],[181,174,232,93],[421,174,201,93]],[[24,24,112,100],[144,24,139,100],[291,50,217,74],[24,174,303,93],[335,174,147,93],[490,174,132,93]]];
const scene=root.querySelector('.scene'), info=root.querySelector('output'), buttons=[...root.querySelectorAll('button[data-floor]')];
const outline='M8 12H281V4H382V29H524V87H640V285H394V294H269V285H8Z';
let floor=0;
for(let f=1;f<=3;f++){
 const layer=document.createElement('div'); layer.className='layer';layer.style.setProperty('--z',`${(f-2)*38}px`);
 const rooms=plans[f-1];
 layer.innerHTML=`<svg viewBox="0 0 648 300" aria-hidden="true"><path class="shell" d="${outline}"/><path class="hall" d="M22 149H620"/><text x="38" y="144">Галерея</text><text x="542" y="125">Атриум</text><path class="atrium" d="M533 134H611V164H533Z"/><ellipse class="atrium-core" cx="320" cy="149" rx="33" ry="17"/><path class="atrium-bridge" d="M290 149H350"/>${rooms.map(([x,y,w,h],i)=>`<g class="unit" data-i="${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/><text x="${x+w/2}" y="${y+h/2}" text-anchor="middle">${f*100+i+1}</text><text class="shop-name" x="${x+w/2}" y="${y+h/2+17}" text-anchor="middle">${names[f-1][i]}</text></g>`).join('')}</svg>`;
 scene.append(layer);

}
const exterior=document.createElement('div');exterior.className='exterior';exterior.setAttribute('aria-hidden','true');scene.append(exterior);
const perimeter=[[8,12],[281,12],[281,4],[382,4],[382,29],[524,29],[524,87],[640,87],[640,285],[394,285],[394,294],[269,294],[269,285],[8,285],[8,12]];
for(let i=0;i<perimeter.length-1;i++){const [x,y]=perimeter[i],[u,v]=perimeter[i+1];const wall=document.createElement('div');wall.className='face-wall';wall.style.left=`${x/648*100}%`;wall.style.top=`${y/300*100}%`;wall.style.width=`${Math.hypot(u-x,v-y)/648*100}%`;wall.style.transform=`translateZ(43px) rotateZ(${Math.atan2(v-y,u-x)}rad) rotateX(-90deg)`;if(i===0){const sign=document.createElement('span');sign.textContent='Синий пролёт';wall.append(sign)}exterior.append(wall)}
exterior.insertAdjacentHTML('beforeend',`<svg class="roofline" viewBox="0 0 648 300"><path d="${outline}"/><path class="roof-panels" d="M41 54H251V98H41Z M389 54H496V98H389Z M432 194H591V237H432Z"/><ellipse class="skylight" cx="320" cy="149" rx="69" ry="48"/><path class="roof-ribs" d="M252 149H388M320 101V197M270 118L370 180M270 180L370 118"/></svg>`);
const select=root.querySelector('select');
const whole=root.querySelector('#whole');
function frameRoom(rect){const zoom=rect?(matchMedia('(max-width:650px)').matches?1.55:1.75):1;
const [x,y,w,h]=rect||[324,150,0,0];scene.style.setProperty('--pan-x',`${(0.5-(x+w/2)/648)*100*zoom}%`);scene.style.setProperty('--pan-y',`${(0.5-(y+h/2)/300)*100*zoom}%`);scene.style.setProperty('--zoom',zoom);whole.hidden=!rect;}
function selectRoom(i){const layer=scene.children[floor-1];if(!layer)return;layer.querySelectorAll('.unit').forEach((u,j)=>u.classList.toggle('selected',j===i));select.value=String(i);info.textContent=i<0?'Выберите павильон':`${names[floor-1][i]}, помещение ${floor*100+i+1}`;frameRoom(plans[floor-1][i]);}
select.onchange=()=>selectRoom(Number(select.value));
function choose(f){frameRoom();floor=f;root.dataset.floor=f;root.querySelector('.camera').style.setProperty('--depth',`${(2-f)*38}px`);buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.floor)===f)));[...scene.querySelectorAll('.layer')].forEach((el,i)=>{el.classList.toggle('above',!!f&&i+1>f);el.classList.toggle('active',i+1===f);el.querySelectorAll('.unit').forEach(u=>u.classList.remove('selected'))});select.hidden=!f;select.replaceChildren(new Option('Выберите павильон','-1'),...(names[f-1]||[]).map((n,i)=>new Option(n,String(i))));info.textContent=f?`${f} этаж. Выберите павильон.`:'Общий вид здания';}
buttons.forEach(b=>b.onclick=()=>choose(Number(b.dataset.floor)));
root.querySelector('#pause').onclick=e=>{const off=root.classList.toggle('paused');e.currentTarget.setAttribute('aria-pressed',String(off));e.currentTarget.textContent=off?'Продолжить вращение':'Пауза вращения'};
const categories=[['Книги','Кофейня','Товары для дома','Цветы','Фотоуслуги','Ателье'],['Одежда','Обувь','Освещение','Одежда','Электроника','Часы и аксессуары'],['Пиццерия','Кафе','Игрушки','Кинотеатр','Настольные игры','Десерты']];
const catalog=names.flatMap((items,level)=>items.map((name,i)=>({name,i,f:level+1,room:(level+1)*100+i+1,category:categories[level][i]})));
const form=root.querySelector('#find'), results=root.querySelector('#matches'), status=root.querySelector('#status');
function navigate(f,room,q){const params=new URLSearchParams();if(f)params.set('floor',f);if(room)params.set('room',room);if(q)params.set('q',q);try{history.pushState(null,'',location.pathname+(params.size?'?'+params:''))}catch{}render(params)}
const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const aliases={Кофейня:'кофе напитки',Кинотеатр:'кино фильмы',Пиццерия:'пицца еда',Кафе:'еда обед',Книги:'книжный чтение',Ателье:'ремонт одежды',Электроника:'техника гаджеты',Десерты:'сладости кафе','Фотоуслуги':'фото фотография'};
const index=catalog.map(s=>({...s,key:normalize(s.name),tokens:normalize([s.name,s.category,s.room,aliases[s.category]||''].join(' ')).split(' ')}));
function edits(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next}return row[b.length]}
function suggest(query){const q=normalize(query);results.replaceChildren();results.hidden=!q;status.textContent='';if(!q)return;
const ranked=index.map(s=>{const points=q.split(' ').map(w=>Math.max(0,...s.tokens.map(t=>t===w?6:t.startsWith(w)?4:t.includes(w)?2:w.length>=4&&edits(w,t)===1?1:0)));return {s,score:points.every(Boolean)?points.reduce((a,b)=>a+b,0)+(s.key===q?15:0):0}}).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.s.room-b.s.room);
status.textContent=ranked.length?'Подходящих магазинов: '+ranked.length:'Нет совпадений. Попробуйте название или категорию.';
for(const {s} of ranked.slice(0,8)){const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=s.name+' — '+s.f+' этаж';b.onclick=()=>{navigate(s.f,s.room,query.trim());whole.focus({preventScroll:true});root.querySelector('.stage').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};li.append(b);results.append(li)}}
function render(params){const room=catalog.find(s=>String(s.room)===params.get('room')),req=Number(params.get('floor')),f=room?.f||([1,2,3].includes(req)?req:0),q=params.get('q')||'';
if(floor!==f)choose(f);if(room)selectRoom(room.i);else if(f)selectRoom(-1);form.elements.q.value=q;suggest(q)}
form.elements.q.addEventListener('input',e=>suggest(e.target.value));
whole.onclick=()=>{navigate(floor,null,form.elements.q.value.trim());select.focus({preventScroll:true})};
buttons.forEach(b=>b.onclick=()=>navigate(Number(b.dataset.floor),null,form.elements.q.value.trim()));
function openRoom(i){if(floor&&i>=0)navigate(floor,floor*100+i+1,form.elements.q.value.trim());else navigate(floor,null,form.elements.q.value.trim())}
scene.addEventListener('click',e=>{const room=e.target.closest('.unit');if(room&&floor)openRoom(Number(room.dataset.i))});
select.onchange=()=>openRoom(Number(select.value));
form.onsubmit=e=>{e.preventDefault();navigate(floor,null,form.elements.q.value.trim())};
window.addEventListener('popstate',()=>render(new URLSearchParams(location.search)));
choose(0);render(new URLSearchParams(location.search));

})();
