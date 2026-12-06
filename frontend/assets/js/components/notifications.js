export function notify(message,error=false) {
 const toast=document.createElement('div');toast.className='toast'+(error?' error':'');toast.textContent=message;
 document.querySelector('#notifications').append(toast);setTimeout(()=>toast.remove(),5000);
}
