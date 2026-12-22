import {label,schemas,valid,number,sum,day,success,rates,date,loadMatrix,loadRates,ingest,portfolio,income,model,example,convert,upgrade,iso,warsHistory,warsIncluded} from './data.js?v=b810c90a';

const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';');
const paths={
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
const tabs={home:'Übersicht',miners:'Miner',income:'Erträge',lab:'Simulator',data:'Daten'};
const palette=['#a487ff','#5de4c0','#6fa8ff','#ffb56a','#f785a5'];
const groups=['≤ 12 W','12–15 W','15–18 W','18–20 W','> 20 W'];
const group=w=>[12,15,18,20,Infinity].findIndex(x=>w<=x);
const fmt=(v,n=2,min=n)=>valid(v)?v.toLocaleString('de-DE',{minimumFractionDigits:min,maximumFractionDigits:n}):'–';
const qty=(v,n=2)=>fmt(v,n,0);
const short=d=>d?d.slice(0,10).split('-').reverse().join('.'):'–';
const sign=v=>v>0?'+':'';
const color=v=>v<0?'red':v>0?'green':'';
const metric=(name,v,sub='')=>`<div><small>${name}</small><strong class="private">${v}</strong>${sub?`<small>${sub}</small>`:''}</div>`;
const pair=(a,b,cls='')=>`<div class="pair"><span>${a}</span><b class="private ${cls}">${b}</b></div>`;
const btn=(action,body,cls='',title='')=>`<button data-do="${action}" class="${cls}" ${title?`aria-label="${title}" title="${title}"`:''}>${body}</button>`;
const info=()=>btn('info',icon('info',15),'plain','Bewertung und Datenquellen');
const importBtn=()=>btn('import',icon('upload')+'CSV importieren','primary');
const options=(obj,selected)=>Object.entries(obj).map(([v,s])=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(s)}</option>`).join('');
const empty=(msg,action='import',title='CSV auswählen')=>`<div class="empty"><p>${msg}</p>${btn(action,title,'soft')}</div>`;
let matrixPending=true;
const rowCount=n=>qty(n,0)+(n===1?' Zeile':' Zeilen');
let demo=true,data=example(),tf=20,P,I,unit='USD',factor=1,period=30,hidden=false;
let filter='all',sort='ref',search='',source='farm',query='',limit=40,notes=[],loading=true;
const latest={};
const route=()=>Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'home';
const money=v=>valid(v*factor)?fmt(v*factor,unit==='BTC'?8:2)+' '+({USD:'$',BTC:'₿',EUR:'€',GMT:'GMT'})[unit]:'–';
const usd=v=>fmt(v)+' $';
function refresh(){
  P=portfolio(data,tf); I=income(data);
  for(const [k,map] of Object.entries(rates)){
    const d=[...map.keys()].sort().at(-1);
    latest[k]={d,v:map.get(d)};
  }
  if(!data[source])source=Object.keys(data)[0];
  render();
}
function render(){
  const page=route();
  factor=unit==='USD'?1:unit==='EUR'?latest.EUR.v:1/latest[unit].v;
  const currencies={USD:'USD'};
  for(const k of ['EUR','BTC','GMT'])if(latest[k].v)currencies[k]=k;
  document.querySelector('nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<a href="#${k}" ${page===k?'aria-current="page"':''}>${icon(k)}${v}</a>`).join('');
  $('actions').innerHTML=btn('privacy',icon(hidden?'off':'eye',20),'plain',hidden?'Werte anzeigen':'Werte ausblenden')+
    `<label class="curr"><select aria-label="Anzeigewährung" id="currency">${options(currencies,unit)}</select>${icon('down',15)}</label>`;
  $('screen').innerHTML=`<div class="title"><h1>${page==='home'?'Meine Farm':tabs[page]}</h1>
    ${btn('import',demo?'Demo':Object.keys(data).length+' CSV','badge')}<div class="spacer"></div>${importBtn()}</div>`+
    ({home:home,miners:miners,income:earnings,lab:lab,data:explorer})[page]();
  $('footer').innerHTML=`<span>${icon('lock',14)} CSVs bleiben in diesem Tab</span>${btn('info',loading?'Preisquellen laden …':date?'Preismatrix · '+short(date):'Preismatrix fehlt','link')}`;
  if($('plot'))draw();
  if(page==='lab')calculate();
  if(page==='miners')listMiners();
  if(page==='data'&&source)listRecords();
}
function home(){
  const partial=P.valued.length<P.items.length;
  const waiting=matrixPending&&P.btc.length>0;
  const delta=P.matched.length?`<div class="delta"><b class="private ${color(P.diff)}">${sign(P.diff)}${money(P.diff)} ${P.cost>0?'('+sign(P.diff)+fmt(P.diff/P.cost*100,1)+' %)':''}</b><span>ggü. Kosten${P.matched.length<P.items.length?' · '+P.matched.length+' Miner':''}</span></div>`:
    `<div class="delta">${btn('import','Käufe & Upgrades ergänzen '+icon('right',14),'link')}</div>`;
  return `<div class="grid dashboard">
  <article class="hero">
    <div class="row">${waiting?'Preismatrix wird geladen …':partial?'Farmwert · Teilwert':'Farmwert · Schätzung'} ${info()}</div>
    <div class="amount private ${unit==='BTC'?'long':''}">${waiting?'…':money(P.total)}</div>
    ${waiting?'':P.items.length?delta:btn('import','Current Miners laden','soft')}
    <div class="stats">
      ${metric(icon('speed')+'Hashrate',qty(P.th)+' TH')}
      ${metric(icon('miners')+'Miner',P.items.length)}
      ${metric(icon('chip')+'AI-Power',qty(P.tf)+' TF')}
    </div>
  </article>
  ${efficiency()}
  ${graph()}
  <article class="top"><div class="between"><h2>Top-Miner</h2><a href="#miners" class="link">Alle Miner ${icon('right',16)}</a></div>
    <small>Nach Referenzwert</small>
    ${waiting?'<p>Referenzwerte werden berechnet …</p>':P.valued.length?[...P.valued].sort((a,b)=>b.ref-a.ref).slice(0,4).map(minerRow).join(''):empty('Für die Rangliste fehlen bewertete Miner.','info','Bewertung prüfen')}
  </article></div>
  ${warnings()}
  <div class="strip"><div><h2>Kostenvergleich</h2><small>${P.matched.length} von ${P.items.length} Minern zugeordnet</small></div>
    ${metric('Kauf + Upgrades',money(P.cost))}${metric('Referenzwert',money(P.diff+P.cost))}
    ${metric('Differenz',`<span class="${color(P.diff)}">${sign(P.diff)}${money(P.diff)}</span>`)}
    ${btn('info',icon('info'),'soft','Berechnung anzeigen')}</div>`;
}
function warnings(){
  const problems=[];
  const miss=P.items.length-P.valued.length;
  if(miss&&!matrixPending)problems.push(miss+' Miner ohne Referenzwert');
  if(P.ai.length&&!(tf>0))problems.push('USD/TF ergänzen');
  if(P.btc.length+P.ai.length<P.items.length)problems.push('Leistung oder Effizienz fehlt');
  if(notes.length)problems.push('Importhinweise vorhanden');
  return problems.length?btn('info',esc(problems.join(' · '))+' '+icon('next'),'notice'):'';
}
function efficiency(){
  if(!P.th)return `<article class="eff"><h2>Energieeffizienz</h2>${empty('Current Miners mit TH und W/TH laden.')}</article>`;
  let start=0,arcs='',legend='';
  groups.forEach((g,i)=>{
    const th=sum(P.btc.filter(m=>group(m.w)===i),m=>m.h);
    if(!th)return;
    const share=th/P.th*100, gap=share===100?0:Math.min(1.05,share*.25);
    arcs+=`<circle cx="60" cy="60" r="52" pathLength="100" stroke="${palette[i]}" stroke-dasharray="${share-gap} ${100-share+gap}" stroke-dashoffset="-${start+gap/2}"/>`;
    start+=share;
    legend+=btn('group-'+i,`<i style="background:${palette[i]}"></i>${g}<b class="private">${qty(share,1)} %</b>`,'legend');
  });
  return `<article class="eff"><div class="between"><h2>Energieeffizienz</h2>${info()}</div>
    <div class="donut"><div class="ring"><svg viewBox="0 0 120 120" stroke-width="11" fill="none">${arcs}</svg>
      <div class="private"><strong>${fmt(P.w)}</strong><small>Ø W/TH</small></div></div><div>${legend}</div></div>
    <small class="center">Verteilung nach Hashrate</small></article>`;
}
function rig(m){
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
  capital=!!costs.size&&(chart==='cost'||!I.series.length);
  let balance=0;
  const series=capital?[...costs].sort(([a],[b])=>a.localeCompare(b)).map(([d,v])=>[d,balance+=v]):I.series;
  const last=series.at(-1)?.[0];
  const start=Date.parse(last)-(period-1)*86400000;
  points=period&&!capital?series.filter(([d])=>Date.parse(d)>=start):series;
  const total=capital?balance:sum(points,p=>p[1]);
  const switchable=costs.size&&I.series.length;
  const header=`<div class="between"><h2>${capital?'Investitionen':'Mining-Erträge'}</h2>
    ${switchable?btn('chart',icon('lab',17)+(capital?' Erträge':' Kosten'),'link'):''}</div>`;
  if(!last&&route()==='home'&&P.valued.length){
    const map=new Map();
    for(const m of P.valued){
      const key=m.collection||(m.ai?'AI-Miner':'Weitere Miner');
      map.set(key,(map.get(key)||0)+m.ref);
    }
    const parts=[...map].sort((a,b)=>b[1]-a[1]);
    if(parts.length>5)parts.splice(4,Infinity,['Übrige Sammlungen',sum(parts.slice(4),p=>p[1])]);
    return `<article class="chart"><div class="between"><h2>Wert nach Sammlung</h2>${info()}</div>
      ${parts.map(([k,v],i)=>`<div class="share"><div class="between"><span>${esc(k)}</span><b class="private">${money(v)}</b></div>
        <div class="track private"><div style="background:${palette[i]};width:${v/P.total*100}%"></div></div></div>`).join('')}
      <p>Anteilig am bewerteten Bestand. ${btn('import','Verlaufsdaten laden','link')}</p></article>`;
  }
  if(!last)return `<article class="chart">${header}${empty('Lade die Income-Summary oder die Detail-CSV für den Verlauf deiner BTC-Erträge.')} </article>`;

  return `<article class="chart">${header}<div class="chartTools">
    <strong class="private">${capital?money(total/factor):fmt(total,0)+' <em>sat</em>'}</strong>
    ${capital?'':`<div class="segments">${[7,30,90,0].map(n=>btn('period-'+n,n?n+'T':'Alle',n===period?'selected':'')).join('')}</div>`}
    </div><small>${capital?'Kumulierte Kosten · zugeordneter Bestand':'Ø '+qty(total/points.length,0)+' sat je erfasstem Tag'} · ${short(points[0][0])} – ${short(last)}</small>
    <div id="plot" tabindex="0" role="slider" aria-label="Diagramm, mit Pfeiltasten erkunden" aria-valuemin="1" aria-valuemax="${points.length}"></div>
  </article>`;
}
function draw(){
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
    grid+=`<text y="${height-4}" x="${X(i)}" text-anchor="${j===ticks-1?'end':j?'middle':'start'}">${short(points[i][0]).slice(0,6)}</text>`;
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
function warsPanel(){
  const rows=warsHistory(data.wars);
  const paid=rows.filter(r=>valid(r.sat));
  const skipped=data.wars.length-rows.length;
  const visible=allWeeks?rows:rows.slice(0,8);
  return `<article style="grid-column:1/-1">
    <div class="between"><h2>Miner Wars</h2>${btn('source-wars','Rohdaten '+icon('right',16),'link')}</div>
    ${rows.length?`<div class="summary">
      ${metric('Wochen im Export',rows.length)}
      ${metric('Total Reward',paid.length?fmt(sum(paid,r=>r.sat)/1e8,8)+' BTC':'–')}
      ${metric('Wochen mit 0 sat',paid.filter(r=>r.sat===0).length)}
    </div>
    <small>Ende der Woche · Total Reward laut Export, ohne persönliche GMT-Rewards und Spells</small>
    ${visible.map(r=>pair(esc(short(r.end))+(r.protected?'<small class="amber">Reward Protection</small>':''),valid(r.sat)?qty(r.sat,4)+' sat':'–')).join('')}
    ${rows.length>8?btn('weeks',allWeeks?'Weniger anzeigen':'Alle '+rows.length+' Wochen anzeigen','link'):''}
    ${paid.length<rows.length?'<p>Zeilen ohne lesbaren BTC-Betrag sind aus der Summe ausgenommen.</p>':''}`:
    '<p>CSV erkannt. Keine auswertbaren Wochen vorhanden.</p>'}
    ${skipped?'<p class="amber">'+rowCount(skipped)+' wegen des Status ausgelassen.</p>':''}
    </article>`;
}
function earnings(){
  const panel=data.wars?warsPanel():'';
  if(data.wars&&!I.series.length&&!I.byMiner.size)return panel;
  const ranked=[...I.byMiner].sort((a,b)=>b[1]-a[1]);
  return `<div class="grid">${panel}${graph()}
    <article><h2>Mining im Export</h2>${I.series.length?`
      ${pair('Erfasste Tage',I.series.length)}
      ${pair('Ertrag gesamt',fmt(sum(I.series,p=>p[1])/1e8,8)+' BTC')}
      ${pair('Letzter Tag',fmt(I.series.at(-1)[1],0)+' sat')}
      <p>${label(I.main)} · BTC-Wert laut Export. Offene Tage bleiben Lücken. Externe Wartung in GMT ist nicht abgezogen.</p>
      ${I.skipped?'Unlesbare Zeilen · '+I.skipped:''}`:empty('Income-CSV fehlt.')}</article>
    ${data.wars?'':`<article><h2>Miner Wars</h2>${empty('Miner-Wars-CSV für die Wochenübersicht ergänzen.')}</article>`}
    <article><h2>Erträge je Miner</h2>${ranked.length?`<p>Top 8 • gesamte Detaildatei</p>${ranked.slice(0,8).map(([id,v])=>pair('#'+esc(id),fmt(v,0)+' sat')).join('')}${btn('source-detail','Alle Details','link')}`:empty('Income-Detail für die Zuordnung laden.')}</article>
    </div>`;
}
function miners(){
  return `<article><div class="between"><h2>Bestand · ${P.items.length}</h2>${btn('report',icon('download')+' Bericht','link')}</div>
    <div class="tools"><label>${icon('search')}<input type="search" id="search" aria-label="Miner suchen" placeholder="Name, Sammlung oder ID" value="${esc(search)}"></label>
    <select aria-label="Leistung filtern" id="filter">${options({all:'Alle Miner',btc:'BTC-Miner',ai:'AI-Miner',...Object.fromEntries(groups.map((g,i)=>[i,g+'/TH']))},filter)}</select>
    <select aria-label="Sortieren" id="sort">${options({ref:'Wert ↓',h:'Leistung ↓',w:'W/TH ↓',diff:'Differenz ↓',cost:'Kosten ↓'},sort)}</select></div>
    <small>Referenzwert und Differenz zu Kauf + Upgrades · Antippen für Details</small>
    <div id="list"></div></article>${warnings()}`;
}
function listMiners(){
  const list=P.items.filter(m=>(filter==='all'||(filter==='ai'?m.ai:filter==='btc'?!m.ai:!m.ai&&String(group(m.w))===filter))&&
      [m.id,m.name,m.collection].join(' ').toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>(valid(b[sort])?b[sort]:-Infinity)-(valid(a[sort])?a[sort]:-Infinity));
  $('list').innerHTML=list.length?list.map(minerRow).join(''):empty('Keine passenden Miner.',P.items.length?'resetFilter':'import',P.items.length?'Filter löschen':'Bestand laden');
}
function detail(m){
  openModal('Miner #'+esc(m.id),`<div class="row">${rig(m)}<h2>${esc(m.name)}</h2></div>
    ${pair('Leistung',qty(m.h)+(m.ai?' TF':' TH'))}
    ${m.ai?'':pair('Effizienz',qty(m.w)+' W/TH')}
    ${pair('Referenzwert',money(m.ref))}
    ${pair('Kauf · '+esc(short(m.purchase?.Date)),money(m.buy))}
    ${pair('Upgrades · '+m.ups.length,money(m.up))}
    ${pair('Differenz',money(m.diff),color(m.diff))}
    ${pair('Detailerträge',fmt(I.byMiner.get(m.id),0)+' sat')}
    <p>${m.ambiguous?'Verkauf oder mehrere Käufe zur selben ID. Kostenzuordnung offen.':!valid(m.cost)?'Für die Kosten sind ein eindeutiger Kauf, die Upgrade-Datei und ggf. Tageskurse nötig.':'Alle zugeordneten erfolgreichen Upgrades sind berücksichtigt.'}</p>
    ${m.ai?btn('info','Preis pro TF eingeben','soft'):btn('simulate-'+P.items.indexOf(m),'Verkauf simulieren '+icon('right'),'primary')}`);
}
function report(){
  const rows=[['ID','Miner','TH','W/TH','TF','Kauf USD','Upgrades USD','Referenz USD','Differenz USD','Preismatrix','USD pro TF','Daten'],
    ...P.items.map(m=>[m.id,m.name,m.ai?'':m.h,m.w,m.ai?m.h:'',m.buy,m.up,m.ref,m.diff,date,tf,demo?'Demo':'Import'])];
  const cell=v=>'"'+(typeof v==='number'?(valid(v)?String(+v.toFixed(8)).replace('.',','):''):String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""'))+'"';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='HashFarm-'+(demo?'Demo-':'')+day(Date.now())+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
const defaults={btc:90000,sat:47,power:0.05,fee:0.0089,discount:6,sale:0,commission:5};
let sim={...defaults},selection='';
const fields={btc:'BTC-Kurs · USD',sat:'sat / TH pro Tag',power:'Strom · USD/kWh',fee:'Service · USD/TH/Tag',discount:'Rabatt auf beides · %',sale:'Angebot gesamt · USD',commission:'Gebühr · %'};
const field=k=>`<label>${fields[k]}<input id="p-${k}" inputmode="decimal" value="${esc(String(sim[k]).replace('.',','))}"></label>`;
function lab(){
  if(!P.th)return `<article>${empty('Für die Simulation braucht es einen Bestand mit TH und W/TH.')}</article>`;
  return `<div class="grid">
    <article><div class="between"><h2>Solo-Mining</h2>${btn('defaults','Zurücksetzen','link')}</div>
      <p>Die Startwerte sind Beispiele. Die Rechnung in USD umfasst nur BTC-Miner mit bekannter Leistung und Effizienz.</p>
      ${latest.BTC.v?btn('useBtc','BTC-Kurs vom '+short(latest.BTC.d)+' übernehmen · '+usd(latest.BTC.v),'link'):''}
      <div class="inputs">${Object.keys(fields).slice(0,5).map(field).join('')}</div>
      <h3>Verkauf durchspielen</h3>
      <select id="saleMiner" aria-label="Miner auswählen">${options({'':'Ohne Verkauf',...Object.fromEntries(P.btc.map(m=>['id'+m.id,m.name+' #'+m.id+' · '+qty(m.h)+' TH']))},selection)}</select>
      ${selection?`<div class="inputs">${field('sale')}${field('commission')}</div>`:''}
      <p>Prüfe die VIP-Anrechnung separat. Im Standardexport fehlt EligiblePower.</p>
    </article>
    <article id="result" aria-live="polite"></article>
  </div>`;
}
function calculate(){
  const p=Object.fromEntries(Object.keys(fields).map(k=>[k,number(sim[k])]));
  const m=P.btc.find(m=>'id'+m.id===selection);
  if(Object.keys(p).some(k=>(m||!['sale','commission'].includes(k))&&!(p[k]>=0))||!p.btc||!p.sat||p.discount>100||p.commission>100){
    $('result').textContent='Zahlen und Prozentwerte prüfen. BTC-Kurs und sat/TH müssen positiv sein.';return;
  }
  const base=model(P.th,P.w,p);
  const h=P.th-(m?.h||0),w=h>1e-8?(P.watts-(m?m.h*m.w:0))/h:0;
  const r=model(h,w,p),proceeds=p.sale*(1-p.commission/100);
  $('result').innerHTML=`<h2>${m?'Nach dem Verkauf':'Modellrechnung'}</h2>
    <div class="big private ${color(r.net)}">${usd(r.net)} <em>/ Tag</em></div>
    ${pair('Leistung',qty(h)+' TH')+pair('Effizienz',h>1e-8?fmt(w)+' W/TH':'–')}
    ${pair('Brutto pro Tag',qty(r.sat,0)+' sat · '+usd(r.gross))}
    ${pair('Strom pro Tag',usd(r.energy))+pair('Service pro Tag',usd(r.service))}
    ${pair('Betriebsergebnis für 30 Tage',usd(r.net*30))+pair('Kostendeckung je BTC',valid(r.be)?usd(r.be):'–')}
    ${m?`<h3>Effekt des Verkaufs</h3>
      ${pair('Bisher',fmt(P.w)+' W/TH · '+usd(base.net)+'/Tag')}
      ${pair('Differenz pro Tag',sign(r.net-base.net)+fmt(r.net-base.net,4)+' $',color(r.net-base.net))}
      ${pair('Erlös nach Gebühr',usd(proceeds))}
      ${pair('Erlös abzüglich Kosten',valid(m.cost)?usd(proceeds-m.cost):'–')}`:''}
    <p>Bei konstanten Konditionen. Betriebsergebnis vor Anschaffungskosten, Steuern und sonstigen Gebühren. Kein tatsächlicher Auszahlungsbetrag.</p>`;
}
function explorer(){
  return `<article><div class="between"><h2>Meine Exporte</h2>${btn('import','Verwalten','link')}</div>
    <p>${demo?'Beispieldaten · Beim ersten Import wird die gesamte Demo ersetzt.':'Nur in diesem Tab · Beim Neuladen werden die Importe verworfen.'}</p>
    ${source?`<div class="tools"><select id="source" aria-label="Datenquelle">${options(Object.fromEntries(Object.keys(data).map(k=>[k,label(k)+' ('+data[k].length+')'])),source)}</select>
      <label>${icon('search')}<input type="search" id="query" aria-label="Zeilen durchsuchen" placeholder="Alle Spalten durchsuchen" value="${esc(query)}"></label></div>
      <div id="records"></div>`:empty('Bitte mindestens eine Exportdatei auswählen.')}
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
  $('records').innerHTML=`<div class="summary private">${[...totals].map(([k,v])=>metric(esc(config[0])+' · '+esc(k),qty(v,8))).join('')}
    ${sales.length?metric('Netto · '+sales.length+' Verkäufe mit Kurs',usd(sum(sales))):''}</div>
    <small>${rowCount(rows.length)} ${config?'· '+excluded+' ohne passenden Status, Betrag oder Währung aus Summen ausgelassen':''} · Seitlich scrollen</small>
    <div class="scroll private"><table><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${rows.slice(0,limit).map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${rows.length>limit?btn('more','Weitere Zeilen','soft'):''}`;
}
function openModal(title,body){
  $('modal').innerHTML=`<div class="between"><h2 id="modalTitle">${title}</h2>${btn('close',icon('x'),'soft','Schließen')}</div>${body}`;
  $('modal').showModal();$('modal').scrollTop=0;
}
function sources(){
  const ok=P.matched.length;
  const statuses=['buys','ups','sales','wars'].filter(k=>data[k]).map(k=>{
    const missed=data[k].filter(r=>!(k==='wars'?warsIncluded(r):success(r))).length;
    return missed?label(k)+' · '+missed+' Zeilen ohne bestätigten Status ausgelassen.':'';
  }).filter(Boolean);
  openModal('Bewertung & Quellen',`<p>${demo?'Demo mit fiktiven Daten. ':''}${P.valued.length} von ${P.items.length} Minern bewertet. Der Farmwert ist ein geschätzter Referenzwert. Verkaufspreise können abweichen. Wallet und Erträge zählen separat.</p>
    <label>AI-Referenzpreis · USD je TF<input id="tf" inputmode="decimal" value="${tf||''}" placeholder="Preis eintragen"></label>
    ${btn('tf','Übernehmen','primary')}
    <h3>Preise und Kurse</h3>
    ${pair('Preismatrix',date?short(date):'Fehlt')}
    ${Object.entries(latest).map(([k,r])=>pair(k+' · '+short(r.d),r.v?qty(r.v,6)+(k==='EUR'?' €/USD':' $'):'Fehlt')).join('')}
    <p>TH × Staffelpreis aus der HashFarm-Preismatrix. Zwischenstufen sind interpoliert, Werte über 20 W/TH und unter 1 TH geschätzt. Preise von 0 bleiben offen. Die Effizienz ist nach TH gewichtet. Die Bereiche gelten bis einschließlich der oberen Grenze.</p>
    <p>${ok} Miner mit vergleichbaren Kosten. Ein eindeutiger Kauf plus erfolgreiche Upgrades je ID. USDT-Kosten haben Vorrang vor GMT. USDT und USDC zählen je als 1 USD. Für BTC und GMT gelten Tageskurse aus dem Repository Tagesgenaue-Preise. Die Anzeige nutzt den letzten verfügbaren Umrechnungskurs.</p>
    <p>Fehlende Kurse, unklare IDs oder fehlende Upgrade-Dateien lassen die Kosten offen. Im Konsolenexport können Sammelkäufe dem ersten Miner zugeordnet sein. Verkäufe und Kaufpreise bitte im Datenbereich abgleichen.</p>
    ${[...notes,...statuses].map(n=>`<p class="amber">${esc(n)}</p>`).join('')}
    <a class="link" href="priceMatrix.js">Preismatrix öffnen ${icon('arrow',15)}</a>`);
}
function uploader(){
  openModal('CSV importieren',`<p>Wähle in „Dateien“ eine oder mehrere CSVs aus dem iPhone-Kurzbefehl oder aus Get them all. Für den Farmwert genügt Current Miners.</p>
    <a class="link" href="/exports/?lang=de" target="_blank" rel="noopener">Noch keine CSV? Export-Anleitung öffnen ${icon('arrow',15)}</a>
    <div id="drop">${icon('upload',27)}${btn('pick','Dateien auswählen','primary')}<small>oder CSVs hier ablegen</small></div>
    <p id="status" role="status">${demo?'Dein erster Import ersetzt die Demo.':'Neue Dateien ersetzen jeweils denselben Exporttyp. Für ein anderes Konto zuerst alle Importe löschen.'} Beim Neuladen werden die Daten verworfen.</p>
    ${btn('info','AI-Preis & Datenquellen','link')}
    <h3>${demo?'Unterstützte Dateien':'Importübersicht'}</h3>
    ${Object.keys(schemas).map(k=>`<div class="pair"><span>${label(k)}</span>${!demo&&data[k]?btn('remove-'+k,rowCount(data[k].length)+' '+icon('x',15),'link','Entfernen · '+label(k)):'<small>–</small>'}</div>`).join('')}
    ${demo?'':btn('clear','Alle Importe löschen','soft')+' '+btn('demo','Demo laden','soft')}`);
}
let busy=false;
async function loadFiles(files){
  if(!files.length||busy)return;
  busy=true;
  const current=$('status');
  current.textContent='Dateien werden geprüft …';
  try{
    const next=await ingest(files,demo?{}:data);
    if(demo){tf=0;sim={...defaults};selection=''}
    demo=false; data=next.data; notes=next.notes;
    search=query='';filter='all';source=Object.keys(next.counts)[0];limit=40;chart='income';
    if(next.counts.farm!==undefined)selection='';
    allWeeks=false;
    refresh();
    openModal('Import abgeschlossen',`<p>Diese Daten sind jetzt im aktuellen Tab verfügbar.</p>
      ${Object.entries(next.counts).map(([k,n])=>pair(label(k),rowCount(n))).join('')}
      ${notes.map(n=>`<p class="amber">${esc(n)}</p>`).join('')}
      ${warnings()}${next.counts.wars!==undefined?btn('wars','Miner Wars öffnen','primary'):''}
      ${P.items.length||next.counts.wars===undefined?btn('show',P.items.length?'Meine Farm öffnen':I.series.length?'Erträge öffnen':'Daten öffnen','primary'):''}`);
  }catch(e){current.textContent='Import abgebrochen. Bisherige Daten bleiben erhalten. '+e.message;current.className='red'}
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
    case 'privacy':hidden=!hidden;document.body.classList.toggle('hidden',hidden);render();break;
    case 'info':sources();break;
    case 'import':uploader();break;
    case 'pick':$('files').click();break;
    case 'close':$('modal').close();break;
    case 'tf':{
      const v=number($('tf').value||0);
      if(!(v>=0)){$('tf').setCustomValidity('Positiven Preis eingeben');$('tf').reportValidity();return}
      tf=v;$('modal').close();refresh();break;
    }
    case 'period':period=+arg;render();break;
    case 'chart':chart=capital?'income':'cost';render();break;
    case 'wars':go('income');break;
    case 'weeks':allWeeks=!allWeeks;render();if(!allWeeks)window.scrollTo(0,0);break;
    case 'group':filter=arg;search='';go('miners');break;
    case 'resetFilter':filter='all';search='';render();break;
    case 'source':source=arg;query='';limit=40;go('data');break;
    case 'miner':detail(P.items[+arg]);break;
    case 'simulate':selection='id'+P.items[+arg].id;sim.sale=0;go('lab');break;
    case 'useBtc':sim.btc=+latest.BTC.v.toFixed(2);render();break;
    case 'defaults':sim={...defaults};selection='';render();break;
    case 'report':report();break;
    case 'more':limit+=40;listRecords();break;
    case 'remove':delete data[arg];selection='';refresh();uploader();break;
    case 'show':go(P.items.length?'home':I.series.length?'income':'data');break;
    case 'clear':case 'demo':
      if(Object.keys(data).length&&!confirm('Alle CSVs aus diesem Tab entfernen?'))break;
      demo=cmd==='demo';data=demo?example():{};tf=demo?20:0;notes=[];
      search=query=selection='';filter='all';sim={...defaults};refresh();go(demo?'home':'data');break;
  }
});
$('files').onchange=e=>{const files=Array.from(e.target.files);e.target.value='';loadFiles(files)};
$('modal').ondragover=e=>e.preventDefault();
$('modal').ondrop=e=>{e.preventDefault();if($('drop'))loadFiles([...e.dataTransfer.files])};
document.addEventListener('input',e=>{
  const {id,value}=e.target;
  if(id==='search'){search=value;listMiners()}
  if(id==='query'){query=value;limit=40;listRecords()}
  if(id.startsWith('p-')){sim[id.slice(2)]=value;calculate()}
  if(id==='tf')e.target.setCustomValidity('');
});
document.addEventListener('change',e=>{
  const {id,value}=e.target;
  if(id==='currency'){unit=value;render()}
  if(id==='source'){source=value;query='';limit=40;render()}
  if(id==='sort'){sort=value;listMiners()}
  if(id==='filter'){filter=value;listMiners()}
  if(id==='saleMiner'){selection=value;sim.sale=0;render()}
});
window.onhashchange=()=>{$('modal').close();render();window.scrollTo(0,0)};
window.onresize=()=>{if($('plot'))draw()};
refresh();
if(location.hash==='#import'){
  history.replaceState(null,'','#data');
  render();
  uploader();
}
loadMatrix().catch(()=>{}).finally(()=>{matrixPending=false; refresh()});
Promise.allSettled([loadRates('BTC'),loadRates('GMT')]).then(()=>{loading=false;refresh()});
