import {main,page} from '../app.js';
import {catalog} from '../api/catalog-api.js';
import {orders} from '../api/orders-api.js';
import {escape,money,image} from '../utils/formatting.js';
page(async()=>{
 const id=new URLSearchParams(location.search).get('id');
 if(!id)throw new Error('Не указан товар');
 const [{product:p,characteristics},stock]=await Promise.all([catalog.product(id),orders.availability(id)]);
 main.innerHTML=`<div class="breadcrumb"><a href="/">Главная</a> / <a href="/catalog.html">Каталог</a> / ${escape(p.name)}</div><section class="product-detail"><div class="product-visual"><img src="${image(p.icon)}" alt="${escape(p.name)}"></div><div class="product-info"><div class="eyebrow">${escape(p.brand)} / ${escape(p.category)}</div><h1>${escape(p.name)}</h1><p class="muted">${escape(p.description)}</p><span class="price">${money(p.price)}</span><p class="notice">${stock.available>0?`В наличии: ${stock.available} шт.`:'Сейчас нет в наличии'} · Артикул ${escape(p.sku)}</p><button class="button" data-add="${p.id}" ${stock.available>0?'':'disabled'}>Добавить в корзину <span>+</span></button><div class="specs"><h3>Характеристики</h3>${characteristics.map(c=>`<div><span class="muted">${escape(c.name)}</span><span>${escape(c.value)}</span></div>`).join('')||'<p class="notice">Характеристики уточняются</p>'}</div><ul class="check-list"><li>Актуальная цена проверяется при оформлении</li><li>Товар резервируется после создания заказа</li></ul></div></section>`;
});
