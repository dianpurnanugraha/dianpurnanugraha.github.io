(function(){'use strict';
const $=id=>document.getElementById(id), modal=$('sp-dialog');if(!modal)return;
const prices=[...document.querySelectorAll('.sp-price')], selected=new Set(), send=$('sp-send');
const t=k=>window.I18N_PAGE[document.documentElement.lang]?.['svcp.'+k]||window.I18N_PAGE.id['svcp.'+k];
const agree=$('sp-agree');let reference='';
const makeReference=()=> 'REQ-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
const plan=n=>n<=0?[]:n<=100000?[['upfront',100,n]]:n<=2000000?[['deposit',50,Math.round(n*.5)],['final',50,n-Math.round(n*.5)]]:[['deposit',40,Math.round(n*.4)],['progress',30,Math.round(n*.3)],['final',30,n-Math.round(n*.4)-Math.round(n*.3)]];
const money=n=>'Rp'+n.toLocaleString('id-ID');
const name=p=>p.closest('.svc-card').querySelector('h3').textContent.trim();
const scope=p=>t('scope'+p.dataset.service);
const total=()=>prices.filter(p=>selected.has(p.dataset.service)).reduce((n,p)=>n+Number(p.dataset.price),0);
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
function updateLink(){if(!selected.size||!agree.checked){send.removeAttribute('href');send.setAttribute('aria-disabled','true');send.setAttribute('tabindex','-1');return;}
 const lines=[t('request'),t('reference')+': '+reference,'',...prices.filter(p=>selected.has(p.dataset.service)).map(p=>'- '+name(p)+' | '+money(Number(p.dataset.price))+' | '+scope(p)), '',t('estimate')+': '+money(total()),...plan(total()).map(([key,pct,amt])=>t(key)+' ('+pct+'%): '+money(amt)),t('paymentNote'),t('accepted'),t('nameLabel')+': '+($('sp-name').value.trim()||t('none')),t('briefLabel')+': '+($('sp-brief').value.trim()||t('none')),'',t('footer')];
 send.href='https://wa.me/6281295733476?text='+encodeURIComponent(lines.join('\n'));send.setAttribute('aria-disabled','false');send.removeAttribute('tabindex');}
function changed(){agree.checked=false;reference=selected.size?makeReference():'';render();}
function render(){prices.forEach(p=>{const yes=selected.has(p.dataset.service),b=p.querySelector('.sp-select'),label=b.querySelector('span');b.setAttribute('aria-pressed',String(yes));b.querySelector('i').className='fa-solid '+(yes?'fa-check':'fa-plus');label.dataset.i18n='svcp.'+(yes?'added':'add');label.textContent=t(yes?'added':'add');});
 $('sp-toolbar').classList.toggle('sp-has-selection',selected.size>0);$('sp-count').textContent=selected.size;$('sp-bar-total').textContent=money(total());$('sp-total').textContent=money(total());$('sp-open').disabled=!selected.size;$('sp-clear').disabled=!selected.size;
 $('sp-ref').textContent=reference||'—';const stages=$('sp-stages');stages.replaceChildren();plan(total()).forEach(([key,pct,amt])=>{const row=node('div',undefined,'sp-stage');row.append(node('span',t(key)+' · '+pct+'%'),node('strong',money(amt)));stages.append(row);});
 const items=$('sp-items');items.replaceChildren();if(!selected.size)items.append(node('p',t('empty'),'sp-terms'));
 prices.filter(p=>selected.has(p.dataset.service)).forEach(p=>{const row=node('div',undefined,'sp-item'),detail=node('div');detail.append(node('strong',name(p)),node('small',scope(p)),node('small',money(Number(p.dataset.price))));const remove=node('button',t('remove'),'sp-remove');remove.type='button';remove.setAttribute('aria-label',t('remove')+' '+name(p));remove.addEventListener('click',()=>{selected.delete(p.dataset.service);changed();});row.append(detail,remove);items.append(row);});updateLink();}
 prices.forEach(p=>p.querySelector('.sp-select').addEventListener('click',()=>{const id=p.dataset.service;if(selected.has(id))selected.delete(id);else selected.add(id);changed();}));
 $('sp-open').addEventListener('click',()=>{render();if(selected.size)modal.showModal();});$('sp-close').addEventListener('click',()=>modal.close());$('sp-clear').addEventListener('click',()=>{selected.clear();changed();modal.close();});
 agree.addEventListener('change',updateLink);$('sp-name').addEventListener('input',updateLink);$('sp-brief').addEventListener('input',updateLink);send.addEventListener('click',e=>{if(!selected.size||!agree.checked)e.preventDefault();});
 document.querySelectorAll('.lang-btn').forEach(b=>b.addEventListener('click',()=>queueMicrotask(render)));document.addEventListener('DOMContentLoaded',render);render();
})();
