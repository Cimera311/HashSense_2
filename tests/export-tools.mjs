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
const code=await run("lang='de';source('setup')");
const downloads=[],elements=[],completed=[],requests=[];
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.style={};elements.push(this)}
  setAttribute(k,v){this[k]=v}
  attachShadow(){return new Element('shadow')}
  append(...args){this.children.push(...args)}
  appendChild(e){this.append(e)}
  removeChild(){}
  replaceChildren(){this.children=[]}
  remove(){}
  addEventListener(event,cb){this[event]=cb}
  scrollIntoView(){}
  click(){if(this.tag==='a')downloads.push(this.download)}
}
const world=vm.createContext({
  location:{origin:'https://example.invalid'},document:{cookie:'',body:new Element('body'),
    createElement:t=>new Element(t),getElementById:()=>null},
  completion:msg=>completed.push(msg),confirm:()=>true,Blob,Headers,URL,AbortController,
  localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},
  setTimeout:(f,n)=>{if(n<30000)f()},clearTimeout,clearInterval,setInterval,
  console:{log(){},warn(){},table(){},error(){}},
  fetch:async url=>{
    requests.push(url);
    const data=url.endsWith('get-balances')?[{id:'sample',valueNumericAtSyncDate:'1000000000000000000'}]:[];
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
const inputs=elements.filter(e=>e.tag==='input');
const button=label=>elements.find(e=>e.tag==='button'&&e.textContent===label);
assert.equal(inputs.length,8);
button('Alle wählen').click();
assert.ok(inputs.every(i=>i.checked));
button('Keine').click();
assert.ok(inputs.every(i=>!i.checked));
await button('Auswahl laden').click();
assert.equal(requests.length,0);
inputs[0].checked=true;
inputs[1].checked=true;
const job=button('Auswahl laden').click();
assert.equal(world.gmExport.status().paused,true);
world.goMiningToken='synthetic-offline-test-value';
button('Weiter').click();
await job;
const result=world.gmExport.status();
assert.equal(result.files.length,6,JSON.stringify(result.results));
assert.equal(requests.length,5);
assert.equal(downloads.length,0);
for(const file of result.files)button('↓ '+file.name).click();
assert.equal(downloads.filter(name=>name.endsWith('.csv')).length,5);
assert.equal(downloads.filter(name=>name.endsWith('.json')).length,1);
console.log('Shortcut mock · domain guard, empty selection, sign-in pause, resume, balances + miners, six download requests OK');
