/* RC18.1 — Contextual support links; the public gateway is shared.
 * Catalog pages retain their existing carts and never get a second catalog. */
const PORTFOLIO_PUBLIC_GATEWAY_RC17 = "https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec";
(() => {
  'use strict';
  const endpoint=PORTFOLIO_PUBLIC_GATEWAY_RC17;
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint))return;
  const segment=location.pathname.replace(/\/$/,'').split('/').pop()||'index.html';
  const page=segment.endsWith('.html')?segment:segment+'.html';
  const isEnglish=()=>document.documentElement.lang.toLowerCase().startsWith('en');
  const customProduct={mode:'service',id:'Ajukan produk custom',en:'Request Custom Product'};
  const customService={mode:'service',id:'Ajukan jasa custom',en:'Request Custom Service'};
  const booking={mode:'booking',id:'Booking konsultasi',en:'Book a Consultation'};
  const portal={mode:'portal',id:'Client Portal',en:'Client Portal'};
  const digital={mode:'digital',id:'Pesan produk digital',en:'Order Digital Products'};
  const customBoth={mode:'service',id:'Ajukan produk / jasa custom',en:'Request Custom Product / Service'};
  function makeLinks(container,defs){
    return defs.map(def=>{
      const a=document.createElement('a');
      a.target='_blank';a.rel='noopener noreferrer';container.appendChild(a);
      return {a,def};
    });
  }
  function refreshLinks(links){
    const en=isEnglish();
    for(const {a,def} of links){
      const url=new URL(endpoint);url.searchParams.set('mode',def.mode);url.searchParams.set('lang',en?'en':'id');
      a.href=url.href;a.textContent=en?def.en:def.id;
    }
  }
  function observe(update){
    update();
    new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  }
  const supportPages={
    'digital-products.html':{anchor:'#toc-grid-section .sec-head',links:[customProduct,booking,portal]},
    'services.html':{anchor:'#toc-layanan .sec-head',links:[customService,booking,portal]}
  };
  const support=supportPages[page];
  if(support){
    const anchor=document.querySelector(support.anchor);
    if(!anchor||document.getElementById('portfolio-quick-actions-rc181'))return;
    const actions=document.createElement('div');
    actions.id='portfolio-quick-actions-rc181';actions.setAttribute('role','group');
    const links=makeLinks(actions,support.links);
    const css=document.createElement('style');css.textContent='#portfolio-quick-actions-rc181{display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 20px}#portfolio-quick-actions-rc181 a{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:9px 14px;border:1px solid #c4d1e2;background:#fff;color:#17365d;border-radius:7px;font-size:13px;font-weight:600;line-height:1.3;text-decoration:none;box-sizing:border-box}#portfolio-quick-actions-rc181 a:first-child{background:#f1f6fc;border-color:#a8bdd6}#portfolio-quick-actions-rc181 a:hover{background:#e9f1fa;border-color:#17365d}#portfolio-quick-actions-rc181 a:focus-visible{outline:3px solid #427ad0;outline-offset:2px}@media(max-width:560px){#portfolio-quick-actions-rc181{gap:6px;margin-bottom:16px}#portfolio-quick-actions-rc181 a{flex:1 1 auto;text-align:center;padding:9px 10px}}';
    document.head.appendChild(css);anchor.after(actions);
    observe(()=>{actions.setAttribute('aria-label',isEnglish()?'Custom requests and client access':'Permintaan khusus dan akses klien');refreshLinks(links);});
    return;
  }
  if(page!=='contact.html')return;
  const anchor=document.querySelector('#toc-form');if(!anchor||document.getElementById('portfolio-public-rc17'))return;
  const section=document.createElement('section');section.id='portfolio-public-rc17';section.setAttribute('aria-labelledby','portfolio-public-rc17-title');
  const title=document.createElement('h2');title.id='portfolio-public-rc17-title';
  const copy=document.createElement('p');
  const actions=document.createElement('div');actions.className='pp17-actions';
  const links=makeLinks(actions,[customBoth,digital,booking,portal]);
  section.append(title,copy,actions);
  const css=document.createElement('style');css.textContent='#portfolio-public-rc17{max-width:1120px;margin:18px auto;padding:20px 24px;border:1px solid #c4d1e2;border-radius:14px;background:#f1f6fc;color:#17365d;}#portfolio-public-rc17 h2{font-size:20px;margin:0 0 6px;color:#17365d}#portfolio-public-rc17 p{font-size:14px;color:#425870;margin:0 0 14px;line-height:1.5}#portfolio-public-rc17 .pp17-actions{display:flex;gap:8px;flex-wrap:wrap}#portfolio-public-rc17 .pp17-actions a{display:inline-flex;align-items:center;padding:10px 14px;min-height:42px;border:1px solid #17365d;background:#fff;color:#17365d;font-weight:600;border-radius:7px;text-decoration:none}#portfolio-public-rc17 .pp17-actions a:first-child{background:#17365d;color:#fff}#portfolio-public-rc17 .pp17-actions a:focus-visible{outline:3px solid #427ad0;outline-offset:3px}@media(max-width:1180px){#portfolio-public-rc17{margin:16px 18px}}@media(max-width:520px){#portfolio-public-rc17{padding:16px;margin:12px 10px}#portfolio-public-rc17 .pp17-actions a{flex:1;justify-content:center;text-align:center}}';
  document.head.appendChild(css);(anchor.closest('section')||anchor).before(section);
  observe(()=>{
    const en=isEnglish();
    title.textContent=en?'Service requests & client access':'Permintaan layanan & akses klien';
    copy.textContent=en?'Request a custom product or service, order digital products, book a consultation, or check your project status.':'Ajukan produk atau jasa khusus, pesan produk digital, booking konsultasi, atau lihat status proyek.';
    refreshLinks(links);
  });
})();
