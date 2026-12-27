const {test}=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
function fixture({bad=false,uncertain=false,lang='id',missingKey=false,proofUncertain=false,clock=null,proofMode=null,storage=new Map(),storageDenied=false,submitMode=null,submitResult=null,proofResult=null}={}){
 const calls=[], events=[], transport=[], late=[];
 const nonce='00000000-0000-4000-8000-000000000000';
 const sessionStorage={getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>{if(storageDenied)throw Error('storage denied');storage.set(k,v);},removeItem:k=>storage.delete(k)};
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
 const context=vm.createContext({window,document,sessionStorage,URL,AbortSignal,AbortController,performance:clock?.performance||performance,setTimeout:clock?.setTimeout||setTimeout,clearTimeout:clock?.clearTimeout||clearTimeout,setInterval:clock?.setInterval||setInterval,clearInterval:clock?.clearInterval||clearInterval,FileReader:class{readAsDataURL(f){this.result='data:'+f.type+';base64,QUJD';this.onload();}},location:{hostname:'localhost'},CustomEvent:class{constructor(type,props={}){this.type=type;this.detail=props.detail}},fetch:async(url,opt)=>{
  const p=JSON.parse(opt.body);calls.push(p);transport.push({url,headers:opt.headers,credentials:opt.credentials,signal:opt.signal});
  if(p.action==='checkoutBoot')return {ok:true,json:async()=>({ok:true,nonce,checkoutKey:missingKey?undefined:'a'.repeat(64),items:[{sku:'dummy',price:bad?10:1000,title:'Produk Dummy',titleEN:'Dummy Product'}],total:bad?10:1000})};
  if(p.action==='checkoutSubmit'){const ok=!uncertainNext;uncertainNext=false;const body=submitResult||{ok,id:'W-'+nonce,total:1000,payNow:true,proofToken:'mock-only'};if(submitMode&&late.length===0)return {ok:true,json:()=>new Promise(resolve=>late.push(()=>resolve(body)))};return {ok:true,json:async()=>body};}
  if(p.action==='checkoutProof'){if(proofMode&&late.length===0){if(proofMode==='body')return {ok:true,json:()=>new Promise(resolve=>late.push(()=>resolve({ok:true})))};return new Promise(resolve=>late.push(()=>resolve({ok:true,json:async()=>({ok:true})})));}if(proofUncertainNext){proofUncertainNext=false;throw Error('connection lost after save');}return {ok:true,json:async()=>proofResult||({ok:true,alreadySaved:true})};}
  throw Error('unexpected action');
 }});
 vm.runInContext(read('assets/js/rc20-native-checkout.js'),context);
 return {window,root:new Element('div'),calls,events,all,transport,late,storage,sessionStorage};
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

const recoveryKey='rc20.checkout.recovery.v1',ref='W-00000000-0000-4000-8000-000000000000';
async function orderFixture(options={}){
 const f=fixture(options);await f.window.mountRC20Checkout(f.root,['dummy'],'https://checkout.example.com/',{expectedTotal:1000,testMode:true});
 const form=f.all(f.root).find(x=>x.tag==='form');
 return {...f,form};
}
test('refresh after uncertain submit preserves reference, blocks new boot, never stores credentials or PII',async()=>{
 const f=await orderFixture({uncertain:true});
 const fields=f.all(f.form).filter(x=>x.tag==='input');fields[0].value='Dummy';fields[1].value='test@example.invalid';fields[3].checked=true;
 await f.form.handlers.submit({preventDefault(){}});
 assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'uncertain'});
 const fresh=await orderFixture({storage:f.storage,lang:'en'});
 assert.equal(fresh.calls.length,0);assert.equal(fresh.form,undefined);
 assert.ok(fresh.all(fresh.root).some(x=>x.textContent.includes(ref)&&x.textContent.includes('not confirmed')));
 const clear=fresh.all(fresh.root).find(x=>x.textContent==='Support has checked — start a new order');
 clear.handlers.click();assert.equal(fresh.storage.has(recoveryKey),false);
 const next=await orderFixture({storage:f.storage});assert.equal(next.calls.length,1);assert.ok(next.form);
});
test('recorded order recovery contains only reference; proof resubmission after refresh is blocked',async()=>{
 const f=await proofFixture({lang:'en',proofUncertain:true});await f.button.handlers.click();
 assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'recorded'});
 const fresh=await orderFixture({storage:f.storage,lang:'en'});assert.equal(fresh.calls.length,0);
 assert.ok(fresh.all(fresh.root).some(x=>x.textContent.includes(ref)));
 assert.ok(!fresh.all(fresh.root).some(x=>x.type==='file'||x.tag==='select'));
 await f.button.handlers.click();assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'proofReceived'});
 const next=await orderFixture({storage:f.storage});assert.ok(next.form);assert.equal(next.calls.length,1);
});
test('storage write denied: fail closed before first submission',async()=>{
 const f=await orderFixture({storageDenied:true,lang:'en'});await f.form.handlers.submit({preventDefault(){}});
 assert.equal(f.calls.length,1);assert.ok(f.all(f.form).some(x=>x.textContent.includes('Order was not sent')));
});
test('expired fresh quote never sends an order; old retry unchanged',async()=>{
 const clock=fakeClock(),f=await orderFixture({clock,lang:'en'});
 clock.advance(540000);await f.form.handlers.submit({preventDefault(){}});
 assert.equal(f.calls.length,1);assert.equal(f.storage.size,0);assert.ok(f.all(f.form).some(x=>x.textContent.includes('Quote expired')));
});
test('25-second order response body deadline; old response ignored and identical retry succeeds',async()=>{
 const clock=fakeClock(),f=await orderFixture({clock,submitMode:'body',lang:'en'});
 const first=f.form.handlers.submit({preventDefault(){}});await flush();assert.equal(f.late.length,1);
 clock.advance(25000);await first;assert.equal(f.transport[1].signal.aborted,true);
 assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'uncertain'});
 f.late[0]();await flush();assert.ok(f.all(f.form).some(x=>x.textContent.startsWith('Order status uncertain')));
 await f.form.handlers.submit({preventDefault(){}});assert.deepEqual(f.calls[1],f.calls[2]);assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'recorded'});
 await f.form.handlers.submit({preventDefault(){}});assert.equal(f.calls.length,3);
});
test('malformed success or mismatched reference never unlocks payment',async()=>{
 for(const result of [{ok:'true',id:ref,total:1000,payNow:true,proofToken:'mock-only'},{ok:true,id:'W-11111111-1111-4111-8111-111111111111',total:1000,payNow:true,proofToken:'mock-only'}]){
  const f=await orderFixture({submitResult:result,lang:'en'});await f.form.handlers.submit({preventDefault(){}});
  assert.ok(f.all(f.form).some(x=>x.textContent.startsWith('Order status uncertain')));
  assert.ok(!f.all(f.root).some(x=>x.tag==='select'));assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'uncertain'});
 }
});
test('missing proof grant or server denies payNow: no bank/QRIS instructions; manual support only',async()=>{
 for(const result of [{ok:true,id:ref,total:1000,payNow:true},{ok:true,id:ref,total:1000,payNow:false,proofToken:'mock-only'},{ok:true,id:ref,total:999,payNow:true,proofToken:'mock-only'}]){
  const f=await orderFixture({submitResult:result,lang:'en'});await f.form.handlers.submit({preventDefault(){}});
  assert.ok(!f.all(f.root).some(x=>x.tag==='select'||x.type==='file'));assert.ok(f.all(f.root).some(x=>x.textContent.includes('Do not pay yet')));
 }
});
test('non-boolean proof response never marks proof received',async()=>{
 const f=await proofFixture({proofResult:{ok:'true'},lang:'en'});await f.button.handlers.click();
 assert.equal(f.button.textContent,'Retry confirmation');assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'recorded'});
});
test('uncertain exit retains attempted reference and support link; no extra network request',async()=>{
 const f=await orderFixture({uncertain:true,lang:'en'});await f.form.handlers.submit({preventDefault(){}});
 const exit=f.all(f.form).find(x=>x.className?.includes('rc20-uncertain-exit'));exit.onclick();
 assert.ok(f.all(f.root).some(x=>x.tag==='a'&&x.href.includes(encodeURIComponent(ref))));
 assert.deepEqual(JSON.parse(f.storage.get(recoveryKey)),{id:ref,phase:'uncertain'});
 await f.form.handlers.submit({preventDefault(){}});assert.equal(f.calls.length,2);
});
test('corrupt recovery marker blocks boot and fallback rather than guessing an order',async()=>{
 const f=await orderFixture({storage:new Map([[recoveryKey,'{"id":"https://bad.invalid","phase":"recorded"}']]),lang:'en'});
 assert.equal(f.calls.length,0);assert.ok(f.all(f.root).some(x=>x.textContent.includes('Checkout recovery unavailable')));
 assert.ok(f.all(f.root).filter(x=>x.tag==='a').every(x=>x.href.startsWith('https://wa.me/')));
});
test('production payNow is fail-closed for malformed proof token',async()=>{
 const f=fixture({submitResult:{ok:true,id:ref,total:1000,payNow:true,proofToken:'not-a-grant'},lang:'en'});
 await f.window.mountRC20Checkout(f.root,['dummy'],'https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec',{expectedTotal:1000});
 const form=f.all(f.root).find(x=>x.tag==='form');await form.handlers.submit({preventDefault(){}});
 assert.ok(f.all(f.root).some(x=>x.textContent.includes('Do not pay yet')));assert.ok(!f.all(f.root).some(x=>x.tag==='select'||x.type==='file'));
});

test('checkout UI preserves required consent and support reference without a new request',async()=>{
 const f=await orderFixture({uncertain:true,lang:'en'});
 const consent=f.all(f.form).find(x=>x.type==='checkbox');
 assert.equal(consent.required,true);assert.notEqual(consent.checked,true);
 assert.ok(f.all(f.form).some(x=>x.className==='rc20-consent'&&x.children.includes(consent)));
 const support=f.all(f.root).find(x=>x.tag==='a'&&x.className==='rc20-support');
 assert.ok(support.href.startsWith('https://wa.me/'));assert.ok(!support.href.includes(ref));
 await f.form.handlers.submit({preventDefault(){}});
 assert.ok(support.href.includes(ref));assert.equal(f.calls.length,2);
 assert.ok(f.all(f.form).some(x=>x.className==='rc20-status rc20-warning'));
});

test('countdown progress reflects remaining time and resets after proof confirmation',async()=>{
 const clock=fakeClock(),f=await proofFixture({proofMode:'body',lang:'en',clock});
 const progress=f.all(f.root).find(x=>x.tag==='progress'),timer=f.all(f.root).find(x=>x.className==='rc20-timer');
 assert.equal(progress.max,90);assert.equal(timer.hidden,true);
 const request=f.button.handlers.click();await flush();
 assert.equal(progress.value,90);assert.equal(timer.hidden,false);
 clock.advance(30000);assert.equal(progress.value,60);
 f.late[0]();await request;
 assert.equal(progress.value,0);assert.equal(timer.hidden,true);
 assert.ok(f.all(f.root).some(x=>x.className==='rc20-status rc20-success'&&x.textContent.startsWith('Proof received')));
});
