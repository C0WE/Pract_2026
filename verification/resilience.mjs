import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
const base=process.env.BASE_URL||'http://localhost:8080';
const auth='Basic '+Buffer.from(`${process.env.ADMIN_USER||'manager'}:${process.env.ADMIN_PASSWORD||'practice-manager-2026'}`).toString('base64');
function docker(...args){const r=spawnSync('docker',['compose',...args],{encoding:'utf8',timeout:120000});if(r.status!==0)throw new Error(r.stderr||r.error||'Docker command failed');}
async function api(path,{method='GET',body,token,admin=false,status=200}={}){
 let r;
 for(let attempt=0;;attempt++) {
  try {
   r=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{'X-Cart-Token':token}:{}),...(admin?{Authorization:auth}:{})},body:body?JSON.stringify(body):undefined});
   if(method==='GET' && [502,503].includes(r.status) && attempt<9) {await new Promise(resolve=>setTimeout(resolve,500));continue;}
   break;
  } catch(error) {
   if(method!=='GET' || attempt>=9)throw error;
   await new Promise(resolve=>setTimeout(resolve,500));
  }
 }
 const data=await r.json();assert.equal(r.status,status,JSON.stringify(data));return data;
}
const token=(await api('/api/orders/carts',{method:'POST'})).token;
await api('/api/orders/cart/items/5',{method:'PUT',token,body:{quantity:1}});
const input={name:'Проверка отказа',email:'resilience@example.test',phone:'+7 900 000-00-00',address:'Учебный адрес',requestKey:crypto.randomUUID()};
const stockBefore=await api('/api/orders/admin/stock',{admin:true});
try {
 docker('stop','catalog-service');
 await api('/api/orders/checkout',{method:'POST',token,body:input,status:503});
 assert.deepEqual(await api('/api/orders/mine',{token}),[]);
 assert.deepEqual(await api('/api/orders/admin/stock',{admin:true}),stockBefore);
}finally{docker('up','-d','--wait','catalog-service');}
assert.equal((await api('/api/orders/cart',{token})).items.length,1);
const order=await api('/api/orders/checkout',{method:'POST',token,body:input});
await api(`/api/orders/admin/orders/${order.id}/status`,{method:'PATCH',admin:true,body:{status:'CANCELLED'}});
const ordersBefore=await api('/api/orders/admin/orders',{admin:true});
const currentStock=await api('/api/orders/admin/stock',{admin:true});
try {docker('stop');}finally{docker('up','-d','--wait');}
assert.deepEqual(await api('/api/orders/admin/orders',{admin:true}),ordersBefore);
assert.deepEqual(await api('/api/orders/admin/stock',{admin:true}),currentStock);
assert.equal((await api(`/api/orders/mine/${order.id}`,{token})).status,'CANCELLED');
const result={passed:true,at:new Date().toISOString(),catalogOutageRollback:true,cartPreserved:true,retryAfterRecovery:true,persistenceAfterRestart:true};
await mkdir(new URL('./comparison-results/',import.meta.url),{recursive:true});
await writeFile(new URL('./comparison-results/resilience.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
