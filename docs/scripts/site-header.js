// One visible header. Page-specific calculation and import handlers stay in their own pages.
(async()=>{
 'use strict';
 const by=id=>document.getElementById(id);
 if(by('hf-global'))return;
 const native=!!by('prices')&&!!by('farm')&&typeof paintHeader==='function';
 const hub=window.hfHubHeader, ri=by('ri-open')||by('sat-TH')?.closest('header')?.querySelector('button');
 const get=(k,tab=false)=>{try{return JSON.parse((tab?sessionStorage:localStorage).getItem(k))}catch{return null}};
 const put=(k,x,tab=false)=>{try{(tab?sessionStorage:localStorage).setItem(k,JSON.stringify(x));return true}catch{return false}};
 const pref=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const save=(k,x)=>{try{localStorage.setItem(k,x)}catch{}};
 const units=['USD','EUR','BTC','GMT'];
 const readUnit=()=>units.includes(pref('hfCurrency'))?pref('hfCurrency'):'USD';
 const path=location.pathname;
 const old=by('bar')||document.querySelector('body.hf-page>header');
 const langSelectOld=(native||hub)?by('lang'):old?.querySelector('select');
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
 host.id='hf-global';
 const $=id=>root.getElementById(id);
 const load=src=>new Promise(resolve=>{
   const script=document.createElement('script');script.onload=script.onerror=resolve;
   script.src=src;document.head.append(script);
 });
 const link=document.createElement('link');
 link.rel='stylesheet';link.href='/scripts/site-header.css?v=2';
 const css=new Promise(ok=>{link.onload=()=>ok(true);link.onerror=()=>ok(false)});
 root.append(link);host.hidden=true;document.body.prepend(host);
 if(!window.HashFarmI18n)await load('/scripts/hashfarm-i18n.js?v=prices2');
 if(!window.HashFarmI18n||!await css){host.remove();return}
 const {meta,translate}=window.HashFarmI18n;
 const locale=key=>Object.keys(meta).find(k=>k.toLowerCase()===key?.toLowerCase());
 const langCode=(!langSelectOld&&!path.endsWith('support.html')&&locale(pref('hfLanguage')))||locale(document.documentElement.lang)||'en';
 const t=k=>translate(langCode,k),de=langCode==='de',name=(a,b)=>de?a:b;
 const fmt=(n,d=2)=>n.toLocaleString(langCode,{maximumFractionDigits:d});
 const base='/'+langCode.toLowerCase()+'/',calc=base+'gomining-calculator/';
 const svg=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
 const brand='<img src="/assets/mining/hashfarm.webp" alt="" width="37" height="40">HashFarm';
 const page=document.createElement('section');
 page.dir=meta[langCode].dir;
 page.innerHTML=`<nav><button class="icon" id="menu">${svg('M1 5h22M1 12h22M1 19h15')}</button>
 <a class="brand" href="${hub?'#home':calc}">${brand}</a>
 <button class="icon" id="privacy"></button><select id="unit"></select><select id="language"></select></nav>
 <div class="strip"><div id="prices">${['BTC','GMT','SAT/TH'].map((k,i)=>`<button id="q${i}"><small>${k}</small><b dir="ltr"></b>${i===2?'<span></span>':''}</button>`).join('')}</div>
 <div id="status" role="status"></div>
 <button class="farm" id="q3">${svg('M2 21V8L12 2l10 6v13ZM6 21V10h12v11M6 14h12M6 18h12')}<strong></strong><span dir="ltr"></span></button></div>
 <form hidden></form><dialog><div class="line"><strong class="brand">${brand}</strong><button class="icon" id="close">${svg('M5 5l14 14M19 5L5 19')}</button></div></dialog>`;
 root.append(page);
 const form=page.querySelector('form'),drawer=page.querySelector('dialog');
 const aria=(id,key)=>$(id).setAttribute('aria-label',t(key));
 drawer.setAttribute('aria-label',t('Open menu'));
 aria('menu','Open menu');aria('close','Close');aria('unit','Display currency');aria('language','Language');
 $('q3').querySelector('strong').textContent=t('My Farm');
 $('menu').onclick=()=>drawer.showModal();$('close').onclick=()=>drawer.close();
 drawer.onclick=e=>{if(e.target.closest('a'))drawer.close()};
 const paths=['M4 2h16v20H4ZM8 7h8M8 12h1m5 0h1m-7 5h1m5 0h1','M2 7h20v14H2ZM8 7V3h8v4M2 13h20','M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z','M3 3h10l9 9-10 10-9-9ZM8 8h1','M21 10a9 9 0 1 0-2 8M21 4v6h-6M7 15l4-4 3 3 5-5','M3 20L20 3m-7 0h7v7M4 4l16 16M4 10V4h6','M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5','M12 21 3 12C-3 3 9 0 12 7c3-7 15-4 9 5Z','M2 8h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4ZM9 8V5a3 3 0 1 1 3 3 3 3 0 1 1 3-3v3'];
 if(!window.hfInfoLabels)await load('/scripts/info-labels.js?v=cards1');
 const info=window.hfInfoLabels?.[langCode];
 const routes=[[calc,t('Mining Calculator')],[base+'gomining-portfolio/','Portfolio Hub'],[base+'gomining-heatmap/',info?.card?.[0]||'Live Heatmap'],[base+'gomining-maintenance-discount-calculator/',t('Maintenance Discount Calculator')],['/reinvest-calculator_enh.html','Reinvest · Beta'],['/reinvest-calculator_enh_mw.html','Reinvest · Alpha (Miner Wars)'],[de?'/exports/':'/exports/en.html','GoMining Exports'],[de?'/de/support.html':'/support.html',name('Unterstützen','Support us')],[(langCode==='en'?'/':base)+'gomining-promocode.html',name('Promo-Codes','Promo codes')]];
 
 for(const [i,[url,label]] of [...routes,...(info?.links||[]),['/reinvest-calculator.html','Reinvest Classic'],['/HashSense.html','Classic Dashboard']].entries()){
   if(i===routes.length)drawer.append(document.createElement('hr'));
   const a=document.createElement('a');a.href=url;
   if(paths[i])a.innerHTML=svg(paths[i]);
   a.append(label);if(path===url)a.setAttribute('aria-current','page');drawer.append(a);
 }
 for(const u of units)$('unit').add(new Option(u,u));
 if(langSelectOld?.options.length){
   for(const o of langSelectOld.options)$('language').add(new Option(o.text,o.value));
   $('language').value=langSelectOld.value;
 }else{
   for(const [k,m] of Object.entries(meta))if(!path.endsWith('support.html')||['en','de'].includes(k))$('language').add(new Option(m.name,k));
   $('language').value=langCode;
 }
 $('language').onchange=()=>{
   const select=$('language'),k=locale(select.value)||locale(langSelectOld?.options[select.selectedIndex]?.lang)||locale(select.value.split('/')[1])||'en';
   save('hfLanguage',k);
   if(native||hub){
     const slug=hub?'portfolio':by('diffView')?'heatmap':mining?'calculator':'maintenance-discount-calculator';
     location.assign('/'+k.toLowerCase()+'/gomining-'+slug+'/'+location.search+location.hash);return
   }
   if(langSelectOld){langSelectOld.value=select.value;langSelectOld.dispatchEvent(new Event('change',{bubbles:true}));return}
   if(path.endsWith('/support.html'))location.href=k==='de'?'/de/support.html':'/support.html';
   else location.reload();
 };
 let unit=readUnit(),eur=get('hfFx')?.rate,privateMode=get('hfPrivate',true)??hub?.private()??false;
 let edit=-1,market,active,feed;
 const valid=n=>Number.isFinite(n)&&n>0&&n<=1e9;
 function state(){
   const x=get('hfMarket2',true)||{};
   return {prices:[0,1,2].map(i=>valid(x.prices?.[i])?x.prices[i]:null),network:x.network===true,diff:Number.isInteger(x.diff)&&Math.abs(x.diff)<=30?x.diff:0};
 }
 const heat=native&&!!by('diffView');
 market=state();
 if(heat&&market.prices[2]==null)market.network=true;
 if(native&&manual[0]&&manual[2])market={prices:[v[0],null,v[2]],diff:v[6],network:false,rounded:typeof roundedNetwork!=='undefined'&&roundedNetwork};
 function farm(){
   const f=get('hfDemo3'),csv=get('hfHubFarm',true);
   const a=Array.isArray(f)&&f.length===3&&f.slice(0,2).every(valid)&&Number.isFinite(f[2])?f:[500,18,20];
   return Array.isArray(csv)&&csv.length===2&&csv.every(valid)?[...csv,a[2]]:a;
 }
 function money(usd,detail=false){
   const n=unit==='USD'?usd:unit==='EUR'?usd*eur:usd/active[unit==='BTC'?0:1];
   if(!Number.isFinite(n))return '–';
   if(['USD','EUR'].includes(unit))return n.toLocaleString(langCode,{style:'currency',currency:unit,maximumFractionDigits:detail?5:2});
   return fmt(n,unit==='BTC'?10:4)+' '+unit;
 }
 const mining=native&&by('currency');
 if(native){
   window.hfDisplay={quote:x=>money(x,x<2),convert:x=>money(x),euro:x=>money(x)};
   if(mining){
     const eurButton=document.createElement('button');eurButton.textContent='EUR';mining.children[0].after(eurButton);
     mining.addEventListener('click',e=>{if(units.includes(e.target.textContent))setUnit(e.target.textContent)});
   }
   window.resetMarket=()=>reset();
   for(const id of ['jump','diffView'])if(by(id))by(id).onclick=()=>{open(2);host.scrollIntoView()};
 }
 function privacy(on){
   privateMode=on;put('hfPrivate',on,true);
   $('privacy').innerHTML=svg('M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0'+(on?'M3 3l18 18':''));
   $('privacy').setAttribute('aria-pressed',on);$('privacy').setAttribute('aria-label',name('Farmdaten verbergen','Hide farm data'));
   hub?.privacy(on);profileLine();if(on&&edit===3)open(-1);
 }
 $('privacy').onclick=()=>privacy(!privateMode);
 function profileLine(){
   const [th,w]=farm();
   $('q3').querySelector('span').textContent=privateMode?'••••':fmt(th)+' TH · '+fmt(w)+' W/TH';
 }
 function setUnit(u){
   unit=u;save('hfCurrency',unit);$('unit').value=u;
   if(mining)currency=u;
   paint();
 }
 $('unit').onchange=()=>setUnit($('unit').value);
 const riControls=ri&&['bitcoin-price-dropdown','gmt-token-price','sat-TH'].map(by);
 function syncRI(){
   const [btc,gmt,sat]=riControls;
   if(!btc||!gmt||!sat)return;
   if(valid(active[0])){
    let option=by('hf-btc');
    if(!option){option=new Option();option.id='hf-btc';btc.add(option)}
    option.text=option.value=String(active[0]);btc.value=option.value;
   }
   if(valid(active[1]))gmt.value=active[1];
   sat.value=active[2];
 }
 function paint(){
   const rates=feed?.rates||[],p=market.prices;
   const baseSat=p[2]??(market.network?rates[2]?.raw:null)??49;
   const sat=baseSat/(1+market.diff/100);
   active=[p[0]??rates[0]?.value,p[1]??rates[1]?.value,market.network&&!p[2]&&rates[2]?Math.round(sat):sat];
   if(native){
     for(let i=0;i<3;i++){
       manual[i]=p[i]!=null||(i===2&&!market.network);
       v[i]=i===2?baseSat:active[i]??defaults[i];
     }
     v[6]=market.diff;
     if(typeof roundedNetwork!=='undefined')roundedNetwork=!!market.rounded;
     if(mining)mining.children[1].disabled=!eur;
     render();active[2]=effectiveSat();
   }
   if(ri)syncRI();
   hub?.sync(unit,active,eur);
   $('unit').options[1].disabled=!eur;
   for(let i=0;i<3;i++){
     const n=active[i];
     $('q'+i).querySelector('b').textContent=i===2?fmt(n,2):valid(n)?money(n,i===1):'–';
   }
   $('q2').querySelector('span').textContent=t('Difficulty')+' '+market.diff+'%';
   const dates=rates.filter((r,i)=>r&&p[i]==null&&(i<2||market.network)).map(r=>r.at);
   const at=dates.length?Math.min(...dates):0;
   const missing=!active[0]||!active[1]||unit==='EUR'&&!eur||market.network&&!rates[2];
   const simulated=p.some(Boolean)||market.diff!==0;
   const status=$('status');
   status.classList.toggle('warn',missing||simulated||Date.now()-at>900000);
   status.textContent=(missing?(feed?.running?t('Prices')+' …':t('Demo prices')):simulated?t('Simulation'):at&&Date.now()-at>900000?t('Last price'):t('Prices'))+(at?' · '+new Date(at).toLocaleTimeString(langCode,{hour:'2-digit',minute:'2-digit'}):'');
   profileLine();
 }
 function reset(){
   market={prices:[null,null,null],network:heat,diff:0};
   if(native&&by('diffView'))history.replaceState(null,'',path.replace(/what-if\/$/,''));
   commit();open(-1);feed?.refresh();
 }
 function commit(){put('hfMarket2',market,true);paint()}
 function open(index){
   edit=index;form.replaceChildren();form.hidden=index<0;
   for(let i=0;i<4;i++)$('q'+i).setAttribute('aria-expanded',index===i);
   if(index<0)return;
   const row=document.createElement('div'),buttons=document.createElement('div'),note=document.createElement('p');
   row.className='row';buttons.className='actions';form.append(row,note,buttons);
   function field(label,n,min=.00001,max=1e9,step='any'){
     const box=document.createElement('label'),input=document.createElement('input');
     input.type='number';input.inputMode=min<0?'text':'decimal';input.required=true;
     input.min=min;input.max=max;input.step=step;input.value=n??'';
     box.append(label,input);row.append(box);return input;
   }
   function button(label,click){
     const b=document.createElement('button');b.textContent=label;b.type=click?'button':'submit';
     if(click)b.onclick=click;else b.className='primary';buttons.append(b);return b;
   }
   if(index===3){
     if(privateMode){note.textContent=name('Farmdaten ausgeblendet','Farm data hidden');button(name('Anzeigen','Show'),()=>{privacy(false);open(3)});return}
     const [th,w,d]=farm(),a=field(t('Hashrate')+' · TH',th),b=field(t('Efficiency')+' · W/TH',w),c=field(t('Discount')+' · %',d,0,31);
     const values=()=>[a.valueAsNumber,b.valueAsNumber,c.valueAsNumber];
     note.textContent=get('hfHubFarm',true)?'CSV · '+name('Speichern übernimmt diese Werte als eigenes Profil.','Save to use these values as your own profile.'):get('hfDemo3')?'':'Demo';
     if(window.HashFarmCard)button(name('Teilen','Share'),()=>{if(form.reportValidity())HashFarmCard.open(langCode,{th:+a.value,w:+b.value,discount:+c.value})});
     button(t('Save my Farm'));
     form.onsubmit=e=>{
       e.preventDefault();const f=values();
       if(!put('hfDemo3',f)){note.textContent=name('Speichern fehlgeschlagen','Save failed');return}
       try{sessionStorage.removeItem('hfHubFarm')}catch{}
       if(native){saved=f;draft.splice(0,3,...f);profile()}
       hub?.saved();profileLine();open(-1);
     };
   }else{
     const rate=feed?.rates[index];
     const input=field(['BTC · USD','GMT · USD','SAT/TH · '+t('Base')][index],index===2?(market.prices[2]??(market.network?rate?.raw:null)??49):active[index]);
     const diff=index===2?field(t('Difficulty change')+' %',market.diff,-30,30,1):null;
     const original=input.value;
     note.textContent=(index===2?t('Network estimate')+' · '+(rate?.value??'–')+' sat/TH · ':'')+(rate?rate.source+' · '+new Date(rate.at).toLocaleString(langCode):t('Prices')+' –');
     if(diff)button(t('Network estimate'),()=>{if(!diff.reportValidity())return;market.rounded=false;market.network=true;market.prices[2]=null;market.diff=+diff.value;commit();open(-1)});
     button(t('Refresh'),async()=>{await feed?.refresh();if(edit===index)open(index)});
     button(t('Reset market'),reset);button(t('Done'));
     form.onsubmit=e=>{
       e.preventDefault();
       if(input.value!==original){
         market.prices[index]=+input.value;
         if(diff){market.network=false;market.rounded=false;}
       }
       if(diff)market.diff=+diff.value;
       commit();open(-1);
     };
   }
 }
 for(let i=0;i<4;i++)$('q'+i).onclick=()=>open(edit===i?-1:i);
 if(ri){
   const head=ri.closest('header'),view=by('ri-view');
   if(view){head.after(view);view.style.cssText='display:block;margin:8px 4% 0 auto;padding:8px 12px'}
   document.addEventListener('click',syncRI,true);
   const take=by('ri-load');
   if(take){
     take.hidden=false;
     take.onclick=()=>{
       const [th,w]=farm();by('farm-total-th').value=th;by('farm-efficiency').value=w;
       updateBaseDiscount();by('ri-message').textContent=t('Farm copied. Changes here stay in the calculator.');
     };
   }
 }
 if(path==='/GoBoxMatrix.html'||path==='/HelpingSkripts.html')document.querySelector('header button')?.setAttribute('hidden','');
 if(path==='/')document.querySelector('body>nav.absolute')?.setAttribute('hidden','');
 const original=native?by('prices').closest('header'):hub?by('menu').closest('header'):ri?ri.closest('header'):old;
 if(hub){
   const tabs=by('sections');original.after(tabs);tabs.classList.add('wrap');
   const width=matchMedia('(min-width:761px)');
   const fit=()=>{tabs.classList.toggle('wrap',width.matches);tabs.style.cssText=width.matches?'justify-content:space-evenly;min-height:44px;flex-wrap:wrap':''};
   width.addEventListener('change',fit);fit();
   window.addEventListener('hf:privacy',()=>privacy(hub.private()));
   new MutationObserver(profileLine).observe(by('hubFarm'),{childList:true});
 }
 if(path==='/')document.querySelector('body>nav.absolute')?.style.setProperty('display','none','important');
 if(native){
   new MutationObserver(redraw).observe(by('status'),{childList:true});
 }
 let last='';
 function redraw(){
   const key=JSON.stringify([feed?.rates,feed?.running]);
   if(key===last)return;
   last=key;paint();
 }
 feed=native?marketFeed:hub?hub.feed:window.HashFarmPrices?.create(()=>queueMicrotask(redraw));
 if(hub)window.addEventListener('hf:quotes',redraw);
 if(ri)window.addEventListener('load',syncRI);
 if(!hub&&!native)feed?.start();
 if(mining)currency=unit;
 $('unit').value=unit;privacy(privateMode);redraw();
 if(original)original.style.setProperty('display','none','important');
 host.hidden=false;
 if(location.hash==='#farm')open(3);
 window.addEventListener('pageshow',e=>{
   if(!e.persisted)return;
   open(-1);if(!heat)market=state();privacy(get('hfPrivate',true)===true);setUnit(readUnit());open(-1);
 });
 window.addEventListener('storage',e=>{
   if(e.key==='hfDemo3'){if(native){saved=readFarm();profile()}profileLine()}
   if(e.key==='hfCurrency')setUnit(readUnit());
 });
 async function exchange(){
   if(valid(eur)&&Date.now()-get('hfFx')?.at<3600000)return;
   try{
     const r=await fetch('https://raw.githubusercontent.com/Cimera311/Tagesgenaue-Preise/main/data/price_lists/bitcoin_prices.csv',{credentials:'omit',referrerPolicy:'no-referrer'});
     if(!r.ok)throw Error();
     const [header,...lines]=(await r.text()).trim().split(/\r?\n/);
     const cols=header.replace(/^\uFEFF/,'').split(';');
     let last='';
     for(const line of lines){
       const row=line.split(';'),col=k=>row[cols.indexOf(k)]?.replace(',','.');
       const rate=col('price_eur')/col('price_usd');
       if(col('symbol')==='BTC'&&col('date_iso')>last&&valid(rate)){eur=rate;last=col('date_iso')}
     }
     if(last)put('hfFx',{rate:eur,at:Date.now()});
   }catch{}
   if(!eur&&unit==='EUR'){unit=$('unit').value='USD';if(mining)currency='USD'}
   paint();
 }
 exchange();
})();
