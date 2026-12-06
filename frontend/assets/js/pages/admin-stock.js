import {main,page,adminNav,notify} from '../app.js';
import {catalog} from '../api/catalog-api.js';
import {orders} from '../api/orders-api.js';
import {escape} from '../utils/formatting.js';
page(async()=>{
 const nav=adminNav('stock');if(!nav)return;
 async function render(){const [products,stock]=await Promise.all([catalog.adminProducts(),orders.stock()]);
  main.innerHTML=`${nav}<div class="page-head"><h1>Остатки товаров</h1></div><p class="notice">Общее количество включает резерв. Уменьшить остаток ниже резерва нельзя.</p><div class="table-wrap"><table class="admin-table"><thead><tr><th>Товар</th><th>Всего</th><th>Резерв</th><th>Доступно</th><th></th></tr></thead><tbody>${products.map(p=>{const s=stock.find(x=>x.product_id===p.id)||{quantity:0,reserved:0,available:0};return `<tr><td>${escape(p.name)}</td><td><input type="number" id="qty-${p.id}" min="${s.reserved}" max="1000000" value="${s.quantity}" aria-label="Остаток ${escape(p.name)}" ${p.active?'':'disabled'}></td><td>${s.reserved}</td><td>${s.available}</td><td>${p.active?`<button class="button small" data-stock="${p.id}">Сохранить</button>`:'Снят с продажи'}</td></tr>`;}).join('')}</tbody></table></div>`;
  document.querySelectorAll('[data-stock]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const input=document.querySelector('#qty-'+b.dataset.stock);if(!input.reportValidity())return;await orders.saveStock(b.dataset.stock,Number(input.value));await render();notify('Остаток обновлён');}catch(e){notify(e.message,true);}finally{b.disabled=false;}});
 }await render();
});
