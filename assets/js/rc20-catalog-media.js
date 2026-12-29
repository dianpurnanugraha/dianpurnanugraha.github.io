/* RC20 — Standard digital catalog presentation; availability and pricing remain authoritative. */
window.rc20DecorateDigital = function(card,item,bind){
 const en=()=>document.documentElement.lang.toLowerCase().startsWith('en');
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};
 const image=(url,alt)=>{const src=safeURL(url);if(!src)return null;const e=make('img','rc20-media');e.src=src;e.alt=alt;e.loading='lazy';e.referrerPolicy='no-referrer';return e;};
 const text=value=>typeof value==='string'?value.trim():'';
 const locale=(id,enValue)=>en()?(text(enValue)||text(id)):(text(id)||text(enValue));
 const summary=()=>locale(item.summaryID,item.summaryEN);
 const detail=()=>locale(item.detailID,item.detailEN)||summary();
 // Existing gateway forwards scopeID unchanged, so no schema or gateway changes.
 const marker=text(item.scopeID).match(/(?:^| )RC20TAGS\[([^\[\]\r\n]*)\]$/);
 const raw=marker?marker[1].split('|'):Array.isArray(item.tags)?item.tags:typeof item.tags==='string'?item.tags.split('|'):[];
 const authoritative=Boolean(marker)||Array.isArray(item.tags)||typeof item.tags==='string';
 const tags=[...new Set(raw.map(text).filter(v=>v&&v.length<=32&&/^[-\p{L}\p{N} +./]+$/u.test(v)))].slice(0,8);
 const body=card.querySelector('.project-body'),thumb=card.querySelector('.project-thumb');
 if(!body)return;
 const price=card.querySelector('.dp-price'),purchase=card.querySelector('[data-add],[data-rc20-sale-hold]');
 const staticDialog=document.getElementById('detail-'+item.sku);
 const dynamic=!card.querySelector('[data-dialog]');

 if(thumb){
  const img=image(item.thumbnail,'');
  const fallback=thumb.querySelector('i');
  if(fallback){
   const raw=text(item.icon),generic=/^(?:fa-)?(?:file-arrow-down|download|file|file-download)$/.test(raw);
   const categoryIcon=({finance:'fa-chart-line',systems:'fa-file-excel',operations:'fa-boxes-stacked',marketing:'fa-chart-column'})[item.category]||'fa-file-arrow-down';
   const chosen=raw&&(!generic||authoritative)&&/^[a-z0-9-]{1,60}$/.test(raw)?(raw.startsWith('fa-')?raw:'fa-'+raw):(dynamic?categoryIcon:null);
   if(chosen)fallback.className='fa-solid '+chosen;
   fallback.setAttribute('aria-hidden','true');
  }
  if(img){img.addEventListener('error',()=>{img.remove();if(fallback)fallback.hidden=false;});if(fallback)fallback.hidden=true;thumb.append(img);}
 }
 const tagRow=()=>{const row=make('div','project-tags');tags.forEach(t=>row.append(make('span',null,t)));return row;};
 const existingTags=body.querySelector('.project-tags');
 if(authoritative&&existingTags)existingTags.remove();
 if(tags.length&&(!existingTags||authoritative)&&price)body.insertBefore(tagRow(),price);
 if(price)price.setAttribute('aria-label','Harga katalog / Catalog price');
 const gallery=(Array.isArray(item.gallery)?item.gallery:String(item.gallery||'').split(/\r?\n|\s*\|\s*/)).map(safeURL).filter(Boolean).slice(0,5);
 let dialog=staticDialog;
 if(!dialog){
  dialog=make('dialog','dp-dialog');dialog.id='detail-'+item.sku;
  const head=make('div','dp-dialog-head'),title=make('h2');title.id='title-'+item.sku;dialog.setAttribute('aria-labelledby',title.id);bind(title,()=>locale(item.titleID,item.titleEN));
  const form=make('form');form.method='dialog';const close=make('button','dp-close','×');close.setAttribute('aria-label','Tutup / Close');form.append(close);head.append(title,form);dialog.append(head);
  const p=make('p');bind(p,detail);dialog.append(p);
  if(tags.length)dialog.append(tagRow());
  if(item.productVersion){const ver=make('p');bind(ver,()=>(en()?'Version: ':'Versi: ')+item.productVersion);dialog.append(ver);}
  const heading=make('h3');bind(heading,()=>en()?'Catalog price':'Harga katalog');
  const amount=make('p');amount.append(make('strong','dp-detail-price','Rp'+item.price.toLocaleString('id-ID')));
  dialog.append(heading,amount);
  if(purchase){const actions=make('div','dp-actions'),buy=purchase.cloneNode(true);actions.append(buy);dialog.append(actions);}
  document.querySelector('.dp-page').append(dialog);
 }
 if(dynamic){
  const open=make('button','project-link dp-detail');open.type='button';open.dataset.dialog=dialog.id;
  const label=make('span');bind(label,()=>en()?'View details':'Lihat Detail');const arrow=make('i','fa-solid fa-arrow-right');arrow.setAttribute('aria-hidden','true');open.append(label,arrow);
  // Same order as the original Risk Studio card: price, detail, add-to-cart.
  body.insertBefore(open,purchase||null);
 }
 if(dialog.querySelector('.rc20-details'))return;
 const section=make('section','rc20-details');
 // Existing static details are maintained. Supplement only metadata provided by Admin.
 if(staticDialog&&(item.detailID||item.detailEN)){const p=make('p');bind(p,detail);section.append(p);}
 if(staticDialog&&authoritative){const old=dialog.querySelector('.project-tags');if(old)old.remove();if(tags.length)section.append(tagRow());}
 if(staticDialog&&item.productVersion){const version=make('p');bind(version,()=>(en()?'Version: ':'Versi: ')+item.productVersion);section.append(version);}
 if(gallery.length){const images=make('div','rc20-gallery');gallery.forEach((url,i)=>{const img=image(url,'');if(img){img.alt='Product image '+(i+1);img.addEventListener('error',()=>img.remove());images.append(img);}});section.append(images);}
 if(section.childElementCount)dialog.insertBefore(section,dialog.querySelector('.dp-actions'));
};
