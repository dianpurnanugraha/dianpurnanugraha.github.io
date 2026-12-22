/* RC5: read-only public portfolio navigation; no forms, downloads or private data. */
(()=>{
 'use strict';
 const ctx=document.modelContext;
 if(!ctx||typeof ctx.registerTool!=='function')return;
 const base=location.origin;
 const schema={type:'object',properties:{query:{type:'string',description:'Search project, service, or article title.',maxLength:120}},required:['query'],additionalProperties:false};
 const tool={name:'search_public_portfolio',description:'Find public portfolio pages and case studies by topic. Read only.',inputSchema:schema,execute:async(input)=>{
  const r=await fetch('/ai-discovery.json',{credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error('Public index unavailable');
  const d=await r.json();if(d.version!==1||!Array.isArray(d.pages))throw Error('Invalid public index');
  const q=typeof input?.query==='string'?input.query.trim().slice(0,120).toLowerCase():'';
  const rows=d.pages.filter(x=>x&&typeof x.title==='string'&&typeof x.category==='string'&&typeof x.url==='string'&&x.url.startsWith(base+'/')&&/^\/(?:[a-z0-9-]+(?:\.html)?)?$/.test(new URL(x.url).pathname)&&!/[?#]/.test(x.url)).filter(x=>q.split(/\s+/).filter(Boolean).every(t=>(x.title+' '+x.category).toLowerCase().includes(t)));
  return {content:[{type:'text',text:JSON.stringify({matches:rows.slice(0,20),total:rows.length})}]};
 },annotations:{readOnlyHint:true}};
 try{Promise.resolve(ctx.registerTool(tool)).catch(()=>{});}catch{}
})();
