import {request} from './http.js';
export const orders={
 cart:()=>request('/api/orders/cart',{cart:true}),
 put:(id,quantity)=>request(`/api/orders/cart/items/${encodeURIComponent(id)}`,{method:'PUT',body:{quantity},cart:true}),
 checkout:body=>request('/api/orders/checkout',{method:'POST',body,cart:true}),
 mine:()=>request('/api/orders/mine',{cart:true}),
 one:id=>request(`/api/orders/mine/${encodeURIComponent(id)}`,{cart:true}),
 availability:id=>request(`/api/orders/availability/${encodeURIComponent(id)}`),
 all:()=>request('/api/orders/admin/orders',{admin:true}),
 adminOne:id=>request(`/api/orders/admin/orders/${encodeURIComponent(id)}`,{admin:true}),
 status:(id,status)=>request(`/api/orders/admin/orders/${encodeURIComponent(id)}/status`,{method:'PATCH',body:{status},admin:true}),
 stock:()=>request('/api/orders/admin/stock',{admin:true}),
 saveStock:(id,quantity)=>request(`/api/orders/admin/stock/${encodeURIComponent(id)}`,{method:'PUT',body:{quantity},admin:true})
};
