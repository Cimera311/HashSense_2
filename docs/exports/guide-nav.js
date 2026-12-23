// Navigation shared by the export picker and its detailed console guides.
(() => {
  const bar = document.getElementById('bar');
  const guide = bar.dataset.guide;
  const drawer = document.createElement('dialog');
  drawer.id = 'drawer';
  bar.after(drawer);
  const brand = '<img src="/assets/mining/hashfarm.webp" alt="">HashFarm';
  const icon = path => '<svg aria-hidden="true" width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const alternate = code => document.querySelector('link[hreflang="'+code+'"]').href;
  const requested = new URLSearchParams(location.search).get('lang');
  if(['de','en'].includes(requested) && requested!==document.documentElement.lang) {
    location.replace(alternate(requested)+location.hash);
    return;
  }
  let rendered;
  function paint() {
    const de = document.documentElement.lang === 'de';
    const lang = de ? 'de' : 'en';
    if (rendered === lang) return;
    rendered = lang;
    const calc = '/'+lang+'/gomining-calculator/';
    const tools = de?'./':'./en.html';
    const label = de ? 'Menü öffnen' : 'Open menu';
    const title = de ? 'Export-Werkzeuge' : 'GoMining Exports';
    const info = window.hfInfoLabels[lang];
    const links = info.links.map(([url,name])=>'<a href="'+url+'">'+name+'</a>').join('');
    bar.innerHTML = `<nav class="frame">
      <button type="button" aria-label="${label}" aria-haspopup="dialog" aria-controls="drawer"><svg width="22" height="22" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 4h22M1 11h22M1 18h15"/></svg></button>
      <a class="brand" href="${calc}">${brand}</a>
      <select id="lang" aria-label="${de?'Sprache':'Language'}"><option value="en">English</option><option value="de">Deutsch</option></select>
    </nav>`;
    bar.querySelector('button').onclick = () => drawer.showModal();
    const select = bar.querySelector('select');
    select.value = lang;
    drawer.setAttribute('aria-label',de?'Menü':'Menu');
    drawer.innerHTML = `<div><strong class="brand">${brand}</strong><button aria-label="${de?'Schließen':'Close'}">×</button></div>
      <a href="${calc}">${icon('M5 2h14v20H5ZM8 7h8M8 12h1m2 0h2m2 0h1M8 17h1m2 0h2m2 0h1')}${de?'Mining-Rechner':'Mining Calculator'}</a>
      <a href="/${lang}/gomining-portfolio/">${icon('M3 7H21V21H3ZM8 7V3h8v4M3 13h18M12 11v4')}Portfolio Hub</a>
      <a href="/${lang}/gomining-maintenance-discount-calculator/">${icon('M3 3h9l10 10-9 9L3 12ZM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0')}${de?'Wartungsrabatt-Rechner':'Maintenance Discount Calculator'}</a>
      <a href="/reinvest-calculator_enh.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6M8 13l3-3 3 3"/></svg><span>Reinvest · Beta</span></a><a href="/reinvest-calculator_enh_mw.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6M8 13l3-3 3 3"/></svg><span>Reinvest · Alpha (Miner Wars)</span></a>
      <a aria-current="${guide?'location':'page'}" href="${tools}">${icon('M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6')}${title}</a>
    <a href="${de?'/de/':'/'}support.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z"/></svg>${de?'Unterstützen':'Support Us'}</a>
    <a href="${de?'/de/':'/'}gomining-promocode.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM9 5v3m0 3v2m0 3v3"/></svg>${de?'Promo-Codes':'Promo Codes'}</a>
      <footer>${links}</footer>`;
    drawer.querySelector('button').onclick = () => drawer.close();
    if (guide) {
      select.onchange = () => location.assign(alternate(select.value)+location.hash);
      document.getElementById('guide-links').innerHTML = `<a href="${tools}#${guide}">${icon('M20 12H4m7-7-7 7 7 7')}${title}</a><a href="${tools}#setup">${de?'iPhone-Anleitung':'iPhone guide'}${icon('m9 6 6 6-6 6')}</a>`;
    }
    const foot = document.querySelector('.hf-info');
    foot.innerHTML = '<div class="hf-links">'+links+'</div><div class="hf-note"></div><div class="hf-credit">© 2026 HashFarm.me</div>';
    foot.querySelector('.hf-note').textContent = info.note;
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
