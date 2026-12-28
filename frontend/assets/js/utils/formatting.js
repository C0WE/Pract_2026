export const money = value => new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:2}).format(Number(value));
export const date = value => new Intl.DateTimeFormat('ru-RU',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
export const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const statuses={NEW:'Новый',PROCESSING:'В обработке',SHIPPED:'Передан в доставку',COMPLETED:'Завершён',CANCELLED:'Отменён'};
export const badge = status => `<span class="status ${status==='CANCELLED'?'cancelled':''}">${escape(statuses[status]||status)}</span>`;
export const image = icon => `/assets/images/${['tv','speaker','vacuum','coffee','lamp','headphones','kettle','purifier'].includes(icon)?icon:'device'}.svg`;
