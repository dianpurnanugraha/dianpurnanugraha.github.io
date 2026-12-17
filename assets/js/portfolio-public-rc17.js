/* RC18.3 — Match digital support card placement with service ordering. */
const PORTFOLIO_PUBLIC_GATEWAY_RC17 = "https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec";
(() => {
  'use strict';
  const endpoint=PORTFOLIO_PUBLIC_GATEWAY_RC17;
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint))return;
  const segment=location.pathname.replace(/\/$/,'').split('/').pop()||'index.html';
  const page=segment.endsWith('.html')?segment:segment+'.html';
  const isEnglish=()=>document.documentElement.lang.toLowerCase().startsWith('en');
  const customProduct={mode:'service',id:'Ajukan Produk Custom',en:'Request Custom Product'};
  const customService={mode:'service',id:'Ajukan Jasa Custom',en:'Request Custom Service'};
  const booking={mode:'booking',id:'Booking Konsultasi',en:'Book a Consultation'};
  const portal={mode:'portal',id:'Client Portal',en:'Client Portal'};
  const digital={href:'digital-products.html#toc-grid-section',id:'Pesan Produk Digital',en:'Order Digital Products'};
  const services={href:'services.html#toc-layanan',id:'Pesan Jasa',en:'Request a Service'};
  const pages={
    'digital-products.html':{
      anchor:'#toc-grid-section .dp-cart-slot',before:true,id:'portfolio-quick-actions-rc181',
      title:{en:'Custom products & client access',id:'Produk custom & akses klien'},
      copy:{en:'Request a custom product, book a consultation, or check your project status.',id:'Ajukan produk custom, booking konsultasi, atau pantau progres proyek Anda.'},
      links:[customProduct,booking,portal]
    },
    'services.html':{
      anchor:'#toc-layanan .sec-head',id:'portfolio-quick-actions-rc181',
      title:{en:'Custom services & client access',id:'Jasa custom & akses klien'},
      copy:{en:'Request a custom service, book a consultation, or check your project status.',id:'Ajukan jasa custom, booking konsultasi, atau pantau progres proyek Anda.'},
      links:[customService,booking,portal]
    },
    'contact.html':{
      anchor:'#toc-form',id:'portfolio-public-rc17',contact:true,
      title:{en:'Service requests & client access',id:'Permintaan layanan & akses klien'},
      copy:{en:'Choose an available service or digital product, book a consultation, or check your project status.',id:'Pilih jasa atau produk digital yang tersedia, booking konsultasi, atau pantau progres proyek Anda.'},
      links:[services,digital,booking,portal]
    }
  };
  const config=pages[page];
  if(!config)return;
  const anchor=document.querySelector(config.anchor);
  if(!anchor||document.getElementById(config.id))return;
  const section=document.createElement('section');section.id=config.id;
  section.className='pp17-access-card'+(config.contact?' pp17-contact-card':'');
  section.setAttribute('aria-labelledby',config.id+'-title');
  const title=document.createElement('h2');title.id=config.id+'-title';
  const copy=document.createElement('p');
  const actions=document.createElement('div');actions.className='pp17-actions';
  const links=config.links.map(def=>{
    const a=document.createElement('a');
    if(def.href){a.href=def.href;}else{a.target='_blank';a.rel='noopener noreferrer';}
    actions.appendChild(a);
    return {a,def};
  });
  section.append(title,copy,actions);
  const css=document.createElement('style');
  css.textContent=`
    .pp17-access-card{box-sizing:border-box;margin:0 0 24px;padding:20px 24px;border:1px solid #c4d1e2;border-radius:14px;background:#f1f6fc;color:#17365d;text-align:left}
    .pp17-access-card.pp17-contact-card{max-width:1120px;margin:18px auto}
    .pp17-access-card h2{font-size:20px;margin:0 0 6px;color:#17365d;line-height:1.35;font-weight:700}
    .pp17-access-card p{font-size:14px;color:#425870;margin:0 0 14px;line-height:1.5}
    .pp17-access-card .pp17-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-start;align-items:stretch}
    .pp17-access-card .pp17-actions a{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;min-height:42px;border:1px solid #17365d;background:#fff;color:#17365d;font-size:14px;font-weight:600;line-height:1.35;border-radius:7px;text-decoration:none;text-align:center}
    .pp17-access-card .pp17-actions a:first-child{background:#17365d;color:#fff}
    .pp17-access-card .pp17-actions a:hover{background:#e4edf8}
    .pp17-access-card .pp17-actions a:first-child:hover{background:#244d79}
    .pp17-access-card .pp17-actions a:focus-visible{outline:3px solid #427ad0;outline-offset:3px}
    @media(max-width:1180px){.pp17-access-card.pp17-contact-card{margin:16px 18px}}
    @media(max-width:520px){.pp17-access-card{padding:16px;margin:0 0 18px}.pp17-access-card.pp17-contact-card{margin:12px 10px}.pp17-access-card .pp17-actions a{flex:1 1 auto;padding:10px 12px}}
  `;
  document.head.appendChild(css);
  if(config.contact){(anchor.closest('section')||anchor).before(section);}else if(config.before){anchor.before(section);}else{anchor.after(section);}
  function refresh(){
    const lang=isEnglish()?'en':'id';
    title.textContent=config.title[lang];copy.textContent=config.copy[lang];
    for(const {a,def} of links){
      if(!def.href){const url=new URL(endpoint);url.searchParams.set('mode',def.mode);url.searchParams.set('lang',lang);a.href=url.href;}
      a.textContent=def[lang];
    }
  }
  refresh();
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
