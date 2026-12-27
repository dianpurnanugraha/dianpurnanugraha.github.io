/* Optional RC20 metadata, safely layered over the existing catalog. */
window.rc20DecorateDigital = function(card,item,bind){
 const en=()=>document.documentElement.lang.toLowerCase().startsWith('en');
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};
 const image=(url,alt)=>{const src=safeURL(url);if(!src)return null;const e=make('img','rc20-media');e.src=src;e.alt=alt;e.loading='lazy';e.referrerPolicy='no-referrer';return e;};
 const thumb=card.querySelector('.project-thumb');
 if(thumb){const img=image(item.thumbnail,'');if(img){const fallback=thumb.firstElementChild;img.addEventListener('error',()=>{img.remove();if(fallback)fallback.hidden=false;});if(fallback)fallback.hidden=true;thumb.append(img);}else if(/^[a-z0-9-]{1,60}$/.test(item.icon||'')){const icon=thumb.querySelector('i');if(icon)icon.className='fa-solid '+(item.icon.startsWith('fa-')?item.icon:'fa-'+item.icon);}}
 const gallery=(Array.isArray(item.gallery)?item.gallery:String(item.gallery||'').split(/\r?\n|\s*\|\s*/)).map(safeURL).filter(Boolean).slice(0,5);
 if(!item.detailID&&!item.detailEN&&!item.productVersion&&!gallery.length)return;
 let dialog=document.getElementById('detail-'+item.sku);
 if(!dialog){
  dialog=make('dialog','dp-dialog');dialog.id='detail-'+item.sku;const head=make('div','dp-dialog-head'),title=make('h2');title.id='title-'+item.sku;dialog.setAttribute('aria-labelledby',title.id);bind(title,()=>en()?item.titleEN:item.titleID);
  const form=make('form');form.method='dialog';const close=make('button','dp-close','×');close.setAttribute('aria-label','Tutup / Close');form.append(close);head.append(title,form);dialog.append(head);
  const price=make('p','dp-detail-price','Rp'+item.price.toLocaleString('id-ID'));dialog.append(price);
  const original=card.querySelector('[data-add]');if(original){const actions=make('div','dp-actions'),buy=original.cloneNode(true);actions.append(buy);dialog.append(actions);}
  document.querySelector('.dp-page').append(dialog);
  const open=make('button','project-link dp-detail');open.type='button';open.dataset.dialog=dialog.id;bind(open,()=>en()?'View details':'Lihat Detail');card.querySelector('.project-body').append(open);
 }
 if(dialog.querySelector('.rc20-details'))return;
 const section=make('section','rc20-details');
 if(item.detailID||item.detailEN){const detail=make('p');bind(detail,()=>en()?(item.detailEN||item.detailID||''):(item.detailID||item.detailEN||''));section.append(detail);}
 if(item.productVersion){const version=make('p');bind(version,()=>(en()?'Version: ':'Versi: ')+item.productVersion);section.append(version);}
 if(gallery.length){const images=make('div','rc20-gallery');gallery.forEach((url,i)=>{const img=image(url,'');if(img){img.alt='Product image '+(i+1);img.addEventListener('error',()=>img.remove());images.append(img);}});section.append(images);}
 dialog.insertBefore(section,dialog.querySelector('.dp-actions'));
};
