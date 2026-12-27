window.rc20RenderRecovery?.();
window.addEventListener('pageshow',()=>window.rc20RenderRecovery?.());
window.portfolioRC18.ready.then(ok=>{if(!ok)return;
(function(){'use strict';
const prices=Object.fromEntries(window.portfolioRC18.items.filter(x=>x.kind==="DIGITAL").map(x=>[x.sku,x.price])),selected=new Set();
const page=document.querySelector('.dp-page');if(!page)return;
const $=id=>document.getElementById(id),cart=$('dp-cart'),items=$('dp-cart-items'),total=$('dp-total'),count=$('dp-count'),copy=$('dp-copy-summary'),msg=$('dp-cart-message');
const t=k=>k.endsWith('.title')&&window.portfolioRC18.find(k.slice(0,-6))?window.portfolioRC18.title(window.portfolioRC18.find(k.slice(0,-6))):window.I18N_PAGE?.[document.documentElement.lang]?.[k]||window.I18N_PAGE.id[k]||k;
const money=n=>'Rp'+n.toLocaleString('id-ID');const sum=()=>[...selected].reduce((n,k)=>n+prices[k],0);
const reference=()=> 'DP-'+new Date().toISOString().slice(0,10).replaceAll('-','')+'-'+Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
let ref='',paying=false;
const addButtons=[...page.querySelectorAll('[data-add]')];
// RC5: dock the existing cart, without duplicating its controls or changing checkout.
const cartBar=page.querySelector('.dp-cartbar'),cartSlot=page.querySelector('.dp-cart-slot'),nav=document.querySelector('.navbar');
let dockFrame=0;
function syncDock(){
 dockFrame=0;
 const active=selected.size>0;
 page.classList.toggle('dp-cart-selected',active);
 const top=Math.max(0,nav?.getBoundingClientRect().bottom||0)+8;
 const slotRect=cartSlot.getBoundingClientRect();
 const shouldDock=active&&slotRect.top<=top;
 if(shouldDock){
  if(!cartBar.classList.contains('dp-cart-docked'))cartSlot.style.minHeight=slotRect.height+'px';
  cartBar.style.setProperty('--dp-dock-top',top+'px');
  cartBar.style.setProperty('--dp-dock-left',slotRect.left+'px');
  cartBar.style.setProperty('--dp-dock-width',slotRect.width+'px');
  cartBar.classList.add('dp-cart-docked');
 }else{
  cartBar.classList.remove('dp-cart-docked');cartSlot.style.minHeight='';
 }
}
function queueDock(){if(!dockFrame)dockFrame=requestAnimationFrame(syncDock);}
window.addEventListener('scroll',queueDock,{passive:true});window.addEventListener('resize',queueDock);
if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(queueDock);if(nav)observer.observe(nav);observer.observe(cartSlot);}

function label(el,key){el.dataset.i18n=key;el.textContent=t(key);}
function syncAddButtons(){addButtons.forEach(b=>{const inCart=selected.has(b.dataset.add);b.setAttribute('aria-pressed',String(inCart));label(b.querySelector('[data-i18n]'),inCart?'inCart':'add');});}
const method=()=>page.querySelector('input[name="dp-pay"]:checked').value==='bank'?'BCA':'QRIS';
function orderText(intro){return [intro,t('orderRef')+': '+ref,...[...selected].map(k=>t(k+'.title')+' — '+money(prices[k])),t('total')+': '+money(sum()),t('payment')+': '+method()].join('\n');}
function refreshInquiry(){const active=selected.size>0,wa=$('dp-wa');if(!active){ref='';paying=false;}const pay=active&&paying;if(pay&&!ref)ref=reference();$('dp-ref').textContent=ref;label($('dp-cart-title'),pay?'checkout':'cart');label($('dp-total-label'),pay?'total':'cartTotal');$('dp-checkout-next').hidden=pay;$('dp-checkout-next').disabled=!active;$('dp-back-cart').hidden=!pay;copy.hidden=!pay;copy.disabled=!pay;$('dp-pay-warning').hidden=!pay;$('dp-pay-note').hidden=!pay;$('dp-order-reference').hidden=!pay;$('dp-method').hidden=!pay;$('dp-method').disabled=!pay;$('dp-bank').hidden=!pay||method()!=='BCA';$('dp-qris').hidden=!pay||method()!=='QRIS';$('dp-copy-account').disabled=!pay;wa.hidden=!pay;if(pay)wa.href='https://wa.me/6281295733476?text='+encodeURIComponent(orderText(t('waIntro'))+'\n'+t('proof'));else wa.removeAttribute('href');}
function render(){refreshInquiry();syncAddButtons();syncDock();count.textContent=selected.size;total.textContent=money(sum());items.replaceChildren();
 if(!selected.size){const p=document.createElement('p');p.textContent=t('emptyCart');items.append(p);}
 for(const k of selected){const row=document.createElement('div');row.className='dp-cart-row';const title=document.createElement('span');title.textContent=t(k+'.title');const price=document.createElement('strong');price.textContent=money(prices[k]);const rm=document.createElement('button');rm.type='button';rm.className='dp-remove';rm.textContent=t('remove');rm.setAttribute('aria-label',t('remove')+' '+title.textContent);rm.addEventListener('click',()=>{selected.delete(k);ref="";$('dp-add-status').textContent='';render();});row.append(title,price,rm);items.append(row);}}
addButtons.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.add;if(!Object.prototype.hasOwnProperty.call(prices,k))return;const already=selected.has(k);if(!already){selected.add(k);ref="";}const detail=b.closest('dialog');if(detail?.open)detail.close();render();$('dp-add-status').textContent=t(already?'inCart':'added')+' — '+t(k+'.title');queueDock();}));
$('dp-cart-open').addEventListener('click',()=>{paying=false;render();msg.textContent='';cart.showModal();});
$('dp-checkout-next').addEventListener('click',()=>{if(!selected.size||!window.portfolioRC18.ok)return;const config=window.RC20_CHECKOUT_CONFIG;
 if(window.rc20RecoveryBlocked?.()){msg.textContent=document.documentElement.lang.toLowerCase().startsWith('en')?'Previous checkout unresolved. Close the cart and see the recovery reference above.':'Checkout sebelumnya belum selesai. Tutup keranjang dan lihat referensi pemulihan di atas.';return;}
 if(!config?.enabled){location.assign(window.portfolioRC18.url('digitalcart',[...selected]));return;}
 const en=document.documentElement.lang.toLowerCase().startsWith('en');
 if(!window.rc20ValidCheckoutEndpoint?.(config.endpoint)||typeof window.mountRC20Checkout!=='function'){msg.textContent=en?'Checkout temporarily unavailable.':'Checkout sementara tidak tersedia.';return;}
 const dialog=document.createElement('dialog');dialog.className='dp-dialog dp-cart-dialog rc20-native-dialog';dialog.setAttribute('aria-labelledby','rc20-native-title');
 const head=document.createElement('div');head.className='dp-dialog-head';const title=document.createElement('h2');title.id='rc20-native-title';title.textContent=en?'Checkout':'Pembayaran';
 const close=document.createElement('button');close.type='button';close.className='dp-close';close.textContent='×';close.setAttribute('aria-label',en?'Close':'Tutup');
 const root=document.createElement('div');head.append(title,close);dialog.append(head,root);page.append(dialog);
 let created=false;
 close.addEventListener('click',()=>{if(!close.disabled)dialog.close();});
 dialog.addEventListener('cancel',e=>{if(close.disabled)e.preventDefault();});
 root.addEventListener('rc20-busy',e=>{close.disabled=e.detail===true;});
 root.addEventListener('rc20-order-created',()=>{created=true;selected.clear();ref='';paying=false;render();},{once:true});
 dialog.addEventListener('close',()=>{dialog.remove();if(!created&&selected.size)cart.showModal();else $('dp-cart-open').focus();},{once:true});
 cart.close();dialog.showModal();window.mountRC20Checkout(root,[...selected],config.endpoint,{expectedTotal:sum(),fallbackUrl:window.portfolioRC18.url('digitalcart',[...selected])});});
$('dp-back-cart').addEventListener('click',()=>{paying=false;msg.textContent='';render();$('dp-checkout-next').focus();});
page.querySelectorAll('input[name="dp-pay"]').forEach(r=>r.addEventListener('change',()=>refreshInquiry()));
copy.addEventListener('click',async()=>{if(!paying||!selected.size)return;const text=orderText(t('summaryTitle'))+'\n'+t('noPaymentYet');try{await navigator.clipboard.writeText(text);msg.textContent=t('copied');}catch(e){msg.textContent=t('copyFail');}});
const accountButton=$('dp-copy-account');accountButton?.addEventListener('click',async()=>{const account=accountButton.dataset.account;if(!account||accountButton.disabled)return;try{await navigator.clipboard.writeText(account);msg.textContent=t('accountCopied');}catch(e){msg.textContent=t('copyFail');}});
document.querySelectorAll('.lang-btn').forEach(b=>b.addEventListener('click',()=>queueMicrotask(()=>{render();window.rc20RenderRecovery?.();msg.textContent='';$('dp-add-status').textContent='';})));render();})();

});

