import {main,page,adminNav,notify} from '../app.js';
import {catalog} from '../api/catalog-api.js';
import {escape} from '../utils/formatting.js';
page(async()=>{
 const nav=adminNav('products');if(!nav)return;const id=new URLSearchParams(location.search).get('id');
 const [categories,brands,products]=await Promise.all([catalog.categories(),catalog.brands(),id?catalog.adminProducts():Promise.resolve([])]);
 const product=products.find(p=>p.id===Number(id));if(id&&!product)throw new Error('Товар не найден');
 const p=product||{sku:'',name:'',categoryId:1,brandId:1,price:'',description:'',icon:'device',active:true};
 let characteristics=[];
 if(id){const response=await import('../api/http.js');characteristics=await response.request(`/api/catalog/admin/products/${id}/characteristics`,{admin:true});}
 const options=(list,selected)=>list.map(c=>`<option value="${c.id}" ${c.id===selected?'selected':''}>${escape(c.name)}</option>`).join('');
 main.innerHTML=`${nav}<div class="page-head"><h1>${id?'Редактирование':'Новый товар'}</h1></div><form id="editor" class="editor"><div class="form-grid"><label>Артикул<input name="sku" value="${escape(p.sku)}" maxlength="50" required></label><label>Название<input name="name" value="${escape(p.name)}" maxlength="200" required></label><label>Категория<select name="categoryId">${options(categories,p.categoryId)}</select></label><label>Бренд<select name="brandId">${options(brands,p.brandId)}</select></label><label>Цена, ₽<input type="number" name="price" value="${p.price}" min="0.01" max="9999999999.99" step="0.01" required></label><label>Иллюстрация<select name="icon">${['device','tv','speaker','vacuum','coffee','lamp','headphones','kettle','purifier'].map(i=>`<option ${i===p.icon?'selected':''}>${i}</option>`).join('')}</select></label><label class="full">Описание<textarea name="description" maxlength="4000">${escape(p.description)}</textarea></label><label class="full">Характеристики — по одной в строке в формате «Название: значение»<textarea name="characteristics">${escape(characteristics.map(c=>c.name+': '+c.value).join('\n'))}</textarea></label><label class="full"><input type="checkbox" name="active" ${p.active?'checked':''}> Показывать в каталоге</label></div><div class="inline-actions"><button class="button" type="submit">Сохранить</button><a class="text-button" href="/admin/products.html">Отмена</a></div><p class="notice">Для нового товара после сохранения задайте остаток в разделе «Остатки».</p></form>`;
 document.querySelector('#editor').onsubmit=async e=>{
  e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;
  try{const data=Object.fromEntries(new FormData(e.target));const chars=data.characteristics.split('\n').filter(x=>x.trim()).map(line=>{const i=line.indexOf(':');if(i<1||!line.slice(i+1).trim())throw new Error('Характеристика должна иметь название и значение через двоеточие');return {name:line.slice(0,i).trim(),value:line.slice(i+1).trim()};});
   await catalog.save(id,{...data,price:Number(data.price),categoryId:Number(data.categoryId),brandId:Number(data.brandId),active:e.target.elements.active.checked,characteristics:chars});location.assign('/admin/products.html');
  }catch(error){notify(error.message,true);button.disabled=false;}
 };
});
