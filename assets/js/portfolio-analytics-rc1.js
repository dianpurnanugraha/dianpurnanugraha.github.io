/* RC1: consent-based portfolio analytics. Public routes and enumerated events only. */
(() => {
  'use strict';
  const id = 'G-6PWSXNL59S', key = 'portfolio-analytics-consent-v1';
  const path = location.pathname, page = path.split('/').pop() || 'index.html';
  // GTM public portfolio only; never load on token-bearing or private routes.
  const publicRoute = /^\/(?:index\.html|about\.html|contact\.html|digital-products\.html|experience\.html|insight(?:-[a-z0-9-]+)?\.html|project(?:-[a-z0-9-]+)?\.html|services\.html|skill\.html|tools\.html)?$/.test(path);
  if(publicRoute && !location.search && !location.hash){
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const gtm=document.createElement('script');
    gtm.async=true;gtm.src='https://www.googletagmanager.com/gtm.js?id=GTM-PHB92PMN';
    document.head.append(gtm);
  }
  const locationSafe = location.origin + path;
  let referrerSafe = '';
  try { if (document.referrer) referrerSafe = new URL(document.referrer).origin; } catch {}
  let choice = '', loaded = false, enabled = false;
  try { choice = localStorage.getItem(key) || ''; } catch {}
  const eventNames = new Set(['page_view','project_view','service_view','digital_product_view','digital_product_select','digital_checkout_start','whatsapp_click','cv_download','demo_open','demo_module_select','shop_click','marketplace_click','generate_lead']);
  const fields = new Set(['project_id','product_id','module_id','platform','store_id','source_page','destination_type']);
  function track(name, params = {}) {
    if (!enabled || !eventNames.has(name)) return;
    const safe = {};
    for (const [k,v] of Object.entries(params)) {
      if (fields.has(k) && typeof v === 'string' && /^[a-z0-9_-]{1,100}$/i.test(v)) safe[k] = v;
    }
    window.gtag('event', name, {...safe, page_location:locationSafe,page_referrer:referrerSafe});
  }
  window.portfolioAnalytics = track;
  function activate() {
    if (enabled) return;
    enabled = true;
    window['ga-disable-'+id] = false;
    if (!loaded) {
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
      window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:locationSafe,page_referrer:referrerSafe});
      const tag = document.createElement('script');
      tag.async = true; tag.src = 'https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
      document.head.append(tag);
    } else {
      window.gtag('consent','update',{analytics_storage:'granted'});
    }
    track('page_view');
    if (page.startsWith('project-')) track('project_view',{project_id:page.slice(8,-5)});
    if (page === 'services.html') track('service_view');
    if (page === 'digital-products.html') track('digital_product_view');
  }
  const source = page.replace(/\.html$/,'');
  document.addEventListener('click', e => {
    const el = e.target instanceof Element ? e.target.closest('a,button') : null;
    if (!el) return;
    if (el.matches('.dp-detail[data-dialog]')) track('digital_product_select',{product_id:el.dataset.dialog.replace(/^detail-/,'')});
    if (el.id === 'dp-checkout-next' && !el.disabled) track('digital_checkout_start');
    if (el.tagName !== 'A') return;
    let u; try { u = new URL(el.href,location.href); } catch { return; }
    const host = u.hostname.toLowerCase();
    const marketplaceParams = {source_page:source,store_id:el.dataset.marketplaceStore};
    if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com') track('whatsapp_click',{source_page:source});
    else if (u.origin === location.origin && /\/resume\/[^/]+\.pdf$/i.test(u.pathname)) track('cv_download',{source_page:source});
    else if (host === 'epicpicksindonesia.my.id' || host === 'www.epicpicksindonesia.my.id') track('shop_click',{source_page:source});
    else if (host === 'shopee.co.id' || host.endsWith('.shopee.co.id') || host === 'shope.ee') track('marketplace_click',{platform:'shopee',...marketplaceParams});
    else if (host === 'blibli.com' || host.endsWith('.blibli.com')) track('marketplace_click',{platform:'blibli',...marketplaceParams});
    else if (host === 'shop.tiktok.com' || host.endsWith('.shop.tiktok.com') || ((host === 'tiktok.com' || host.endsWith('.tiktok.com')) && el.dataset.marketplacePlatform === 'tiktok' && (['vt.tiktok.com','vm.tiktok.com'].includes(host) || /\/(?:shop|product|view|@)/i.test(u.pathname)))) track('marketplace_click',{platform:'tiktok',...marketplaceParams});
    else if (el.id === 'ids-sheet-open' || (host === 'docs.google.com' && u.pathname.startsWith('/spreadsheets/'))) track('demo_open',{source_page:source,destination_type:'spreadsheet'});
    else if (host === 'www.roblox.com' || host === 'play.roblox.com') track('demo_open',{source_page:source,destination_type:'game'});
    else if (u.origin === location.origin && u.hash === '#system-demo') track('demo_open',{source_page:source,destination_type:'embedded'});
  },true);
  document.addEventListener('change', e => {
    if (e.target instanceof HTMLSelectElement && e.target.id === 'ids-sheet') track('demo_module_select',{module_id:e.target.value});
  });
  function init() {
    const section=document.createElement('section');
    section.setAttribute('aria-label','Preferensi analitik / Analytics preferences');
    section.style.cssText='max-width:1100px;margin:12px auto;padding:8px 16px;font-size:13px;text-align:center;';
    const settings=document.createElement('button'), panel=document.createElement('div'), note=document.createElement('p'), yes=document.createElement('button'), no=document.createElement('button');
    for(const b of [settings,yes,no]) { b.type='button'; b.style.cssText='margin:4px;padding:7px 12px;border:1px solid currentColor;border-radius:6px;background:transparent;color:inherit;cursor:pointer;font:inherit;'; }
    settings.setAttribute('aria-expanded',String(!choice));
    panel.hidden=!!choice; panel.append(note,yes,no); section.append(settings,panel);
    document.body.append(section);
    function labels(){const en=document.documentElement.lang.startsWith('en');settings.textContent=en?'Analytics preferences':'Preferensi analitik';note.textContent=en?'Allow anonymous usage analytics to improve this portfolio? Analytics is optional.':'Izinkan analitik penggunaan untuk membantu memperbaiki portofolio? Analitik bersifat opsional.';yes.textContent=en?'Allow':'Izinkan';no.textContent=en?'Decline':'Tolak';}
    labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    settings.onclick=()=>{panel.hidden=!panel.hidden;settings.setAttribute('aria-expanded',String(!panel.hidden));};
    function select(v) {
      choice=v; try{localStorage.setItem(key,v);}catch{}
      panel.hidden=true;settings.setAttribute('aria-expanded','false');
      if(v==='yes')activate();
      else {enabled=false;window['ga-disable-'+id]=true;if(typeof window.gtag==='function')window.gtag('consent','update',{analytics_storage:'denied'});}
    }
    yes.onclick=()=>select('yes');no.onclick=()=>select('no');
    if(choice==='yes')activate();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
