/* ===================== I18N ENGINE ===================== */
/* Bahasa disimpan di localStorage supaya konsisten antar halaman.
   Setiap halaman punya file kamus sendiri (i18n-<page>.js) yang mengisi
   window.I18N_PAGE. Elemen yang perlu diterjemahkan diberi atribut
   data-i18n="key" (untuk innerHTML) atau data-i18n-attr="attr:key"
   (untuk atribut seperti placeholder/title/aria-label). */
(function () {
  var STORAGE_KEY = 'site-lang';

  function getLang() {
    return localStorage.getItem(STORAGE_KEY) || 'id';
  }

  function setLang(lang) {
    localStorage.setItem(STORAGE_KEY, lang);
  }

  function buildDict(lang) {
    var common = (window.I18N_COMMON && window.I18N_COMMON[lang]) || {};
    var page = (window.I18N_PAGE && window.I18N_PAGE[lang]) || {};
    var dict = {};
    for (var k in common) dict[k] = common[k];
    for (var k2 in page) dict[k2] = page[k2];
    return dict;
  }

  function applyLang(lang) {
    var dict = buildDict(lang);

    document.documentElement.setAttribute('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var pairs = el.getAttribute('data-i18n-attr').split('|');
      pairs.forEach(function (pair) {
        var parts = pair.split(':');
        var attr = parts[0];
        var key = parts[1];
        if (dict[key] !== undefined) el.setAttribute(attr, dict[key]);
      });
    });

    if (dict['_title']) document.title = dict['_title'];
    if (dict['_metaDesc']) {
      var m = document.querySelector('meta[name="description"]');
      if (m) m.setAttribute('content', dict['_metaDesc']);
      var og = document.querySelector('meta[property="og:description"]');
      if (og) og.setAttribute('content', dict['_metaDesc']);
    }
    if (dict['_ogTitle']) {
      var ogt = document.querySelector('meta[property="og:title"]');
      if (ogt) ogt.setAttribute('content', dict['_ogTitle']);
    }

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function initLangSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang');
        setLang(lang);
        applyLang(lang);
      }, true);
    });
    applyLang(getLang());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangSwitcher);
  } else {
    initLangSwitcher();
  }
})();

/* Project navigation follows the Projects filter category order and card order within each category in both languages. */
(function(){
 const order=[["project-shopee-tiktok.html","Optimasi Toko Shopee &amp; TikTok Shop","Shopee &amp; TikTok Shop Store Optimization"],["project-express-shipping.html","Performa Program Pengiriman Kilat Shopee","Shopee Express Shipping Program Performance"],["project-marketplace.html","Marketplace Network","Marketplace Network"],["project-logo-identitas.html","Desain Logo &amp; Identitas Visual","Logo &amp; Visual Identity Design"],["project-kaos-dtg.html","Desain Artwork Kaos &amp; Mockup DTG","T-Shirt Artwork &amp; DTG Mockup Design"],["project-brosur.html","Desain Materi Promosi Cetak &amp; Display","Print Promotional &amp; Display Material Design"],["project-katalog.html","Desain Katalog Produk Multi-Brand","Multi-Brand Product Catalog Design"],["project-packaging.html","Desain Kemasan &amp; Branding Multi-Brand","Multi-Brand Packaging &amp; Branding Design"],["project-fotografi-produk.html","Fotografi &amp; Editing Produk","Product Photography &amp; Editing"],["project-meja-promosi.html","Desain Grafis Meja Promosi","Promotional Booth &amp; Display Design"],["project-ads-campaign.html","Kampanye Iklan Shopee Ads","Shopee Ads Campaign"],["project-affiliate-shopee.html","Manajemen Program Affiliate Shopee (AMS)","Shopee Affiliate Marketing Solution (AMS) Management"],["project-flashsale.html","Manajemen Flash Sale Toko","Store Flash Sale Management"],["project-discount-campaign.html","Kampanye Diskon Produk Shopee","Shopee Product Discount Campaign"],["project-live-video-content.html","Performa Konten Live &amp; Video Shopee","Shopee Live &amp; Video Content Performance"],["project-video-content.html","Produksi Konten Reels &amp; Video","Reels &amp; Video Content Production"],["project-store-voucher.html","Kampanye Voucher Toko Shopee","Shopee Store Voucher Campaign"],["project-integrated-management.html","Integrated E-Commerce &amp; Financial Management System","Integrated E-Commerce &amp; Financial Management System"],["project-sales-performance.html","Analisis Performa Penjualan Shopee","Shopee Sales Performance Analysis"],["project-product-performance.html","Analisis Performa Produk Shopee","Shopee Product Performance Analysis"],["project-traffic-analysis.html","Analisis Tingkat Kunjungan Toko Shopee","Shopee Store Traffic Analysis"],["project-sop-workflow.html","Penyusunan SOP &amp; Workflow Gudang","Warehouse SOP &amp; Workflow Development"],["project-business-system.html","Sistem Bisnis &amp; Dokumentasi Keanggotaan Mitra HCI","HCI Partner Business System &amp; Membership Documentation"],["project-crop-to-crown.html","Crop to Crown: Rise to Riches","Crop to Crown: Rise to Riches"],["project-portfolio-development.html","Personal Portfolio &amp; Business Tools","Personal Portfolio &amp; Business Tools"]];
 function sync(){const row=document.querySelector('.project-nav-row');if(!row)return;const i=order.findIndex(x=>x[0]===location.pathname.split('/').pop());if(i<0)return;const en=document.documentElement.lang.startsWith('en');const targets=[order[(i+order.length-1)%order.length],order[(i+1)%order.length]];const links=[row.querySelector('.project-nav-link:not(.next)'),row.querySelector('.project-nav-link.next')];links.forEach((a,j)=>{if(!a)return;const t=targets[j];a.href=t[0];const span=a.querySelector('span');if(span){span.removeAttribute('data-i18n');span.innerHTML=t[en?2:1];}});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync);else sync();new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
