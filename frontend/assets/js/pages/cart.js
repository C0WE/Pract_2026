import {main,page,notify,refreshCount} from '../app.js';
import {orders} from '../api/orders-api.js';
import {escape,money,image} from '../utils/formatting.js';
async function render(){
 const cart=await orders.cart();
 main.innerHTML=`<div class="breadcrumb"><a href="/">Главная</a> / Корзина</div><div class="page-head"><h1>Ваша корзина</h1><a href="/catalog.html" class="text-button">Продолжить выбор ↗</a></div>`;
 if(!cart.items.length){main.innerHTML+='<div class="empty"><h2>Здесь пока пусто</h2><p>Найдите технику, которая сделает ваш день удобнее.</p><a class="button" href="/catalog.html">Перейти в каталог ↗</a></div>';return;}
 main.innerHTML+=`<div class="cart-layout"><section>${cart.items.map(i=>`<article class="cart-line"><img src="${image(i.icon)}" alt=""><div><h3><a href="/product.html?id=${i.productId}">${escape(i.name)}</a></h3><small>${money(i.price)} за шт.</small><div class="cart-line-controls"><label class="muted">Количество <input class="quantity" type="number" min="1" max="99" value="${i.quantity}" data-qty="${i.productId}" aria-label="Количество ${escape(i.name)}"></label><button class="text-button" data-remove="${i.productId}">Удалить</button></div>${i.quantity>i.available?`<small class="error-text">${i.unavailable?'Товар снят с продажи — удалите его из корзины':`Доступно только ${i.available} шт.`}</small>`:''}</div><span class="price">${money(i.price*i.quantity)}</span></article>`).join('')}</section><aside class="summary"><h2>Ваш заказ</h2><div class="row"><span>Товаров</span><span>${cart.items.reduce((s,i)=>s+i.quantity,0)}</span></div><div class="row total"><span>Итого</span><span>${money(cart.total)}</span></div><a class="button" href="/checkout.html">Оформить заказ ↗</a><p class="notice">Окончательная стоимость и наличие проверяются при оформлении.</p></aside></div>`;
 document.querySelectorAll('[data-qty]').forEach(input=>input.onchange=()=>change(input.dataset.qty,Number(input.value)));
 document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>change(b.dataset.remove,0));
}
async function change(id,quantity){try{await orders.put(id,quantity);await render();await refreshCount();}catch(e){notify(e.message,true);await render();}}
page(render);
