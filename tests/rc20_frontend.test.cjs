const {test}=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
function fixture({bad=false,uncertain=false,lang='id',missingKey=false,proofUncertain=false,clock=null,proofMode=null}={}){
 const calls=[], events=[], transport=[], late=[];
 class Element{
  constructor(tag){this.tag=tag;this.children=[];this.handlers={};this.textContent='';this.disabled=false;this.value='';}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(){}
  addEventListener(n,fn){this.handlers[n]=fn;}
  dispatchEvent(e){events.push(e);}
  querySelector(sel){return all(this).find(e=>sel==='.'+e.className)||null;}
 }
 const all=e=>[e,...e.children.flatMap(all)];
 const document={documentElement:{lang},createElement:tag=>new Element(tag),getElementById:()=>null};
 const window={};let uncertainNext=uncertain, proofUncertainNext=proofUncertain;
 const context=vm.createContext({window,document,URL,AbortSignal,AbortController,performance:clock?.performance||performance,setTimeout:clock?.setTimeout||setTimeout,clearTimeout:clock?.clearTimeout||clearTimeout,setInterval:clock?.setInterval||setInterval,clearInterval:clock?.clearInterval||clearInterval,FileReader:class{readAsDataURL(f){this.result='data:'+f.type+';base64,QUJD';this.onload();}},location:{hostname:'localhost'},CustomEvent:class{constructor(type,props={}){this.type=type;this.detail=props.detail}},fetch:async(url,opt)=>{
  const p=JSON.parse(opt.body);calls.push(p);transport.push({url,headers:opt.headers,credentials:opt.credentials,signal:opt.signal});
  if(p.action==='checkoutBoot')return {ok:true,json:async()=>({ok:true,nonce:'dummy',checkoutKey:missingKey?undefined:'a'.repeat(64),items:[{sku:'dummy',price:bad?10:1000,title:'Produk Dummy',titleEN:'Dummy Product'}],total:bad?10:1000})};
  if(p.action==='checkoutSubmit'){const ok=!uncertainNext;uncertainNext=false;return {ok:true,json:async()=>({ok,id:'W-00000000-0000-4000-8000-000000000000',total:1000,payNow:true,proofToken:'mock-only'})};}
  if(p.action==='checkoutProof'){if(proofMode&&late.length===0){if(proofMode==='body')return {ok:true,json:()=>new Promise(resolve=>late.push(()=>resolve({ok:true})))};return new Promise(resolve=>late.push(()=>resolve({ok:true,json:async()=>({ok:true})})));}if(proofUncertainNext){proofUncertainNext=false;throw Error('connection lost after save');}return {ok:true,json:async()=>({ok:true,alreadySaved:true})};}
  throw Error('unexpected action');
 }});
 vm.runInContext(read('assets/js/rc20-native-checkout.js'),context);
 return {window,root:new Element('div'),calls,events,all,transport,late};
}
test('production config points to exact Gateway and staging URL is rejected',()=>{
 const f=fixture();const c=vm.createContext({window:{}});vm.runInContext(read('assets/js/rc20-checkout-config.js'),c);assert.equal(c.window.RC20_CHECKOUT_CONFIG.enabled,true);assert.equal(c.window.RC20_CHECKOUT_CONFIG.endpoint,'https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec');for(const u of ['http://example.com','https://staging.example.com','https://example.com/?secret=x','https://user:secret@example.com'])assert.equal(f.window.rc20ValidCheckoutEndpoint(u),false);assert.equal(f.window.rc20ValidCheckoutEndpoint('https://checkout.example.com/'),true);
});
test('rejects changed price before order form',async()=>{
 const f=fixture({bad:true});await f.window.mountRC20Checkout(f.root,['dummy'],'https://checkout.example.com/',{expectedTotal:1000,testMode:true});assert.equal(f.calls.length,1);assert.match(f.root.children[0].textContent,/Kutipan harga tidak valid/);assert.ok(!f.all(f.root).some(x=>x.tag==='form'));
});
test('English order, uncertain response retries identical payload, simulated payment',async()=>{
 const f=fixture({uncertain:true,lang:'en'});await f.window.mountRC20Checkout(f.root,['dummy'],'https://checkout.example.com/',{expectedTotal:1000,testMode:true});
 assert.ok(f.all(f.root).some(x=>x.textContent==='Dummy Product — Rp1.000'));
 const form=f.all(f.root).find(x=>x.tag==='form');const fields=f.all(form).filter(x=>x.tag==='input');fields[0].value='Dummy';fields[1].value='test@example.invalid';fields[3].checked=true;
 await form.handlers.submit({preventDefault(){}});assert.ok(f.all(form).some(x=>x.textContent.startsWith('Order status uncertain')));
 await form.handlers.submit({preventDefault(){}});assert.deepEqual(f.calls[1],f.calls[2]);assert.ok(f.events.some(e=>e.type==='rc20-order-created'));assert.ok(f.all(f.root).some(x=>x.textContent.includes('TEST ONLY')));assert.ok(!f.all(f.root).some(x=>x.textContent.includes('6282072013')));
});
test('portfolio scripts preserve original and fail-closed sale release',()=>{
 const html=read('digital-products.html'), cart=read('assets/js/digital-products.js'), catalog=read('assets/js/portfolio-catalog-rc18.js');
 assert.equal((html.match(/data-rc20-sale-hold="saham-risk-studio"/g)||[]).length,2);
 assert.ok(!html.includes('data-add="saham-risk-studio"'));
 assert.ok(cart.includes("if(!config?.enabled){location.assign(window.portfolioRC18.url('digitalcart',[...selected]));return;}"));
 assert.ok(catalog.includes('const released=x.saleReleased===true;'));
 assert.ok(catalog.includes("b.removeAttribute('data-rc20-sale-hold');b.dataset.add=x.sku;"));
 assert.ok(catalog.includes("label.dataset.i18n='add'"));
 assert.ok(html.includes('portfolio-catalog-rc18.js?v=20.6'));
 assert.ok(catalog.includes('window.rc20DecorateDigital?.(c,x,bind)'));
 assert.ok(catalog.includes('if(svc)updateServices()'));
 assert.ok(html.includes('portfolio-catalog-filters-rc184.js?v=18.4'));
});

test('direct transport uses simple POST, omits credentials, retains checkout capability on retry',async()=>{const f=fixture({uncertain:true});await f.window.mountRC20Checkout(f.root,['dummy'],'https://checkout.example.com/',{expectedTotal:1000,testMode:true});const form=f.all(f.root).find(x=>x.tag==='form');await form.handlers.submit({preventDefault(){}});await form.handlers.submit({preventDefault(){}});assert.equal(f.calls[1].checkoutKey,'a'.repeat(64));assert.deepEqual(f.calls[1],f.calls[2]);for(const r of f.transport){assert.equal(r.headers['Content-Type'],'text/plain;charset=UTF-8');assert.equal(r.credentials,'omit');}});

test('production transport accepts only exact Gateway and denies missing capability before submit',async()=>{const wrong=fixture();await wrong.window.mountRC20Checkout(wrong.root,['dummy'],'https://checkout.example.com/',{expectedTotal:1000});assert.equal(wrong.calls.length,0);const f=fixture({missingKey:true});await f.window.mountRC20Checkout(f.root,['dummy'],'https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec',{expectedTotal:1000});assert.equal(f.calls.length,1);assert.ok(!f.all(f.root).some(x=>x.tag==='form'));});

test('proof timeout and immutable retry payload are explicit',()=>{const s=read('assets/js/rc20-native-checkout.js');assert.ok(s.includes("const proofLimit=90000"));assert.ok(s.includes('if(!pendingProof)'));assert.ok(s.includes('await callProof(pendingProof'));assert.ok(s.includes('Retry confirmation'));});

test('lost proof response permits identical confirmation retry without new order or editable proof',async()=>{
 const f=fixture({lang:'en',proofUncertain:true});
 await f.window.mountRC20Checkout(f.root,['dummy'],'https://checkout.example.com/',{expectedTotal:1000,testMode:true});
 const form=f.all(f.root).find(x=>x.tag==='form');
 const fields=f.all(form).filter(x=>x.tag==='input');fields[0].value='Dummy';fields[1].value='test@example.invalid';fields[3].checked=true;
 await form.handlers.submit({preventDefault(){}});
 const file=f.all(f.root).find(x=>x.type==='file'),select=f.all(f.root).find(x=>x.tag==='select'),button=f.all(f.root).find(x=>x.textContent==='Submit payment proof');
 file.files=[{size:3,type:'image/png'}];select.value='QRIS';
 await button.handlers.click();
 assert.equal(button.textContent,'Retry confirmation');assert.equal(button.disabled,false);assert.equal(file.disabled,true);assert.equal(select.disabled,true);
 assert.ok(f.all(f.root).some(x=>x.textContent.startsWith('Proof not confirmed')));
 await button.handlers.click();
 assert.deepEqual(f.calls[2],f.calls[3]);assert.equal(f.calls[2].action,'checkoutProof');assert.equal(f.calls[2].data,'QUJD');
 assert.equal(f.calls.filter(x=>x.action==='checkoutSubmit').length,1);
 assert.equal(button.disabled,true);assert.ok(f.all(f.root).some(x=>x.textContent==='Proof received. Awaiting admin verification.'));
});


function fakeClock(){
 let now=0,id=0;const tasks=new Map();
 const add=(fn,ms,repeat)=>{const key=++id;tasks.set(key,{fn,ms,repeat,at:now+ms});return key;};
 return {performance:{now:()=>now},setTimeout:(fn,ms)=>add(fn,ms,false),setInterval:(fn,ms)=>add(fn,ms,true),clearTimeout:key=>tasks.delete(key),clearInterval:key=>tasks.delete(key),size:()=>tasks.size,
 advance(ms){const end=now+ms;while(true){const next=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;const [key,t]=next;now=t.at;if(t.repeat)t.at+=t.ms;else tasks.delete(key);t.fn();}now=end;}};
}
async function proofFixture(options){
 const f=fixture(options);
 await f.window.mountRC20Checkout(f.root,['dummy'],'https://checkout.example.com/',{expectedTotal:1000,testMode:true});
 const form=f.all(f.root).find(x=>x.tag==='form');await form.handlers.submit({preventDefault(){}});
 const file=f.all(f.root).find(x=>x.type==='file'),select=f.all(f.root).find(x=>x.tag==='select'),button=f.all(f.root).find(x=>x.textContent===(options.lang==='en'?'Submit payment proof':'Kirim bukti pembayaran'));
 file.files=[{size:3,type:'image/png'}];select.value='QRIS';
 return {...f,file,select,button};
}
const flush=async()=>{for(let i=0;i<15;i++)await Promise.resolve();};
for(const [proofMode,lang] of [['fetch','id'],['body','en']]){
 test('90-second deadline: '+proofMode+' / '+lang+'; late response isolated, identical retry',async()=>{
  const clock=fakeClock(),f=await proofFixture({proofMode,lang,clock});
  const first=f.button.handlers.click();await flush();
  assert.equal(f.calls.length,3);assert.equal(f.late.length,1);
  assert.ok(f.all(f.root).some(x=>x.textContent.endsWith('1:30')&&!x.hidden));
  await f.button.handlers.click();assert.equal(f.calls.length,3);
  clock.advance(89000);assert.ok(f.all(f.root).some(x=>x.textContent.endsWith('0:01')&&!x.hidden));
  assert.equal(f.transport[2].signal.aborted,false);
  clock.advance(1000);await first;
  assert.equal(f.transport[2].signal.aborted,true);assert.equal(clock.size(),0);
  assert.equal(f.button.disabled,false);assert.equal(f.file.disabled,true);assert.equal(f.select.disabled,true);
  const timeout=f.all(f.root).find(x=>x.textContent.includes(lang==='en'?'90-second timeout':'Batas waktu 90 detik tercapai'));
  assert.ok(timeout);assert.equal(f.button.textContent,lang==='en'?'Retry confirmation':'Coba konfirmasi lagi');
  f.late[0]();await flush();assert.ok(timeout.textContent.includes(lang==='en'?'90-second timeout':'Batas waktu 90 detik tercapai'));
  f.file.files=[];await f.button.handlers.click();
  assert.deepEqual(f.calls[2],f.calls[3]);assert.equal(f.calls.filter(x=>x.action==='checkoutSubmit').length,1);
  assert.equal(f.button.disabled,true);assert.equal(clock.size(),0);
  assert.ok(f.all(f.root).some(x=>x.textContent===(lang==='en'?'Proof received. Awaiting admin verification.':'Bukti diterima. Menunggu verifikasi admin.')));
  await f.button.handlers.click();assert.equal(f.calls.length,4);
 });
}
