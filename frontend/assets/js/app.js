import {header} from './components/header.js';
import {footer} from './components/footer.js';
import {notify} from './components/notifications.js';
import {orders} from './api/orders-api.js';
import {escape} from './utils/formatting.js';
header();footer();
export const main=document.querySelector('#main');
export async function refreshCount() {
 if(!localStorage.getItem('cartToken')) return;
 try { const cart=await orders.cart();document.querySelector('#cart-count').textContent=`(${cart.items.reduce((s,i)=>s+i.quantity,0)})`; } catch { /* Page actions surface API errors. */ }
}
refreshCount();
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-add]');if(!button)return;
 button.disabled=true;
 try { const cart=await orders.cart();const old=cart.items.find(i=>i.productId===Number(button.dataset.add));await orders.put(button.dataset.add,(old?.quantity||0)+1);await refreshCount();notify('Товар добавлен в корзину'); }
 catch(e){notify(e.message,true);}finally{button.disabled=false;}
});
export async function page(fn) { try { await fn(); } catch(e) { main.innerHTML=`<div class="section error-box"><h2>Не удалось загрузить страницу</h2><p>${escape(e.message)}</p><button class="button" id="retry">Повторить</button></div>`;document.querySelector('#retry').onclick=()=>location.reload(); } }
export function adminNav(selected) {
 if(!sessionStorage.getItem('managerAuth')){location.replace('/login.html');return '';}
 return `<nav class="admin-nav" aria-label="Панель менеджера">${[['products','Товары'],['stock','Остатки'],['orders','Заказы']].map(([key,label])=>`<a class="${selected===key?'selected':''}" href="/admin/${key}.html">${label}</a>`).join('')}<button class="text-button" id="logout">Выйти</button></nav>`;
}
document.addEventListener('click',e=>{if(e.target.id==='logout'){sessionStorage.removeItem('managerAuth');location.assign('/login.html');}});
export {notify};
