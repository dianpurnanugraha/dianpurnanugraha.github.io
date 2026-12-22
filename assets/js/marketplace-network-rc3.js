/* RC3: public marketplace directory; no private data or fabricated links. */
(() => {
 'use strict';
 const slot=document.getElementById('marketplace-network-rc3');
 if(!slot)return;
 const platforms={shopee:'Shopee',tiktok:'TikTok Shop',blibli:'Blibli'};
 function validate(store){
  if(!store||typeof store.id!=='string'||! /^[A-Z][A-Z0-9-]{1,39}$/.test(store.id)||!Object.prototype.hasOwnProperty.call(platforms,store.platform)||typeof store.name!=='string'||!store.name.trim()||store.name.length>100||typeof store.url!=='string'||store.url.length>1000||/[\s\\<>"\x00-\x1f\x7f]/.test(store.url))return null;
  let u;try{u=new URL(store.url)}catch{return null}
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname==='/')return null;
  const host=u.hostname,domain=d=>host===d||host.endsWith('.'+d);
  const ok=store.platform==='shopee'?(domain('shopee.co.id')||host==='shope.ee'):store.platform==='blibli'?domain('blibli.com'):domain('tiktok.com')&&(['vt.tiktok.com','vm.tiktok.com','shop.tiktok.com'].includes(host)||/\/(?:shop|product|view|@)/i.test(u.pathname));
  if(!ok||store.active===false)return null;u.hash='';
  return {id:store.id,platform:store.platform,name:store.name.trim(),url:u.href};
 }
 function element(tag,txt,cls){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
 function render(stores){
  const en=document.documentElement.lang.startsWith('en');
  if(/\/project-marketplace(?:\.html)?\/?$/.test(location.pathname)){
   const wrap=element('div',null,'wrap mp-showcase');
   const heading=element('div',null,'sec-head');
   const title=element('h2',en?'Explore ':'Jelajahi ');
   title.append(element('span',en?'My Stores':'Toko Saya'));
   heading.append(element('div',en?'MY ONLINE STORES':'TOKO ONLINE SAYA','eyebrow-line'),title,element('p',en?'Visit my storefronts directly on your preferred marketplace.':'Kunjungi langsung toko saya di platform marketplace pilihan Anda.'));
   wrap.append(heading);
   const grid=element('div',null,'mp-grid');
   const themes={shopee:'#ee4d2d',tiktok:'#18181b',blibli:'#0096db'};
   for(const [platform,label] of Object.entries(platforms)){
    const group=stores.filter(s=>s.platform===platform);if(!group.length)continue;
    const card=element('section',null,'mp-card');card.style.setProperty('--mp-accent',themes[platform]);
    const head=element('div',null,'mp-head'),icon=element('img',null,'mp-platform-logo');icon.src='assets/icon/'+platform+'.webp';icon.alt=label;icon.width=50;icon.height=50;
    const titleGroup=element('div'),count=group.length;
    titleGroup.append(element('h3',label),element('small',en?(count+' '+(count===1?'store':'stores')):(count+' toko'),'mp-count'));
    head.append(icon,titleGroup);card.append(head);
    const body=element('div',null,'mp-body');
    for(const s of group){const a=element('a',null,'mp-store');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.dataset.marketplaceStore=s.id;a.dataset.marketplacePlatform=s.platform;
     const mark=element('i',null,'fa-solid fa-store'),copy=element('div',null,'mp-copy');copy.append(element('strong',s.name),element('small',en?'Visit store':'Kunjungi toko'));a.append(mark,copy,element('i',null,'fa-solid fa-arrow-up-right-from-square'));body.append(a)}
    card.append(body);grid.append(card);
   }
   wrap.append(grid);
   const cta=element('div',null,'mp-cta'),copy=element('div');copy.append(element('small',en?'OFFICIAL WEBSITE':'WEBSITE RESMI'),element('h3','Epicpicks Indonesia'),element('p',en?'Explore our online catalog and marketplace directory.':'Jelajahi katalog online dan direktori marketplace kami.'));
   const buttons=element('div',null,'mp-actions');
   for(const [url,label,style] of [['https://epicpicksindonesia.my.id/',en?'Visit website':'Kunjungi website','btn-solid'],['https://epicpicksindonesia.my.id/marketplace/',en?'Marketplace directory':'Direktori marketplace','btn-outline']]){const a=element('a',label,'btn '+style+' mp-button');a.href=url;a.target='_blank';a.rel='noopener noreferrer';buttons.append(a)}
   cta.append(copy,buttons);wrap.append(cta);slot.replaceChildren(wrap);slot.hidden=false;return;
  }
  const wrap=element('div',null,'wrap'),heading=element('div',null,'sec-head');
  heading.append(element('h2',en?'Marketplace network':'Jaringan toko marketplace'),element('p',en?'Explore the public shops connected to Epicpicks Indonesia.':'Kunjungi toko marketplace yang terhubung dengan Epicpicks Indonesia.'));
  wrap.append(heading);
  const links=element('div');links.style.cssText='display:flex;flex-wrap:wrap;gap:10px;justify-content:center';
  if(slot.dataset.mode==='full'){
   for(const [platform,label] of Object.entries(platforms)){
    const group=stores.filter(s=>s.platform===platform);if(!group.length)continue;
    const section=element('section');section.style.cssText='flex:1 1 220px;min-width:0;padding:14px;border:1px solid currentColor;border-radius:12px';
    section.append(element('h3',label));
    for(const s of group){const a=element('a',s.name,'btn btn-outline');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.dataset.marketplaceStore=s.id;a.dataset.marketplacePlatform=s.platform;a.style.cssText='display:block;margin:8px 0;overflow-wrap:anywhere;white-space:normal';section.append(a)}
    links.append(section);
   }
  }else{
   const a=element('a',en?'Explore Marketplace Network':'Jelajahi jaringan marketplace','btn btn-outline');a.href='/project-marketplace';links.append(a);
  }
  const main=element('a',en?'Visit Epicpicks Indonesia':'Kunjungi Epicpicks Indonesia','btn btn-outline');main.href='https://epicpicksindonesia.my.id/marketplace/';main.target='_blank';main.rel='noopener noreferrer';links.append(main);
  wrap.append(links);slot.replaceChildren(wrap);slot.hidden=false;
 }
 fetch('https://epicpicksindonesia.my.id/marketplace-stores.json',{credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(10000)})
 .then(r=>{if(!r.ok)throw Error('feed');return r.json()})
 .then(data=>{if(data?.version!==1||!Array.isArray(data.stores))return;const seen=new Set(),stores=data.stores.slice(0,100).map(validate).filter(s=>s&&!seen.has(s.id)&&seen.add(s.id));if(!stores.length)return;render(stores);new MutationObserver(()=>render(stores)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})
 .catch(()=>{if(slot.dataset.mode!=='full')slot.hidden=true});
})();
