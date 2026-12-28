import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const shop=process.env.BASE_URL||'http://localhost:8080';
const prom=process.env.PROMETHEUS_URL||'http://localhost:9090';
const grafana=process.env.GRAFANA_URL||'http://localhost:3000';
const basic=(user,password)=>'Basic '+Buffer.from(user+':'+password).toString('base64');
const shopAuth=basic(process.env.ADMIN_USER||'manager',process.env.ADMIN_PASSWORD||'practice-manager-2026');
const grafanaAuth=basic(process.env.GRAFANA_ADMIN_USER||'admin',process.env.GRAFANA_ADMIN_PASSWORD||'practice-grafana-2026');
let checks=0;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function json(url,{method='GET',body,headers={},status=200}={}) {
 const r=await fetch(url,{method,headers:{...headers,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 assert.equal(r.status,status,`${method} ${new URL(url).pathname}: ${r.status}`);checks++;
 return await r.json();
}
async function query(expression){const r=await json(prom+'/api/v1/query?'+new URLSearchParams({query:expression}));assert.equal(r.status,'success');return r.data.result;}
async function value(expression){const rows=await query(expression);assert.ok(rows.length,`No metric: ${expression}`);return Number(rows[0].value[1]);}
async function until(fn,label){let last;for(let i=0;i<60;i++){try{if(await fn())return;}catch(e){last=e;}await delay(500);}throw new Error(`Timed out: ${label}; ${last?.message||''}`);}
await until(async()=>{
 const r=await json(prom+'/api/v1/targets');return r.data.activeTargets.length===2 && r.data.activeTargets.every(t=>t.health==='up');
},'both targets healthy');
const headers={Authorization:grafanaAuth};
assert.equal((await json(grafana+'/api/health')).database,'ok');
await json(grafana+'/api/dashboards/uid/store-overview',{status:401});
const provisioned=await json(grafana+'/api/dashboards/uid/store-overview',{headers});
assert.equal(provisioned.meta.provisioned,true);
assert.equal((await json(grafana+'/api/datasources/uid/store-prometheus',{headers})).url,'http://prometheus:9090');
assert.equal((await json(grafana+'/api/datasources/uid/store-prometheus/health',{headers})).status,'OK');
assert.equal((await fetch(shop+'/actuator/prometheus')).status,404);checks++;
const createdExpr='shop_orders_placed_total{application="order-service"}';
const rejectedExpr='shop_checkout_rejected_total{application="order-service",reason="conflict"}';
const cancelledExpr='shop_order_transitions_total{application="order-service",status="CANCELLED"}';
const before={created:await value(createdExpr),rejected:await value(rejectedExpr),cancelled:await value(cancelledExpr)};
const token=(await json(shop+'/api/orders/carts',{method:'POST'})).token;
const cartHeaders={'X-Cart-Token':token},adminHeaders={Authorization:shopAuth};
const stock=await json(shop+'/api/orders/admin/stock',{headers:adminHeaders});
const products=await json(shop+'/api/catalog/products');
const product=products.find(p=>stock.some(s=>s.product_id===p.id && s.available>0));assert.ok(product,'Need one available product');
await json(shop+`/api/orders/cart/items/${product.id}`,{method:'PUT',headers:cartHeaders,body:{quantity:1}});
const body={name:'Проверка метрик',email:'metrics@example.test',phone:'+7 900 000-00-00',address:'Учебный адрес',requestKey:crypto.randomUUID()};
let order;
try{
 order=await json(shop+'/api/orders/checkout',{method:'POST',headers:cartHeaders,body});
 assert.equal((await json(shop+'/api/orders/checkout',{method:'POST',headers:cartHeaders,body})).id,order.id);
 await json(shop+'/api/orders/checkout',{method:'POST',headers:cartHeaders,body:{...body,requestKey:crypto.randomUUID()},status:409});
}finally{
 if(order)for(let i=0;i<2;i++)await json(shop+`/api/orders/admin/orders/${order.id}/status`,{method:'PATCH',headers:adminHeaders,body:{status:'CANCELLED'}});
}
for(let i=0;i<30;i++)await json(shop+'/api/catalog/products?sort=price_asc');
await until(async()=>await value(createdExpr)===before.created+1 && await value(rejectedExpr)===before.rejected+1 && await value(cancelledExpr)===before.cancelled+1,'committed counters without duplicate increments');
for(const name of ['jvm_memory_used_bytes','process_cpu_usage','hikaricp_connections_active','http_server_requests_seconds_bucket'])assert.ok((await query(`${name}{application=~"catalog-service|order-service"}`)).length,`Missing ${name}`);
await until(async()=>await value('sum(http_server_requests_seconds_count{application="catalog-service",uri="/api/catalog/products"})')>=30,'catalog HTTP samples collected');
const source=JSON.parse(await readFile(new URL('../infrastructure/monitoring/grafana/dashboards/store.json',import.meta.url),'utf8'));
assert.equal(source.panels.length,provisioned.dashboard.panels.length);
for(const panel of source.panels)for(const target of panel.targets){
 const expr=target.expr.replaceAll('$service','.*').replaceAll('$__rate_interval','1m').replaceAll('$__range','5m');
 await query(expr);
}
const rules=await json(prom+'/api/v1/rules');assert.equal(rules.data.groups.flatMap(g=>g.rules).length,2);
const result={passed:true,checks,at:new Date().toISOString(),targets:2,dashboardPanels:source.panels.length,businessCounterDeltas:{created:1,rejected:1,cancelled:1},duplicateCheckoutNotCounted:true,duplicateStatusNotCounted:true};
await mkdir(new URL('./comparison-results/',import.meta.url),{recursive:true});
await writeFile(new URL('./comparison-results/monitoring.json',import.meta.url),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
