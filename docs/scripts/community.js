(() => {
  const byId=id=>document.getElementById(id);
  const sidebar=byId('sidebar');
  if(sidebar){
    // Enhanced calculators already implement focus restoration and Escape.
    if(!byId('reinvest-theme')){
      new MutationObserver(()=>{
        sidebar.inert=!sidebar.classList.contains('open');
        byId(sidebar.inert?'ri-open':'ri-close').focus();
      }).observe(sidebar,{attributes:true,attributeFilter:['class']});
      document.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&!sidebar.inert)closeSidebar();
      });
    }
    sidebar.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const first=byId('ri-close'),last=sidebar.querySelector('a[href^="mailto:"]');
      if(last&&e.target===(e.shiftKey?first:last)){
        e.preventDefault();
        (e.shiftKey?last:first).focus();
      }
    });
    return;
  }
  const drawer=byId('drawer'),de=document.documentElement.lang==='de';
  byId('openMenu').onclick=()=>drawer.showModal();
  drawer.querySelector('button').onclick=()=>drawer.close();
  drawer.addEventListener('click',e=>{
    if(e.target.closest('[aria-current]')){e.preventDefault();drawer.close()}
    else if(e.target===drawer&&e.clientX>drawer.getBoundingClientRect().right)drawer.close();
  });
  function track(name,category){
    if(typeof gtag==='function')gtag('event',name,{event_category:category,value:1});
  }
  byId('invite')?.addEventListener('click',()=>track('click_referral_link','Referral'));
  const labels=byId('notice').dataset
  byId('promo-lang')?.addEventListener('change',e=>location.assign(e.target.value))
  let timer;
  function notify(message){
    byId('notice').textContent=message;
    clearTimeout(timer);
    timer=setTimeout(()=>byId('notice').textContent='',4000);
  }
  for(const button of document.querySelectorAll('[data-copy]')){
    button.onclick=async()=>{
      const code=button.previousElementSibling;
      try{
        await navigator.clipboard.writeText(code.textContent);
        notify(labels.copied || (de?'Kopiert':'Copied'));
        if(code.textContent.startsWith('0x'))track('copy_wallet','Donation');
        else if(code.textContent==='ICjK3')track(byId('power')?'copy_promo_code':'copy_referral_code_profile','Referral');
      }catch{
        const selection=window.getSelection(), range=document.createRange();
        range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);
        notify(labels.manual || (de?'Markierten Text bitte manuell kopieren.':'Copy the selected text manually.'));
      }
    };
  }
  const share=byId('share');
  if(share&&navigator.share){
    share.hidden=false;
    share.onclick=async()=>{
      try{await navigator.share({title:'HashFarm',url:share.previousElementSibling.querySelector('code').textContent})}
      catch(e){if(e.name!=='AbortError')notify(de?'Bitte den Link kopieren.':'Please copy the link.')}
    };
  }
  const power=byId('power');
  if(!power)return;
  const format=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:6});
  power.oninput=()=>{
    const input=power.value.trim().normalize('NFKC').replace(/[٠-٩۰-۹०-९]/g,c=>String(c.charCodeAt(0)-(c<='٩'?1632:c<='۹'?1776:2406))).replace(/[,٫]/,'.');
    const n=Number(input),valid=/^\d+(?:\.\d{1,4})?$/.test(input)&&n>0&&n<=1e9;
    power.setAttribute('aria-invalid',String(!valid));
    const extra=Math.min(n/20,25);
    byId('bonus').textContent=valid?'+'+format.format(extra)+' TH':'–';
    byId('total').textContent=valid?(labels.total || (de?'Gesamt':'Total'))+' · '+format.format(n+extra)+' TH':
      labels.invalid || (de?'Gib einen positiven TH-Wert ohne Tausendertrennzeichen ein.':'Enter a positive TH value without thousands separators.');
  };
  power.oninput();
})();
