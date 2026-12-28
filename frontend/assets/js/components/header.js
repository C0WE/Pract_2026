export function header() {
 const page=document.body.dataset.page;
 document.querySelector('#header').innerHTML=`<div class="topline">Техника, с которой дома лучше · Учебный проект</div><div class="container nav"><a class="logo" href="/"><img src="/assets/icons/logo.svg" alt="">контур</a><nav class="nav-links" aria-label="Главное меню"><a href="/catalog.html" class="${page==='catalog'?'active':''}">Каталог</a><a href="/order.html">Мои заказы</a></nav><div class="nav-tools"><a href="/login.html" aria-label="Вход для менеджера">Менеджер ↗</a><a href="/cart.html">Корзина <span id="cart-count"></span> ↗</a></div></div>`;
}
