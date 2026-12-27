/* Public metadata only. Current master is authoritative; original static design remains. */
(() => {
 'use strict';
 const endpoint='https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec';
 const dp=document.querySelector('.dp-page'), svc=document.querySelector('#sp-toolbar');
 const isEn=()=>document.documentElement.lang.toLowerCase().startsWith('en');
 const money=n=>'Rp'+n.toLocaleString('id-ID'), node=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
 const api={items:[],find:sku=>api.items.find(x=>x.sku===sku),title:x=>x&&x[isEn()?'titleEN':'titleID'],summary:x=>x&&x[isEn()?'summaryEN':'summaryID'],scope:x=>x&&x[isEn()?'scopeEN':'scopeID'],url:(mode,ids)=>{const u=new URL(endpoint);u.searchParams.set('mode',mode);u.searchParams.set('items',ids.join(','));u.searchParams.set('lang',isEn()?'en':'id');return u.href;}};
 window.portfolioRC18=api;
 const labelBindings=[];
 function bind(el,fn){if(!el)return;el.removeAttribute('data-i18n');labelBindings.push([el,fn]);el.textContent=fn();}
 function syncLabels(){labelBindings.forEach(([el,fn])=>{el.textContent=fn();});}
 const status=node('p','sp-terms');status.setAttribute('role','status');status.style.cssText='margin:8px 0;color:#52657a;font-size:13px';
 const text=()=>api.ok===false?(isEn()?'Catalog temporarily unavailable. Please contact us before ordering.':'Katalog sementara tidak tersedia. Hubungi kami sebelum memesan.'):(isEn()?'Loading catalog…':'Memuat katalog…');
 status.textContent=text();
 if(dp)dp.querySelector('.dp-cart-slot').before(status);else if(svc)svc.before(status);
 let enabled=false;
 function disable(){document.querySelectorAll('[data-add],.sp-select,#dp-cart-open,#sp-open').forEach(b=>b.disabled=true);}
 disable();
 function categoryLabel(x){return window.I18N_PAGE?.[isEn()?'en':'id']?.[x.category]||x.category;}
 function addDigital(x){const card=node('article','project-card dp-card');card.dataset.product=x.sku;const body=node('div','project-body'),cat=node('div','unified-category'),catspan=node('span'),h=node('h4'),title=node('span'),thumb=node('div','project-thumb svc-icon-box'),icon=node('i','fa-solid fa-file-arrow-down'),desc=node('p'),span=node('span'),price=node('div','dp-price'),button=node('button','dp-buy');cat.append(catspan);h.append(title);thumb.append(icon);desc.append(span);button.type='button';button.dataset.add=x.sku;const bt=node('span');bt.dataset.i18n='add';bt.textContent=window.I18N_PAGE?.[isEn()?'en':'id']?.add||'Add to cart';button.append(node('i','fa-solid fa-cart-plus'),bt);body.append(cat,h,thumb,desc,price,button);card.append(body);return card;}
 function updateDigital(){
  const grid=dp.querySelector('.dp-grid'),items=api.items.filter(x=>x.kind==='DIGITAL'),original=new Map([...grid.querySelectorAll('[data-product]')].map(c=>[c.dataset.product,c]));
  for(const [sku,c] of original)if(!items.some(x=>x.sku===sku)){c.remove();document.getElementById('detail-'+sku)?.remove();}
  for(const x of items){
   const c=original.get(x.sku)||addDigital(x);c.dataset.category=x.category;
   bind(c.querySelector('h4 span')||c.querySelector('h4'),()=>api.title(x));
   bind(c.querySelector('.project-body > p span')||c.querySelector('.project-body > p'),()=>api.summary(x));
   bind(c.querySelector('.unified-category span'),()=>categoryLabel(x));
   c.querySelector('.dp-price').textContent=money(x.price);
   const d=document.getElementById('detail-'+x.sku);if(d){bind(d.querySelector('h2 span'),()=>api.title(x));const price=d.querySelector('.dp-detail-price');if(price)price.textContent=money(x.price);}
   // Default-closed: only a strict true value from the production catalog can unlock Full Edition.
   if(x.sku==='saham-risk-studio'){
    const released=x.saleReleased===true;
    for(const b of [...c.querySelectorAll('[data-add],[data-rc20-sale-hold]'),...Array.from(d?.querySelectorAll('[data-add],[data-rc20-sale-hold]')||[])]){
     const label=b.querySelector('span');
     if(released){
      b.removeAttribute('data-rc20-sale-hold');b.dataset.add=x.sku;b.removeAttribute('aria-disabled');
      if(label){label.dataset.i18n='add';label.textContent=isEn()?'Add to cart':'Tambah ke keranjang';}
     }else{
      b.removeAttribute('data-add');b.dataset.rc20SaleHold=x.sku;b.disabled=true;b.setAttribute('aria-disabled','true');
      if(label)bind(label,()=>isEn()?'Not available yet':'Belum tersedia');
     }
    }
   }
   window.rc20DecorateDigital?.(c,x,bind);
   grid.append(c);
  }
  dp.querySelectorAll('[data-count]').forEach(n=>n.textContent=items.filter(x=>n.dataset.count==='all'||x.category===n.dataset.count).length);
 }
 function addService(x){const c=node('div','svc-card'),h=node('h3'),icon=node('div','svc-icon-box'),desc=node('p','svc-desc'),p=node('div','sp-price'),from=node('span','sp-from'),amount=node('strong','sp-amount'),scope=node('p','sp-scope'),b=node('button','sp-select'),bt=node('span');from.append(node('span',null,isEn()?'Starting at':'Mulai dari'));scope.append(node('span'));b.type='button';b.setAttribute('aria-pressed','false');bt.dataset.i18n='svcp.add';bt.textContent=isEn()?'Select service':'Pilih Jasa';b.append(node('i','fa-solid fa-plus'),bt);icon.append(node('i','fa-solid fa-briefcase'));p.append(from,amount,scope,b);c.append(h,icon,desc,p);return c;}
 function updateServices(){
  const grids=[...document.querySelectorAll('.svc-category .svc-grid')].slice(0,5);
  const original=new Map([...document.querySelectorAll('.sp-price')].map(p=>['svc-'+p.dataset.service,p.closest('.svc-card')]));
  const items=api.items.filter(x=>x.kind==='SERVICE');
  for(const [sku,c] of original)if(!items.some(x=>x.sku===sku))c.remove();
  for(const x of items){
   const c=original.get(x.sku)||addService(x),p=c.querySelector('.sp-price');p.dataset.service=x.sku;p.dataset.price=x.price;
   bind(c.querySelector('h3'),()=>api.title(x));bind(c.querySelector('.svc-desc'),()=>api.summary(x));bind(p.querySelector('.sp-scope span')||p.querySelector('.sp-scope'),()=>api.scope(x));p.querySelector('.sp-amount').textContent=money(x.price);
   const target=grids['ABCDE'.indexOf(x.category)];if(target)target.append(c);else throw Error('Category unavailable');
  }
  grids.forEach(grid=>grid.closest('.svc-category').hidden=!grid.querySelector('.svc-card'));
 }
 api.ready=new Promise(resolve=>{
  let done=false;const script=node('script');const finish=ok=>{if(done)return;done=true;clearTimeout(timer);script.remove();window.portfolioCatalogRC18=()=>{};api.ok=ok;if(ok){status.remove();document.querySelectorAll('[data-add],.sp-select,#dp-cart-open').forEach(b=>b.disabled=false);enabled=true;}else{status.textContent=text();disable();}resolve(ok);};
  window.portfolioCatalogRC18=result=>{try{if(!result?.ok||result.version!==18||!Array.isArray(result.items)||result.items.length>150)throw Error('Catalog');const seen=new Set();for(const x of result.items){if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,99}$/.test(x.sku)||seen.has(x.sku)||!Number.isSafeInteger(x.price)||x.price<=0||!['DIGITAL','SERVICE'].includes(x.kind)||!(x.kind==='DIGITAL'?['systems','operations','finance','marketing']:['A','B','C','D','E']).includes(x.category))throw Error('Invalid item');seen.add(x.sku);}api.items=result.items;if(dp)updateDigital();if(svc)updateServices();finish(true);}catch(e){finish(false);}};
  const timer=setTimeout(()=>finish(false),20000);script.onerror=()=>finish(false);const u=new URL(endpoint);u.searchParams.set('action','catalog18');u.searchParams.set('_',String(Date.now()));script.src=u.href;document.head.append(script);
 });
 new MutationObserver(()=>{syncLabels();if(!enabled)status.textContent=text();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

