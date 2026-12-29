/* RC20 — Standard digital catalog presentation; availability and pricing remain authoritative. */
window.rc20DecorateDigital = function(card,item,bind){
 const en=()=>document.documentElement.lang.toLowerCase().startsWith('en');
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};
 const image=(url,alt)=>{const src=safeURL(url);if(!src)return null;const e=make('img','rc20-media');e.src=src;e.alt=alt;e.loading='lazy';e.referrerPolicy='no-referrer';return e;};
 const text=value=>typeof value==='string'?value.trim():'';
 const profiles={
  'saham-fundamental-studio':{
   icon:'fa-chart-line',tags:['HTML','CSV','PDF'],
   summaryID:'Aplikasi analisis fundamental saham dengan pertumbuhan, profitabilitas, efisiensi, F-Score, dividen dan kekuatan neraca. Data lokal, impor CSV dan laporan PDF.',
   summaryEN:'Stock fundamental analysis with growth, profitability, efficiency, F-Score, dividends and balance sheet strength. Local data, CSV import and PDF reports.',
   detailID:'Analisis data keuangan dengan workspace multi-emiten, data 5/10 tahun, pertumbuhan, DuPont, efisiensi, F-Score, dividen, neraca dan checklist keunggulan kompetitif. Input data manual; dukungan ID/EN, tema terang/gelap, backup JSON/CSV dan laporan PDF.',
   detailEN:'Analyze financial data across multiple tickers with 5/10-year datasets, growth, DuPont, efficiency, F-Score, dividends, balance sheet and competitive advantage checklist. Manual data entry; ID/EN, light/dark mode, JSON/CSV backup and PDF reports.'
  },
  'saham-valuasi-studio':{
   icon:'fa-chart-line',tags:['HTML','CSV','PDF'],
   summaryID:'Aplikasi valuasi saham dengan DCF, DDM, RIM, SOTP dan berbagai metode relatif. Bandingkan estimasi nilai wajar, asumsi dan skenario, dengan data lokal serta laporan PDF.',
   summaryEN:'Stock valuation with DCF, DDM, RIM, SOTP and multiple relative methods. Compare fair value estimates, assumptions and scenarios with local data and PDF reports.',
   detailID:'Workspace valuasi multi-emiten dengan DCF, DDM, Owner Earnings, Residual Income, Graham, NAV, SOTP, EV/EBITDA, laba normalisasi, Embedded Value, EV/Sales, P/E, P/B dan PEG. Input asumsi manual; ID/EN, tema terang/gelap, backup JSON/CSV dan laporan PDF.',
   detailEN:'Multi-ticker valuation workspace with DCF, DDM, Owner Earnings, Residual Income, Graham, NAV, SOTP, EV/EBITDA, normalized earnings, Embedded Value, EV/Sales, P/E, P/B and PEG. Manual assumptions; ID/EN, light/dark mode, JSON/CSV backup and PDF reports.'
  }
 };
 const profile=Object.hasOwn(profiles,item.sku)?profiles[item.sku]:null;
 const locale=(id,enValue)=>en()?(text(enValue)||text(id)):(text(id)||text(enValue));
 // Fill sparse Studio descriptions at presentation time; preserve substantial Admin copy.
 const summary=()=>{const own=locale(item.summaryID,item.summaryEN);return profile&&own.length<100?locale(profile.summaryID,profile.summaryEN):own;};
 const detail=()=>locale(item.detailID,item.detailEN)|| (profile?locale(profile.detailID,profile.detailEN):summary());
 const tags=(()=>{const raw=Array.isArray(item.tags)?item.tags:typeof item.tags==='string'?item.tags.split(/[,|]/):[];const valid=[...new Set(raw.map(text).filter(v=>v&&v.length<=32))].slice(0,8);return valid.length?valid:profile?.tags||[];})();
 const body=card.querySelector('.project-body'),thumb=card.querySelector('.project-thumb');
 if(!body)return;
 const price=card.querySelector('.dp-price'),purchase=card.querySelector('[data-add],[data-rc20-sale-hold]');
 const staticDialog=document.getElementById('detail-'+item.sku);
 const dynamic=!card.querySelector('[data-dialog]');
 if(profile)bind(body.querySelector('p span')||body.querySelector('p'),summary);
 if(thumb){
  const img=image(item.thumbnail,'');
  const fallback=thumb.querySelector('i');
  if(fallback){
   const raw=text(item.icon),generic=/^(?:fa-)?(?:file-arrow-down|download|file|file-download)$/.test(raw);
   const categoryIcon=({finance:'fa-chart-line',systems:'fa-file-excel',operations:'fa-boxes-stacked',marketing:'fa-chart-column'})[item.category]||'fa-file-arrow-down';
   const chosen=raw&&!generic&&/^[a-z0-9-]{1,60}$/.test(raw)?(raw.startsWith('fa-')?raw:'fa-'+raw):(dynamic?profile?.icon||categoryIcon:null);
   if(chosen)fallback.className='fa-solid '+chosen;
   fallback.setAttribute('aria-hidden','true');
  }
  if(img){img.addEventListener('error',()=>{img.remove();if(fallback)fallback.hidden=false;});if(fallback)fallback.hidden=true;thumb.append(img);}
 }
 const tagRow=()=>{const row=make('div','project-tags');tags.forEach(t=>row.append(make('span',null,t)));return row;};
 if(tags.length&&!body.querySelector('.project-tags')&&price)body.insertBefore(tagRow(),price);
 if(price)price.setAttribute('aria-label','Harga katalog / Catalog price');
 const gallery=(Array.isArray(item.gallery)?item.gallery:String(item.gallery||'').split(/\r?\n|\s*\|\s*/)).map(safeURL).filter(Boolean).slice(0,5);
 let dialog=staticDialog;
 if(!dialog){
  dialog=make('dialog','dp-dialog');dialog.id='detail-'+item.sku;
  const head=make('div','dp-dialog-head'),title=make('h2');title.id='title-'+item.sku;dialog.setAttribute('aria-labelledby',title.id);bind(title,()=>locale(item.titleID,item.titleEN));
  const form=make('form');form.method='dialog';const close=make('button','dp-close','×');close.setAttribute('aria-label','Tutup / Close');form.append(close);head.append(title,form);dialog.append(head);
  const p=make('p');bind(p,detail);dialog.append(p);
  if(tags.length)dialog.append(tagRow());
  if(profile){const limits=make('p');bind(limits,()=>en()?'Manual inputs; no live market data or investment recommendations. Offline HTML and licensed online access.':'Input manual; tanpa data pasar real-time atau rekomendasi investasi. HTML offline dan akses online berlisensi.');dialog.append(limits);}
  if(item.productVersion||profile){const ver=make('p');bind(ver,()=>(en()?'Version: ':'Versi: ')+(item.productVersion||'1.0.0-rc.1'));dialog.append(ver);}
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
 if(staticDialog&&item.productVersion){const version=make('p');bind(version,()=>(en()?'Version: ':'Versi: ')+item.productVersion);section.append(version);}
 if(gallery.length){const images=make('div','rc20-gallery');gallery.forEach((url,i)=>{const img=image(url,'');if(img){img.alt='Product image '+(i+1);img.addEventListener('error',()=>img.remove());images.append(img);}});section.append(images);}
 if(section.childElementCount)dialog.insertBefore(section,dialog.querySelector('.dp-actions'));
};
