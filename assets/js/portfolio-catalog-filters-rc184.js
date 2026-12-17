/* RC18.4 — Shared catalog browsing; independent of payment and quote logic. */
(() => {
  'use strict';
  const digital=document.querySelector('.dp-page #toc-grid-section');
  const services=document.querySelector('#toc-layanan');
  const root=digital||services;
  if(!root)return;
  const isDigital=!!digital;
  const buttons=[...root.querySelectorAll(isDigital?'[data-filter]':'[data-service-filter]')];
  const search=root.querySelector(isDigital?'#dp-search':'#sp-search');
  const empty=root.querySelector(isDigital?'#dp-empty':'#sp-empty');
  if(!buttons.length||!search||!empty)return;
  const language=()=>document.documentElement.lang.toLowerCase().startsWith('en')?'en':'id';
  const serviceLabels={
    id:{all:'Semua',A:'E-commerce',B:'Operasional Bisnis',C:'Desain & Kreatif',D:'Digital Marketing',E:'Web & Teknologi'},
    en:{all:'All',A:'E-commerce',B:'Business Operations',C:'Design & Creative',D:'Digital Marketing',E:'Web & Tech'}
  };
  const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const key=button=>isDigital?button.dataset.filter:button.dataset.serviceFilter;
  const matches=(card,key,q,categoryText='')=>(category==='all'||category===key)&&norm(card.textContent+' '+categoryText).includes(q);
  let category='all';
  function apply(){
    const q=norm(search.value);
    let shown=0;
    const counts=new Map();
    const count=(k)=>{counts.set(k,(counts.get(k)||0)+1);counts.set('all',(counts.get('all')||0)+1);};
    if(isDigital){
      root.querySelectorAll('.dp-card').forEach(card=>{
        const k=card.dataset.category;count(k);
        const visible=matches(card,k,q);
        card.hidden=!visible;if(visible)shown++;
      });
    }else{
      root.querySelectorAll('[data-service-category]').forEach(group=>{
        const k=group.dataset.serviceCategory;
        const categoryText=group.querySelector('.svc-category-head h3')?.textContent||'';
        let groupShown=0;
        group.querySelectorAll('.svc-grid .svc-card').forEach(card=>{
          count(k);
          const visible=matches(card,k,q,categoryText);
          card.hidden=!visible;if(visible)groupShown++;
        });
        group.hidden=groupShown===0;shown+=groupShown;
      });
    }
    buttons.forEach(button=>{
      const k=key(button),active=k===category;
      button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
      const n=button.querySelector(isDigital?'[data-count]':'[data-service-count]');
      if(n)n.textContent=String(counts.get(k)||0);
    });
    empty.hidden=shown!==0;
  }
  function refresh(){
    if(!isDigital){
      const lang=language();
      for(const b of buttons){const label=b.querySelector('.sp-filter-label');if(label)label.textContent=serviceLabels[lang][key(b)]||key(b);}
      const placeholder=lang==='en'?'Search services…':'Cari jasa…';
      search.placeholder=placeholder;search.setAttribute('aria-label',lang==='en'?'Search services':'Cari jasa');
      root.querySelector('#sp-filters .filter-row')?.setAttribute('aria-label',lang==='en'?'Service categories':'Kategori jasa');
      empty.textContent=lang==='en'?'No matching services.':'Tidak ada jasa yang cocok.';
    }
    apply();
  }
  for(const b of buttons)b.addEventListener('click',()=>{category=key(b);apply();});
  search.addEventListener('input',apply);
  if(isDigital){
    digital.addEventListener('click',event=>{
      const b=event.target.closest('[data-dialog]');
      if(!b||!digital.contains(b))return;
      const dialog=document.getElementById(b.dataset.dialog);
      if(dialog&&typeof dialog.showModal==='function')dialog.showModal();
    });
  }
  refresh();
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  // Recount the live master catalog after its asynchronous load; even on failure,
  // static cards remain browsable while the gateway keeps ordering disabled.
  window.portfolioRC18?.ready?.then(refresh,refresh);
})();
