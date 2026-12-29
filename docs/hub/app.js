import {settlements} from './wars.js?v=1';
import {cycles,demoWeeks,openCycle} from './cycle.js?v=1';
import {forecast,protectionLog,copy} from './tomorrow.js?v=1';
import {accounts} from './accounts.js?v=1';
import {schemas,valid,number,sum,day,success,rates,date,loadMatrix,loadRates,ingest,portfolio,income,model,example,convert,upgrade,iso,warsHistory,warsIncluded} from './data.js?v=photos1';

const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
const paths={
  wallet:'M20 8V5H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h15V8H5a2 2 0 0 1-2-2 M21 12h-5a2 2 0 0 0 0 4h5z',
  home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  miners:'M3 5q0-2 2-2h14q2 0 2 2v4q0 2-2 2H5q-2 0-2-2z M3 15q0-2 2-2h14q2 0 2 2v4q0 2-2 2H5q-2 0-2-2z M7 7h.5 M7 17h.5 M16 7h2 M16 17h2',
  income:'M3 3v18h18 M7 16v-5 M12 16V5 M17 16V9',
  lab:'M4 6h4m4 0h8M4 18h8m4 0h4M4 12h10m4 0h2 M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M16 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  data:'M3 6a9 3.5 0 0 1 18 0 9 3.5 0 0 1-18 0v12a9 3.5 0 0 0 18 0V6 M3 12a9 3.5 0 0 0 18 0',
  eye:'M2 12Q12 -4 22 12Q12 28 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  off:'M3 3l18 18 M9 5q8-1 13 7l-3 4 M15 19Q7 21 2 12l3-4',
  upload:'M4 15v4q0 2 2 2h12q2 0 2-2v-4 M12 15V3m-5 5 5-5 5 5',
  download:'M4 15v4q0 2 2 2h12q2 0 2-2v-4 M12 3v12m-5-5 5 5 5-5',
  info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M12 11v5m0-9v.3',
  right:'M5 12h14m-6-6 6 6-6 6', next:'M9 6l6 6-6 6',x:'M5 5l14 14M19 5 5 19',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  speed:'M3 18a10 10 0 1 1 18 0H3z M12 14l5-6 M10.5 14a1.5 1.5 0 1 1 3 0 1.5 1.5 0 1 1-3 0',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  down:'M6 9l6 6 6-6',check:'M4 12l5 5L20 6',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
  arrow:'M5 19 19 5M6 5h13v13',minus:'M5 12h14'
};
const icon=(key,s=18)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
import {messages} from './messages.js?v=session1';
const {meta,translate,detect}=window.HashFarmI18n;
const stored=()=>{try{return localStorage.getItem('hfLanguage')}catch{return null}};
const langSelect=$('lang');
const tr=key=>translate(lang,key);
let lang,L,locale,tabs,fields,decimal,calendar,axis,daysFormat;
const label=k=>({farm:L.miners,ai:'AI · '+L.miners,buys:L.buy,ups:L.upgrades,sales:L.sales,
  daily:L.income+' / '+tr('Day'),detail:L.perMiner,wars:'Miner Wars',wallet:L.wallet,tx:L.tx,
  ref:L.ref,users:L.users,payments:L.payments,cards:L.cards,assets:L.assets})[k];
const showNote=n=>[n.file||label(n.key),L[n.issue],n.count].filter(Boolean).join(' · ');
const toolsUrl=()=>lang==='de'?'/exports/':'/exports/en.html';
function applyLanguage(code){
  lang=code;L=messages[lang];locale=meta[lang].locale;
  document.documentElement.lang=lang;
  document.documentElement.dir=meta[lang].dir;
  document.title=L.pageTitle+' | HashFarm';
  const page='/'+lang.toLowerCase()+'/gomining-portfolio/';
  if(document.querySelector('link[rel=canonical]')?.href){
    const address=new URL(page,location.href);
    const u=new URL(location.href);
    u.pathname=page;u.searchParams.delete('lang');
    if(u.href!==location.href)history.replaceState(null,'',u);
    document.querySelector('link[rel=canonical]').href=address.href;
    document.querySelector('meta[name=description]').content=L.description;
    for(const [key,value] of Object.entries({title:document.title,description:L.description,url:address.href})){
      document.querySelector('meta[property="og:'+key+'"]').content=value;
    }
    const schema=document.querySelector('script[type="application/ld+json"]');
    if(schema) schema.textContent=JSON.stringify({...JSON.parse(schema.textContent),name:L.pageTitle,description:L.description,url:address.href,inLanguage:lang});
    $('portfolioIntro').innerHTML='<h2>'+esc(L.pageTitle)+'</h2><p>'+esc(L.description)+'</p><a href="'+toolsUrl()+'">'+esc(L.guide)+'</a>';
  }
  decimal=new Intl.NumberFormat(locale).formatToParts(1.1).find(p=>p.type==='decimal').value;
  daysFormat=new Intl.NumberFormat(locale,{style:'unit',unit:'day',unitDisplay:'narrow'});
  const dates={calendar:'gregory',timeZone:'UTC',month:'2-digit',day:'2-digit'};
  calendar=new Intl.DateTimeFormat(locale,{...dates,year:'numeric'});
  axis=new Intl.DateTimeFormat(locale,dates);
  tabs={home:L.overview,miners:L.miners,income:L.income,wallet:L.wallet,lab:L.lab,data:L.data};
  fields={btc:'BTC · USD',sat:'sat / TH / '+tr('Day'),power:tr('Electricity')+' · USD/kWh',
    fee:tr('Service')+' · USD/TH/'+tr('Day'),discount:tr('Discount')+' · %',
    sale:L.offer+' · USD',commission:tr('Fees')+' · %'};
  langSelect.value=lang;
  langSelect.setAttribute('aria-label',tr('Language'));
  $('menu').setAttribute('aria-label',tr('Open menu'));
  const info=window.hfInfoLabels[lang];
  document.querySelectorAll('[data-hf]').forEach(a=>{
    const [href,text]=info.links[a.dataset.hf];a.href=href;a.textContent=text;
  });
  document.querySelector('.hf-note').textContent=info.note;
  const base='/'+lang.toLowerCase()+'/';
  $('hubMenu').setAttribute('aria-label',tr('Open menu'));
  $('hubMenu').innerHTML=`<div class="between"><b class="brand"><img width="38" height="38" src="/assets/mining/hashfarm.webp" alt="">HashFarm</b>
    <button id="closeMenu" class="plain" aria-label="${tr('Close')}">${icon('x',22)}</button></div>
    <a href="${base}gomining-calculator/">${icon('lab')}${tr('Mining Calculator')}</a>
    <a href="#home" aria-current="page">${icon('home')}Portfolio Hub</a>
    <a href="${base}gomining-heatmap/">${icon('chip')}${info.card?.[0]||'Live Heatmap'}</a>
    <a href="${base}gomining-maintenance-discount-calculator/">${icon('bolt')}${tr('Maintenance Discount Calculator')}</a>
    <a href="/reinvest-calculator_enh.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6M8 13l3-3 3 3"/></svg><span>Reinvest · Beta</span></a><a href="/reinvest-calculator_enh_mw.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6M8 13l3-3 3 3"/></svg><span>Reinvest · Alpha (Miner Wars)</span></a>
    <a href="${toolsUrl()}">${icon('download')}GoMining · ${L.exports}</a>
    <a href="${lang==='de'?'/de/':'/'}support.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z"/></svg>${lang==='de'?'Unterstützen':'Support Us'}</a>
    <a href="${lang==='de'?'/de/':'/'}gomining-promocode.html"><svg width="20" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM9 5v3m0 3v2m0 3v3"/></svg>${lang==='de'?'Promo-Codes':'Promo Codes'}</a>
    <div class="legal">${info.links.map(([u,text])=>`<a href="${u}">${esc(text)}</a>`).join('')}</div>`;
  $('closeMenu').onclick=()=>$('hubMenu').close();
  $('hubMenu').querySelector('[aria-current]').onclick=()=>$('hubMenu').close();
}
langSelect.innerHTML=Object.entries(meta).map(([code,m])=>`<option value="${code}" lang="${code}" dir="${m.dir}">${m.name}</option>`).join('');
applyLanguage(detect([document.documentElement.dataset?.locale,new URLSearchParams(location.search).get('lang'),stored(),...(navigator.languages||[navigator.language])].filter(Boolean)));
$('menu').onclick=()=>$('hubMenu').showModal();
langSelect.onchange=()=>{
  applyLanguage(langSelect.value);
  try{localStorage.setItem('hfLanguage',lang)}catch{}
  render();
};
const palette=['#a487ff','#5de4c0','#6fa8ff','#ffb56a','#f785a5'];
const groups=['≤ 12 W','12–15 W','15–18 W','18–20 W','> 20 W'];
const group=w=>[12,15,18,20,Infinity].findIndex(x=>w<=x);
const fmt=(v,n=2,min=n)=>valid(v)?v.toLocaleString(locale,{minimumFractionDigits:min,maximumFractionDigits:n}):'–';
const qty=(v,n=2)=>fmt(v,n,0);
const short=(d,format=calendar)=>iso(d?.slice(0,10))?format.format(Date.parse(d.slice(0,10))):'–';
const sign=v=>v>0?'+':'';
const color=v=>v<0?'red':v>0?'green':'';
const metric=(name,v,sub='')=>`<div><small>${name}</small><strong class="private" dir="auto">${v}</strong>${sub?`<small>${sub}</small>`:''}</div>`;
const pair=(a,b,cls='')=>`<div class="pair"><span>${a}</span><b class="private ${cls}">${b}</b></div>`;
const btn=(action,body,cls='',title='')=>`<button data-do="${action}" class="${cls}" ${title?`aria-label="${title}" title="${title}"`:''}>${body}</button>`;
const info=()=>btn('info',icon('info',15),'plain',L.sources);
const importBtn=()=>btn('import',icon('upload')+L.importCSV,'primary');
const options=(obj,selected)=>Object.entries(obj).map(([v,s])=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(s)}</option>`).join('');
const empty=(msg,action='import',title=L.pick)=>`<div class="empty"><p>${msg}</p>${btn(action,title,'soft')}</div>`;
let matrixPending=true;
const rowCount=n=>L.rows+' · '+qty(n,0);
let demo=true,data=example(),tf=20,P,I,unit='USD',factor=1,period=30,hidden=false;
let filter='all',sort='ref',search='',source='farm',query='',limit=40,notes=[],loading=true;
const latest={};
const bank={tab:'cards',month:'',card:'',limit:12,units:{}};
function resetBank(keys){
  if(keys.includes('wallet')){
    const next={};
    for(const row of data.wallet||[]){
      const key='id:'+row['Wallet ID'];
      if(bank.units[key])next[key]=bank.units[key];
    }
    bank.units=next;
  }
  if(keys.some(k=>['payments','assets','cards'].includes(k)))Object.assign(bank,{tab:'cards',month:'',card:'',limit:12});
  else if(keys.includes('wallet'))bank.tab='wallet';
}
const bankPage=()=>accounts({data,L,lang,locale,state:bank,esc,metric,pair,btn,empty,options,short,cash,hidden});
const route=()=>Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'home';
const cash=(v,u)=>valid(v)?(['USD','EUR'].includes(u)?v.toLocaleString(locale,{style:'currency',currency:u,currencyDisplay:'narrowSymbol'}):fmt(v,u==='BTC'?8:2)+' '+(u==='BTC'?'₿':'GMT')):'–';
const money=v=>cash(v*factor,unit);
const usd=v=>cash(v,'USD');
function refresh(){
  P=portfolio(data,tf); I=income(data); log=protectionLog(data.detail);
  for(const [k,map] of Object.entries(rates)){
    const d=[...map.keys()].sort().at(-1);
    latest[k]={d,v:map.get(d)};
  }
  if(!data[source])source=Object.keys(data)[0];
  render();
}
// Display exactly the profile shared with both calculators. Portfolio valuations
// continue to use transaction-date rates and the actual imported inventory.
const priceNames=['BTC','GMT','SAT/TH'];
const feed=window.HashFarmPrices?.create((i)=>{
  paintQuotes();
  if(window.hfHubHeader)window.dispatchEvent(new Event('hf:quotes'));
  if((i!==undefined||!feed.running)&&route()==='income')updateForecast();
});
let sessionProfile=null;
function headerFarm(){
  let storedFarm=null,imported=null;
  try{
    const f=JSON.parse(localStorage.getItem('hfDemo3'));
    if(Array.isArray(f)&&f.length===3&&f.every(valid)&&f[0]>0&&f[1]>0&&f[2]>=0&&f[2]<=31)storedFarm=f;
  }catch{}
  try{
    const f=JSON.parse(sessionStorage.getItem('hfHubFarm'));
    if(Array.isArray(f)&&f.length===2&&f.every(n=>valid(n)&&n>0))imported=f;
  }catch{}
  const saved=sessionProfile||storedFarm;
  if(imported)return {values:[...imported,saved?.[2]??20],tag:'CSV'};
  return {values:saved||[500,18,20],tag:saved?'':'Demo'};
}
function paintProfile(){
  const {values:[th,w],tag}=headerFarm();
  $('hubFarm').innerHTML=icon('miners',18)+'<span>'+tr('My Farm')+'</span>'+
    '<small>'+(tag?tag+' · ':'')+(hidden?'••••':qty(th)+' TH · '+qty(w)+' W/TH')+'</small>'+icon('down',15);
}
function farmEditor(){
  const {values,tag}=headerFarm();
  const labels=[tr('Hashrate')+' · TH',tr('Efficiency')+' · W/TH',tr('Discount')+' · %'];
  openModal(tr('My Farm'),`
    <p>${tr('Mining Calculator')}${tag?' · '+tag:''}</p>
    <div class="inputs">${values.map((n,i)=>`<label>${labels[i]}<input id="hfValue${i}" value="${String(n).replace('.',decimal)}" inputmode="decimal" autocomplete="off"></label>`).join('')}</div>
    <div role="status" id="hfSaveNote"></div>
    ${btn('saveFarm',tr('Save my Farm'),'primary')}
    ${window.HashFarmCard?btn('shareProfile',icon('upload')+' '+HashFarmCard.label(lang),'soft'):''}
    <a class="soft link" href="/${lang.toLowerCase()}/gomining-calculator/">${tr('Mining Calculator')} ${icon('arrow',15)}</a>`);
}
function saveProfile(shareOnly=false){
  const values=[0,1,2].map(i=>number($('hfValue'+i).value));
  const bad=values.findIndex((v,i)=>!valid(v)||(i===2?v<0||v>31:v<0.00001||v>1e9));
  if(bad!==-1){
    $('hfSaveNote').textContent=bad===2?tr('Discount')+' · 0–31 %':tr(bad?'Efficiency':'Hashrate')+' · '+qty(0.00001,5)+' – '+qty(1e9);
    $('hfValue'+bad).focus();return;
  }
  if(shareOnly){
    if(!hidden)HashFarmCard.open(lang,{th:values[0],w:values[1],discount:values[2],demo:headerFarm().tag==='Demo'&&values.every((n,i)=>n===headerFarm().values[i])})
    return
  }
  sessionProfile=values;
  let note=tr('Saved for this session only.');
  try{
    localStorage.setItem('hfDemo3',JSON.stringify(values));
    sessionProfile=null;
    note=tr('Farm saved on this device.');
  }catch{}
  try{sessionStorage.removeItem('hfHubFarm')}catch{}
  paintProfile();
  if(route()==='income')updateForecast();
  $('hfSaveNote').textContent=note;
}
function quoteInfo(i){
  const r=feed?.rates[i];
  if(!r&&i===2)return {value:'49',stamp:tr('Base'),flag:'*'};
  if(!r)return {value:feed?.running?'…':'–',stamp:feed?.running?L.loading:L.missing,flag:''};
  const old=Date.now()-r.at>900000;
  const flag=r.daily?tr('Daily price'):old?tr('Last price'):'';
  const date=new Date(r.at);
  const time=r.daily?date.toLocaleDateString(locale,{timeZone:'UTC'}):date.toLocaleString(locale);
  const stamp=[flag||(i===2?tr('Network estimate'):tr('Prices')),r.source,time].join(' · ');
  return {value:i<2&&unit!=='USD'?qty(r.value*factor,unit==='BTC'?10:5)+' '+unit:(i<2?'$':'')+qty(r.value,4),stamp,flag};
}
function paintQuotes(){
  const buttons=$('hubQuotes').children;
  priceNames.forEach((name,i)=>{
    const b=buttons?.[i];
    if(!b)return;
    const {value,stamp,flag}=quoteInfo(i);
    b.innerHTML='<small>'+name+(flag?' *':'')+'</small><b dir="ltr">'+value+'</b>';
    b.title=stamp;
    b.setAttribute('aria-label',name+' '+value+' · '+stamp);
  });
  const panel=$('quoteDetails');
  if(panel&&$('modal').open&&panel.dataset?.index!==undefined)quoteDetails(+panel.dataset.index);
}
function quoteDetails(i){
  const r=feed?.rates[i],{value,stamp}=quoteInfo(i);
  $('quoteDetails').innerHTML='<strong dir="ltr">'+value+'</strong><p>'+esc(stamp)+'</p>'+
    (r&&i===2?`<p>${tr('Difficulty')} · ${qty(r.difficulty/1e12,3)} T<br>${tr('Fees')} · Ø ${qty(r.average/1e8,8)} BTC · ${r.count} ${tr('blocks')}<br>${qty(r.raw,4)} → ${value} SAT/TH</p>`:'');
  $('refreshQuotes').disabled=!feed||feed.running;
  $('refreshQuotes').textContent=tr('Refresh')+(feed?.running?' …':'');
}
function quoteDialog(i){
  openModal(priceNames[i],`<div id="quoteDetails" data-index="${i}"></div><button id="refreshQuotes" class="soft" data-do="refreshQuotes"></button>`);
  quoteDetails(i);
}

function render(){
  paintProfile();
  const page=route();
  const fx=window.hfHubHeader?.fx,quotes=window.hfHubHeader?.values;
  factor=unit==='USD'?1:unit==='EUR'?fx||latest.EUR.v:1/(quotes?.[unit==='BTC'?0:1]||latest[unit].v);
  paintQuotes();
  const currencies={USD:'USD'};
  for(const k of ['EUR','BTC','GMT'])if(latest[k].v)currencies[k]=k;
  $('sections').innerHTML=Object.entries(tabs).map(([k,v])=>`<a href="#${k}" ${page===k?'aria-current="page"':''}>${icon(k)}${v}</a>`).join('');
  $('actions').innerHTML=btn('privacy',icon(hidden?'off':'eye',20),'plain',hidden?L.show:L.hide)+(
    `<label class="curr"><select aria-label="${tr('Display currency')}" id="currency">${options(currencies,unit)}</select>${icon('down',15)}</label>`);
  $('screen').innerHTML=`<div class="title"><h1>${page==='home'?tr('My Farm'):tabs[page]}</h1>
    ${btn('import',demo?'Demo':Object.keys(data).length+' CSV','badge')}<div class="spacer"></div>${importBtn()}</div>`+
    ({home:home,miners:miners,income:earnings,wallet:bankPage,lab:lab,data:explorer})[page]();
  $('footer').innerHTML=`<span>${icon('lock',14)} ${storageFailed?tabHint():L.local}</span>${btn('info',loading?L.loading:date?L.matrix+' · '+short(date):L.matrix+' · '+L.missing,'link')}`;
  if($('plot'))draw();
  if(page==='lab')calculate();
  if(page==='miners')listMiners();
  if(page==='data'&&source)listRecords();
}
function home(){
  const partial=P.valued.length<P.items.length;
  const waiting=matrixPending&&P.btc.length>0;
  const delta=P.matched.length?`<div class="delta"><b class="private ${color(P.diff)}">${sign(P.diff)}${money(P.diff)} ${P.cost>0?'('+sign(P.diff)+fmt(P.diff/P.cost*100,1)+' %)':''}</b><span>${'Δ '+L.cost}${P.matched.length<P.items.length?' · '+P.matched.length+' '+L.miners:''}</span></div>`:
    `<div class="delta">${btn('import',L.buy+' + '+L.upgrades+' '+icon('right',14),'link')}</div>`;
  return `<div class="grid dashboard">
  <article class="hero">
    <div class="row">${waiting?L.matrix+' · '+L.loading:partial?L.partial:L.estimated} ${info()}</div>
    <div class="amount private ${unit==='BTC'?'long':''}">${waiting?'…':money(P.total)}</div>
    ${waiting?'':P.items.length?delta:btn('import',L.importCSV+' · Current Miners','soft')}
    <div class="stats">
      ${metric(icon('speed')+tr('Hashrate'),qty(P.th)+' TH')}
      ${metric(icon('miners')+L.miners,P.items.length)}
      ${metric(icon('chip')+'AI · '+L.power,qty(P.tf)+' TF')}
    </div>
  </article>
  ${efficiency()}
  ${graph()}
  <article class="top"><div class="between"><h2>${L.best}</h2><a href="#miners" class="link">${L.allMiners} ${icon('right',16)}</a></div>
    <small>${L.value+" ↓"}</small>
    ${waiting?'<p>'+L.loading+'</p>':P.valued.length?[...P.valued].sort((a,b)=>b.ref-a.ref).slice(0,4).map(minerRow).join(''):empty(L.empty,'info',L.sources)}
  </article></div>
  ${warnings()}
  <div class="strip"><div><h2>${L.comparison}</h2><small>${L.matched+' · '+P.matched.length+' / '+P.items.length}</small></div>
    ${metric(L.buy+' + '+L.upgrades,money(P.cost))}${metric(L.value,money(P.diff+P.cost))}
    ${metric(L.difference,`<span class="${color(P.diff)}">${sign(P.diff)}${money(P.diff)}</span>`)}
    ${btn('info',icon('info'),'soft',L.sources)}</div>`;
}
function warnings(){
  const problems=[];
  const miss=P.items.length-P.valued.length;
  if(miss&&!matrixPending)problems.push(miss+' · '+L.value+' · '+L.missing);
  if(P.ai.length&&!(tf>0))problems.push(L.missing+' · USD/TF');
  if(P.btc.length+P.ai.length<P.items.length)problems.push(L.missing+' · TH / W/TH');
  if(notes.length)problems.push(L.notes);
  return problems.length?btn('info',esc(problems.join(' · '))+' '+icon('next'),'notice'):'';
}
function efficiency(){
  if(!P.th)return `<article class="eff"><h2>${tr('Efficiency')}</h2>${empty(L.importCSV+' · Current Miners (TH, W/TH)')}</article>`;
  let start=0,arcs='',legend='';
  groups.forEach((g,i)=>{
    const th=sum(P.btc.filter(m=>group(m.w)===i),m=>m.h);
    if(!th)return;
    const share=th/P.th*100, gap=share===100?0:Math.min(1.05,share*.25);
    arcs+=`<circle cx="60" cy="60" r="52" pathLength="100" stroke="${palette[i]}" stroke-dasharray="${share-gap} ${100-share+gap}" stroke-dashoffset="-${start+gap/2}"/>`;
    start+=share;
    legend+=btn('group-'+i,`<i style="background:${palette[i]}"></i>${g}<b class="private">${qty(share,1)} %</b>`,'legend');
  });
  return `<article class="eff"><div class="between"><h2>${tr('Efficiency')}</h2>${info()}</div>
    <div class="donut"><div class="ring"><svg viewBox="0 0 120 120" stroke-width="11" fill="none">${arcs}</svg>
      <div class="private"><strong>${fmt(P.w)}</strong><small>Ø W/TH</small></div></div><div>${legend}</div></div>
    <small class="center">${L.distribution}</small>
    ${!hidden&&window.HashFarmCard?btn('sharePortfolio',icon('upload')+' '+HashFarmCard.label(lang)+' · Portfolio','soft'):''}</article>`;
}
let photosEnabled=false;
function photoSetting(){
  if(demo||!P.items.length)return '';
  const count=P.items.filter(m=>m.image||m.thumbnail).length;
  if(!count)return `<p class="photo-hint"><a class="link" href="${toolsUrl()}" target="_blank" rel="noopener">${L.photoExport} ${icon('arrow',14)}</a></p>`;
  return `<label class="photo-option"><input type="checkbox" class="photo-check" ${photosEnabled?'checked':''}>
    <span>${L.photos} <small dir="ltr">${count} / ${P.items.length}</small></span></label>`;
}
function rig(m,large=false){
  if(!hidden && photosEnabled && (m.image||m.thumbnail)){
    const [main,backup]=large?[m.image,m.thumbnail]:[m.thumbnail,m.image];
    const fallback=main&&backup&&main!==backup?` data-backup="${esc(backup)}"`:'';
    return `<span aria-hidden="true" class="miner-photo rig${large?' photo-detail':''}">
      ${rigIcon(m)}<img width="96" height="96" alt="" referrerpolicy="no-referrer" loading="${large?'eager':'lazy'}" decoding="async"${fallback} src="${esc(main||backup)}"></span>`;
  }
  return rigIcon(m);
}
document.addEventListener('load',event=>{
  const img=event.target;
  if(img.parentElement?.classList.contains('miner-photo')) img.classList.add('ready');
},true);
document.addEventListener('error',event=>{
  const img=event.target;
  if(!img.parentElement?.classList.contains('miner-photo'))return;
  if(img.dataset.backup){
    const src=img.dataset.backup;
    delete img.dataset.backup;
    img.src=src;
  }else img.remove();
},true);
function rigIcon(m){
  const c=m.ai?'#fd85b9':palette[group(m.w)]||palette[0];
  return `<svg class="rig" viewBox="0 0 48 48" style="color:${c}" aria-hidden="true">
    <rect width="48" height="48" rx="11" fill="currentColor" opacity=".12"/>
    <path d="M5 16 24 8l19 7-20 9z" fill="currentColor"/>
    <path d="M5 16v16l18 8V24z" fill="currentColor" opacity=".53"/>
    <path d="M23 24v16l20-9V15z" fill="currentColor" opacity=".85"/>
    <path d="m8 21 12 5m-12-1 12 5m-12-1 12 5M12 16l13-5m-8 7 13-5m-8 7 13-5" stroke="#18162d" stroke-width="1.6"/>
    ${[29,37].map((x,i)=>`<g transform="translate(${x},${29-i*3.4}) skewY(-21)"><ellipse rx="3.6" ry="5.6" fill="#14142a"/><ellipse rx="2" ry="3" fill="none" stroke="currentColor"/></g>`).join('')}</svg>`;
}
function minerRow(m){
  return btn('miner-'+P.items.indexOf(m),`${rig(m)}<span class="name"><b>${esc(m.name)}</b><small class="private">${qty(m.h)} ${m.ai?'TF · AI': 'TH · '+qty(m.w)+' W/TH'}${route()==='miners'?' · #'+esc(m.id):''}</small></span>
    <span class="right private"><b>${money(m.ref)}</b>${route()==='miners'?`<small class="${color(m.diff)}">${sign(m.diff)}${money(m.diff)}</small>`:''}</span>${icon('next',16)}`,'miner');
}
let chart='income',points=[],capital=false;
function graph(){
  const costs=new Map();
  for(const m of P.matched){
    const entries=[[m.purchase.Date,m.buy],...m.ups.map(r=>[r.Date,upgrade(r)])];
    if(!entries.every(([d])=>iso(d)))continue;
    for(const [d,v] of entries){
      if(iso(d)&&valid(v))costs.set(d,(costs.get(d)||0)+v*factor);
    }
  }
  capital=!!costs.size&&(route()!=='income'||I.series.length>0)&&(chart==='cost'||!I.series.length);
  let balance=0;
  const series=capital?[...costs].sort(([a],[b])=>a.localeCompare(b)).map(([d,v])=>[d,balance+=v]):I.series;
  const last=series.at(-1)?.[0];
  const start=Date.parse(last)-(period-1)*86400000;
  points=period&&!capital?series.filter(([d])=>Date.parse(d)>=start):series;
  const total=capital?balance:sum(points,p=>p[1]);
  const switchable=costs.size&&I.series.length;
  const header=`<div class="between"><h2>${capital?L.invest:L.income}</h2>
    ${switchable?btn('chart',icon('lab',17)+(capital?' '+L.income:' '+L.cost),'link'):''}</div>`;
  if(!last&&route()==='home'&&P.valued.length){
    const map=new Map();
    for(const m of P.valued){
      const key=m.collection||(m.ai?'AI · '+L.miners : L.other);
      map.set(key,(map.get(key)||0)+m.ref);
    }
    const parts=[...map].sort((a,b)=>b[1]-a[1]);
    if(parts.length>5)parts.splice(4,Infinity,[L.other,sum(parts.slice(4),p=>p[1])]);
    return `<article class="chart"><div class="between"><h2>${L.collection}</h2>${info()}</div>
      ${parts.map(([k,v],i)=>`<div class="share"><div class="between"><span>${esc(k)}</span><b class="private">${money(v)}</b></div>
        <div class="track private"><div style="background:${palette[i]};width:${v/P.total*100}%"></div></div></div>`).join('')}
      <p>${L.value} ${btn('import',L.history,'link')}</p></article>`;
  }
  if(!last)return `<article class="chart">${header}${empty(L.importCSV+' · Income Summary / Income Detail')} </article>`;

  return `<article class="chart">${header}<div class="chartTools">
    <strong class="private">${capital?money(total/factor):fmt(total,0)+' <em>sat</em>'}</strong>
    ${capital?'':`<div class="segments" role="group" aria-label="${L.days}">${[7,30,90,0].map(n=>btn('period-'+n,n?daysFormat.format(n):L.all,n===period?'selected':'',n?new Intl.NumberFormat(locale,{style:'unit',unit:'day',unitDisplay:'long'}).format(n):L.all)).join('')}</div>`}
    </div><small>${capital?L.cumulative+' · '+L.matched:'Ø '+qty(total/points.length,0)+' sat / '+tr('Day')} · ${short(points[0][0])} – ${short(last)}</small>
    <div id="plot" tabindex="0" role="slider" aria-label="${L.chart}" aria-valuemin="1" aria-valuemax="${points.length}"></div>
  </article>`;
}
function draw(){
  if(!points.length)return;
  const el=$('plot'),width=el.clientWidth,height=el.clientHeight;
  const values=points.map(p=>p[1]),dates=points.map(p=>Date.parse(p[0]));
  const lo=Math.min(...values),hi=Math.max(...values),pad=(hi-lo||Math.abs(hi)||1)*.12;
  const low=Math.max(lo>=0?0:-Infinity,lo-pad), high=hi+pad;
  const left=width<420?45:59,right=width-12,bottom=height-30;
  const X=i=>dates.length===1?(right+left)/2:left+(dates[i]-dates[0])/(dates.at(-1)-dates[0])*(right-left);
  const Y=v=>bottom-(v-low)/(high-low)*(bottom-14);
  let path='',grid='',fill='',prev=0;
  for(let i=0;i<5;i++){
    const v=low+(high-low)*i/4,y=Y(v);
    const t=Math.abs(v)>=1000?qty(v/1000,1)+'k':qty(v,Math.abs(v)<1?5:1);
    grid+=`<path d="M${left} ${y}H${right}" stroke="#30313e" stroke-dasharray="3 4"/><text x="0" y="${y+4}">${t}</text>`;
  }
  const ticks=Math.min(width<420?4:6,dates.length);
  for(let j=0;j<ticks;j++){
    const i=Math.round((dates.length-1)*j/Math.max(1,ticks-1));
    grid+=`<text y="${height-4}" x="${X(i)}" text-anchor="${j===ticks-1?'end':j?'middle':'start'}">${short(points[i][0],axis).replace(/[\u200e\u200f]/g,'')}</text>`;
  }
  for(let i=0;i<points.length;i++){
    const x=X(i),y=Y(values[i]);
    if(i===0||(!capital&&dates[i]-dates[i-1]>86400000)){
      if(i)fill+=`V${bottom}H${X(prev)}Z`;
      path+=`M${x} ${y}`;fill+=`M${x} ${y}`;prev=i;
      if(!capital&&(i===dates.length-1||dates[i+1]-dates[i]>86400000))grid+=`<circle cx="${x}" cy="${y}" r="3" fill="#b494ff"/>`;
    }else{
      const dx=(x-X(i-1))*.36;
      const line=capital?`H${x}V${y}`:`C${X(i-1)+dx} ${Y(values[i-1])} ${x-dx} ${y} ${x} ${y}`;
      path+=line;fill+=line;
    }
  }
  fill+=`V${bottom}H${X(prev)}Z`;
  el.innerHTML=`<svg width="100%" height="100%"><defs><linearGradient id="fade" x2="0" y2="1">
    <stop stop-color="#9766ff" stop-opacity=".46"/><stop offset="1" stop-color="#9766ff" stop-opacity=".02"/></linearGradient></defs>
    ${grid}<path d="${fill}" fill="url(#fade)"/><path d="${path}" stroke="#ad8aff" stroke-width="2.7" fill="none" stroke-linejoin="round"/>
    <g id="cursor"><path d="M0 0V${bottom}" stroke="#ba9bff" stroke-dasharray="3 4" opacity=".5"/><g id="dot"><circle r="10" fill="#ab80ff" opacity=".22"/><circle r="4.7" fill="#a77aff" stroke="#f4edff" stroke-width="2"/></g></g></svg><div id="tooltip"></div>`;
  let pos=0;
  function show(i,tip=true){
    pos=i;
    $('cursor').setAttribute('transform','translate('+X(i)+',0)');
    $('dot').setAttribute('transform','translate(0,'+Y(values[i])+')');
    const text=short(points[i][0])+' · '+(capital?money(values[i]/factor):fmt(values[i],0)+' sat');
    el.setAttribute('aria-valuenow',i+1);el.setAttribute('aria-valuetext',text);
    $('tooltip').textContent=tip?text:'';
    $('tooltip').style.left=Math.min(width-105,Math.max(105,X(i)))+'px';
  }
  show(points.length-1,false);
  el.onpointermove=el.onpointerdown=e=>{
    const x=e.clientX-el.getBoundingClientRect().left;
    let i=0;while(i+1<points.length&&x>(X(i)+X(i+1))/2)i++;
    show(i);
  };
  el.onpointerleave=e=>{if(e.pointerType==='mouse')show(points.length-1,false)};
  el.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(Math.max(0,Math.min(points.length-1,pos+(e.key==='ArrowRight'?1:-1))))}
  };
}
let allWeeks=false;
function cycleButton(){
  return hidden?'':btn('myCycle',icon('upload')+' My Cycle · '+HashFarmCard.label(lang),'primary');
}
let selectedWeek='';
function warsPanel(){
  const {list,skipped,unmatched}=settlements(data.wars,data.tx,rates);
  const w=list.find(row=>row.end===selectedWeek)||list[0];
  const de=lang==='de',text=(a,b)=>de?a:b;
  const raw=btn('source-wars',L.raw+' '+icon('right',16),'link');
  if(!w)return `<article>${raw}${empty(L.empty)} · ${L.skipped} ${skipped}</article>`;
  const has=!!data.tx?.length;
  const total=sum(list,r=>r.reward);
  const detail=(label,key)=>pair(label+' · '+(w.counts[key]||0),sign(w[key])+qty(w[key],6)+' GMT',color(w[key]));
  const net=unit==='USD'?w.usd:unit==='EUR'?w.usd*w.eur:w.usd/(unit==='BTC'?w.usdBTC:w.usdGMT);
  const history=allWeeks?list:list.slice(0,8);
  const top=Math.max(...history.map(r=>r.reward),1e-12);
  return `<div class="grid">
  <article class="rp-log">
    <div class="between"><h2>Miner Wars</h2><select id="warsWeek" aria-label="${L.weeks}">${options(Object.fromEntries(list.map(r=>[r.end,short(r.start)+' – '+short(r.end)])),w.end)}</select></div>
    <div class="summary">
      ${metric('BTC · '+text('Wochenabrechnung','Weekly reward'),qty(w.reward*1e8,4)+' sat')}
      ${metric(L.protection,w.protected?text('Ja · ≥ 1 Block','Yes · ≥ 1 block'):text('Kein Marker','No flag'))}
    </div>
    ${pair(text('Abrechnung','Settlement'),short(w.date))}
    ${!has?empty(L.importCSV+' · '+L.tx):`
      ${pair('BTC · Wallet',qty(w.btc*1e8,4)+' sat')}
      ${detail('Personal Rewards','personal')}
      ${detail('Clan Owner','owner')}
      ${detail('Spells / Boosts','spells')}
      ${detail(text('Wartung','Maintenance'),'maintenance')}
      ${pair('GMT · '+L.total,sign(w.gmt)+qty(w.gmt,6)+' GMT',color(w.gmt))}
      ${w.ready?pair(text('Saldo zum Abrechnungskurs','Balance at settlement rates'),cash(net,unit),color(net)):
        '<p class="amber">'+(w.partial?text('Zeitraum unvollständig. Spielwoche und Auszahlungstag importieren.','Import the whole week and payout day.'):text('Buchungen prüfen · Saldo offen','Check transactions · balance pending'))+'</p>'}
      <small>${text('Zuordnung nach UTC-Datum. Fehlende Buchungen und spätere Korrekturen können den Saldo ändern.','Matched by UTC date. Missing entries and later adjustments may change the balance.')}</small>
      ${btn('source-tx',L.tx+' '+icon('right',16),'link')}`}
    <div class="between">${raw}${cycleButton()}</div>
    <small>My Cycle · ${L.warsNote}</small>
  </article>
  <article>
    <h2>${incomeLabels().history} · BTC</h2>
    ${pair(L.weeks,list.length)}${pair(L.total,fmt(total,8)+' BTC')}
    ${pair(L.weeks+' · 0 sat',list.filter(r=>!r.reward).length)}
    <div class="private">${history.map(r=>`<button class="pair" style="width:100%;border:0;border-radius:4px;position:relative;background:linear-gradient(to right,${r.end===w.end?'#70dfbf':'#ae90fb'} ${r.reward/top*100}%,transparent 0) bottom left/100% 3px no-repeat" data-do="pickWeek-${r.end}" aria-pressed="${r===w}"><span>${short(r.end)}${r.protected?' · RP':''}</span><b>${qty(r.reward*1e8,4)} sat</b></button>`).join('')}</div>
    ${list.length>8?btn('weeks',allWeeks?L.less:L.all+' · '+list.length+' '+L.weeks,'link'):''}
    ${skipped||unmatched?'<p>'+L.skipped+' · Miner Wars '+skipped+' · '+L.tx+' '+unmatched+'</p>':''}
  </article></div>`;
}
let incomeMode='',miningView='',historyDay='',log=new Map(),forecastFilter='all',edits={},method='gmt';
function resetIncome(){
  selectedWeek=incomeMode=miningView=historyDay='';
  forecastFilter='all';edits={};method='gmt';
}
function incomeLabels(){
  const [mining,history,tomorrow,earning,paused,saved,before,help,off,exported]=copy[lang].split('|');
  return {mining,history,tomorrow,earning,paused,saved,before,help,off,exported};
}
function incomeSwitch(cmd,keys,chosen){
  return `<div class="segments income-switch">${Object.entries(keys).map(([k,name])=>
    `<button data-do="${cmd}-${k}" aria-pressed="${chosen===k}" class="${chosen===k?'selected':''}">${name}</button>`).join('')}</div>`;
}
function earnings(){
  const t=incomeLabels();
  const mode=incomeMode||(data.wars?.length&&!I.series.length&&!log.size&&!P.btc.length?'wars':'mining');
  const top=incomeSwitch('incomeMode',{mining:t.mining,wars:'Miner Wars'},mode);
  if(mode==='wars')return top+(data.wars?.length?warsPanel():`<article>${demo?cycleButton():''}${empty(L.importCSV+' · Miner Wars')}</article>`);
  const view=miningView||(!P.btc.length&&(I.series.length||log.size)?'history':'tomorrow');
  return top+incomeSwitch('miningView',{history:t.history,tomorrow:t.tomorrow},view)+
    (view==='history'?miningHistory(t):tomorrowView(t));
}
function dailyProtection(t){
  const dates=[...log.keys()].sort().reverse();
  if(!dates.length)return `<article><h2>${L.protection}</h2>${empty(L.importCSV+' · Income Detail')}</article>`;
  if(!log.has(historyDay))historyDay=dates[0];
  const rows=[...log.get(historyDay).values()].sort((a,b)=>Number(b.paused)-Number(a.paused));
  const stopped=rows.filter(m=>m.paused===true).length;
  const known=rows.filter(m=>m.paused!==null).length;
  return `<article class="rp-log"><div class="between"><h2>${L.protection}</h2>
    <select aria-label="${t.exported}" id="rpDay">${options(Object.fromEntries(dates.map(d=>[d,short(d)])),historyDay)}</select></div>
    <p>${t.exported} · Income Detail · ${L.incomeNote}</p>
    ${known?pair(t.paused,stopped+' / '+known,'amber'):''}
    ${known<rows.length?pair(L.missing,rows.length-known):''}
    <div class="private rp-list">${rows.map(m=>`<div class="pair"><span>${esc(m.name)}<small>#${esc(m.id)}${m.h>0?' · '+qty(m.h)+' TH':''}${m.w>0?' · '+qty(m.w)+' W/TH':''}</small></span>
      <b>${qty(m.sat,4)} sat<small class="${m.paused?'amber':''}">${m.paused===null?L.missing:m.paused?t.paused:m.sat>0?t.earning:'–'}</small></b></div>`).join('')}</div>
    ${btn('source-detail',L.raw+' ↗','link')}</article>`;
}
function miningHistory(t){
  const ranked=[...I.byMiner].sort((a,b)=>b[1]-a[1]);
  return `<div class="grid">${graph()}
    <article><h2>${L.income+" · BTC"}</h2>${I.series.length?`
      ${pair(L.days,I.series.length)}
      ${pair(L.total,fmt(sum(I.series,p=>p[1])/1e8,8)+' BTC')}
      ${pair(L.last,fmt(I.series.at(-1)[1],0)+' sat')}
      <p>${label(I.main)} · ${L.incomeNote}</p>
      ${I.skipped?L.skipped+' · '+I.skipped:''}`:empty(L.missing+' · Income CSV')}</article>
    ${dailyProtection(t)}
    <article><h2>${L.perMiner}</h2>${ranked.length?`<p>${L.details+" · TOP 8"}</p>${ranked.slice(0,8).map(([id,v])=>pair('#'+esc(id),fmt(v,0)+' sat')).join('')}${btn('source-detail',L.details,'link')}`:empty(L.importCSV+' · Income Detail')}</article>
    </div>`;
}
function scenarioValues(){
  const q=feed?.rates;
  const header=window.hfHubHeader?.values;
  const base={btc:header?.[0]??q?.[0]?.value,gmt:header?.[1]??q?.[1]?.value,sat:header?.[2]??q?.[2]?.value??49,
    power:defaults.power,fee:defaults.fee,discount:method==='btc'?0:headerFarm().values[2]};
  return Object.fromEntries(Object.keys(base).map(k=>[k,edits[k]??String(base[k]??'').replace('.',decimal)]));
}
function tomorrowView(t){
  if(!P.btc.length)return `<article>${empty(L.importCSV+' · Current Miners (TH, W/TH)')}</article>`;
  if(hidden)return `<article>${empty(L.show,'privacy',L.show)}</article>`;
  const values=scenarioValues();
  const labels={...fields,gmt:'GMT · USD'};
  const input=k=>`<label>${labels[k]}<input id="rp-${k}" value="${esc(values[k])}" inputmode="decimal" autocomplete="off" placeholder="${L.missing}"></label>`;
  const date=short(day(Date.now()+86400000));
  return `<div class="grid rp-grid">
    <article class="rp-form"><div class="between"><h2>${tr('Simulation')}</h2>${btn('rpReset',tr('Reset calculator'),'link')}</div>
      <small>${date} · UTC · Current Miners</small>
      <div class="inputs">${['btc','sat','discount'].map(input).join('')}${method==='btc'?'':input('gmt')}</div>
      <label>${tr('Pay maintenance in')}<select id="rpMethod">${options({gmt:'GMT · '+L.protection,btc:'BTC · '+L.protection,unprotected:'GMT · '+t.off},method)}</select></label>
      <details><summary>${tr('Electricity')} &amp; ${tr('Service')}</summary><div class="inputs">${input('power')}${input('fee')}</div></details>
      <small>${t.help} ${L.risk}</small>
    </article>
    <div id="rpResult" aria-live="polite">${tomorrowResult(t)}</div>
  </div>
  <article class="rp-inventory"><div class="between"><h2>${L.perMiner}</h2>
    <select id="rpFilter" aria-label="${L.protection}">${options({all:L.all,paused:L.protection,active:method==='unprotected'?tr('BTC received'):t.earning},forecastFilter)}</select></div>
    <div id="rpRows">${tomorrowRows(t)}</div></article>`;
}
function estimate(){
  const p={method,...Object.fromEntries(Object.entries(scenarioValues()).map(([k,v])=>[k,number(v)]))};
  return {p,r:forecast(P.btc,p)};
}
function tomorrowResult(t){
  const {p,r}=estimate();
  if(!r&&feed?.running&&(!p.btc||!p.sat)&&!('btc' in edits||'sat' in edits))return `<article class="rp-summary">${L.loading}</article>`;
  if(!r)return `<article class="rp-summary"><p class="amber">${L.positive} ${tr('Discount')} · 0–31 %</p></article>`;
  const skipped=P.items.length-r.rows.length;
  const share=r.activeTH/P.th*100;
  const gmt=method!=='btc';
  const display=unit==='BTC'?cash(r.net/p.btc,'BTC'):
    unit==='GMT'&&p.gmt>0?cash(r.net/p.gmt,'GMT'):money(r.net);
  const caption=unit==='USD'?'':usd(r.net)+' · ';
  const meterLabel=method==='unprotected'?tr('BTC received'):t.earning;
  const cost=gmt?(r.fee===0?'0 GMT':p.gmt>0?qty(r.fee/p.gmt,5)+' GMT':'GMT · '+L.missing)+' · '+usd(r.fee):qty(r.fee*1e8/p.btc,2)+' sat';
  return `<article class="rp-summary">
    <small>${tr('Net profit')} · ${t.tomorrow} · ${caption}${unit}</small>
    <div class="big ${color(r.net)}">${display}</div>
    <div class="rp-split"><div><small>${meterLabel} · ${r.active}</small><b>${qty(r.activeTH)} TH</b></div>
    <div><small>${t.paused} · ${r.stopped}</small><b class="amber">${qty(r.stoppedTH)} TH</b></div></div>
    <div class="rp-track"><i style="width:${share}%"></i></div>
    ${pair(tr('Gross rewards'),usd(r.gross))}
    ${pair(tr('Maintenance'),cost)}
    ${pair(tr('BTC received'),qty(r.paidSat,2)+' sat','green')}
    ${r.stopped?pair(t.saved,usd(r.avoided),'amber'):''}
    ${method==='unprotected'?'':`<small>${L.protection} · ${tr('Gross rewards')} ≤ ${tr('Maintenance')} → 0 sat · 0 ${gmt?'GMT':'BTC'}</small>`}
    <small>${tr(gmt?'Maintenance paid separately in GOMINING (GMT). Net profit already includes this cost.':'Maintenance already deducted from BTC received.')}</small>
    ${skipped?`<p>${L.skipped} · ${skipped} (AI / TH / W/TH)</p>`:''}</article>`;
}
function tomorrowRows(t){
  const {r}=estimate();
  if(!r)return L.missing;
  return r.rows.filter(x=>forecastFilter==='all'||x.paused===(forecastFilter==='paused')).map(x=>{
    const m=x.miner;
    return `<details class="rp-miner"><summary>${rig(m)}<span>${esc(m.name)}<small>#${esc(m.id)} · ${qty(m.h)} TH · ${qty(m.w)} W/TH</small></span>
      <span class="right"><b class="${x.paused?'amber':color(x.net)}">${x.paused?L.protection:fmt(x.net,4)+' $'}</b><small>${qty(x.paidSat,2)} sat</small></span>${icon('down',15)}</summary>
      ${pair(L.breakEven+' · BTC',usd(x.be))}
      ${pair(tr('Gross rewards')+(x.paused?' · '+t.before:''),fmt(x.nominalGross,5)+' $')}
      ${pair(tr('Maintenance')+(x.paused?' · '+t.before:''),fmt(x.nominalFee,5)+' $')}
      ${x.paused?pair(tr('Maintenance'),'0 $'):''}
      ${pair(tr('Net profit'),fmt(x.net,5)+' $')}</details>`;
  }).join('')||`<p>${L.noResults}</p>`;
}
function updateForecast(){
  if(hidden||!$('rp-btc')||!$('rpResult')||!$('rpRows'))return;
  const values=scenarioValues();
  for(const [k,v] of Object.entries(values)){
    const el=$('rp-'+k);
    if(el&&document.activeElement!==el&&!(k in edits))el.value=v;
  }
  $('rpResult').innerHTML=tomorrowResult(incomeLabels());
  $('rpRows').innerHTML=tomorrowRows(incomeLabels());
}
function miners(){
  return `<article><div class="between"><h2>${L.miners+" ·"} ${P.items.length}</h2>${btn('report',icon('download')+' '+L.report,'link')}</div>
    <div class="tools"><label>${icon('search')}<input type="search" id="search" aria-label="${L.search}" placeholder="${L.search}" value="${esc(search)}"></label>
    <select aria-label="${L.power}" id="filter">${options({all:L.allMiners,btc:'BTC · '+L.miners,ai:'AI · '+L.miners,...Object.fromEntries(groups.map((g,i)=>[i,g+'/TH']))},filter)}</select>
    <select aria-label="${L.sort}" id="sort">${options({ref:L.value+' ↓',h:L.power+' ↓',w:'W/TH ↓',diff:L.difference+' ↓',cost:L.cost+' ↓'},sort)}</select></div>
    ${photoSetting()}
    <small>${L.value+' · Δ ('+L.buy+' + '+L.upgrades+')'}</small>
    <div id="list"></div></article>${warnings()}`;
}
function listMiners(){
  const list=P.items.filter(m=>(filter==='all'||(filter==='ai'?m.ai:filter==='btc'?!m.ai:!m.ai&&String(group(m.w))===filter))&&
      [m.id,m.name,m.collection].join(' ').toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>(valid(b[sort])?b[sort]:-Infinity)-(valid(a[sort])?a[sort]:-Infinity));
  $('list').innerHTML=list.length?list.map(minerRow).join(''):empty(L.noResults,P.items.length?'resetFilter':'import',P.items.length?L.clear:L.importCSV);
}
function detail(m){
  openModal(L.miners+' #'+esc(m.id),`<div class="row">${rig(m,true)}<h2>${esc(m.name)}</h2></div>
    ${pair(L.power,qty(m.h)+(m.ai?' TF':' TH'))}
    ${m.ai?'':pair(tr('Efficiency'),qty(m.w)+' W/TH')}
    ${pair(L.value,money(m.ref))}
    ${pair(L.buy+' · '+esc(short(m.purchase?.Date)),money(m.buy))}
    ${pair(L.upgrades+' · '+m.ups.length,money(m.up))}
    ${pair(L.difference,money(m.diff),color(m.diff))}
    ${pair(L.perMiner,fmt(I.byMiner.get(m.id),0)+' sat')}
    <p>${m.ambiguous?L.ambiguous:L.basis}</p>
    ${m.ai?btn('info',L.price+' · USD/TF','soft'):btn('simulate-'+P.items.indexOf(m),L.sale+' '+icon('right'),'primary')}`);
}
function report(){
  const rows=[['ID','Miner','TH','W/TH','TF',L.buy+' USD',L.upgrades+' USD',L.value+' USD',L.difference+' USD',L.matrix,'USD/TF',L.data],
    ...P.items.map(m=>[m.id,m.name,m.ai?'':m.h,m.w,m.ai?m.h:'',m.buy,m.up,m.ref,m.diff,date,tf,demo?'Demo':'CSV'])];
  const cell=v=>'"'+(typeof v==='number'?(valid(v)?String(+v.toFixed(8)).replace('.',decimal):''):String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""'))+'"';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='HashFarm-'+(demo?'Demo-':'')+day(Date.now())+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
const defaults={btc:90000,sat:49,power:0.05,fee:0.0089,discount:6,sale:0,commission:5};
let sim={...defaults},selection='';
const field=k=>`<label>${fields[k]}<input id="p-${k}" inputmode="decimal" value="${esc(String(sim[k]).replace(/[.,]/,decimal))}"></label>`;
function lab(){
  if(!P.th)return `<article>${empty(L.importCSV+' · Current Miners (TH, W/TH)')}</article>`;
  return `<div class="grid">
    <article><div class="between"><h2>${'Solo · BTC'}</h2>${btn('defaults',tr('Reset calculator'),'link')}</div>
      <p>${L.scenario}</p>
      ${latest.BTC.v?btn('useBtc',tr('Daily price')+' BTC · '+short(latest.BTC.d)+' · '+L.apply+' · '+usd(latest.BTC.v),'link'):''}
      <div class="inputs">${Object.keys(fields).slice(0,5).map(field).join('')}</div>
      <h3>${L.sale}</h3>
      <select id="saleMiner" aria-label="${L.choose}">${options({'':L.noSale,...Object.fromEntries(P.btc.map(m=>['id'+m.id,m.name+' #'+m.id+' · '+qty(m.h)+' TH']))},selection)}</select>
      ${selection?`<div class="inputs">${field('sale')}${field('commission')}</div>`:''}
      <p>${L.vip}</p>
    </article>
    <article id="result" aria-live="polite"></article>
  </div>`;
}
function calculate(){
  const p=Object.fromEntries(Object.keys(fields).map(k=>[k,number(sim[k])]));
  const m=P.btc.find(m=>'id'+m.id===selection);
  if(Object.keys(p).some(k=>(m||!['sale','commission'].includes(k))&&!(p[k]>=0))||!p.btc||!p.sat||p.discount>100||p.commission>100){
    $('result').textContent=L.positive;return;
  }
  const base=model(P.th,P.w,p);
  const h=P.th-(m?.h||0),w=h>1e-8?(P.watts-(m?m.h*m.w:0))/h:0;
  const r=model(h,w,p),proceeds=p.sale*(1-p.commission/100);
  $('result').innerHTML=`<h2>${m?L.after:tr('Simulation')}</h2>
    <div class="big private ${color(r.net)}">${usd(r.net)} <em>${'/ '+tr('Day')}</em></div>
    ${pair(L.power,qty(h)+' TH')+pair(tr('Efficiency'),h>1e-8?fmt(w)+' W/TH':'–')}
    ${pair(tr('Gross rewards')+' / '+tr('Day'),qty(r.sat,0)+' sat · '+usd(r.gross))}
    ${pair(tr('Electricity')+' / '+tr('Day'),usd(r.energy))+pair(tr('Service')+' / '+tr('Day'),usd(r.service))}
    ${pair(tr('Net profit')+' · 30 × '+tr('Day'),usd(r.net*30))+pair(L.breakEven+' / BTC',valid(r.be)?usd(r.be):'–')}
    ${m?`<h3>${L.sale}</h3>
      ${pair(L.before,fmt(P.w)+' W/TH · '+usd(base.net)+'/'+tr('Day'))}
      ${pair(L.difference+' / '+tr('Day'),sign(r.net-base.net)+fmt(r.net-base.net,4)+' $',color(r.net-base.net))}
      ${pair(L.proceeds,usd(proceeds))}
      ${pair(L.proceeds+' − '+L.cost,valid(m.cost)?usd(proceeds-m.cost):'–')}`:''}
    <p>${L.risk}</p>`;
}
function explorer(){
  return `<article><div class="between"><h2>${L.exports}</h2>${btn('import',L.manage,'link')}</div>
    <p>${demo?'Demo · '+L.replace:L.local+' · '+tabHint()}</p>
    ${source?`<div class="tools"><select id="source" aria-label="${L.source}">${options(Object.fromEntries(Object.keys(data).map(k=>[k,label(k)+' ('+data[k].length+')'])),source)}</select>
      <label>${icon('search')}<input type="search" id="query" aria-label="${L.query}" placeholder="${L.query}" value="${esc(query)}"></label></div>
      <div id="records"></div>`:empty(L.pick)}
    </article>`;
}
function listRecords(){
  const rows=query?data[source].filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(query.toLowerCase()))):data[source];
  const cols=Object.keys(rows[0]||{});
  const config={tx:['Amount','Currency'],ref:['Betrag (GMT/USDT)','Währung'],sales:['You Get','Currency'],buys:['Price','Currency'],payments:['Betrag mit Vorzeichen','Asset'],assets:['Guthaben','Asset']}[source];
  const totals=new Map();
  let excluded=0;
  if(config)for(const r of rows){
    const value=number(r[config[0]]),asset=r[config[1]];
    if(!asset||!valid(value)||('Status' in r&&!success(r))){excluded++;continue}
    totals.set(asset,(totals.get(asset)||0)+value);
  }
  const sales=source==='sales'?rows.filter(success).map(r=>convert(r,'You Get')).filter(valid):[];
  $('records').innerHTML=`<div class="summary private">${[...totals].map(([k,v])=>metric(L.total+' · '+esc(k),qty(v,8))).join('')}
    ${sales.length?metric(L.proceeds+' · '+L.sales+' ('+sales.length+')',usd(sum(sales))):''}</div>
    <small>${rowCount(rows.length)} ${config?'· '+excluded+' · '+L.ignored:''} · ${L.scroll}</small>
    <div class="scroll private"><table><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${rows.slice(0,limit).map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${rows.length>limit?btn('more',L.more,'soft'):''}`;
}
function openModal(title,body){
  $('modal').innerHTML=`<div class="between"><h2 id="modalTitle">${title}</h2>${btn('close',icon('x'),'soft',tr('Close'))}</div>${body}`;
  $('modal').showModal();$('modal').scrollTop=0;
}
function sources(){
  const ok=P.matched.length;
  const statuses=['buys','ups','sales','wars'].filter(k=>data[k]).map(k=>{
    const missed=data[k].filter(r=>!(k==='wars'?warsIncluded(r):success(r))).length;
    return missed?label(k)+' · '+L.skipped+' ('+missed+') · Status':'';
  }).filter(Boolean);
  openModal(L.sources,`<p>${demo?'Demo · ':''}${L.value+' · '+P.valued.length+' / '+P.items.length+'. '+L.estimate}</p>
    <label>${'AI · '+L.price+' · USD/TF'}<input id="tf" inputmode="decimal" value="${tf?String(tf).replace('.',decimal):''}" placeholder="${L.price}"></label>
    ${btn('tf',L.apply,'primary')}
    <h3>${tr('Prices')}</h3>
    ${pair(L.matrix,date?short(date):L.missing)}
    ${Object.entries(latest).map(([k,r])=>pair(k+' · '+short(r.d),r.v?qty(r.v,6)+(k==='EUR'?' €/USD':' $'):L.missing)).join('')}
    <p>${L.valuation}</p>
    <p>${L.matched} · ${ok}. ${L.basis} 1 USDT ≈ 1 USDC ≈ 1 USD. ${L.rates}</p>
    <p>${L.caveat}</p>
    ${[...notes.map(showNote),...statuses].map(n=>`<p class="amber">${esc(n)}</p>`).join('')}
    <a class="link" href="/priceMatrix.js">${L.matrix} ${icon('arrow',15)}</a>`);
}
function uploader(){
  openModal(L.importCSV,`<p>${L.intro}</p>
    <a class="link" href="${toolsUrl()}" target="_blank" rel="noopener">${L.guide} ${icon('arrow',15)}</a>
    <div id="drop">${icon('upload',27)}${btn('pick',L.pick,'primary')}<small>${L.drop}</small></div>
    ${photoSetting()}
    <p id="status" role="status">${demo?L.replace:L.new} ${tabHint()}</p>
    ${btn('info',L.sources,'link')}
    <h3>${demo?L.supported:L.overview}</h3>
    ${Object.keys(schemas).map(k=>`<div class="pair"><span>${label(k)}</span>${!demo&&data[k]?btn('remove-'+k,rowCount(data[k].length)+' '+icon('x',15),'link',L.remove+' · '+label(k)):'<small>–</small>'}</div>`).join('')}
    ${demo?'':btn('clear',L.delete,'soft')+' '+btn('demo',L.demo,'soft')}`);
}
// Keep CSV rows in this tab only. Store each table's column names just once.
const hubKey='hfHubTables1', farmKey='hfHubFarm';
let storageFailed=false, snapshot=null;
function remember(syncFarm=false){
  let synced=false;
  try{
    if(demo||!Object.keys(data).length){
      snapshot=null;sessionStorage.removeItem(hubKey);
      sessionStorage.removeItem(farmKey);
    }else{
      const tables={};
      for(const [k,rows] of Object.entries(data)){
        const fields=Object.keys(rows[0]||{});
        tables[k]=[fields,rows.map(r=>fields.map(f=>r[f]))];
      }
      const raw=JSON.stringify({tables,notes,tf,hidden,photosEnabled,bankUnits:bank.units,bankTab:bank.tab});
      sessionStorage.setItem(hubKey,raw);
      snapshot=raw;
      if(syncFarm){
        const p=portfolio(data,tf);
        const complete=p.btc.length>0&&p.items.every(m=>m.ai||m.h>0&&m.w>0);
        if(complete&&[p.th,p.w].every(valid)){
          sessionStorage.setItem(farmKey,JSON.stringify([+p.th.toFixed(8),+p.w.toFixed(8)]));
          synced=true;
        }else sessionStorage.removeItem(farmKey);
      }
    }
    storageFailed=false;
    return synced;
  }catch{
    // Do not silently restore a previous account or partial import after quota errors.
    storageFailed=true;
    try{sessionStorage.removeItem(hubKey);sessionStorage.removeItem(farmKey)}catch{}
  }
}
function restoreImports(){
  try{
    const raw=sessionStorage.getItem(hubKey);
    if(!raw)return;
    const state=JSON.parse(raw), restored={};
    for(const [k,[fields,rows]] of Object.entries(state.tables)){
      if(!Object.hasOwn(schemas,k)||!Array.isArray(fields)||!Array.isArray(rows))throw Error();
      restored[k]=rows.map(values=>{
        if(!Array.isArray(values)||values.length!==fields.length||!values.every(v=>typeof v==='string'))throw Error();
        const r=Object.create(null);
        fields.forEach((f,i)=>{r[f]=values[i]});
        return r;
      });
    }
    if(!Object.keys(restored).length)return;
    bank.units=state.bankUnits||{};
    bank.tab=state.bankTab==='wallet'?'wallet':'cards';
    snapshot=raw;data=restored;demo=false;tf=valid(state.tf)?state.tf:0;
    notes=Array.isArray(state.notes)?state.notes:[];
    hidden=state.hidden===true;photosEnabled=state.photosEnabled===true;
    document.body.classList.toggle('hidden',hidden);
  }catch{
    storageFailed=true;
    try{sessionStorage.removeItem(hubKey);sessionStorage.removeItem(farmKey)}catch{}
  }
}
const tabHint=()=>storageFailed?'⚠ '+L.noStore:L.reload;

let busy=false;
async function loadFiles(files){
  if(!files.length||busy)return;
  busy=true;
  const current=$('status');
  current.textContent=L.loading;
  try{
    const next=await ingest(files,demo?{}:data,{...L,label});
    if(demo){tf=0;sim={...defaults};selection=''}
    
    const hasBank=Object.keys(next.counts).some(k=>['wallet','payments','assets','cards'].includes(k));
    demo=false; data=next.data; resetBank(Object.keys(next.counts)); notes=next.notes;
    search=query='';filter='all';source=Object.keys(next.counts)[0];limit=40;chart='income';
    if(next.counts.farm!==undefined)selection='';
    allWeeks=false;
    if(['farm','detail','daily','wars'].some(k=>k in next.counts))resetIncome();
    const synced=remember(['farm','ai','buys'].some(k=>Object.hasOwn(next.counts,k)));
    refresh();
    openModal(L.done,`<p>${L.local} · ${tabHint()}</p>
      ${Object.entries(next.counts).map(([k,n])=>pair(label(k),rowCount(n))).join('')}
      ${synced?pair(tr('My Farm'),qty(P.th)+' TH · '+qty(P.w)+' W/TH','green'):''}
      ${next.counts.farm!==undefined||next.counts.ai!==undefined?photoSetting():''}
      ${notes.map(n=>`<p class="amber">${esc(showNote(n))}</p>`).join('')}
      ${hasBank?btn('bankOpen',L.cards+' · '+L.wallet+' →','primary'):''}
      ${warnings()}
      ${next.counts.farm&&P.btc.length?btn('miningIncome-tomorrow',incomeLabels().tomorrow+' →','primary'):''}
      ${next.counts.daily||next.counts.detail?btn('miningIncome-history',incomeLabels().mining+' →','primary'):''}
      ${next.counts.wars!==undefined?btn('wars','Miner Wars →','primary'):''}
      ${P.items.length||next.counts.wars===undefined?btn('show',P.items.length?tr('My Farm')+' →':I.series.length?L.income+' →':L.data+' →','primary'):''}`);
  }catch(e){current.textContent=L.aborted+' '+e.message;current.className='red'}
  finally{busy=false}
}
function go(k){
  $('modal').close();
  if(route()===k){render();window.scrollTo(0,0)}else location.hash=k;
}
document.addEventListener('click',e=>{
  const action=e.target.closest('[data-do]')?.dataset.do;
  if(!action||busy)return;
  const [cmd,arg]=action.split('-');
  switch(cmd){
    case 'quote':quoteDialog(+arg);break;
    case 'refreshQuotes':feed?.refresh();break;
    case 'farmProfile':if(hidden)openModal(tr('My Farm'),btn('revealFarm',L.show,'primary'));else farmEditor();break;
    case 'revealFarm':hidden=false;window.dispatchEvent(new Event('hf:privacy'));document.body.classList.toggle('hidden',false);if(!demo)remember();render();farmEditor();break;
    case 'saveFarm':saveProfile();break;
    case 'shareProfile':saveProfile(true);break;
    case 'sharePortfolio':{
      if(hidden||!(P.th>0))break;
      const shares=groups.map((_,i)=>100*sum(P.btc.filter(m=>group(m.w)===i),m=>m.h)/P.th);
      HashFarmCard.open(lang,{w:P.w,th:P.th,shares,count:P.btc.length,discount:headerFarm().values[2],demo,partial:P.items.some(m=>!m.ai&&!(m.h>0&&m.w>0))});
      break;
    }
    case 'privacy':hidden=!hidden;window.dispatchEvent(new Event('hf:privacy'));if(!demo)remember();document.body.classList.toggle('hidden',hidden);render();break;
    case 'info':sources();break;
    case 'import':uploader();break;
    case 'pick':$('files').click();break;
    case 'close':$('modal').close();break;
    case 'tf':{
      const v=number($('tf').value||0);
      if(!(v>=0)){$('tf').setCustomValidity(L.price+' ≥ 0');$('tf').reportValidity();return}
      tf=v;if(!demo)remember();$('modal').close();refresh();break;
    }
    case 'period':period=+arg;render();break;
    case 'chart':chart=capital?'income':'cost';render();break;
    case 'wars':incomeMode='wars';go('income');break;
    case 'incomeMode':incomeMode=arg;render();break;
    case 'miningView':miningView=arg;chart='income';render();break;
    case 'rpReset':edits={};method='gmt';forecastFilter='all';render();break;
    case 'miningIncome':incomeMode='mining';miningView=arg;chart='income';go('income');break;
    case 'myCycle':
      if(!hidden)openCycle({weeks:demo?demoWeeks:cycles(data.wars),lang,locale,L,tr,demo});
      break;
    case 'pickWeek':selectedWeek=action.slice(9);render();$('warsWeek')?.scrollIntoView({block:'center'});break;
    case 'weeks':allWeeks=!allWeeks;render();if(!allWeeks)window.scrollTo(0,0);break;
    case 'group':filter=arg;search='';go('miners');break;
    case 'resetFilter':filter='all';search='';render();break;
    case 'bankOpen':go('wallet');break;
    case 'account':bank.tab=arg;if(!demo&&!storageFailed)remember();render();break;
    case 'bankMore':bank.limit+=24;render();break;
    case 'source':source=arg;query='';limit=40;go('data');break;
    case 'miner':detail(P.items[+arg]);break;
    case 'simulate':selection='id'+P.items[+arg].id;sim.sale=0;go('lab');break;
    case 'useBtc':sim.btc=+latest.BTC.v.toFixed(2);render();break;
    case 'defaults':sim={...defaults};selection='';render();break;
    case 'report':report();break;
    case 'more':limit+=40;listRecords();break;
    case 'remove':if(['farm','detail','daily','wars'].includes(arg))resetIncome();delete data[arg];resetBank([arg]);selection='';remember(['farm','ai','buys'].includes(arg));refresh();uploader();break;
    case 'show':go(P.items.length?'home':I.series.length?'income':'data');break;
    case 'clear':case 'demo':
      if(Object.keys(data).length&&!confirm(L.confirm))break;
      photosEnabled=false;
      resetIncome();resetBank(['wallet','cards']);bank.units={};demo=cmd==='demo';data=demo?example():{};tf=demo?20:0;notes=[];remember();
      search=query=selection='';filter='all';sim={...defaults};refresh();go(demo?'home':'data');break;
  }
});
$('files').onchange=e=>{const files=Array.from(e.target.files);e.target.value='';loadFiles(files)};
$('modal').ondragover=e=>e.preventDefault();
$('modal').ondrop=e=>{e.preventDefault();if($('drop'))loadFiles([...e.dataTransfer.files])};
document.addEventListener('input',e=>{
  const {id,value}=e.target;
  if(/^rp-(btc|sat|discount|power|fee|gmt)$/.test(id)){
    edits[id.slice(3)]=value;updateForecast();return;
  }
  if(id==='search'){search=value;listMiners()}
  if(id==='query'){query=value;limit=40;listRecords()}
  if(id.startsWith('p-')){sim[id.slice(2)]=value;calculate()}
  if(id==='tf')e.target.setCustomValidity('');
});
document.addEventListener('change',e=>{
  const {id,value}=e.target;
  if(e.target.classList.contains('photo-check')){
    photosEnabled=e.target.checked;if(!demo)remember();
    render();
    return;
  }
  if(id==='bankMonth'||id==='bankCard'){
    bank[id==='bankMonth'?'month':'card']=value;bank.limit=12;render();return;
  }
  if(/^walletUnit\d+$/.test(id)){
    bank.units['id:'+data.wallet[Number(id.slice(10))]['Wallet ID']]=value;remember();render();$(id)?.focus({preventScroll:true});return;
  }
  if(id==='warsWeek'){selectedWeek=value;render();return}
  if(id==='rpDay'){historyDay=value;render();return}
  if(id==='rpFilter'){forecastFilter=value;$('rpRows').innerHTML=tomorrowRows(incomeLabels());return}
  if(id==='rpMethod'){
    if((value==='btc')!==(method==='btc'))delete edits.discount;
    method=value;forecastFilter='all';render();return;
  }
  if(id==='currency'){unit=value;try{localStorage.setItem('hfCurrency',unit)}catch{}render()}
  if(id==='source'){source=value;query='';limit=40;render()}
  if(id==='sort'){sort=value;listMiners()}
  if(id==='filter'){filter=value;listMiners()}
  if(id==='saleMiner'){selection=value;sim.sale=0;render()}
});
restoreImports();
// Back/forward cache may hold an older copy after another Hub visit in this tab.
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  paintProfile();paintQuotes();if(route()==='income')render();
  if(storageFailed)return;
  try{
    if(sessionStorage.getItem(hubKey)!==snapshot)location.reload();
  }catch{}
});
window.addEventListener('storage',e=>{if(!e.key||e.key==='hfDemo3'){paintProfile();if(route()==='income')updateForecast()}});
window.onhashchange=()=>{$('modal').close();render();window.scrollTo(0,0)};
window.onresize=()=>{if($('plot'))draw()};
refresh();
feed?.start();
if(location.hash==='#import'){
  history.replaceState(null,'','#data');
  render();
  uploader();
}
loadMatrix().catch(()=>{}).finally(()=>{matrixPending=false; refresh()});
Promise.allSettled([loadRates('BTC'),loadRates('GMT')]).then(()=>{loading=false;
  try{
    const saved=localStorage.getItem('hfCurrency');
    if(['BTC','GMT','EUR'].includes(saved)&&rates[saved].size)unit=saved;
  }catch{}
  refresh()});

// Keep historical rates for actual transactions. Only forecasts use the simulated market.
window.hfHubHeader={
  feed,private:()=>hidden,
  privacy(on){
    if(hidden===on)return;
    hidden=on;document.body.classList.toggle('hidden',on);if(!demo)remember();render();
  },
  saved(){sessionProfile=null;paintProfile();if(route()==='income')updateForecast()},
  sync(next,values,fx){
    this.values=values;this.fx=fx;
    const value=next==='EUR'?fx:values[next==='BTC'?0:1];
    if(next==='USD'||value||latest[next]?.v){
      const changed=unit!==next||next!=='USD'&&value&&factor!==(next==='EUR'?value:1/value);
      unit=next;if(changed)render();
    }
    if(route()==='income')updateForecast();
  }
};
import('/scripts/site-header.js?v=2');
