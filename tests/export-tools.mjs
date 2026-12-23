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
    if(url.endsWith('/find-by-user-v2')&&failed)return new Response('',{status:403});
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
// A 404 on page one can switch Sales to its original endpoint. Never mix pages.
const calls=[];
const sale=skip=>({id:100+skip,nft:{id:11,power:10,energyEfficiency:15},price:5,fee:0.03,
  currency:'USDT',status:'success',createdAt:'2026-12-21T00:00:00Z'});
const missing=()=>new Response('',{status:404});
world.fetch=async (url,init)=>{
  const {pagination:{skip},filters}=JSON.parse(init.body);
  assert.deepEqual(filters,{});
  calls.push([url.split('/').pop(),skip]);
  if(url.endsWith('/find-by-user-v2'))return missing();
  return Response.json({data:{count:2,array:[sale(skip)]}});
};
const loadSales=()=>rows[3].querySelector('button').click();
await loadSales();
assert.deepEqual(calls,[['find-by-user-v2',0],['find-by-user',0],['find-by-user',1]]);
assert.match(status(3),/ältere Adresse.*2 Zeilen/);
const salesLink=files(3)[0],salesCSV=await blobs.get(salesLink.href).text();
const imported=await D.ingest([new File([salesCSV],salesLink.download)],{});
assert.equal(imported.data.sales.length,2);
assert.match(salesCSV,/4[.,]85/);
const existing=files(4)[0];
calls.length=0;
world.fetch=async url=>{calls.push(url.split('/').pop());return missing()};
await loadSales();
assert.deepEqual(calls,['find-by-user-v2','find-by-user']);
assert.match(status(3),/404.*beiden/);
assert.equal(files(3).length,0);
assert.equal(files(4)[0],existing);
await rows[1].querySelector('button').click();
assert.equal(calls.length,3);
assert.match(status(1),/404/);
calls.length=0;
world.fetch=async url=>{
  calls.push(url.split('/').pop());
  return calls.length===1?Response.json({data:{count:2,array:[sale(0)]}}):missing();
};
await loadSales();
assert.deepEqual(calls,['find-by-user-v2','find-by-user-v2']);
assert.equal(files(3).length,0);
assert.match(status(3),/404/);
el('close').click();
assert.equal(blobs.size,0);
console.log('Mobile: independent inventory, image links, history failure and retry, paging, wallet, six downloads and cleanup OK');
// The PC bundle must not mark a recoverable 404 as a failed miner export.
calls.length=0;
world.fetch=async url=>{
  calls.push(url.split('/').pop());
  if(url.endsWith('/find-by-user-v2'))return missing();
  if(url.endsWith('/find-by-user'))return Response.json({data:[sale(0)]});
  return Response.json({data:[]});
};
vm.runInContext(await run('source("all")'),world);
const result=await world.gmExport.all({modules:['miners'],download:false});
assert.equal(result.results[0].error,null);
assert.deepEqual(calls.slice(-2),['find-by-user-v2','find-by-user']);
assert.equal(result.files.length,4);
assert.ok(result.files.some(file=>file.name.includes('gomining-sales-')));
console.log('Sales: first-page 404 recovery, portfolio import, failure isolation and PC bundle OK');
