import {main,page,notify} from '../app.js';
import {catalog} from '../api/catalog-api.js';
import {productCard} from '../components/product-card.js';
import {escape} from '../utils/formatting.js';
page(async()=>{
 const params=new URLSearchParams(location.search);
 const [categories,brands]=await Promise.all([catalog.categories(),catalog.brands()]);
 const options=items=>items.map(i=>`<option value="${i.id}">${escape(i.name)}</option>`).join('');
 main.innerHTML=`<div class="breadcrumb"><a href="/">Главная</a> / Каталог</div><div class="page-head"><div><div class="eyebrow">Выбирайте под себя</div><h1>Каталог техники</h1></div></div><div class="catalog-layout"><aside class="filter-panel"><h3>Найти нужное</h3><form id="filters"><label>Название<input name="q" placeholder="Например, кофемашина" maxlength="100"></label><label>Категория<select name="category"><option value="">Все категории</option>${options(categories)}</select></label><label>Бренд<select name="brand"><option value="">Все бренды</option>${options(brands)}</select></label><label>Цена от, ₽<input type="number" name="min" min="0" step="0.01" placeholder="0"></label><label>Цена до, ₽<input type="number" name="max" min="0" step="0.01" placeholder="100 000"></label><button class="button" type="submit">Применить</button><button class="text-button" type="reset">Сбросить фильтры</button></form></aside><section><div class="catalog-toolbar"><span id="results-count" role="status"></span><label>Порядок товаров<select id="sort"><option value="default">По умолчанию</option><option value="price_asc">Сначала дешевле</option><option value="price_desc">Сначала дороже</option></select></label></div><div id="products" class="product-grid"></div></section></div>`;
 const form=document.querySelector('#filters'),sort=document.querySelector('#sort');
 for(const [key,value] of params) if(form.elements[key])form.elements[key].value=value;
 sort.value=params.get('sort')||'default';
 let generation=0;
 async function load(){
  const current=++generation;
  const data=Object.fromEntries([...new FormData(form)].filter(([,value])=>value!==''));data.sort=sort.value;
  if(data.min && data.max && Number(data.min)>Number(data.max)){notify('Минимальная цена больше максимальной',true);return;}
  history.replaceState(null,'','?'+new URLSearchParams(data));
  try{const products=await catalog.products(data);if(current!==generation)return;
   document.querySelector('#results-count').textContent=`Найдено товаров: ${products.length}`;
   document.querySelector('#products').innerHTML=products.length?products.map(productCard).join(''):'<div class="empty full"><h2>Пока ничего не нашли</h2><p>Измените запрос или сбросьте фильтры.</p></div>';
  }catch(e){notify(e.message,true);}
 }
 form.onsubmit=e=>{e.preventDefault();load();};form.onreset=()=>setTimeout(load,0);sort.onchange=load;await load();
});
