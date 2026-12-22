(() => {
  const box = document.getElementById('header-container');
  function paint() {
    const de = document.documentElement.lang === 'de';
    const base = './?lang=' + (de ? 'de' : 'en') + '#';
    const tools = document.createElement('a');
    tools.href = base + box.dataset.guide;
    tools.textContent = de ? '← Werkzeuge' : '← Tools';
    const setup = document.createElement('a');
    setup.href = base + 'setup';
    setup.textContent = de ? 'iPhone-Anleitung' : 'iPhone guide';
    box.replaceChildren(tools,setup);
  }
  box.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 22px;padding:12px 130px 12px 16px;color:#a1f7cd;font:600 15px/44px system-ui;background:#0e0f15';
  paint();
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
