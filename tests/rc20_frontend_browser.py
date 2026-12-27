"""Local Chromium regression; all external requests are intercepted, no real orders."""
import json, pathlib, threading, http.server, functools, base64, os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
local=f'http://127.0.0.1:{server.server_port}'
items=[
 dict(kind='DIGITAL',sku='dashboard',category='finance',price=69000,titleID='Dashboard Uji',titleEN='Test Dashboard',summaryID='Ringkasan',summaryEN='Summary',detailID='<script>literal</script>',detailEN='English detail',productVersion='1.0',gallery='https://images.invalid/a.png | javascript:alert(1) | https://images.invalid/b.png'),
 dict(kind='DIGITAL',sku='saham-risk-studio',category='finance',price=149000,titleID='Risk Studio',titleEN='Risk Studio',summaryID='Risiko',summaryEN='Risk'),
 dict(kind='DIGITAL',sku='new-item',category='operations',price=1000,titleID='Baru',titleEN='New',summaryID='Tes',summaryEN='Test',detailID='Detail baru',gallery='https://images.invalid/a.png')]
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN9sAAAAASUVORK5CYII=')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
 for width in (360,1440):
  page=browser.new_page(viewport={'width':width,'height':850},color_scheme='dark' if width==360 else 'light')
  calls=[]; mode={'bad':False,'uncertain':False,'proofUncertain':False}
  def route(r):
   url=r.request.url
   if url.startswith(local): return r.continue_()
   if 'action=catalog18' in url: return r.fulfill(content_type='application/javascript',body='portfolioCatalogRC18('+json.dumps({'ok':True,'version':18,'items':items})+');')
   if url.startswith('https://images.invalid/'): return r.fulfill(content_type='image/png',body=png)
   if url.startswith('https://checkout.example.invalid/'):
    if r.request.method=='OPTIONS': return r.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'})
    assert r.request.headers['content-type'].lower().startswith('text/plain'); data=json.loads(r.request.post_data);calls.append(data)
    if data['action']=='checkoutBoot': result={'ok':True,'items':[{'sku':'dashboard','title':'Dashboard Uji','titleEN':'Test Dashboard','price':1 if mode['bad'] else 69000}],'total':1 if mode['bad'] else 69000,'nonce':'00000000-0000-4000-8000-000000000000','checkoutKey':'a'*64}
    elif data['action']=='checkoutSubmit': result={'ok':not mode['uncertain'],'id':'W-00000000-0000-4000-8000-000000000000','total':69000,'payNow':True,'proofToken':'mock-only'}
    else: result={'ok':not mode['proofUncertain'],'alreadySaved':not mode['proofUncertain']}
    return r.fulfill(content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps(result))
   return r.abort()
  page.route('**/*',route)
  page.goto(local+'/digital-products.html',wait_until='domcontentloaded')
  page.wait_for_function('window.portfolioRC18?.ok===true')
  assert page.locator('.dp-grid [data-product]').count()==3
  assert page.locator('[data-add=saham-risk-studio]').count()==0
  assert page.locator('[data-rc20-sale-hold]').count()==2
  assert page.locator('#detail-dashboard .rc20-gallery img').count()==2
  assert page.locator('#detail-dashboard .rc20-details').inner_text().find('<script>literal</script>')>=0
  assert page.locator('#detail-new-item [data-add=new-item]').count()==1
  page.locator('[data-product=new-item] [data-dialog]').click(); assert page.locator('#detail-new-item').is_visible()
  page.locator('#detail-new-item .dp-close').click()
  page.evaluate("document.documentElement.lang='en'")
  assert page.locator('#detail-dashboard .rc20-details').inner_text().find('English detail')>=0
  page.locator('[data-product=dashboard] [data-add]').click()
  page.locator('#dp-cart-open').click()
  assert page.locator('#dp-total').inner_text()=='Rp69.000'
  assert page.evaluate('window.RC20_CHECKOUT_CONFIG.enabled')==True
  assert page.evaluate('window.RC20_CHECKOUT_CONFIG.endpoint')=='https://script.google.com/macros/s/AKfycbz2tnu6gDUt_Adaa4F6jsjxGg6BbXGt40uV5T9IKmhdS_pLyKAhofh-P4jtHnH_iyy1/exec'
  # Test the gated integration with a mocked endpoint and no payment network.
  page.evaluate("""const mount=window.mountRC20Checkout;window.mountRC20Checkout=(root,skus,endpoint,options)=>mount(root,skus,endpoint,{...options,testMode:true});window.RC20_CHECKOUT_CONFIG={enabled:true,endpoint:'https://checkout.example.invalid/'}""")
  mode['bad']=True
  page.locator('#dp-checkout-next').click()
  page.get_by_text('Invalid price quote.',exact=True).wait_for()
  assert not page.locator('.rc20-checkout-form').count()
  page.locator('.rc20-native-dialog .dp-close').click()
  mode['bad']=False
  page.locator('#dp-checkout-next').click()
  page.locator('.rc20-checkout-form').wait_for()
  assert page.locator('.rc20-native-dialog').evaluate('(e)=>e.getBoundingClientRect().width<=innerWidth && e.scrollWidth<=e.clientWidth+2')
  assert page.get_by_text('Test Dashboard — Rp69.000',exact=True).is_visible()
  page.locator('.rc20-checkout-form input[type=text]').first.fill('Dummy')
  page.locator('.rc20-checkout-form input[type=email]').fill('test@example.invalid')
  consent=page.locator('.rc20-checkout-form input[type=checkbox]')
  assert not consent.is_checked() and consent.evaluate('(e)=>e.required')
  before=len(calls)
  page.get_by_role('button',name='Place order').click()
  assert len(calls)==before and consent.evaluate('(e)=>!e.validity.valid')
  page.locator('.rc20-consent span').click()
  assert consent.is_checked()
  assert page.locator('.rc20-native-dialog .rc20-support').get_attribute('href').startswith('https://wa.me/')
  assert page.locator('.rc20-native-dialog').evaluate("(e)=>getComputedStyle(e).colorScheme") == ('dark' if width==360 else 'light')
  mode['uncertain']=True
  page.get_by_role('button',name='Place order').click()
  page.get_by_text('Order status uncertain.',exact=False).wait_for()
  assert page.locator('.rc20-native-dialog .dp-close').is_disabled()
  assert 'W-00000000-0000-4000-8000-000000000000' in page.locator('.rc20-native-dialog .rc20-support').get_attribute('href')
  mode['uncertain']=False
  page.get_by_role('button',name='Place order').click()
  page.get_by_text('Order recorded:',exact=False).wait_for()
  a,b=[x for x in calls if x['action']=='checkoutSubmit'];assert a==b
  assert page.locator('#dp-count').inner_text()=='0'
  assert page.locator('.rc20-native-dialog select option').all_text_contents()==['BCA','QRIS']
  assert 'W-00000000-0000-4000-8000-000000000000' in page.locator('.rc20-native-dialog .rc20-support').get_attribute('href')
  assert page.locator('.rc20-upload-label input').count()==1
  page.locator('.rc20-native-dialog input[type=file]').set_input_files({'name':'dummy.png','mimeType':'image/png','buffer':png})
  mode['proofUncertain']=True
  page.get_by_role('button',name='Submit payment proof').click()
  page.get_by_text('Proof not confirmed.',exact=False).wait_for()
  assert page.locator('.rc20-native-dialog input[type=file]').is_disabled()
  mode['proofUncertain']=False
  # Delay reading an otherwise successful response beyond the deadline.
  # Ignore the abort in this synthetic response to prove late completion cannot update UI.
  page.evaluate("""() => {
    const realFetch=window.fetch;
    let delay=true;
    window.fetch=async (url,options)=>{
      const response=await realFetch(url,options);
      if(delay&&typeof options?.body==='string'&&JSON.parse(options.body).action==='checkoutProof'){
        delay=false;
        window.proofSignal=options.signal;
        const saved=await response.json();
        return {ok:response.ok,json:()=>new Promise(resolve=>{window.finishLateProof=()=>resolve(saved);})};
      }
      return response;
    };
  }""")
  page.clock.install()
  page.get_by_role('button',name='Retry confirmation').click()
  page.wait_for_function('typeof window.finishLateProof === "function"')
  assert page.get_by_text('Time remaining:',exact=False).is_visible()
  progress=page.locator('.rc20-time-progress')
  assert progress.is_visible() and progress.evaluate('(e)=>e.max===90 && e.value>0 && e.value<=90')
  assert page.locator('.rc20-native-dialog .dp-close').is_disabled()
  page.clock.fast_forward(88000)
  assert page.evaluate('window.proofSignal.aborted')==False
  assert progress.evaluate('(e)=>e.value<=2')
  page.clock.fast_forward(2000)
  page.get_by_text('90-second timeout.',exact=False).wait_for()
  assert page.evaluate('window.proofSignal.aborted')==True
  assert not page.get_by_text('Time remaining:',exact=False).is_visible()
  assert not progress.is_visible()
  assert page.locator('.rc20-upload .rc20-status.rc20-warning').is_visible()
  assert page.get_by_role('button',name='Retry confirmation').is_enabled()
  assert page.locator('.rc20-native-dialog input[type=file]').is_disabled()
  page.evaluate('window.finishLateProof()')
  assert page.get_by_text('90-second timeout.',exact=False).is_visible()
  page.get_by_role('button',name='Retry confirmation').click()
  page.get_by_text('Proof received. Awaiting admin verification.').wait_for()
  assert page.locator('.rc20-upload .rc20-status.rc20-success').is_visible()
  assert not progress.is_visible()
  a,b,c=[x for x in calls if x['action']=='checkoutProof'];assert a==b==c
  page.locator('.rc20-native-dialog .dp-close').click()
  print(f'PASS {width}px: metadata, language, dynamic detail, sale hold, price rejection, same-payload retry, proof, cart reset')
  # The server explicitly opens Full Edition; no actual order is submitted.
  items[1]['saleReleased']=True
  page.reload(wait_until='domcontentloaded')
  page.wait_for_function('window.portfolioRC18?.ok===true')
  assert page.locator('#rc20-recovery').is_visible()
  assert 'W-00000000-0000-4000-8000-000000000000' in page.locator('#rc20-recovery').inner_text()
  assert page.locator('[data-product=saham-risk-studio] [data-add=saham-risk-studio]').is_enabled()
  assert page.locator('#detail-saham-risk-studio [data-add=saham-risk-studio]').is_enabled()
  page.locator('[data-product=saham-risk-studio] [data-add=saham-risk-studio]').click()
  page.locator('#dp-cart-open').click()
  assert page.locator('#dp-total').inner_text()=='Rp149.000'
  items[1]['saleReleased']='true'
  page.reload(wait_until='domcontentloaded')
  page.wait_for_function('window.portfolioRC18?.ok===true')
  assert page.locator('[data-add=saham-risk-studio]').count()==0
  assert page.locator('[data-rc20-sale-hold]').count()==2
  del items[1]['saleReleased']
  # Simulate interrupted order after the actual in-memory retry flow, then reload.
  page.evaluate("sessionStorage.setItem('rc20.checkout.recovery.v1', JSON.stringify({id:'W-00000000-0000-4000-8000-000000000000',phase:'uncertain'}))")
  page.reload(wait_until='domcontentloaded')
  page.wait_for_function('window.portfolioRC18?.ok===true')
  assert page.locator('#rc20-recovery').is_visible()
  page.locator('[data-product=dashboard] [data-add]').click()
  page.locator('#dp-cart-open').click()
  before=len(calls)
  page.locator('#dp-checkout-next').click()
  assert len(calls)==before and not page.locator('.rc20-native-dialog').count()
  assert page.locator('#dp-cart-message').inner_text()
  page.locator('#dp-cart .dp-close').click()
  page.locator('#rc20-recovery button').click()
  assert not page.locator('#rc20-recovery').is_visible()
  print(f'PASS {width}px: refresh recovery, blocked duplicate checkout, explicit support acknowledgement')
  print(f'PASS {width}px: strict boolean release, cart total, fail-closed string flag')
  page.evaluate("document.documentElement.lang='id'")
  page.locator('#dp-cart-open').click()
  page.locator('#dp-cart .dp-close').click()
  # Check ID checkout labels again without writing a new order.
  page.locator('#dp-cart-open').click()
  page.evaluate("window.RC20_CHECKOUT_CONFIG={enabled:true,endpoint:'https://checkout.example.invalid/'}; if(!window.rc20UiTestMount){const m=window.mountRC20Checkout;window.mountRC20Checkout=(root,skus,endpoint,options)=>m(root,skus,endpoint,{...options,testMode:true});window.rc20UiTestMount=true;}")
  page.locator('#dp-checkout-next').click()
  page.get_by_text('Detail pemesanan',exact=True).wait_for()
  assert page.get_by_text('Saya setuju data digunakan untuk memproses pesanan',exact=True).is_visible()
  assert page.get_by_role('link',name='Hubungi admin via WhatsApp').last.is_visible()
  print(f'PASS {width}px: ID/EN UI, required consent, support, countdown presentation and color scheme')
  page.close()
 browser.close()
server.shutdown()
