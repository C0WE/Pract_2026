import {main,page,notify} from '../app.js';
import {orders} from '../api/orders-api.js';
import {money} from '../utils/formatting.js';
page(async()=>{
 const cart=await orders.cart();if(!cart.items.length){location.replace('/cart.html');return;}
 main.innerHTML=`<div class="breadcrumb"><a href="/cart.html">Корзина</a> / Оформление</div><div class="page-head"><h1>Оформление заказа</h1></div><div class="cart-layout"><form id="checkout" class="checkout-form"><h2>Контактные данные</h2><div class="form-grid"><label class="full">Имя<input name="name" autocomplete="name" maxlength="120" required></label><label>Электронная почта<input name="email" type="email" autocomplete="email" maxlength="200" required></label><label>Телефон<input name="phone" type="tel" autocomplete="tel" pattern="[+0-9() \\-]{7,40}" maxlength="40" required placeholder="+7 999 123-45-67"></label><label class="full">Адрес доставки<textarea name="address" autocomplete="street-address" maxlength="500" required></textarea></label></div><p class="notice">Это учебный магазин. Используйте вымышленные контактные данные. Оплата не производится.</p><button class="button" type="submit">Подтвердить заказ ↗</button><p id="checkout-error" role="alert" class="error-text"></p></form><aside class="summary"><h2>В заказе</h2><div class="row"><span>Позиций</span><span>${cart.items.length}</span></div><div class="row total"><span>Итого сейчас</span><span>${money(cart.total)}</span></div><p class="notice">При подтверждении сервер проверит актуальные цены и зарезервирует товары.</p></aside></div>`;
 let key=sessionStorage.getItem('checkoutKey');if(!key){key=crypto.randomUUID();sessionStorage.setItem('checkoutKey',key);}
 document.querySelector('#checkout').onsubmit=async e=>{
  e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;document.querySelector('#checkout-error').textContent='';
  try{const result=await orders.checkout({...Object.fromEntries(new FormData(e.target)),requestKey:key});sessionStorage.removeItem('checkoutKey');location.assign('/order.html?id='+result.id);}
  catch(error){document.querySelector('#checkout-error').textContent=error.message;notify(error.message,true);button.disabled=false;}
 };
});
