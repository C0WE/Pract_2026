import {main,page,notify} from '../app.js';
import {request} from '../api/http.js';
page(async()=>{
 main.innerHTML=`<section class="auth-box"><div class="eyebrow">Рабочее пространство</div><h1>Вход для<br>менеджера</h1><p class="muted">Управляйте ассортиментом, остатками и заказами.</p><form id="login"><label>Логин<input name="username" autocomplete="username" required></label><label>Пароль<input name="password" type="password" autocomplete="current-password" required></label><button class="button" type="submit">Войти ↗</button><p id="login-error" class="error-text" role="alert"></p></form></section>`;
 document.querySelector('#login').onsubmit=async e=>{
  e.preventDefault();const data=new FormData(e.target),button=e.target.querySelector('button');button.disabled=true;
  const bytes=new TextEncoder().encode(data.get('username')+':'+data.get('password'));
  const auth='Basic '+btoa(String.fromCharCode(...bytes));
  try{const response=await fetch('/api/catalog/admin/session',{headers:{Authorization:auth}});if(!response.ok)throw new Error('Неверный логин или пароль');sessionStorage.setItem('managerAuth',auth);location.assign('/admin/products.html');}
  catch(error){document.querySelector('#login-error').textContent=error.message;notify(error.message,true);button.disabled=false;}
 };
});
