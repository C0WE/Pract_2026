import {main,page,adminNav} from '../app.js';
import {catalog} from '../api/catalog-api.js';
import {escape,money} from '../utils/formatting.js';
page(async()=>{
 const nav=adminNav('products');if(!nav)return;const products=await catalog.adminProducts();
 main.innerHTML=`${nav}<div class="page-head"><h1>Товары</h1><a class="button" href="/admin/product-edit.html">Добавить товар +</a></div><div class="table-wrap"><table class="admin-table"><thead><tr><th>Артикул</th><th>Название</th><th>Категория</th><th>Цена</th><th>В продаже</th><th></th></tr></thead><tbody>${products.map(p=>`<tr><td>${escape(p.sku)}</td><td>${escape(p.name)}</td><td>${escape(p.category)}</td><td>${money(p.price)}</td><td>${p.active?'Да':'Нет'}</td><td><a href="/admin/product-edit.html?id=${p.id}">Изменить</a></td></tr>`).join('')}</tbody></table></div>`;
});
