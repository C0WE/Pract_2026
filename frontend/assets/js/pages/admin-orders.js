import {main,page,adminNav} from '../app.js';
import {orders} from '../api/orders-api.js';
import {escape,money,date,badge} from '../utils/formatting.js';
page(async()=>{
 const nav=adminNav('orders');if(!nav)return;const list=await orders.all();
 main.innerHTML=`${nav}<div class="page-head"><h1>Заказы покупателей</h1></div>${list.length?`<div class="table-wrap"><table class="admin-table"><thead><tr><th>Номер</th><th>Дата</th><th>Покупатель</th><th>Сумма</th><th>Статус</th></tr></thead><tbody>${list.map(o=>`<tr><td><a href="/admin/order-details.html?id=${o.id}">${escape(o.id.slice(0,8))}</a></td><td>${date(o.created_at)}</td><td>${escape(o.name)}</td><td>${money(o.total)}</td><td>${badge(o.status)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><h2>Заказов пока нет</h2><p>Новые заказы появятся здесь.</p></div>'}`;
});
