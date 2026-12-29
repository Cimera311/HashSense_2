import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../docs/exports/'+p,import.meta.url),'utf8');
const env=vm.createContext({
  location:{search:''}, matchMedia:()=>({matches:false}), navigator:{language:'de'},
  URLSearchParams, fetch:async path=>new Response(read(path))
});
vm.runInContext(read('tools.js').split("document.addEventListener('change'")[0],env);
const run=code=>vm.runInContext(code,env);
assert.equal(run('files.all.length'),15);
assert.equal(run('modules.length'),8);
for(const lang of ['de','en']){
  run('lang="'+lang+'"');
  for(const key of run('Object.keys(names)')){
    for(const device of ['ios','pc']){
      for(const tab of ['guide','files','help']){
        const html=run('device="'+device+'";tab="'+tab+'";reader("'+key+'")');
        assert.ok(!/undefined|\[object Object\]|icloud\.com\/shortcuts/.test(html),key);
        assert.ok(html.length>300);
      }
    }
    if(key!=='help')new vm.Script(await run('source("'+key+'")'));
  }
}
console.log('DE + EN · 156 views and script syntax OK');
// Exercise the original mobile menu with synthetic API replies, without real accounts.
const code=await run("lang='de';source('setup')");
const downloads=[],elements=[],completed=[],requests=[],blobs=new Map(),progress=[];
let shadow;
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.refs={};this.style={};elements.push(this)}
  set innerHTML(html){
    this.html=html;
    for(const [,tag,id] of html.matchAll(/<(\w+)[^>]* id="([^"]+)"/g))this.refs['#'+id]=new Element(tag);
    if(this.tag==='section')for(const tag of ['button','input','output','div'])this.refs[tag]=new Element(tag);
    if(html.includes('<textarea'))this.refs.textarea=new Element('textarea');
  }
  set textContent(value){this.text=value;if(this.tag==='output')progress.push(value)}
  get textContent(){return this.text}
  attachShadow(){shadow=new Element('shadow');return shadow}
  appendChild(e){this.children.push(e);e.isConnected=true}
  setAttribute(k,v){this[k]=v}
  removeChild(e){e.remove()}
  replaceChildren(){this.children=[]}
  remove(){this.isConnected=false}
  querySelector(sel){return this.refs[sel]}
  querySelectorAll(){return elements.filter(e=>e.tag==='input')}
  click(){if(this.tag==='a')downloads.push(this.download);else return this.onclick()}
}
class TestURL extends URL{
  static createObjectURL(blob){const href='blob:'+next++;blobs.set(href,blob);return href}
  static revokeObjectURL(href){blobs.delete(href)}
}
let next=1,failed=true,empty=false;
const picture='https://storage.googleapis.com/gmt-public-prod/nft/sample.png';
const thumb='https://storage.googleapis.com/gmt-public-prod/nft/min/sample.png';
const world=vm.createContext({
  location:{origin:'https://example.invalid'},document:{cookie:'',body:new Element('body'),
    createElement:t=>new Element(t),getElementById:()=>null},
  completion:msg=>completed.push(msg),confirm:()=>true,Blob,File,Headers,URL:TestURL,AbortController,
  localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},navigator:{},
  setTimeout:(f,n)=>{if(n<30000)f()},clearTimeout,console:{log(){},warn(){},table(){},error(){}},
  fetch:async (url,init)=>{
    requests.push(url);
    const skip=JSON.parse(init.body).pagination?.skip;
    if(url.endsWith('/get-listings'))return failed?new Response('',{status:403}):Response.json({data:{count:1,array:[sale(0)]}});
    const data=url.endsWith('/nft/get-my')?{array:empty?[]:[
      {id:11,name:'Box; "One"',power:10,energyEfficiency:15,imageUrl:picture+'?private=1',smallImageUrl:thumb},
      {id:22,name:'AI Box',tf:2,imageUrl:'https://example.org/bad.png'}
    ]}:url.endsWith('get-balances')?[{id:'sample',valueNumericAtSyncDate:'1000000000000000000'}]:
      url.endsWith('/index')?{count:2,array:[{id:100+skip,nfts:[{id:11}],value:10,currency:'USDT'}]}:
      [{id:8,nft:{id:11},price:5,fee:0.03,currency:'USDT',dataType:'nftPowerUpgrade'}];
    return Response.json({data});
  }
});
world.window=world;world.top=world;
vm.runInContext(code,world);
assert.equal(requests.length,0);
assert.equal(elements.length,1);
world.location.origin='https://app.gomining.com';
vm.runInContext(code,world);
assert.equal(completed.length,2);
assert.equal(completed.at(-1),'HashFarm Export');
const el=id=>shadow.querySelector('#'+id),rows=el('rows').children;
assert.equal(rows.length,11);
const inputs=rows.map(r=>r.querySelector('input'));
const status=i=>rows[i].querySelector('output').textContent;
const files=i=>rows[i].querySelector('div').children;
assert.equal(inputs.filter(e=>e.checked).length,4);
el('pick').click();
assert.ok(inputs.every(i=>i.checked));
el('none').click();
assert.ok(inputs.every(i=>!i.checked));
await el('all').click();
assert.equal(requests.length,0);
el('port').click();
inputs[4].checked=true;
const job=el('all').click();
await new Promise(resolve=>setImmediate(resolve));
assert.match(el('msg').textContent,/Anmeldung/);
world.goMiningToken='synthetic-offline-test-value';
el('pause').click();
await job;
assert.equal(requests.length,6);
assert.equal(downloads.length,0);
assert.equal(el('progress').value,5);
assert.ok(progress.some(v=>v.includes('2/5')&&v.includes('Seite 2')));
assert.match(status(0),/1\/2 mit Bildlink/);
assert.match(status(3),/HTTP 403/);
assert.equal(files(3).length,0);
assert.equal(files(4).length,2);
const link=files(0)[0],inventory=await blobs.get(link.href).text();
assert.match(inventory,/Collection ID;Image URL;Small Image URL/);
assert.ok(inventory.includes(picture+';'+thumb));
assert.doesNotMatch(inventory,/private=1|example.org/);
const D=await import('../docs/hub/data.js');
const {data}=await D.ingest([new File([inventory],link.download)],{});
const p=D.portfolio(data,0);
assert.equal(p.th,10);
assert.equal(p.tf,2);
assert.equal(p.items[0].thumbnail,thumb);
assert.equal(p.items[0].image,picture);
failed=false;
await rows[3].querySelector('button').click();
assert.equal(requests.length,7);
assert.equal(files(0)[0],link);
assert.equal(files(3).length,1);
await el('again').click();
assert.equal(downloads.filter(name=>name.endsWith('.csv')).length,5);
assert.equal(downloads.filter(name=>name.endsWith('.json')).length,1);
el('none').click();
await rows[0].querySelector('button').click();
assert.equal(requests.length,8);
assert.equal(files(0).length,1);
assert.ok(inputs[0].checked);
empty=true;
await rows[0].querySelector('button').click();
assert.match(status(0),/Keine Einträge/);
assert.equal(files(0).length,0);
// Synthetic Marketplace rows. Check both raw sats and normalized BTC.
function sale(i){
 return {id:1000+i,nft:{id:100+i,name:'Mine; "A"',power:4,energyEfficiency:15},price:35999,priceWithoutFee:34199,
   fee:.05,currency:'BTC',status:'success',saleType:'fixed-price',network:'BSC',
   createdAt:'2026-01-02T03:04:05.000Z',updatedAt:'2026-01-03T08:09:10.000Z'};
}
const route='https://api.marketplace.gomining.com/api/marketplace/listing/get-listings';
const listings=Array.from({length:35},(_,i)=>sale(i));
Object.assign(listings[1],{price:42,priceWithoutFee:42,fee:0,currency:'GMT'});
Object.assign(listings[2],{price:5,priceWithoutFee:4.85,fee:.03,currency:'USDT'});
const calls=[];
let mode='ok';
world.fetch=async (url,init)=>{
 if(url!==route){
  assert.ok(!url.includes('find-by-user')&&!url.includes('marketplace'));
  return Response.json({data:[]});
 }
 assert.equal(init.method,'POST');
 assert.equal(init.redirect,'error');
 const body=JSON.parse(init.body),skip=body.pagination.skip;
 assert.deepEqual(body,{filters:{statuses:['success']},pagination:{skip,limit:20}});
 calls.push(skip);
 if(skip&&mode==='fail')return new Response('',{status:404});
 const array=mode==='duplicate'?listings.slice(0,15):mode==='short'&&skip?[]:listings.slice(skip,skip+20);
 return Response.json({data:{array,count:35}});
};
const loadSales=()=>rows[3].querySelector('button').click();
await loadSales();
assert.deepEqual(calls,[0,20]);
assert.match(status(3),/35 Zeilen/);
const salesLink=files(3)[0],salesCSV=await blobs.get(salesLink.href).text();
async function verifySales(csv){
 const imported=await D.ingest([new File([csv],'gomining-sales-test.csv')],{});
 assert.equal(imported.data.sales.length,35);
 const [first,second,third]=imported.data.sales;
 assert.equal(first['Price For Buyer'],'0,00035999');
 assert.equal(first['You Get'],'0,00034199');
 assert.equal(first['Fee Amount'],'0,00001800');
 assert.equal(first['Net (sat)'],'34199');
 assert.equal(first['Order ID'],'1000');
 assert.equal(first.Date,'2026-01-02');
 assert.equal(first['Updated At (UTC)'],listings[0].updatedAt);
 assert.equal(second['You Get'],'42');
 assert.equal(second['Fee %'],'0%');
 assert.equal(third['You Get'],'4,85');
 assert.equal(third['Fee Amount'],'0,15');
}
await verifySales(salesCSV);
const existing=files(4)[0];
for(mode of ['fail','short','duplicate']){
 calls.length=0;await loadSales();
 assert.equal(files(3).length,0);
 assert.equal(files(4)[0],existing);
 assert.match(status(3),/❌/);
 if(mode==='fail')assert.match(status(3),/404/);
}
mode='ok';
// The shortcut must send the bounds to the wallet endpoint, even for page one.
const tx=id=>rows[9].querySelector('#tx'+id);
const choose=value=>{tx('Preset').value=value;tx('Preset').onchange()};
const edit=(key,value)=>{tx(key).value=value;tx(key).onchange()};
const loadTx=()=>rows[9].querySelector('button').click();
const fetchOther=world.fetch, txCalls=[];
let txRows=[];
world.fetch=async (url,init)=>{
 if(!url.endsWith('/wallet/transaction-history'))return fetchOther(url,init);
 const body=JSON.parse(init.body);
 txCalls.push(body);
 const array=txRows.filter(r=>Date.parse(r.createdAt)<body.pagination.cursor).slice(0,1);
 return Response.json({data:{count:txRows.length,array}});
};
el('none').click();
assert.equal(tx('Preset').value,'all');
assert.equal(inputs[9].checked,false);
const RealDate=Date;
world.Date=class extends RealDate{
 constructor(...args){super(...(args.length?args:['2025-01-02T00:12:34Z']))}
 static now(){return RealDate.parse('2025-01-02T00:12:34Z')}
};
for(const [key,from,to] of [
 ['7','2024-12-27','2025-01-02'],['30','2024-12-04','2025-01-02'],
 ['year','2025-01-01','2025-01-02'],['prevYear','2024-01-01','2024-12-31'],
 ['month','2025-01-01','2025-01-02'],['prevMonth','2024-12-01','2024-12-31']
]){
 choose(key);
 assert.equal(tx('From').value,from);
 assert.equal(tx('To').value,to);
}
assert.equal(inputs[9].checked,true);
choose('custom');
edit('From','2024-02-29');edit('To','2024-02-28');
await loadTx();
assert.equal(txCalls.length,0);
assert.match(el('msg').textContent,/prüfen/);
edit('To','');
inputs[3].checked=true;
const before=calls.length;
await el('all').click();
assert.equal(calls.length,before);
assert.equal(txCalls.length,0);
edit('To','2024-02-29');
const bounds={from:'2024-02-29T00:00:00.000Z',to:'2024-02-29T23:59:59.999Z'};
txRows=[{id:1,createdAt:bounds.to},{id:2,createdAt:bounds.from}];
tx('Dates').open=false;
await loadTx();
assert.equal(txCalls.length,2);
assert.deepEqual(txCalls.map(c=>c.filter.range),[bounds,bounds]);
assert.equal(txCalls[0].pagination.cursor,Date.parse('2024-03-01T00:00:00Z'));
assert.equal(txCalls[1].pagination.cursor,Date.parse(bounds.to));
const txFile=files(9)[0];
assert.equal(txFile.download,'gomining_export_2024-02-29_to_2024-02-29.csv');
const txCsv=await blobs.get(txFile.href).text();
assert.equal(txCsv.trim().split('\n').length,3);
assert.match(txCsv,/"2024-02-29";"23:59:59"/);
assert.match(txCsv,/"2024-02-29";"00:00:00"/);
choose('prevYear');
assert.equal(files(9).length,0);
assert.equal(blobs.has(txFile.href),false);
assert.equal(files(4)[0],existing);
await el('all').click();
assert.equal(files(3).length,1);
assert.equal(files(9).length,1);
assert.equal(txCalls.at(-1).filter.range.from,'2024-01-01T00:00:00.000Z');
assert.equal(txCalls.at(-1).filter.range.to,'2024-12-31T23:59:59.999Z');
choose('7');
await loadTx();
assert.equal(files(9).length,0);
assert.match(status(9),/außerhalb/);
txRows=[];
await loadTx();
assert.equal(files(9).length,0);
assert.match(status(9),/keine Datei/);
choose('all');
await loadTx();
assert.equal(txCalls.at(-1).filter.range,null);
world.fetch=fetchOther;
world.Date=RealDate;
console.log('iPhone transactions · presets, validation, UTC boundaries, pagination, mixed selection and reset OK');
el('close').click();
assert.equal(blobs.size,0);
calls.length=0;
vm.runInContext(await run('source("all")'),world);
const result=await world.gmExport.all({modules:['miners'],download:false});
assert.equal(result.results[0].error,null);
assert.deepEqual(calls,[0,20]);
assert.equal(result.files.length,4);
assert.ok(result.files.some(file=>file.name.includes('gomining-sales-')));
world.console.clear=()=>{};
vm.runInContext(await run('source("miners")'),world);
world.goMiningToken='synthetic';
calls.length=0;
const desktop=await vm.runInContext("fetchHistoryData(minersExportConfig.endpoints.sales,'Sales',{filters:{statuses:['success']}}).then(rows=>generateSalesCSV(parseSalesData(rows)))",world);
assert.deepEqual(calls,[0,20]);
await verifySales(desktop);
calls.length=0;
await world.exportSales();
assert.deepEqual(calls,[0,20]);
assert.match(downloads.at(-1),/gomining-sales-/);
console.log('Marketplace: 35 successful orders on 2 pages, amounts, incomplete responses, CSV import, PC, iPhone and combined exporter OK');
