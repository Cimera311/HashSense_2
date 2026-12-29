import {warsHistory,iso,day} from './data.js?v=photos1';

// The export's Nr is a row counter, not a GoMining cycle number.
// Project only the weekly reward and protection flag into the share editor.
export function cycles(rows){
  const weeks=new Map();
  for(const {end,sat,protected:covered} of warsHistory(rows)){
    if(!iso(end))continue;
    const week=weeks.get(end) || {end,sat:0,covered:false};
    week.sat+=sat;
    week.covered ||= covered;
    weeks.set(end,week);
  }
  return [...weeks.values()].filter(w=>Number.isFinite(w.sat)&&w.sat>=0)
    .map(w=>({...w,sat:Math.round(w.sat*1e4)/1e4}));
}
export const demoWeeks=[182400,156000,0,191200,175600,149500].map((sat,i)=>({
  end:day(Date.UTC(2026,11,22-7*i)),sat,covered:sat===0
}));
const prior=(end,i)=>day(Date.parse(end)-i*604800000);
const amount=n=>n.toLocaleString('en-US',{maximumFractionDigits:4});
const date=end=>new Date(end).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const cycleNames={en:'Cycle',de:'Cycle',es:'Ciclo',fr:'Cycle',it:'Ciclo','pt-BR':'Ciclo',ru:'Цикл',tr:'Döngü',pl:'Cykl',nl:'Cyclus',uk:'Цикл',ro:'Ciclu',cs:'Cyklus',id:'Siklus',vi:'Chu kỳ',ja:'サイクル',ko:'사이클',zh:'周期',hi:'चक्र',ar:'الدورة'};

export function drawCycle(c,weeks,index,{demo,number,compare}){
  const current=weeks[index],{end,sat,covered}=current;
  const title='My Cycle'+(number?' #'+number:'');
  const history=Array.from({length:6},(_,i)=>weeks.find(w=>w.end===prior(end,5-i)));
  const prev=history[4];
  const white='#fbfbff',lav='#ceb5ff',mint='#72e7cf',line='#393453';
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function text(value,x,y,size,width,color=white,right=false){
    c.fillStyle=color;c.textAlign=right?'right':'left';
    c.font='700 '+size+'px Arial, "Liberation Sans", sans-serif';
    c.fillText(value,x,y,width);
  }
  rect(0,0,1600,900,'#070a19');
  const glow=c.createRadialGradient(1270,340,0,1270,340,640);
  glow.addColorStop(0,'#422072');glow.addColorStop(1,'#070a19');
  rect(0,0,1600,900,glow);
  text('HashFarm',64,92,68,470);
  text((demo?'DEMO   /   ':'')+'MINER WARS',1536,81,39,770,lav,true);
  rect(64,135,1472,2,line);
  text(title,60,269,102,815);
  text('Week ending '+date(end),65,337,43,800,lav);
  text('BTC REWARD',66,470,34,720,lav);
  text(amount(sat)+' sat',57,604,125,780);
  text((sat/1e8).toFixed(Number.isInteger(sat)?8:12)+' BTC',66,688,46,760);
  if(covered)text('Reward protection',66,751,34,650,'#ffcb8d');
  if(compare&&prev){
    text('WEEKLY REWARDS   /   SAT',926,253,32,590,lav);
    const peak=Math.max(...history.map(w=>w?.sat||0),1);
    history.forEach((w,i)=>{
      const x=927+i*104,h=w?Math.max(4,Math.round(265*w.sat/peak)):0;
      if(w)rect(x,592-h,73,h,i===5?mint:'#ab89ef');
      else text('–',x+21,582,34,50,lav);
      text(prior(end,5-i).slice(5).replace('-','/'),x-3,638,27,90,i===5?mint:lav);
    });
    const delta=sat-prev.sat;
    text((delta>0?'+':'')+amount(delta)+' sat vs previous week',926,737,39,615,delta>=0?mint:white);
  }else{
    // One result only. Do not reveal earlier weeks in private comparisons.
    for(let i=0;i<5;i++){
      c.beginPath();c.arc(1235,466,133+i*38,0,Math.PI*2);
      c.strokeStyle=['#ceabff','#9563eb','#7945ca','#58319d','#402675'][i];c.lineWidth=4;c.stroke();
    }
    text('₿',1172,525,166,135,lav);
  }
  rect(64,800,1472,2,line);
  text('HashFarm.me',64,865,41,390);
  text('Excludes personal GMT rewards and spells',1536,860,31,1040,lav,true);
  return (demo?'DEMO · ':'')+'Miner Wars · '+title+'\nWeek ending '+date(end)+'\n'+amount(sat)+' sat'+(covered?' · Reward protection':'')+'\n\n';
}

export function openCycle({weeks,lang,locale,L,tr,demo}){
  if(!weeks.length)return;
  const words=(window.hfInfoLabels[lang]||window.hfInfoLabels.en).card;
  const label=cycleNames[lang]||'Cycle';
  const box=document.createElement('dialog');
  box.id='myCycle';box.setAttribute('aria-labelledby','cycleTitle');
  box.innerHTML=`<style>
  #myCycle{width:min(94vw,740px);max-height:94dvh;padding:16px}
  #myCycle canvas{display:block;width:100%;height:auto;border-radius:12px}
  #myCycle .switcher{display:grid;grid-template-columns:46px minmax(0,1fr) 46px;gap:6px;margin-bottom:12px}
  #myCycle button{min-height:44px}
  #myCycle button:disabled{opacity:.42}
  #myCycle .prefs,#myCycle .actions{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}
  #myCycle .actions>*{flex:1 1 125px}
  #myCycle label{display:flex;align-items:center;gap:8px;min-height:44px}
  #myCycle input[type=checkbox]{height:22px;width:22px;accent-color:var(--accent)}
  #myCycle input[type=text]{width:100px}
  #myCycle textarea{background:var(--base);color:white;width:100%;border-radius:8px;font:16px system-ui;padding:9px}
  #myCycle [hidden]{display:none!important}
  </style>
  <div class="between"><h2 id="cycleTitle">My Cycle${demo?' · DEMO':''}</h2><button class="soft close" aria-label="${tr('Close')}">×</button></div>
  <div class="switcher" dir="ltr"><button class="soft older" aria-label="${label} −">←</button><select aria-label="${label}"></select><button class="soft newer" aria-label="${label} +">→</button></div>
  <canvas width="1600" height="900" dir="ltr" aria-label="My Cycle"></canvas>
  <div class="prefs"><label>${label} # <input type="text" inputmode="numeric" maxlength="6" placeholder="—"></label>
  <label><input type="checkbox">${L.income} · BTC · 6 ${L.weeks}</label></div>
  <small>${L.warsNote}</small>
  <div class="actions"><button class="primary save">${words[4]}</button><button class="soft share">${words[5]}</button><button class="soft post">${words[7]}</button></div>
  <div hidden class="postBox"><textarea dir="ltr" maxlength="280" rows="6" aria-label="${words[7]}"></textarea><div class="actions"><button class="soft copy">${words[8]}</button><a class="link" target="_blank" rel="noopener noreferrer">${words[9]} ↗</a></div><small>${words[11]}</small></div>
  <small role="status"></small>`;
  document.body.append(box);
  const q=s=>box.querySelector(s),select=q('select'),num=q('[type=text]'),compare=q('[type=checkbox]');
  const canvas=q('canvas'),draft=q('textarea'),status=q('[role=status]'),post=q('.postBox');
  const numbers=new Map(),buttons=box.querySelectorAll('.actions button');
  const local=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'});
  const option=w=>(numbers.has(w.end)?'#'+numbers.get(w.end)+' · ':'')+local.format(Date.parse(w.end));
  for(const w of weeks)select.add(new Option(option(w),w.end));
  let revision=0,file;
  draft.oninput=()=>q('a').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(draft.value);
  function paint(){
    const index=select.selectedIndex,w=weeks[index],id=++revision;
    post.hidden=true;file=null;status.textContent='';
    buttons.forEach(b=>b.disabled=true);
    q('.newer').disabled=index===0;q('.older').disabled=index===weeks.length-1;
    num.value=numbers.get(w.end)||'';
    select.options[index].textContent=option(w);
    compare.disabled=!weeks.some(r=>r.end===prior(w.end,1));
    if(compare.disabled)compare.checked=false;
    draft.value=drawCycle(canvas.getContext('2d'),weeks,index,{demo,number:num.value,compare:compare.checked})+
      'https://hashfarm.me/en/gomining-portfolio/\n#GoMining #MinerWars';
    draft.oninput();
    canvas.setAttribute('aria-label',draft.value.split('\n\n')[0]);
    canvas.toBlob(blob=>{
      if(id!==revision||!box.open)return;
      if(!blob){status.textContent='PNG ×';return}
      file=new File([blob],'HashFarm-MyCycle-'+w.end+'.png',{type:'image/png'});
      buttons.forEach(b=>b.disabled=false);
    },'image/png');
  }
  select.onchange=compare.onchange=paint;
  q('.older').onclick=()=>{select.selectedIndex++;paint()};
  q('.newer').onclick=()=>{select.selectedIndex--;paint()};
  num.oninput=()=>{
    const n=num.value.replace(/\D/g,'').replace(/^0+/,'');
    if(n)numbers.set(select.value,n);else numbers.delete(select.value);
    paint();
  };
  q('.close').onclick=()=>box.close();
  box.onclose=()=>{revision++;file=null;box.remove()};
  q('.save').onclick=()=>{
    const a=document.createElement('a'),url=URL.createObjectURL(file);
    a.download=file.name;a.href=url;box.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  q('.share').onclick=async()=>{
    try{
      if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
      else status.textContent=words[16];
    }catch(e){if(e.name!=='AbortError')status.textContent=words[16]}
  };
  q('.post').onclick=()=>{post.hidden=false;post.scrollIntoView({block:'nearest'})};
  q('.copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(draft.value);status.textContent=words[10]}
    catch{draft.focus();draft.select();status.textContent=words[8]}
  };
  box.showModal();paint();
}
