const rc20English = {"Pilih gambar PNG/JPEG.": "Choose a PNG/JPEG image.", "Gambar terlalu besar (maksimal 20 MB sebelum kompresi).": "Image too large (maximum 20 MB before compression).", "Gambar belum dapat dikompresi hingga 1 MB.": "Unable to compress image to 1 MB.", "Layanan checkout sementara tidak tersedia.": "Checkout temporarily unavailable.", "Instruksi pembayaran": "Payment instructions", "Referensi: ": "Reference: ", "Total: ": "Total: ", "Metode pembayaran": "Payment method", "Periksa nama penerima dan bayar sesuai nominal. Pembayaran belum terverifikasi.": "Check the recipient and pay the exact amount. Payment is not verified yet.", "Kirim bukti pembayaran": "Submit payment proof", "PNG/JPEG maksimal 1 MB setelah kompresi otomatis. Pastikan tulisan tetap terbaca.": "PNG/JPEG up to 1 MB after automatic compression. Ensure text remains readable.", "Pilih PNG/JPEG maksimal 1 MB.": "Choose PNG/JPEG up to 1 MB.", "Bukti diterima. Menunggu verifikasi admin.": "Proof received. Awaiting admin verification.", "Upload gagal.": "Upload failed.", "Memuat checkout...": "Loading checkout...", "Kutipan harga tidak valid.": "Invalid price quote.", "Nama": "Name", "Catatan (opsional)": "Notes (optional)", "Saya setuju data digunakan untuk memproses pesanan": "I consent to data use for order processing", "Buat pesanan": "Place order", "Pesanan tercatat: ": "Order recorded: ", "Tunggu konfirmasi admin. Jangan melakukan pembayaran dahulu.": "Wait for admin confirmation. Do not pay yet.", "Gagal mengirim pesanan": "Failed to submit order", "Checkout tidak tersedia": "Checkout unavailable"};
function rc20T(s){return document.documentElement.lang.toLowerCase().startsWith("en")?(rc20English[s]||s):s;}
// Compress locally; never send the original oversized image.
async function rc20PrepareProof(file){
 if(!file||!['image/png','image/jpeg'].includes(file.type))throw Error(rc20T("Pilih gambar PNG/JPEG."));
 if(file.size<=1048576)return file;
 if(file.size>20*1024*1024)throw Error(rc20T("Gambar terlalu besar (maksimal 20 MB sebelum kompresi)."));
 const img=await createImageBitmap(file);
 try{let scale=Math.min(1,1600/Math.max(img.width,img.height));
 for(let i=0;i<8;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const b=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',0.85));if(b&&b.size<=1048576)return b;scale*=0.8;}
 throw Error(rc20T("Gambar belum dapat dikompresi hingga 1 MB."));}finally{img.close();}
}
// Recovery stores only the public order reference and a local observation, never form data,
// checkout/proof capabilities, proof images or payment state. Session scoped, not a server lookup.
const rc20RecoveryKey='rc20.checkout.recovery.v1';
const rc20NoncePattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const rc20RefValid=id=>typeof id==='string'&&id.startsWith('W-')&&rc20NoncePattern.test(id.slice(2));
function rc20ReadRecovery(){
 const raw=sessionStorage.getItem(rc20RecoveryKey);if(raw===null)return null;
 const r=JSON.parse(raw);
 if(!r||!rc20RefValid(r.id)||!['uncertain','recorded','proofReceived'].includes(r.phase))throw Error('Recovery unavailable');
 return {id:r.id,phase:r.phase};
}
window.rc20RecoveryBlocked=()=>{try{const r=rc20ReadRecovery();return !!r&&r.phase!=='proofReceived';}catch{return true;}};
function rc20Support(id,L){
 const a=document.createElement('a');a.textContent=L('Hubungi admin via WhatsApp','Contact support via WhatsApp');
 a.className='rc20-support';a.href='https://wa.me/6281295733476?text='+encodeURIComponent(id?L('Konfirmasi pesanan: ','Order reference: ')+id:L('Bantuan checkout','Checkout assistance'));a.target='_blank';a.rel='noopener noreferrer';return a;
}
window.rc20RenderRecovery=function(root=document.getElementById('rc20-recovery')){
 if(!root)return;
 const en=document.documentElement.lang.toLowerCase().startsWith('en'),L=(id,eng)=>en?eng:id;
 const el=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n;};
 root.replaceChildren();root.hidden=true;root.className='rc20-recovery-card';
 let r;try{r=rc20ReadRecovery();}catch{
  root.hidden=false;root.append(el('p',L('Pemulihan checkout tidak tersedia. Jangan buat pesanan baru sampai status lama diperiksa admin.','Checkout recovery unavailable. Do not place a new order until support checks the previous status.')),rc20Support('',L));return;
 }
 if(!r)return;
 root.hidden=false;
 const message=r.phase==='uncertain'
  ?L('Referensi percobaan pesanan (belum dikonfirmasi): ','Attempted order reference (not confirmed): ')
  :L('Referensi pesanan terakhir: ','Last order reference: ');
 const detail=r.phase==='proofReceived'
  ?L('Bukti telah diterima pada sesi sebelumnya. Pembayaran masih menunggu verifikasi admin.','Proof was received earlier in this session. Payment still awaits admin verification.')
  :L('Status belum selesai. Jangan bayar ulang atau membuat pesanan duplikat; hubungi admin menggunakan referensi ini.','Status is unresolved. Do not pay again or create a duplicate order; contact support with this reference.');
 root.append(el('p',message+r.id),el('p',detail),rc20Support(r.id,L));
 if(r.phase!=='proofReceived'){
  const button=el('button',L('Admin sudah memeriksa — mulai pesanan baru','Support has checked — start a new order'));button.type='button';button.className='dp-copy-account rc20-recovery-action';
  button.addEventListener('click',()=>{try{
   const current=rc20ReadRecovery();
   if(current&&current.id===r.id&&current.phase===r.phase)sessionStorage.removeItem(rc20RecoveryKey);
   window.rc20RenderRecovery(root);
   window.rc20RenderRecovery();
  }catch{window.rc20RenderRecovery(root);}});
  root.append(el('p',L('Gunakan tombol ini hanya setelah admin memastikan pesanan lama tidak perlu dilanjutkan.','Use this only after support confirms the previous order does not need to continue.')),button);
 }
};
function rc20WriteRecovery(id,phase){
 if(!rc20RefValid(id))throw Error('Invalid reference');
 sessionStorage.setItem(rc20RecoveryKey,JSON.stringify({id,phase}));
 // Verify persistence before any initial write request.
 const r=rc20ReadRecovery();if(!r||r.id!==id||r.phase!==phase)throw Error('Recovery unavailable');
 window.rc20RenderRecovery();
}
function rc20ObserveRecovery(id,phase){try{rc20WriteRecovery(id,phase);}catch{/* Keep previous uncertain marker; never repeat a server write just to fix local state. */}}
/* Native checkout, using existing server-authoritative order creation. */
window.rc20ValidCheckoutEndpoint=function(endpoint){
 try{const u=new URL(endpoint);return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&!/staging|preview|localhost/i.test(u.hostname);}catch{return false;}
};
window.mountRC20Checkout=async function(root,skus,endpoint,options={}){
 const en=document.documentElement.lang.toLowerCase().startsWith('en');
 const L=(id,eng)=>en?eng:id;
 const busy=value=>root.dispatchEvent(new CustomEvent('rc20-busy',{detail:value}));
 const demo=options.testMode===true&&['localhost','127.0.0.1'].includes(location.hostname);
 if(!demo&&(!window.rc20ValidCheckoutEndpoint(endpoint)||endpoint!=='https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec')){root.textContent=L('Checkout sementara tidak tersedia.','Checkout temporarily unavailable.');return;}
 const fail=()=>Error(L('Permintaan belum berhasil. Coba lagi atau hubungi admin.','Request unsuccessful. Retry or contact support.'));
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const money=n=>'Rp'+n.toLocaleString('id-ID');
 const styled=(tag,text,cls)=>{const n=el(tag,text);n.className=cls;return n;};
 const request=async(body,signal)=>{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(body),credentials:'omit',signal});if(!r.ok)throw fail();return r.json();};
 // Deadline covers both fetch and JSON body; no late response can change the UI.
 const proofLimit=90000;
 const bounded=async(body,ms,onTick=()=>{})=>{
  const controller=new AbortController(),deadline=performance.now()+ms;
  let expired=false,timer,interval;
  const timeoutError=()=>Object.assign(Error('Checkout request deadline exceeded'),{name:body.action==='checkoutProof'?'ProofTimeout':'CheckoutTimeout'});
  const expire=()=>{expired=true;controller.abort();};
  const limit=new Promise((_,reject)=>{timer=setTimeout(()=>{expire();reject(timeoutError());},ms);});
  try{
   onTick(Math.ceil(ms/1000));
   interval=setInterval(()=>onTick(Math.max(0,Math.ceil((deadline-performance.now())/1000))),250);
   const response=await Promise.race([request(body,controller.signal),limit]);
   if(expired||performance.now()>=deadline){expire();throw timeoutError();}
   return response;
  }catch(error){
   if(expired||performance.now()>=deadline){expire();throw timeoutError();}
   throw error;
  }finally{clearTimeout(timer);clearInterval(interval);}
 };
 const call=body=>bounded(body,25000);
 const callProof=(body,onTick)=>bounded(body,proofLimit,onTick);
 const support=id=>rc20Support(id,L);
 if(window.rc20RecoveryBlocked()){window.rc20RenderRecovery(root);return;}
 const payment=(result)=>{
  const section=styled('section',undefined,'rc20-payment');
  section.append(styled('h3',rc20T("Instruksi pembayaran"),'rc20-section-title'));
  const summary=styled('div',undefined,'rc20-payment-summary');
  summary.append(styled('p',rc20T("Referensi: ")+result.id,'rc20-reference'),styled('p',rc20T("Total: ")+money(result.total),'rc20-total'));
  section.append(summary);
  const label=styled('label',rc20T("Metode pembayaran"),'rc20-method-label'),select=el('select');for(const method of ['BCA','QRIS']){const o=el('option',method);o.value=method;select.append(o);}label.append(select);section.append(label);
  const instructions=styled('div',undefined,'rc20-payment-instructions');section.append(instructions);
  const draw=()=>{instructions.replaceChildren();if(demo){instructions.append(el('p',L('SIMULASI — jangan transfer dana.','TEST ONLY — do not transfer funds.')));return;}if(select.value==='BCA'){instructions.append(el('p','BCA: 6282072013 — Dian Purna Nugraha'));}else{const img=el('img');img.src=document.getElementById('dp-qr-original')?.src||'assets/img/payments/qris-epicpicks.png';img.alt='QRIS Epicpicks';img.width=220;img.addEventListener('error',()=>{img.replaceWith(el('p',L('QRIS tidak tersedia. Jangan bayar melalui QRIS.','QRIS unavailable. Do not pay using QRIS.')));});img.style.maxWidth='100%';instructions.append(el('p','QRIS — Epicpicks'),img);}instructions.append(el('p',rc20T("Periksa nama penerima dan bayar sesuai nominal. Pembayaran belum terverifikasi.")));};select.addEventListener('change',draw);draw();
  if(result.proofToken){
   const file=el('input');file.type='file';file.accept='image/png,image/jpeg';
   const button=el('button',rc20T("Kirim bukti pembayaran"));button.type='button';button.className='dp-buy';
   const status=styled('p',undefined,'rc20-status'),countdown=styled('p',undefined,'rc20-countdown');
   const timerPanel=styled('div',undefined,'rc20-timer');
   const progress=el('progress');progress.className='rc20-time-progress';progress.max=proofLimit/1000;progress.value=0;
   progress.setAttribute('aria-hidden','true');progress.setAttribute('aria-label',L('Waktu tersisa untuk konfirmasi','Remaining confirmation time'));
   timerPanel.hidden=true;countdown.hidden=true;countdown.setAttribute('aria-hidden','true');
   timerPanel.append(countdown,progress);
   let pendingProof=null,active=false,confirmed=false;
   status.setAttribute('role','status');
   const upload=styled('div',undefined,'rc20-upload');
   const uploadLabel=styled('label',L('Bukti pembayaran (PNG/JPEG)','Payment proof (PNG/JPEG)'),'rc20-upload-label');
   uploadLabel.append(file);
   upload.append(uploadLabel,styled('p',rc20T("PNG/JPEG maksimal 1 MB setelah kompresi otomatis. Pastikan tulisan tetap terbaca."),'rc20-hint'),button,status,timerPanel);
   section.append(upload);
   button.addEventListener('click',async()=>{
    if(active||confirmed)return;
    let f=file.files[0];
    if(!pendingProof&&(!f||!['image/png','image/jpeg'].includes(f.type))){status.className='rc20-status rc20-warning';status.textContent=rc20T("Pilih PNG/JPEG maksimal 1 MB.");return;}
    active=true;button.disabled=true;file.disabled=true;select.disabled=true;busy(true);status.className='rc20-status rc20-pending';
    try{
     if(!pendingProof){
      status.textContent=L('Menyiapkan bukti pembayaran…','Preparing payment proof…');
      f=await rc20PrepareProof(f);
      const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.onabort=reject;reader.readAsDataURL(f);});
      pendingProof=Object.freeze({action:'checkoutProof',token:result.proofToken,mime:f.type,data,method:select.value});
     }
     status.textContent=L('Mengunggah atau mengonfirmasi bukti (maksimal 90 detik)…','Uploading or confirming proof (up to 90 seconds)…');
     timerPanel.hidden=false;countdown.hidden=false;
     const r=await callProof(pendingProof,seconds=>{countdown.textContent=L('Sisa waktu: ','Time remaining: ')+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');progress.value=seconds;});
     if(!r||r.ok!==true)throw fail();
     rc20ObserveRecovery(result.id,'proofReceived');
     confirmed=true;pendingProof=null;status.className='rc20-status rc20-success';
     status.textContent=rc20T("Bukti diterima. Menunggu verifikasi admin.");
    }catch(e){
     button.disabled=false;status.className='rc20-status rc20-warning';
     if(pendingProof){
      status.textContent=e?.name==='ProofTimeout'
       ?L('Batas waktu 90 detik tercapai. Status bukti belum pasti. Jangan bayar ulang; coba konfirmasi lagi atau hubungi admin dengan referensi pesanan.','90-second timeout. Proof status is uncertain. Do not pay again; retry confirmation or contact support with your order reference.')
       :L('Bukti belum dapat dikonfirmasi. Izin unggah mungkin kedaluwarsa atau tidak tersedia. Jangan bayar ulang; hubungi admin dengan referensi pesanan.','Proof not confirmed. The grant may be expired or unavailable. Do not pay again; contact support with your order reference.');
      button.textContent=L('Coba konfirmasi lagi','Retry confirmation');
     }else{status.textContent=e?.message||rc20T('Upload gagal.');file.disabled=false;select.disabled=false;}
    }finally{timerPanel.hidden=true;countdown.hidden=true;countdown.textContent='';progress.value=0;active=false;busy(false);}
   });
  }section.append(support(result.id));return section;
 };
 root.replaceChildren(styled('p',rc20T("Memuat checkout..."),'rc20-status rc20-pending'));
 try{
 const quoteStarted=performance.now();
 const quote=await call({action:'checkoutBoot',items:skus.join(',')});if(!quote||quote.ok!==true)throw fail();
 if(!Array.isArray(quote.items)||(!demo&&!/^[a-f0-9]{64}$/.test(quote.checkoutKey||''))||typeof quote.nonce!=='string'||!rc20NoncePattern.test(quote.nonce)||!Number.isSafeInteger(quote.total)||quote.total<=0||quote.items.length!==skus.length||new Set(quote.items.map(x=>x.sku)).size!==skus.length||quote.items.some(x=>!skus.includes(x.sku)||!Number.isSafeInteger(x.price)||x.price<=0)||quote.items.reduce((n,x)=>n+x.price,0)!==quote.total||quote.total!==options.expectedTotal)throw Error(rc20T("Kutipan harga tidak valid."));
 const form=el('form'),status=styled('p',undefined,'rc20-status rc20-warning'),list=styled('ul',undefined,'rc20-order-items');status.setAttribute('role','status');
 for(const item of quote.items)list.append(el('li',(en?(item.titleEN||item.title):item.title)+' — '+money(item.price)));
 const field=(label,type,max,required=true)=>{const l=styled('label',type==='checkbox'?undefined:label,type==='checkbox'?'rc20-consent':'rc20-field'),i=el('input');i.type=type;i.maxLength=max;i.required=required;l.append(i);if(type==='checkbox')l.append(el('span',label));form.append(l);return i;};
 form.className='rc20-checkout-form';form.append(styled('h3',L('Detail pemesanan','Order details'),'rc20-section-title'));const name=field(rc20T("Nama"),'text',100),email=field('Email','email',254),topic=field(rc20T("Catatan (opsional)"),'text',1000,false);name.autocomplete='name';email.autocomplete='email';
 const consent=field(rc20T("Saya setuju data digunakan untuk memproses pesanan"),'checkbox',1);const submit=el('button',rc20T("Buat pesanan"));submit.type='submit';submit.className='dp-buy';form.append(submit,status);
 const summary=styled('div',undefined,'rc20-order-summary');
 summary.append(styled('h3',L('Ringkasan pesanan','Order summary'),'rc20-section-title'),list,styled('p',rc20T("Total: ")+money(quote.total),'rc20-total'));
 const formSupport=support('');root.replaceChildren(summary,form,formSupport);
 let submitting=false,finished=false,payload;
 const expectedId='W-'+quote.nonce;
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(submitting||finished)return;
  if(!payload){
   // The server's initial quote expires after 10 minutes. Stop stale fresh submissions
   // before any network write; this never prevents an identical uncertain retry.
   if(performance.now()-quoteStarted>=540000){status.textContent=L('Kutipan kedaluwarsa. Tutup checkout dan buka kembali untuk harga terbaru. Belum ada pesanan dikirim.','Quote expired. Close and reopen checkout for a fresh quote. No order was sent.');return;}
   if(window.rc20RecoveryBlocked()){status.textContent=L('Pesanan sebelumnya belum selesai. Hubungi admin sebelum melanjutkan.','Previous order unresolved. Contact support before continuing.');return;}
   try{rc20WriteRecovery(expectedId,'uncertain');}catch{status.textContent=L('Penyimpanan pemulihan tidak tersedia. Pesanan belum dikirim. Hubungi admin.','Recovery storage unavailable. Order was not sent. Contact support.');return;}
   payload=Object.freeze({action:'checkoutSubmit',checkoutKey:quote.checkoutKey,form:Object.freeze({mode:'digitalcart',nonce:quote.nonce,name:name.value,email:email.value,topic:topic.value,honey:'',consent:consent.checked})});
  }
  submitting=true;submit.disabled=true;busy(true);status.className='rc20-status rc20-pending';status.textContent=L('Mengirim pesanan…','Submitting order…');
  for(const field of [name,email,topic,consent])field.disabled=true;
  try{
   const result=await call(payload);
   if(!result||result.ok!==true||result.id!==expectedId)throw fail();
   finished=true;rc20ObserveRecovery(result.id,'recorded');
   root.replaceChildren(styled('p',rc20T("Pesanan tercatat: ")+result.id,'rc20-status rc20-success'));
   root.dispatchEvent(new CustomEvent('rc20-order-created'));
   if(result.payNow===true&&Number.isSafeInteger(result.total)&&result.total===quote.total&&(demo?typeof result.proofToken==='string'&&!!result.proofToken:/^[a-f0-9]{64}$/.test(result.proofToken||'')))root.append(payment(result));
   else root.append(styled('p',rc20T("Tunggu konfirmasi admin. Jangan melakukan pembayaran dahulu."),'rc20-status rc20-warning'),support(result.id));
   busy(false);
  }catch(err){
   status.className='rc20-status rc20-warning';status.textContent=L('Status pesanan belum pasti. Ulangi pengiriman yang sama; jangan membuat pesanan baru atau membayar. Referensi percobaan: ','Order status uncertain. Retry this same submission; do not create another order or pay. Attempted reference: ')+expectedId;
   formSupport.href=support(expectedId).href;submitting=false;submit.disabled=false;busy(true);
   if(!form.querySelector('.rc20-uncertain-exit')){
    const exit=el('button',L('Tutup dan hubungi admin','Close and contact support'));exit.type='button';exit.className='rc20-uncertain-exit dp-copy-account';
    exit.onclick=()=>{if(submitting||finished)return;finished=true;root.dispatchEvent(new CustomEvent('rc20-order-created'));root.replaceChildren(styled('p',L('Hubungi admin sebelum membuat pesanan baru. Referensi percobaan: ','Contact support before creating another order. Attempted reference: ')+expectedId,'rc20-status rc20-warning'),support(expectedId));busy(false);};form.append(exit);
   }
  }
 });
 }catch(err){root.replaceChildren(styled('p',err?.message||rc20T("Checkout tidak tersedia"),'rc20-status rc20-warning'));
  // Explicit fallback only before submitting an order; never redirect an uncertain submission.
  if(options.fallbackUrl&&typeof options.fallbackUrl==='string'&&options.fallbackUrl.startsWith('https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec?')){
   const a=el('a',L('Gunakan checkout cadangan','Use backup checkout'));a.href=options.fallbackUrl;root.append(a);
  }
 }
};
