import {main,page,adminNav,notify} from '../app.js';
import {orders} from '../api/orders-api.js';
import {escape,money,date,badge,statuses} from '../utils/formatting.js';
page(async()=>{
 const nav=adminNav('orders');if(!nav)return;const id=new URLSearchParams(location.search).get('id');
 async function render(){const o=await orders.adminOne(id),next={NEW:['PROCESSING','CANCELLED'],PROCESSING:['SHIPPED','CANCELLED'],SHIPPED:['COMPLETED'],COMPLETED:[],CANCELLED:[]}[o.status];
  main.innerHTML=`${nav}<div class="page-head"><h1>Карточка заказа</h1>${badge(o.status)}</div><p class="order-number">${escape(o.id)}</p><p class="notice">${date(o.created_at)}</p><div class="cart-layout"><section><h2>Состав заказа</h2>${o.items.map(i=>`<div class="order-card"><b>${escape(i.name)}</b><p>${i.quantity} шт. × ${money(i.price)} = ${money(i.quantity*i.price)}</p></div>`).join('')}<h3>История статусов</h3>${o.history.map(h=>`<p class="notice">${date(h.changed_at)} · ${escape(statuses[h.status])}</p>`).join('')}</section><aside class="summary"><h2>${money(o.total)}</h2><p>${escape(o.name)}<br>${escape(o.email)}<br>${escape(o.phone)}</p><p class="notice">${escape(o.address)}</p>${next.length?`<form id="status-form"><label>Новый статус<select name="status">${next.map(s=>`<option value="${s}">${escape(statuses[s])}</option>`).join('')}</select></label><button class="button">Изменить статус</button></form>`:'<p class="notice">Заказ закрыт для изменений.</p>'}</aside></div>`;
  const form=document.querySelector('#status-form');if(form)form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true;try{await orders.status(id,form.elements.status.value);await render();notify('Статус обновлён');}catch(error){notify(error.message,true);b.disabled=false;}};
 }await render();
});
