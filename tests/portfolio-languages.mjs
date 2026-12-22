// Run from the repository root with Node 24 after generating the localized pages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as D from '../docs/hub/data.js';
import {messages} from '../docs/hub/messages.js';
const read=p=>fs.readFileSync(new URL('../docs/'+p,import.meta.url),'utf8');
const window={};
for(const file of ['hashfarm-i18n','info-labels'])vm.runInNewContext(read('scripts/'+file+'.js'),{window});
const {meta}=window.HashFarmI18n;
const languages=Object.keys(meta);
assert.deepEqual(Object.keys(messages).sort(),[...languages].sort());
const source=read('hub/app.js').replace(/^import .*;$/gm,'').split('window.onhashchange=')[0];
const elements=new Map();
const el=id=>{
 if(!elements.has(id))elements.set(id,{style:{},setAttribute(){},querySelector:el,showModal(){},close(){},clientWidth:360,clientHeight:180});
 return elements.get(id);
};
const context=vm.createContext({...D,window,messages,navigator:{languages:['de']},URL,URLSearchParams,history:{replaceState(){}},
 location:{search:'?lang=de',hash:'#home',href:'https://hashfarm.me/portfolio-hub.html'},
 document:{getElementById:el,documentElement:{},querySelector:el,querySelectorAll:()=>[],addEventListener(){}}});
const run=cmd=>vm.runInContext(cmd,context);
run(source);
const csv=text=>new File([text],'test.csv');
context.files=[csv('Miner ID;Miner Name;Hashrate;Energy Efficiency;Unit;Status\n01;Test <A>;20;15;TH;active'),
 csv('Wars Woche Ende;Total Reward (BTC);Status;Reward Protection\n2026-01-01;0,00001;exported;yes')];
function check(){
 for(const [id,el] of elements)assert.doesNotMatch(el.innerHTML||'',/undefined|\$\{|NaN|\[object Object\]|Test <A>/,id);
}
for(const lang of languages){
 context.code=lang;
 assert.deepEqual(Object.keys(messages[lang]).sort(),Object.keys(messages.en).sort());
 assert.ok(Object.values(messages[lang]).every(x=>x.trim()&&!/[<>"]/.test(x)));
 for(const slug of ['gomining-calculator','gomining-maintenance-discount-calculator']){
  const page=read(lang.toLowerCase()+'/'+slug+'/index.html');
  assert.equal(page.split('id="portfolioLink"').length,2);
  assert.ok(page.includes('href="/'+lang.toLowerCase()+'/gomining-portfolio/"'));
 }
 run("applyLanguage(code);data=example();demo=true;matrixPending=false;refresh()");
 for(const view of ['home','miners','income','data','lab']){
  context.location.hash='#'+view;
  run('render()');
  check();
 }
 run('detail(P.items[0]);sources();uploader()');check();
 await run('loadFiles(files)');
 assert.equal(run('P.th'),20);
 context.other=lang==='en'?'de':'en';
 run("filter='btc';sim.discount='5,5';langSelect.value=other;langSelect.onchange()");
 assert.equal(run('lang'),context.other);
 assert.equal(run('P.th'),20);
 run("langSelect.value=code;langSelect.onchange()");
 assert.equal(run('lang'),lang);
 assert.equal(run('P.th'),20);
 assert.equal(run('filter'),'btc');
 assert.equal(run('number(sim.discount)'),5.5);
 assert.equal(context.document.documentElement.dir,meta[lang].dir);
 assert.ok(run('warsPanel()').includes(messages[lang].protection));
 run('sources();uploader()');check();
}
console.log(languages.length+' languages, 40 menus, 5 views, dialogs, CSV import, Miner Wars and state retention OK');
