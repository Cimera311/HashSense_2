// Display units only. Keep the calculator's inputs and API prices in USD.
(() => {
 const by=id=>document.getElementById(id);
 const lang=document.documentElement.lang||'en',de=lang==='de';
 const units=['USD','EUR','BTC','GMT'];
 const read=()=>{try{return localStorage.getItem('hfCurrency')}catch{return null}};
 let unit=units.includes(read())?read():'USD',eur;
 const selector=document.createElement('select');
 selector.setAttribute('aria-label',de?'Anzeigewährung':'Display currency');
 selector.id='hf-unit';
 for(const name of units)selector.add(new Option(name,name));
 selector.value=unit;
 let refresh=()=>{};
 selector.onchange=()=>{
   unit=selector.value;
   try{localStorage.setItem('hfCurrency',unit)}catch{}
   refresh();
 };
 function amount(usd,btc,gmt){
   if(!(usd>0))return '–';
   const n=unit==='USD'?usd:unit==='EUR'?usd*eur:usd/(unit==='BTC'?btc:gmt);
   if(!Number.isFinite(n))return '–';
   if(unit==='USD'||unit==='EUR')return n.toLocaleString(lang,{style:'currency',currency:unit,maximumFractionDigits:usd<2?5:2});
   return n.toLocaleString(lang,{maximumFractionDigits:unit==='BTC'?10:5})+' '+unit;
 }
 async function exchange(){
   try{
     const r=await fetch('https://raw.githubusercontent.com/Cimera311/Tagesgenaue-Preise/main/data/price_lists/bitcoin_prices.csv',{credentials:'omit',referrerPolicy:'no-referrer'});
     if(!r.ok)throw Error();
     const [header,...lines]=(await r.text()).trim().split(/\r?\n/);
     const cols=header.replace(/^\uFEFF/,'').split(';');
     let last='';
     for(const line of lines){
       const row=line.split(';'),get=k=>row[cols.indexOf(k)]?.replace(',','.');
       const rate=get('price_eur')/get('price_usd');
       if(get('symbol')==='BTC'&&get('date_iso')>last&&rate>0&&Number.isFinite(rate)){eur=rate;last=get('date_iso')}
     }
   }catch{}
   selector.options[1].disabled=!eur;
   if(!eur){
     selector.options[1].disabled=true;
     if(unit==='EUR')unit=selector.value='USD';
   }
   refresh();
 }
 const css=document.createElement('style');
 css.textContent=`
 #hf-unit{width:72px;height:38px;min-width:0;padding:0 6px;font:600 13px system-ui;color:#eeeefa;background:#1c1e2b;border:1px solid #36394b;border-radius:10px;color-scheme:dark}
 header>section nav{gap:8px}header>section nav strong{margin-inline-end:auto}
 header>section #status{inset-inline-end:202px;max-width:calc(50% - 266px)}
 header #prices button{overflow-wrap:anywhere;min-width:0}
 @media(max-width:980px){header>section #status{position:static;transform:none;max-width:none;grid-column:1/-1;text-align:start;font-size:11px;padding-bottom:4px}}
 @media(max-width:510px){header>section #lang{width:74px;padding-inline:4px}header>section nav{gap:5px}header>section nav strong{font-size:18px}header>section nav strong:before{width:30px;height:30px;margin-inline-end:2px}header>section nav button{width:26px}#hf-unit{width:63px;font-size:12px;padding:0 3px}}
 @media(max-width:360px){header>section nav strong:before{display:none}}
 `;
 document.head.append(css);
 if(by('prices')&&by('farm')&&by('lang')&&typeof paintHeader==='function'){
   by('lang').before(selector);
   if(location.hash==='#farm')by('farm').open=true;
   const mining=by('currency');
   selector.options[1].disabled=true;
   if(mining){
     const eurButton=document.createElement('button');
     eurButton.textContent='EUR';mining.children[0].after(eurButton);
     eurButton.onclick=()=>{selector.value='EUR';selector.onchange()};
     mining.addEventListener('click',e=>{
       const next=e.target.textContent;
       if(units.includes(next)&&next!==unit){selector.value=next;selector.onchange()}
     });
   }
   refresh=()=>{
     if(mining){
       currency=unit;
       mining.children[1].disabled=!eur;
     }
     render();
   };
   window.hfDisplay={quote:(usd)=>unit==='USD'?null:amount(usd,v[0],v[1]),euro:usd=>eur?(usd*eur).toLocaleString(lang,{style:'currency',currency:'EUR'}):'–',
     convert:usd=>usd===0?'0 '+unit:(usd<0?'−':'')+amount(Math.abs(usd),v[0],v[1])};
   refresh();exchange();return;
 }
 if(by('hubQuotes'))return;
 const original=document.querySelector('header#bar,body.hf-page>header');
 const ri=by('ri-open');
 const menu=original?.querySelector('button')||ri;
 const language=original?.querySelector('select');
 const alternate=original?.querySelector('a.switch');
 const root=document.createElement('div');
 root.id='hf-global';
 const ui=root.attachShadow({mode:'open'});
 const code=/^(en|de|es|fr|it|pt-br|ru|tr|pl|nl|uk|ro|cs|id|vi|ja|ko|zh|hi|ar)$/i.test(lang)?lang.toLowerCase():'en';
 const prefix='/'+code+'/gomining-';
 const calc=prefix+'calculator/';
 const farmLabel=window.HashFarmI18n?.translate?.(lang,'My Farm')||(de?'Meine Farm':'My Farm');
 ui.innerHTML=`<style>
 :host{display:block;background:#11131c;color:#f6f6fc;border-bottom:1px solid #2b2e3d;font:15px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums;color-scheme:dark;text-align:start}
 *{box-sizing:border-box}
 section{max-width:1120px;width:93%;margin:auto}
 button,select,a{font:inherit;color:inherit;background:none;border:0;text-decoration:none;cursor:pointer}
 nav,.logo,.farm{display:flex;align-items:center;gap:7px}
 nav{height:56px;border-bottom:1px solid #2b2e3d}
 .logo{font-size:23px;font-weight:750;letter-spacing:-.8px;margin-inline-end:auto}
 img{width:42px}
 button{font-size:23px;width:36px;padding:0;text-align:start;color:#c6c6d9}
 select,nav>a:not(.logo),.farm{background:#1c1e2b;border:1px solid #36394b;border-radius:10px;min-height:39px;font-size:14px;padding:8px;max-width:105px;min-width:0}
 .strip,.quotes{display:grid;align-items:center}
 .strip{grid-template-columns:1.9fr minmax(300px,1fr);gap:28px;padding-block:8px}
 .quotes{grid-template-columns:repeat(3,minmax(0,1fr))}
 .quotes a{display:grid;grid-template-columns:35px 1fr;gap:1px 9px;padding-inline:10px;min-height:44px;align-items:center;font-weight:650;overflow-wrap:anywhere}
 .quotes a+a{border-inline-start:1px solid #323548}
 .quotes a:first-child{padding-inline-start:0}
 i{grid-row:1/3;background:#ff9b23;font:700 22px/35px system-ui;text-align:center;border-radius:50%}
 a:nth-child(2) i{background:#8862ef}a:nth-child(3) i{background:#154340;color:#68e0bc}
 small{color:#ffb270;font-size:12px}a:nth-child(2) small{color:#b89aff}a:nth-child(3) small{color:#65dfba}
 .farm{max-width:none;font-weight:600;min-height:44px;padding-inline:12px}
 .farm span{margin-inline-start:auto;font-size:13px;font-weight:400;color:#cccfe2}
 details{position:relative}summary{cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}
 aside{position:absolute;inset-inline-start:0;top:36px;background:#1c1e2b;border-radius:12px;box-shadow:0 12px 36px #0009;z-index:5000;width:min(290px,84vw);padding:10px}aside a{display:block;padding:12px}
 a:hover,button:hover{color:#c6a9ff}
 @media(max-width:840px){section{width:94%;max-width:650px}nav{height:50px}.strip{grid-template-columns:100%;gap:6px;padding-block:5px}.quotes a{grid-template-columns:18px 1fr;gap:3px 5px;padding-inline:7px}.quotes b{grid-column:1/-1;font-size:14px}i{grid-row:1;font-size:13px;line-height:18px}img{width:32px}.logo{font-size:19px;gap:3px}select,nav>a:not(.logo){max-width:78px;font-size:12px;padding-inline:4px}button{width:26px}}
 @media(max-width:370px){.logo img{display:none}}
 </style><section><nav>
 ${menu?'<button aria-label="Menu">☰</button>':`<details><summary aria-label="Menu">☰</summary><aside>
 <a href="${calc}">${de?'Mining-Rechner':'Mining Calculator'}</a><a href="${prefix}portfolio/">Portfolio Hub</a>
 <a href="${prefix}maintenance-discount-calculator/">${de?'Wartungsrabatt':'Maintenance Discount'}</a>
 <a href="${prefix}heatmap/">Heatmap</a><a href="/reinvest-calculator_enh.html">Reinvest · Beta</a><a href="/reinvest-calculator_enh_mw.html">Reinvest · Alpha</a><a href="/exports/${de?'':'en.html'}">GoMining Exports</a><a href="/${code==='en'?'':code+'/'}gomining-promocode.html">Promo Codes</a><a href="/${de?'de/':''}support.html">Support</a></aside></details>`}
 <a class="logo" href="${calc}"><img src="/assets/mining/hashfarm.webp" alt="">HashFarm</a></nav>
 <div class="strip"><div class="quotes">${['BTC','GMT','SAT/TH'].map((name,i)=>`<a href="${calc}#prices"><i>${['₿','G','∿'][i]}</i><small>${name}</small><b dir="ltr">${i===2?'49 *':'…'}</b></a>`).join('')}</div>
 <a class="farm" href="${calc}#farm">⌂ ${farmLabel}<span></span> ›</a></div></section>`;
 const nav=ui.querySelector('nav');
 nav.append(selector);
 if(language){
   const select=language.cloneNode(true);
   select.value=language.value;
   select.onchange=()=>{const current=original.querySelector('select');current.value=select.value;current.dispatchEvent(new Event('change',{bubbles:true}))};
   nav.append(select);
 }else if(alternate)nav.append(alternate.cloneNode(true));
 if(menu)ui.querySelector('button').onclick=()=>(original?.querySelector('button')||menu).click();
 if(original)original.style.setProperty('display','none','important');
 if(ri){
   const view=by('ri-view');
   if(view){
     nav.append(view);
     view.style.cssText='font-size:12px;width:auto';
   }
   const head=ri.closest('header');
   ri.parentElement.style.setProperty('display','none','important');
   const controls=document.createElement('details');
   const summary=document.createElement('summary');
   summary.style.cssText='padding:10px 4%;color:#c6a9ff;cursor:pointer;font-size:14px';
   const inputs=['bitcoin-price-dropdown','gmt-token-price','sat-TH'].map(by);
   function values(){
     summary.textContent='Simulation · BTC '+(Number(inputs[0].value)?'$'+inputs[0].value:'Live')+' · GMT $'+inputs[1].value+' · '+inputs[2].value+' sat/TH';
   }
   head.before(controls);
   controls.append(summary,head);
   values();
   controls.addEventListener('toggle',values);
   controls.addEventListener('input',values);
   window.addEventListener('load',values);
   ui.querySelectorAll('.quotes a').forEach((a,i)=>a.onclick=e=>{
     e.preventDefault();controls.open=true;inputs[i].focus();
   });
 }
 if(location.pathname==='/')document.querySelector('body>nav.absolute')?.style.setProperty('position','static');
 document.body.prepend(root);
 function profile(){
   let f=[500,18],demo=true;
   try{
     const a=JSON.parse(sessionStorage.getItem('hfHubFarm')||localStorage.getItem('hfDemo3'));
     if(a?.[0]>0&&a?.[1]>0){f=a;demo=false}
   }catch{}
   ui.querySelector('.farm span').textContent=(demo?'Demo · ':'')+Number(f[0]).toLocaleString(lang)+' TH · '+Number(f[1]).toLocaleString(lang)+' W/TH';
 }
 profile();window.addEventListener('pageshow',profile);
 const feed=window.HashFarmPrices?.create(()=>refresh());
 refresh=()=>{
   const [btc,gmt,sat]=feed?.rates||[];
   const fields=ui.querySelectorAll('.quotes b');
   fields[0].textContent=amount(btc?.value,btc?.value,gmt?.value);
   fields[1].textContent=amount(gmt?.value,btc?.value,gmt?.value);
   fields[2].textContent=sat?String(sat.value):'49 *';
   [btc,gmt,sat].forEach((r,i)=>fields[i].title=r?r.source+' · '+new Date(r.at).toLocaleString(lang):i===2?(de?'Vorgabe':'Default'):'–');
 };
 feed?.start();exchange();
})();
