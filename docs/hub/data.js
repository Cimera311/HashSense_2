// File type is determined by the header, so renamed iOS downloads work too.
export const schemas = {
  farm: ['Current Miners','Miner ID','Hashrate','Energy Efficiency','Unit','Status'],
  ai: ['AI-Miner','Miner ID','TF'],
  buys: ['Käufe','Miner ID','Date','Price','Currency','Status'],
  ups: ['Upgrades','Miner ID','Date','Upgrade Type','Cost (GMT)','Cost (USDT)','Status'],
  sales: ['Verkäufe','Miner ID','Date','You Get','Currency','Status'],
  daily: ['Tageserträge','Datum','BTC Gesamt (value)'],
  detail: ['Erträge pro Miner','Datum','NFT ID','BTC Einnahme (value)'],
  wars: ['Miner Wars','Wars Woche Ende','Total Reward (BTC)'],
  wallet: ['Wallet','Wallet ID','Gesamtbalance'],
  tx: ['Transaktionen','Date','Type','FromType','Amount','Currency','Status','ID'],
  ref: ['Referral-Erträge','Datum','Betrag (GMT/USDT)','Währung','Status'],
  users: ['Geworbene Nutzer','Registriert am','User ID','VIP Level'],
  payments: ['Kartenzahlungen','Zahlungs-ID','Asset','Betrag mit Vorzeichen','Status'],
  cards: ['Karten','Karten-ID','Nummer (maskiert)','Anbieter'],
  assets: ['Kartenguthaben','Guthaben','Asset']
};
const labels = Object.keys(schemas);
export const label = k => schemas[k][0];
export const valid = Number.isFinite;
export const sum = (rows,fn=x=>x) => rows.reduce((v,r)=>v+fn(r),0);
export const number = x => {
  const s=String(x??'').trim().replace(/^'(?=[+-])/,'').replace(',','.');
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)&&valid(+s) ? +s : NaN;
};
export const success = r => /^(success|successful|completed|paid|confirmed|approved|finished|executed|succeeded)$/i.test(r.Status);
// "exported" is a Miner Wars income status, not a payment confirmation.
export const warsIncluded = r => !r.Status || /^exported$/i.test(r.Status) || success(r);
export function warsHistory(rows=[]){
  return rows.filter(warsIncluded).map(r=>({
    end:r['Wars Woche Ende'],
    sat:number(r['Total Reward (BTC)'])*1e8,
    protected:/^(ja|yes|true|1)$/i.test(r['Reward Protection'])
  })).sort((a,b)=>b.end.localeCompare(a.end));
}
export const iso = d => /^\d{4}-\d\d-\d\d$/.test(d) && valid(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
export const day = ms => new Date(ms).toISOString().slice(0,10);
export const isAI = r => r && (r.TF!=null || /^TF(LOPS?)?$/i.test(r.Unit) ||
  /\bAI[ _-]*(Box|Miner|Mining)\b/i.test([r['Miner Name'],r.Collection].join(' ')));

// Parse semicolon CSV, keeping quoted line breaks and escaped quotes.
function parse(text,msg) {
  let quoted=false, value='', row=[], header, key;
  const rows=[];
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
  for(let i=0;i<text.length;i++) {
    const c=text[i];
    if(c==='"') {
      if(quoted && text[i+1]==='"'){value+='"'; i++}
      else if(quoted || !value) quoted=!quoted;
      else value+=c;
    } else if(!quoted && (c===';' || c==='\n')) {
      row.push(value.trim()); value='';
      if(c!== '\n') continue;
      if(row.some(Boolean)){
        if(!header){
          header=row;
          if(new Set(header).size!==header.length) throw Error(msg ? msg.duplicate+' · '+msg.invalid : 'Spaltenname doppelt');
          key=labels.find(k=>schemas[k].slice(1).every(h=>header.includes(h))
            && (k!=='farm' || !header.includes('You Get')));
          if(!key) return null;
        } else {
          if(row.length!==header.length) throw Error(msg ? msg.invalid+' · '+msg.rows+' #'+(rows.length+1) : 'Spaltenzahl in Datensatz '+(rows.length+1)+' prüfen');
          const r=Object.create(null);
          for(let j=0;j<header.length;j++)r[header[j]]=row[j];
          rows.push(r);
        }
      }
      row=[];
    } else value+=c;
  }
  if(quoted)throw Error(msg ? msg.invalid+' · “ ”' : 'Anführungszeichen nicht geschlossen');
  return key ? {key,rows} : null;
}

const unique={farm:'Miner ID',ai:'Miner ID',buys:'Transaction ID',ups:'Upgrade ID',sales:'Order ID',
  tx:'ID',users:'User ID',payments:'Zahlungs-ID',cards:'Karten-ID',wallet:'Wallet ID',daily:'incomeStatistic ID',wars:'Transaction ID'};
export async function ingest(files,existing,msg=null) {
  const batch={}, notes=[], counts={};
  const name=k=>msg?msg.label(k):label(k);
  for(const file of files) {
    if(!/\.csv$/i.test(file.name)){notes.push(msg ? {file:file.name,issue:'invalid'} : file.name+' übersprungen (keine CSV)');continue}
    const result=parse(await file.text(),msg);
    if(!result){notes.push(msg ? {file:file.name,issue:'invalid'} : file.name+' nicht erkannt');continue}
    const {key,rows}=result;
    if(batch[key])throw Error(msg ? msg.type+' · '+name(key) : 'Bitte nur eine Datei je Typ auswählen · '+label(key));
    const seen=new Map();
    batch[key]=rows.filter(r=>{
      if('Miner ID' in r && !r['Miner ID'])throw Error(msg ? name(key)+' · Miner ID · '+msg.missing : label(key)+' · Miner-ID fehlt');
      const id=r[unique[key]];
      if(!id)return true;
      if(!seen.has(id)){seen.set(id,r);return true}
      if(JSON.stringify(seen.get(id))!==JSON.stringify(r))throw Error(msg ? name(key)+' · '+msg.conflict+' '+id : label(key)+' · widersprüchliche ID '+id);
      return false;
    });
    if(batch[key].length<rows.length)notes.push(msg ? {key,issue:'duplicate',count:rows.length-batch[key].length} : label(key)+' · '+(rows.length-batch[key].length)+' identische IDs ausgelassen');
    counts[key]=batch[key].length;
  }
  if(!Object.keys(batch).length)throw Error(msg ? msg.invalid+' · GoMining CSV' : 'Keine passende CSV gefunden. Bitte die GoMining-Exporte wählen.');
  const data={...existing,...batch};
  const known=new Set((data.farm||[]).map(r=>r['Miner ID']));
  if(data.ai?.some(r=>known.has(r['Miner ID'])))throw Error(msg ? msg.duplicate+' · AI / Current Miners · ID' : 'AI-Ergänzung enthält eine ID aus Current Miners. Bitte nur fehlende Miner ergänzen.');
  return {data,notes,counts};
}

export const rates={BTC:new Map(),GMT:new Map(),EUR:new Map()};
export let matrix={}, date='';
async function read(url){
  const res=await fetch(url,{credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(15000)});
  if(!res.ok)throw Error('Quelle nicht erreichbar');
  return res.text();
}
export async function loadMatrix(){
  const raw=await read('/priceMatrix.js');
  const obj=raw.match(/const\s+priceMatrixdatei\s*=\s*(\{[\s\S]*?\})\s*;/);
  matrix=JSON.parse(obj[1]);
  date=raw.match(/Preisexport:\s*(\d{4}-\d\d-\d\d)/)?.[1]||'';
}
export async function loadRates(asset){
  const name=asset==='GMT'?'gomining':'bitcoin';
  const raw=await read('https://raw.githubusercontent.com/Cimera311/Tagesgenaue-Preise/main/data/price_lists/'+name+'_prices.csv');
  const [head,...lines]=raw.trim().split(/\r?\n/), cols=head.replace(/^\uFEFF/,'').split(';');
  for(const line of lines){
    const row=line.split(';'), col=k=>row[cols.indexOf(k)];
    const d=col('date_iso'),usd=number(col('price_usd')),eur=number(col('price_eur'));
    if(col('symbol')===asset&&iso(d)&&usd>0){
      rates[asset].set(d,usd);
      if(asset==='BTC'&&eur>0)rates.EUR.set(d,eur/usd);
    }
  }
}
export function convert(r,key='Price'){
  if(!r)return NaN;
  const c=r.Currency?.toUpperCase(),v=number(r[key]);
  if(v<0)return NaN;
  if(['USD','USDT','USDC'].includes(c))return v;
  if(c==='EUR')return v/rates.EUR.get(r.Date);
  if(['BTC','XBT'].includes(c))return v*rates.BTC.get(r.Date);
  if(['SAT','SATS','SATOSHI'].includes(c))return v/1e8*rates.BTC.get(r.Date);
  if(['GMT','GOMINING'].includes(c))return v*rates.GMT.get(r.Date);
  return NaN;
}
function price(w,h){
  const tier=e=>matrix[e]?.filter(t=>t.minTH<=Math.max(1,h)).at(-1)?.pricePerTH;
  const low=Math.floor(w),a=tier(low),b=tier(Math.ceil(w));
  return a>0&&b>0?a+(w-low)*(b-a):NaN;
}
export function upgrade(r){
  const usd=number(r['Cost (USDT)']),gmt=number(r['Cost (GMT)']);
  return usd>0?usd:gmt>0?gmt*rates.GMT.get(r.Date):NaN;
}
function index(rows=[]){
  const map=new Map();
  for(const r of rows.filter(success)){
    const id=r['Miner ID'];
    if(!map.has(id))map.set(id,[]);
    map.get(id).push(r);
  }
  return map;
}
// Images belong to this inventory row. Collection numbers and token IDs
// are not globally unique and cannot reconstruct generated image filenames.
function picture(value,id) {
  if (!value || typeof value !== 'string' || value.length>1024) return '';
  const src=value.trim().split(/[?#]/,1)[0];
  const match=src.match(/^https:\/\/storage\.googleapis\.com\/(gmt-(?:gendalf|public)-prod)\/([a-zA-Z0-9_./%+@ -]+\.(?:png|jpe?g|webp|gif|avif))$/i);
  if (!match || src.includes('..') || /%(?!20)/i.test(src)) return '';
  const generated=match[2].match(/^[a-f\d-]{36}-(\d+)-[a-f\d-]{36}(?:-small)?\./i);
  if (generated && generated[1]!==String(id)) return '';
  return src;
}
export function portfolio(data,tf){
  const buys=index(data.buys),sold=index(data.sales),ups=index(data.ups);
  const items=[...data.farm||[],...data.ai||[]].map(r=>{
    const id=r['Miner ID'],p=buys.get(id)||[],u=ups.get(id)||[];
    const purchase=p.length===1&&!sold.has(id)?p[0]:null;
    const ai=!!(isAI(r)||isAI(purchase)),h=number(r.TF??r.Hashrate),w=ai?NaN:number(r['Energy Efficiency']);
    const ref=h>0?h*(ai?(tf>0?tf:NaN):price(w,h)):NaN;
    const buy=convert(purchase),up=data.ups?sum(u,upgrade):NaN,cost=buy+up;
    const image=picture(r['Image URL']||r.imageUrl,id);
    const thumbnail=picture(r['Small Image URL']||r.smallImageUrl,id);
    return {id,image,thumbnail,name:r['Miner Name']||r.Collection||(ai?'AI Box':'Miner'),collection:r.Collection||'',ai,h,w,
      ref,buy,up,cost,diff:ref-cost,purchase,ups:u,status:r.Status,ambiguous:p.length>1||sold.has(id)};
  });
  const btc=items.filter(m=>!m.ai&&m.h>0&&m.w>0),ai=items.filter(m=>m.ai&&m.h>0);
  const th=sum(btc,m=>m.h),watts=sum(btc,m=>m.h*m.w);
  const valued=items.filter(m=>valid(m.ref)),matched=valued.filter(m=>valid(m.cost));
  return {items,btc,ai,th,watts,w:watts/th,tf:sum(ai,m=>m.h),valued,matched,
    total:valued.length?sum(valued,m=>m.ref):NaN,
    cost:matched.length?sum(matched,m=>m.cost):NaN,diff:matched.length?sum(matched,m=>m.diff):NaN};
}

export function income(data){
  const map=new Map(), byMiner=new Map();
  let skipped=0;
  const main=data.daily?.length?'daily':'detail';
  for(const k of ['daily','detail']){
    for(const r of data[k]||[]){
      const v=number(r[k==='daily'?'BTC Gesamt (value)':'BTC Einnahme (value)']);
      if(!iso(r.Datum)||!valid(v)){skipped++;continue}
      const id=r['NFT ID'];
      if(k==='detail'&&id)byMiner.set(id,(byMiner.get(id)||0)+v*1e8);
      if(main===k) map.set(r.Datum,(map.get(r.Datum)||0)+v*1e8);
    }
  }
  return {main,skipped,byMiner,series:[...map].sort(([a],[b])=>a.localeCompare(b))};
}
export function model(h,w,p){
  const sat=h*p.sat, gross=sat*p.btc/1e8,kwh=h*w*24/1000;
  const energy=kwh*p.power*(1-p.discount/100),service=h*p.fee*(1-p.discount/100);
  return {sat,gross,kwh,energy,service,net:gross-energy-service,be:(energy+service)*1e8/sat};
}

// A fully synthetic, deterministic preview. The first import replaces all of it.
export function example(){
  const farm=[],buys=[],ups=[],daily=[],detail=[];
  const names=['The Greedy Machines','Mine Box','The Whale','The East','The North','The West'];
  const units=[[256,15],[192,12],[128,20],[96,18],[64,12],[64,15],[64,20],[48,22],[48,15],[32,18],[32,12],[32,15],[24,22],[16,18],[16,15],[16,12],[8,20],[8,15],[8,12],[4,20],[4,15],[2,15],[2,12],[1,20],[1,15],[8,0]];
  units.forEach(([h,w],i)=>{
    const id=String(12006+i*137),name=w?names[i%names.length]:'AI Box',Date=day(1740000000000+i*8640000);
    farm.push({'Miner ID':id,'Miner Name':name,Hashrate:h,'Energy Efficiency':w,Unit:w?'TH':'TF',Status:'active','Owner Since':Date});
    buys.push({'Miner ID':id,'Miner Name':name,Date,Price:(h*(w?9.35:14)).toFixed(2),Currency:'USDT',Status:'success'});
    if(i%3===0)ups.push({'Miner ID':id,Date:'2026-03-26','Upgrade Type':'Power Upgrade','Cost (USDT)':h*1.25,Status:'success'});
  });
  const values=[29,31,30,34,32,31,34,36,35,38,34,33,31,32,35,34,38,40,36,35,38,37,41,43,39,40,38,41,44,43];
  for(let i=0;i<120;i++){
    const Datum=day(Date.UTC(2026,11,19)-(119-i)*86400000);
    const v=(i<90?28+4*Math.sin(i/4)+3*Math.sin(i*3):values[i-90])*1000+Math.round(590*Math.sin(i*14));
    daily.push({Datum,'BTC Gesamt (value)':v/1e8});
    const th=sum(units,([h,w])=>w?h:0);
    for(const m of farm.slice(0,-1))detail.push({Datum,'NFT ID':m['Miner ID'],'BTC Einnahme (value)':v*m.Hashrate/th/1e8});
  }
  return {farm,buys,ups,daily,detail};
}
