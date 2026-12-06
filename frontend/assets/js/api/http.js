export async function request(path,{method='GET',body,admin=false,cart=false}={}) {
 const headers={};
 if(body!==undefined) headers['Content-Type']='application/json';
 if(admin) headers.Authorization=sessionStorage.getItem('managerAuth')||'';
 if(cart) headers['X-Cart-Token']=await cartToken();
 let response;
 try { response=await fetch(path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}); }
 catch { throw new Error('Не удалось соединиться с сервером. Проверьте подключение.'); }
 const data=await response.json().catch(()=>({}));
 if(!response.ok) {
  if(response.status===401 && admin) { sessionStorage.removeItem('managerAuth');location.assign('/login.html'); }
  throw new Error(data.message||`Ошибка сервера (${response.status})`);
 }
 return data;
}
let creating;
export async function cartToken() {
 let token=localStorage.getItem('cartToken');
 if(!token) {
  creating??=request('/api/orders/carts',{method:'POST'}).then(data=>{localStorage.setItem('cartToken',data.token);return data.token;}).finally(()=>{creating=null;});
  token=await creating;
 }
 return token;
}
