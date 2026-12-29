const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(process.env.RC20_MEDIA||path.resolve(__dirname,'../assets/js/rc20-catalog-media.js'),'utf8');
class El{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attributes={};this.className='';this.textContent='';}
 append(...xs){xs.forEach(x=>{x.parent=this;this.children.push(x)})}
 insertBefore(x,b){x.parent=this;let i=this.children.indexOf(b);if(i<0)this.children.push(x);else this.children.splice(i,0,x);}
 setAttribute(k,v){this.attributes[k]=v}
 get childElementCount(){return this.children.length}
 addEventListener(){}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 cloneNode(deep){let e=new El(this.tag);e.dataset={...this.dataset};e.attributes={...this.attributes};e.className=this.className;e.textContent=this.textContent;e.disabled=this.disabled;if(deep)e.append(...this.children.map(x=>x.cloneNode(true)));return e}
 querySelector(s){const match=(el,sel)=>sel.startsWith('.')?el.className.split(' ').includes(sel.slice(1)):sel.startsWith('[')?Object.hasOwn(el.dataset,sel.slice(6,-1).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())):el.tag===sel;
 const norm=s.split(',').map(x=>x.trim());for(const c of this.children){if(norm.some(x=>match(c,x)))return c;const q=c.querySelector(s);if(q)return q;}return null;}
}
function fixture({held=false,staticCard=false}={}){
 const page=new El('main'), card=new El('article'),body=new El('div');body.className='project-body';card.append(body);page.append(card);
 const h=new El('h4'),thumb=new El('div');thumb.className='project-thumb';const icon=new El('i');icon.className='fa-solid fa-chart-line';thumb.append(icon);
 const p=new El('p'),sp=new El('span');p.append(sp);const price=new El('div');price.className='dp-price';price.textContent='Rp149.000';
 const buy=new El('button');buy.className='dp-buy';buy.disabled=held;buy.dataset[held?'rc20SaleHold':'add']='sku';buy.append(new El('span'));
 body.append(h,thumb,p,price);
 if(staticCard){const op=new El('button');op.dataset.dialog='detail-saham-risk-studio';op.className='dp-detail';body.append(op);const d=new El('dialog');d.id='detail-saham-risk-studio';page.append(d);}
 body.append(buy);
 const document={documentElement:{lang:'id'},createElement:t=>new El(t),querySelector:()=>page,getElementById:id=>page.children.find(e=>e.id===id)||null};
 const bindings=[],bind=(el,fn)=>{if(el){el.textContent=fn();bindings.push([el,fn])}};
 const ctx={window:{},document,URL};vm.runInNewContext(source,ctx);
 const lang=v=>{document.documentElement.lang=v;bindings.forEach(([e,fn])=>e.textContent=fn())};
 return {card,body,thumb,p,price,buy,page,lang,document,decorate:item=>ctx.window.rc20DecorateDigital(card,item,bind)};
}
const item=(sku)=>({sku,category:'finance',titleID:'Studio',titleEN:'Studio EN',summaryID:'Analisis saham.',summaryEN:'Stock analysis.',price:149000,icon:'download'});
test('arbitrary SKUs read admin metadata, matching icon and detail order',()=>{
 for(const sku of ['future-finance-a','future-finance-b']){
  const f=fixture();f.decorate({...item(sku),scopeID:'RC20TAGS[HTML|CSV|PDF]',icon:'fa-chart-line'});
  assert.equal(f.thumb.children[0].className,'fa-solid fa-chart-line');
  const tags=f.body.querySelector('.project-tags');assert.deepEqual(tags.children.map(x=>x.textContent),['HTML','CSV','PDF']);
  assert.deepEqual(f.body.children.slice(-3).map(x=>x.className),['dp-price','project-link dp-detail','dp-buy']);
  assert.equal(f.price.textContent,'Rp149.000');assert.equal(f.buy.dataset.add,'sku');
  const dialog=f.document.getElementById('detail-'+sku);assert.ok(dialog.querySelector('.project-tags'));assert.equal(dialog.querySelector('[data-add]').dataset.add,'sku');
  assert.equal(dialog.querySelector('p').textContent,'Analisis saham.');f.lang('en');assert.equal(dialog.querySelector('p').textContent,'Stock analysis.');
  assert.equal(f.body.querySelector('.dp-detail').children[0].textContent,'View details');
 }
});
test('future dynamic product with minimal metadata has detail, category icon and no invented tags',()=>{
 const f=fixture({held:true});f.decorate(item('future-studio'));assert.equal(f.thumb.children[0].className,'fa-solid fa-chart-line');assert.equal(f.body.querySelector('.project-tags'),null);
 const d=f.document.getElementById('detail-future-studio');assert.equal(d.querySelector('[data-rc20-sale-hold]').disabled,true);assert.equal(d.querySelector('[data-add]'),null);assert.equal(f.buy.disabled,true);
});
test('admin custom metadata has priority; malformed URL is ignored; text remains text',()=>{
 const f=fixture();const custom='A'.repeat(150);f.decorate({...item('saham-valuasi-studio'),summaryID:custom,summaryEN:custom,detailID:'<img src=x>',icon:'fa-calculator',scopeID:'legacy scope RC20TAGS[DCF|DCF|PDF]',thumbnail:'javascript:alert(1)'});
 assert.equal(f.thumb.children.length,1);assert.equal(f.thumb.children[0].className,'fa-solid fa-calculator');assert.deepEqual(f.body.querySelector('.project-tags').children.map(x=>x.textContent),['DCF','PDF']);assert.equal(f.document.getElementById('detail-saham-valuasi-studio').querySelector('p').textContent,'<img src=x>');
});
test('original Risk card and held purchase are not duplicated or unlocked',()=>{
 const f=fixture({held:true,staticCard:true});f.decorate(item('saham-risk-studio'));assert.equal(f.body.children.filter(x=>x.dataset.dialog).length,1);assert.equal(f.buy.disabled,true);assert.equal(f.page.children.filter(x=>x.tag==='dialog').length,1);
});

test('explicit empty marker removes old static tags; legacy absence leaves them intact',()=>{
 const f=fixture({staticCard:true});const old=new El('div');old.className='project-tags';f.body.insertBefore(old,f.price);
 f.decorate(item('saham-risk-studio'));assert.equal(f.body.querySelector('.project-tags'),old);
 f.decorate({...item('saham-risk-studio'),scopeID:'RC20TAGS[]'});assert.equal(f.body.querySelector('.project-tags'),null);
});
