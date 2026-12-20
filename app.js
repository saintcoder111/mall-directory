(() => {
const main=document.querySelector('main'), page=main.dataset.page, p=new URLSearchParams(location.search);
const make=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n};
const href=(file,values)=>{const q=new URLSearchParams(values);for(const [k,v] of [...q])if(!v)q.delete(k);return file+(q.size?'?'+q:'')};
const link=(text,url)=>{const a=make('a',text);a.href=url;return a};
const norm=x=>String(x??'').trim().toLocaleLowerCase('ru').replace(/\s+/g,' ');
const by=(list,id)=>list.find(x=>x.id===id);
const rows=(target,list,render)=>{const ul=make('ul');ul.className='rows';for(const item of list){const li=make('li');render(li,item);ul.append(li)}target.append(ul)};
const info=(target,label,value)=>{if(value)target.append(make('p',`${label} — ${value}`))};
if(page!=='shops')return;
const q=p.get('q')||'',floor=p.get('floor')||'',category=p.get('category')||'',id=p.get('id');
const state={q,floor,category};const form=main.querySelector('form'), result=document.querySelector('#results');
form.elements.q.value=q;
for(const [field,list] of [['floor',MALL.floors],['category',MALL.categories]]){
 const select=form.elements[field];for(const item of list)select.add(new Option(item.name,item.id));select.value=state[field];if(select.selectedIndex<0)select.selectedIndex=0;
}
if(id){
 const shop=by(MALL.shops,id);main.replaceChildren(link('Вернуться в каталог',href('shops.html',state)),make('h1',shop?.name||'Магазин не найден'));
 if(!shop)return;document.title=shop.name+' | '+MALL.center.name;
 info(main,'Категория',by(MALL.categories,shop.category)?.name);info(main,'Этаж',by(MALL.floors,shop.floor)?.name);info(main,'Помещение',shop.room);info(main,'Расположение',shop.location);info(main,'Часы магазина',shop.hours||'не указаны');return;
}
const needle=norm(q);const matches=MALL.shops.filter(s=>(!floor||s.floor===floor)&&(!category||s.category===category)&&needle.split(' ').every(w=>norm([s.name,by(MALL.categories,s.category)?.name,...(s.tags||[])].join(' ')).includes(w))).sort((a,b)=>Number(norm(b.name)===needle)-Number(norm(a.name)===needle)||a.name.localeCompare(b.name,'ru'));
if(!matches.length){if(needle||floor||category)result.replaceChildren(make('p','Магазин не найден. Попробуйте другое название или сбросьте фильтры.'));return}
result.replaceChildren();rows(result,matches,(li,s)=>{li.append(link(s.name,href('shops.html',{...state,id:s.id})));info(li,'Категория',by(MALL.categories,s.category)?.name);info(li,'Этаж',by(MALL.floors,s.floor)?.name);info(li,'Часы магазина',s.hours||'не указаны')});
})();
