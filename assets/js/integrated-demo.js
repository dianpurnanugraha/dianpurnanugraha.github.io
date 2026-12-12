(() => {"use strict";
const C=window.INTEGRATED_CATALOG,q=id=>document.getElementById(id),sel=q('ids-sheet'),open=q('ids-sheet-open'),refresh=q('ids-local-refresh');
let frame=q('ids-sheet-frame'), active=null, revision=0;
const aliases={data:'dashboard',automation:'closing'},moduleFor=k=>C.modules.find(x=>x.key===(aliases[k]||k));
const base='https://docs.google.com/spreadsheets/d/'+encodeURIComponent(C.demoId);
function lang(){return document.documentElement.lang==='en'?'en':'id'}
function tr(id,en){return lang()==='en'?en:id}
function message(){q('ids-notice').textContent=tr('Google Sheets demo native — lihat dashboard, format, grafik dan tab langsung dari Google Sheets.','Native Google Sheets demo — explore dashboards, formatting, charts and tabs directly in Google Sheets.');q('ids-access').textContent=tr('Akses hanya-baca sesuai izin Google Sheets.','Read-only access governed by Google Sheets permissions.');refresh.textContent=tr('Muat ulang sheet','Reload sheet');}
function pick(key,scroll=false){
 const m=moduleFor(key)||C.modules[0]; active=m; sel.value=m.key;
 const gid=String(m.gid);
 open.href=base+'/edit?gid='+gid+'#gid='+gid;open.hidden=false;refresh.hidden=false;
 // Google HTML viewer uses the tab id in both query and fragment. Recreate the
 // browsing context to avoid retaining the previous Google viewer state.
 const next=frame.cloneNode(false); next.removeAttribute('src'); next.hidden=false;
 next.loading='eager'; next.title='Google Sheets — '+m.name;
 next.src=base+'/htmlview?gid='+gid+'&previewReload='+Date.now()+'-'+(++revision)+'#gid='+gid;
 frame.replaceWith(next);frame=next;
 if(scroll)q('system-demo').scrollIntoView();
}
const groups=new Map();for(const m of C.modules){let grp=groups.get(m.group);if(!grp){grp=document.createElement('optgroup');grp.label=m.group;groups.set(m.group,grp);sel.append(grp)}const o=document.createElement('option');o.value=m.key;o.textContent=m.name;grp.append(o)}
sel.addEventListener('change',()=>{history.replaceState(null,'','#'+sel.value);pick(sel.value)});refresh.addEventListener('click',()=>{if(active)pick(active.key)});
window.addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(moduleFor(k))pick(k,true)});new MutationObserver(message).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const k=location.hash.slice(1);message();pick(k);if(moduleFor(k))requestAnimationFrame(()=>q('system-demo').scrollIntoView());})();
