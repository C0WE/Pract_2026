import {request} from './http.js';
export const catalog={
 products: params=>request('/api/catalog/products?'+new URLSearchParams(params)),
 product:id=>request(`/api/catalog/products/${encodeURIComponent(id)}`),
 categories:()=>request('/api/catalog/categories'),
 brands:()=>request('/api/catalog/brands'),
 adminProducts:()=>request('/api/catalog/admin/products',{admin:true}),
 save:(id,body)=>request('/api/catalog/admin/products'+(id?`/${encodeURIComponent(id)}`:''),{method:id?'PUT':'POST',body,admin:true})
};
