// The Wars export labels the last playing day (Monday), not the payout day.
import {iso,day,number,success,warsIncluded} from './data.js?v=photos1';
const kinds=new Map([
 ['nft-game-income','btc'],['gmt-fund','personal'],['gmt-fund-clan-owner','owner'],
 ['nft-game-maintenance','maintenance'],['nft-game-ability-payment','spells']
]);
const shift=(end,n)=>day(Date.parse(end)+n*86400000);
export function settlements(rows=[],tx=[],rates={}) {
 const weeks=new Map(),paid=new Map(),ids=new Map();
 let skipped=0,unmatched=0;
 function index(map,key,w){
   map.set(key,map.has(key)&&map.get(key)!==w?null:w);
 }
 for(const r of rows){
   const end=r['Wars Woche Ende'], reward=number(r['Total Reward (BTC)']);
   if(!warsIncluded(r)||!iso(end)||!(reward>=0)){skipped++;continue}
   const w=weeks.get(end)??{end,start:shift(end,-6),reward:0,protected:false,counts:{},
     btc:0,personal:0,owner:0,maintenance:0,spells:0,issue:false,missingID:false};
   weeks.set(end,w);
   w.reward+=reward;
   w.protected||=/^(ja|yes|true|1)$/i.test(r['Reward Protection']);
   const date=iso(r['Datum Ausgezahlt'])?r['Datum Ausgezahlt']:shift(end,1);
   if(w.date&&w.date!==date)w.issue=true;
   w.date=date;
   index(paid,date,w);
   if(r['Transaction ID'])index(ids,r['Transaction ID'],w);
   w.usdBTC=number(r['BTC Kurs (USD)']);
   w.usdGMT=number(r['GMT Preis']);
 }
 const seen=new Set();
 let min='',max='';
 for(const r of tx){
   const d=r.Date, k=kinds.get(r.FromType);
   if(!iso(d)){if(k)unmatched++;continue}
   if(!min||d<min)min=d;
   if(d>max)max=d;
   if(!k)continue;
   // Purchases on Tuesday belong to the new cycle. Settlement belongs to the old one.
   const w=k==='spells'?weeks.get(shift(d,(8-new Date(d).getUTCDay())%7)):
     k==='btc'&&ids.has(r.ID)?ids.get(r.ID):paid.get(d);
   if(!w){unmatched++;continue}
   const value=number(r.Amount),cost=k==='spells'||k==='maintenance';
   if(!success(r)||!Number.isFinite(value)||r.Type!==(cost?'withdraw':'deposit')||
      (cost?value>0:value<0)||!(k==='btc'?/^BTC$/i:/^(GMT|GOMINING)$/i).test(r.Currency)){
     w.issue=true;continue;
   }
   if(!r.ID)w.missingID=true;
   else if(seen.has(r.ID))continue;
   else seen.add(r.ID);
   w[k]+=value;
   w.counts[k]=(w.counts[k]||0)+1;
 }
 const list=[...weeks.values()].sort((a,b)=>b.end.localeCompare(a.end));
 for(const w of list){
   w.gmt=w.personal+w.owner+w.spells+w.maintenance;
   w.partial=!min||min>w.start||max<w.date;
   w.mismatch=(!w.counts.btc&&w.reward>0)||Math.abs(w.reward-w.btc)>1.00001e-8;
   w.ready=!w.partial&&!w.issue&&!w.mismatch&&!w.missingID;
   // Value at settlement. Never subtract modeled fees or add the weekly BTC a second time.
   if(!(w.usdBTC>0))w.usdBTC=rates.BTC?.get(w.date);
   if(!(w.usdGMT>0))w.usdGMT=rates.GMT?.get(w.date);
   w.eur=rates.EUR?.get(w.date);
   w.usd=w.ready?(w.btc?w.btc*w.usdBTC:0)+(w.gmt?w.gmt*w.usdGMT:0):NaN;
 }
 return {list,skipped,unmatched};
}
