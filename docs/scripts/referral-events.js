// Loaded before cookie-consent.js on calculators, promo and support pages.
(() => {
  const copy = {
    en:['Allow Google Analytics cookies to measure page views and use of tools and links?', 'Decline','Accept','Privacy'],
    de:['Darf Google Analytics mit Cookies Seitenaufrufe und die Nutzung von Tools und Links messen?', 'Ablehnen','Zustimmen','Datenschutz'],
    es:['¿Permites que Google Analytics use cookies para medir visitas y el uso de herramientas y enlaces?', 'Rechazar','Aceptar','Privacidad'],
    it:['Consenti a Google Analytics di usare cookie per misurare le visite e l’uso di strumenti e link?', 'Rifiuta','Accetta','Privacy'],
    fr:['Autoriser les cookies Google Analytics pour mesurer les visites et l’utilisation des outils et des liens ?', 'Refuser','Accepter','Confidentialité'],
    'pt-BR':['Permitir cookies do Google Analytics para medir visitas e o uso de ferramentas e links?', 'Recusar','Aceitar','Privacidade'],
    ru:['Разрешить Google Analytics использовать файлы cookie для статистики посещений, использования инструментов и переходов по ссылкам?', 'Отклонить','Принять','Конфиденциальность'],
    tr:['Google Analytics, ziyaretleri ve araç ve bağlantı kullanımını ölçmek için çerez kullansın mı?', 'Reddet','Kabul et','Gizlilik'],
    pl:['Zezwolić Google Analytics na używanie plików cookie do pomiaru odsłon oraz korzystania z narzędzi i linków?', 'Odrzuć','Akceptuj','Prywatność'],
    nl:['Mag Google Analytics cookies gebruiken om paginaweergaven en het gebruik van tools en links te meten?', 'Weigeren','Accepteren','Privacy'],
    uk:['Дозволити Google Analytics використовувати файли cookie для обліку переглядів, використання інструментів і переходів за посиланнями?', 'Відхилити','Прийняти','Конфіденційність'],
    ro:['Permiți cookie-uri Google Analytics pentru a măsura vizitele și utilizarea instrumentelor și a linkurilor?', 'Refuz','Accept','Confidențialitate'],
    cs:['Povolit soubory cookie Google Analytics pro měření návštěvnosti a používání nástrojů a odkazů?', 'Odmítnout','Přijmout','Soukromí'],
    id:['Izinkan cookie Google Analytics untuk mengukur kunjungan serta penggunaan alat dan tautan?', 'Tolak','Terima','Privasi'],
    vi:['Cho phép Google Analytics dùng cookie để đo lượt xem trang và mức sử dụng công cụ và liên kết?', 'Từ chối','Đồng ý','Quyền riêng tư'],
    ja:['Google Analytics の Cookie を使って、閲覧数やツールとリンクの利用状況を測定してもよろしいですか？','拒否','同意','プライバシー'],
    ko:['Google Analytics 쿠키로 페이지 조회 및 도구와 링크 사용을 측정하도록 허용할까요?', '거부','동의','개인정보 처리방침'],
    zh:['是否允许 Google Analytics 使用 Cookie 统计浏览量以及工具和链接的使用情况？','拒绝','允许','隐私政策'],
    hi:['क्या Google Analytics पेज व्यू और टूल व लिंक के उपयोग को मापने के लिए कुकी का इस्तेमाल कर सकता है?', 'अस्वीकार करें','स्वीकार करें','गोपनीयता'],
    ar:['هل تسمح لملفات تعريف الارتباط من Google Analytics بقياس مشاهدات الصفحات واستخدام الأدوات والروابط؟','رفض','قبول','الخصوصية']
  }
  const language = () => Object.hasOwn(copy,document.documentElement.lang) ? document.documentElement.lang : 'en'
  window.hfConsentBanner = (yes,no) => {
    const box=document.createElement('aside')
    box.id='cookie-banner'
    box.style.cssText='position:fixed;inset:auto 0 0;z-index:9999;background:#191c29;color:#fff;border-top:1px solid #625083;padding:14px 16px max(14px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px;font:14px/1.45 system-ui;max-height:55vh;overflow:auto'
    box.innerHTML='<div style="max-width:560px"><span></span> <a style="color:#dacbff;text-decoration:underline"></a></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button"></button><button type="button"></button></div>'
    const [reject,accept]=box.querySelectorAll('button')
    for(const button of [reject,accept])button.style.cssText='background:#32294c;color:white;border:1px solid #8672b9;border-radius:10px;padding:8px 14px;min-height:44px;font:inherit;cursor:pointer;width:auto'
    const update=()=>{
      const lang=language(), [question,deny,allow,label]=copy[lang]
      box.querySelector('span').textContent=question
      const link=box.querySelector('a')
      link.href=(lang==='de'?'/de/':'/')+'privacy-policy.html'
      link.textContent=label
      reject.textContent=deny
      accept.textContent=allow
    }
    const observer=new MutationObserver(update)
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
    const choose=fn=>()=>{observer.disconnect();box.hidden=true;box.style.display='none';fn()}
    reject.onclick=choose(no)
    accept.onclick=choose(yes)
    update()
    document.body.appendChild(box)
  }

  function track(name,category='Referral'){
    try {
      if(localStorage.getItem('cookie_consent')!=='accepted'||typeof window.gtag!=='function')return
      window.gtag('event',name,{event_category:category,hf_language:language(),page_location:location.origin+location.pathname})
    } catch { /* Analytics must never interrupt a calculation or clipboard action. */ }
  }
  window.hfTrack=track
  const on=(selector,type,handler)=>document.querySelector(selector)?.addEventListener(type,handler)
  for(const [selector,name] of [['#power-preview','bonus_preview_open'],['#discount-preview','platinum_preview_open'],['#bonus-check details','eligibility_open']]){
    on(selector,'toggle',e=>{if(e.currentTarget.open)track(name)})
  }
  for(const [selector,name] of [['#power-preview .hf-action','first_miner_click'],['#discount-preview .hf-action','platinum_info_click'],['#drawer a[href$="/gomining-promocode.html"]:not([aria-current])','promo_menu_click'],['.hf-links [data-promo]','promo_footer_click']]){
    on(selector,'click',()=>track(name))
  }
})()
