import {main,page} from '../app.js';
import {orders} from '../api/orders-api.js';
import {escape,money,date,badge} from '../utils/formatting.js';
page(async()=>{
 const id=new URLSearchParams(location.search).get('id');
 main.innerHTML='<div class="breadcrumb"><a href="/">Главная</a> / Мои заказы</div><div class="page-head"><h1>Мои заказы</h1></div>';
 if(id){const o=await orders.one(id);main.innerHTML+=`<article class="order-card"><div class="order-meta"><div><div class="eyebrow">Заказ оформлен</div><p class="order-number">${escape(o.id)}</p></div>${badge(o.status)}</div><p class="muted">${date(o.created_at)}</p><ul>${o.items.map(i=>`<li>${escape(i.name)} × ${i.quantity} — ${money(i.price*i.quantity)}</li>`).join('')}</ul><p><b>Итого: ${money(o.total)}</b></p><p class="notice">Получатель: ${escape(o.name)}<br>Адрес: ${escape(o.address)}</p><h3>История заказа</h3>${o.history.map(h=>`<p class="notice">${date(h.changed_at)} · ${badge(h.status)}</p>`).join('')}<a class="text-button" href="/order.html">Все мои заказы</a></article>`;}
 else{const list=await orders.mine();main.innerHTML+=list.length?list.map(o=>`<a class="order-card order-link" href="/order.html?id=${o.id}"><div class="order-meta"><span class="order-number">${escape(o.id)}</span>${badge(o.status)}</div><p class="notice">${date(o.created_at)}</p><span class="price">${money(o.total)}</span></a>`).join(''):'<div class="empty"><h2>Ваш первый заказ ещё впереди</h2><p>После оформления он появится здесь.</p><a class="button" href="/catalog.html">Открыть каталог ↗</a></div>';}
 main.innerHTML+='<p class="notice">Заказы доступны в этом браузере, пока сохранены его данные.</p>';
});
