/*
  RC17 Public Website Integration.
  Paste ONLY the /exec URL of the separate project "Portofolio Public Gateway".
  NEVER paste a private admin URL or a spreadsheet ID. Keep blank until tested.
*/
const PORTFOLIO_PUBLIC_GATEWAY_RC17 = "https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec";
(() => {
  'use strict';
  const endpoint=PORTFOLIO_PUBLIC_GATEWAY_RC17.trim();
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint))return;
  const segment=location.pathname.replace(/\/$/,'').split('/').pop()||'index.html';
  const page=segment.endsWith('.html')?segment:segment+'.html';
  const definitions={
    'services.html':{anchor:'#toc-layanan',heading:'Ajukan layanan atau konsultasi',copy:'Kirim kebutuhan proyek dan usulan jadwal. Admin akan meninjau permintaan Anda.',actions:[['service','Ajukan layanan'],['booking','Booking konsultasi'],['portal','Client Portal']]},
    'digital-products.html':{anchor:'#toc-grid-section',heading:'Pemesanan melalui formulir online',copy:'Lihat katalog pemesanan terhubung. Hanya produk yang sudah diaktifkan admin tersedia; checkout yang sudah ada tetap dapat digunakan.',actions:[['digital','Pesan produk digital']]},
    'contact.html':{anchor:'#toc-form',heading:'Permintaan layanan & akses klien',copy:'Ajukan proyek, pesan produk digital, booking konsultasi, atau lihat status proyek.',actions:[['service','Ajukan layanan'],['digital','Pesan produk digital'],['booking','Booking konsultasi'],['portal','Client Portal']]}
  };
  if(page!=='contact.html')return;const def=definitions[page];if(!def)return;
  const translations={
    'services.html':{heading:'Request a service or consultation',copy:'Send your project requirements and preferred time. Your request will be reviewed.'},
    'digital-products.html':{heading:'Connected online ordering',copy:'Browse the connected catalog. Only products activated by the administrator are available; the existing checkout remains available.'},
    'contact.html':{heading:'Service requests & client access',copy:'Request a project, order digital products, book a consultation, or check your project status.'}
  };
  const englishActions={service:'Request a service',booking:'Book a consultation',portal:'Client Portal',digital:'Order digital products'};
  const isEnglish=()=>document.documentElement.lang.toLowerCase().startsWith('en');
  const anchor=document.querySelector(def.anchor);if(!anchor||document.getElementById('portfolio-public-rc17'))return;
  const section=document.createElement('section');section.id='portfolio-public-rc17';section.setAttribute('aria-labelledby','portfolio-public-rc17-title');
  const title=document.createElement('h2');title.id='portfolio-public-rc17-title';title.textContent=isEnglish()?translations[page].heading:def.heading;
  const copy=document.createElement('p');copy.textContent=isEnglish()?translations[page].copy:def.copy;
  const actions=document.createElement('div');actions.className='pp17-actions';
  for(const [mode,label] of def.actions){
    const a=document.createElement('a'),url=new URL(endpoint);url.searchParams.set('mode',mode);
    a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=isEnglish()?englishActions[mode]:label;a.dataset.pp17Mode=mode;actions.appendChild(a);
  }
  section.append(title,copy,actions);
  const css=document.createElement('style');css.textContent='#portfolio-public-rc17{max-width:1120px;margin:18px auto;padding:20px 24px;border:1px solid #c4d1e2;border-radius:14px;background:#f1f6fc;color:#17365d;}#portfolio-public-rc17 h2{font-size:20px;margin:0 0 6px;color:#17365d}#portfolio-public-rc17 p{font-size:14px;color:#425870;margin:0 0 14px;line-height:1.5}#portfolio-public-rc17 .pp17-actions{display:flex;gap:8px;flex-wrap:wrap}#portfolio-public-rc17 .pp17-actions a{display:inline-flex;align-items:center;padding:10px 14px;min-height:42px;border:1px solid #17365d;background:#fff;color:#17365d;font-weight:600;border-radius:7px;text-decoration:none}#portfolio-public-rc17 .pp17-actions a:first-child{background:#17365d;color:#fff}#portfolio-public-rc17 .pp17-actions a:focus-visible{outline:3px solid #427ad0;outline-offset:3px}@media(max-width:1180px){#portfolio-public-rc17{margin:16px 18px}}@media(max-width:520px){#portfolio-public-rc17{padding:16px;margin:12px 10px}#portfolio-public-rc17 .pp17-actions a{flex:1;justify-content:center;text-align:center}}';
  document.head.appendChild(css);
  const mount=page==='contact.html'?(anchor.closest('section')||anchor):anchor;
  mount.before(section);
  new MutationObserver(()=>{
    const en=isEnglish();title.textContent=en?translations[page].heading:def.heading;copy.textContent=en?translations[page].copy:def.copy;
    Array.from(actions.children).forEach((a,i)=>{a.textContent=en?englishActions[a.dataset.pp17Mode]:def.actions[i][1];});
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
