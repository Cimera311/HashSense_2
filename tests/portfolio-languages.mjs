// Run from the repository root with Node 24 after generating the localized pages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {settlements} from '../docs/hub/wars.js';
import * as D from '../docs/hub/data.js';
import {forecast,protectionLog,copy} from '../docs/hub/tomorrow.js';
import {accounts} from '../docs/hub/accounts.js';
import {messages} from '../docs/hub/messages.js';
const read=p=>fs.readFileSync(new URL('../docs/'+p,import.meta.url),'utf8');
const values=new Map(), listeners={};
const sessionStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
const window={addEventListener:(k,fn)=>listeners[k]=fn};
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
const context=vm.createContext({...D,HashFarmCard:{label:()=>"Share"},settlements,accounts,forecast,protectionLog,copy,window,messages,sessionStorage,navigator:{languages:['de']},URL,URLSearchParams,history:{replaceState(){}},
 location:{search:'?lang=de',hash:'#home',href:'https://hashfarm.me/portfolio-hub.html'},
 document:{body:{classList:{toggle(){}}},getElementById:el,documentElement:{},querySelector:el,querySelectorAll:()=>[],addEventListener(){}}});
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
 for(const view of ['home','miners','income','data','lab','wallet']){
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
console.log(languages.length+' languages, 40 menus, 6 views, dialogs, CSV import, Miner Wars and state retention OK');

// Exercise only the inventory transformations. No account or network is needed.
const uuid='00000000-0000-4000-8000-000000000000';
const bucket='https://storage.googleapis.com/gmt-gendalf-prod/';
const imageUrl=bucket+uuid+'-111-'+uuid+'.png';
const smallImageUrl=bucket+uuid+'-111-'+uuid+'-small.png';
const legacy='https://storage.googleapis.com/gmt-public-prod/nft/greedy_miner_1.jpeg';
for(const name of ['getthemall-export','miners-exportall_purchase_upgrades_sales_current_approved']){
 const body=read('src/scripts/console_scripts/gomining-'+name+'.js');
 const funcs=['getCollectionName','formatNumber','parseCurrentMiners','generateCurrentMinersCSV'].map(fn=>
   body.match(new RegExp('function '+fn+'\\([\\s\\S]*?\\n}'))[0]).join('\n');
 const miners=[
   {id:111,name:'Mine; "A"',power:4.5,energyEfficiency:15,imageUrl:imageUrl+'?private=example',smallImageUrl},
   {id:222,name:'Greedy',power:2,energyEfficiency:12,imageUrl:legacy},
   {id:333,name:'Missing',power:1,energyEfficiency:20},
   {id:444,name:'Rejected',power:1,energyEfficiency:20,imageUrl:'https://example.org/a.png',smallImageUrl:'=1+1'}
 ];
 const inventory=vm.runInNewContext(funcs+'\ngenerateCurrentMinersCSV(parseCurrentMiners(miners))',{miners});
 assert.doesNotMatch(inventory,/private|example.org|=1\+1/);
 const {data}=await D.ingest([csv(inventory)],{});
 const p=D.portfolio(data,0);
 assert.equal(p.th,8.5);
 assert.equal(p.items[0].name,miners[0].name);
 assert.deepEqual(p.items.map(m=>m.image),[imageUrl,legacy,'','']);
 assert.equal(p.items[0].thumbnail,smallImageUrl);
 context.sample=data;
 run('demo=false;data=sample;photosEnabled=false;refresh()');
 assert.doesNotMatch(run('minerRow(P.items[0])'),/<img/);
 assert.match(run('photoSetting()'),/2 \/ 4/);
 run('photosEnabled=true');
 assert.ok(run('minerRow(P.items[0])').includes('src="'+smallImageUrl+'"'));
 assert.ok(run('rig(P.items[0],true)').includes('src="'+imageUrl+'"'));
 assert.doesNotMatch(run('minerRow(P.items[2])'),/<img/);
 assert.doesNotMatch(run('hidden=true;minerRow(P.items[0])'),/<img/);
 run('hidden=false');
 for(const url of [imageUrl.replace('-111-','-222-'),bucket+'../other.png',bucket+'%2e%2e/other.png','https://storage.googleapis.com/other/p.png','javascript:alert(1)']){
   assert.equal(D.portfolio({farm:[{'Miner ID':'111',imageUrl:url}]},0).items[0].image,'');
 }
}
console.log('Inventory images OK: both exporters, quoted names, old collections, IDs, fallback and privacy');

// Same-tab navigation creates fresh JS contexts, sharing only browser storage.
const inventory='Miner ID;Miner Name;Hashrate;Energy Efficiency;Unit;Status\n1;First;10;12;TH;active\n2;Second;30;20;TH;active\n3;AI Box;2;;TF;active';
context.files=[csv(inventory),context.files[1]];
run('demo=true;hidden=true;photosEnabled=true');
await run('loadFiles(files)');
assert.equal(values.get('hfHubFarm'),'[40,18]');
const localStorage={hfDemo3:'[600,15,0]'};
for(const slug of ['gomining-calculator','gomining-maintenance-discount-calculator']){
 const html=read('de/'+slug+'/index.html');
 const part=html.slice(html.indexOf('function readFarm()'),html.indexOf('function control('));
 let back;
 const result=vm.runInNewContext(part+';JSON.stringify(saved)',{localStorage,sessionStorage,window:{addEventListener(k,f){back=f}}});
 assert.equal(result,'[40,18,0]');
 assert.ok(back);
 assert.equal(localStorage.hfDemo3,'[600,15,0]');
}
const returning=vm.createContext({...D,HashFarmCard:{label:()=>"Share"},settlements,accounts,forecast,protectionLog,copy,window,messages,sessionStorage,document:context.document,location:context.location,navigator:context.navigator,URL,URLSearchParams,history:context.history});
const rerun=cmd=>vm.runInContext(cmd,returning);
rerun(source+'\nrefresh()');
assert.ok(rerun('!demo&&P.th===40&&P.w===18&&P.tf===2&&data.wars.length===1&&hidden&&photosEnabled'));
let reloads=0;
returning.location.reload=()=>reloads++;
listeners.pageshow({persisted:true});
assert.equal(reloads,0);
context.files=[csv(inventory.replace('30;20','30;'))];
await run('loadFiles(files)');
assert.equal(values.has('hfHubFarm'),false);
listeners.pageshow({persisted:true});
assert.equal(reloads,1);
run('data={};demo=false;remember()');
assert.equal(values.size,0);
context.files=[csv(inventory)];
await run('loadFiles(files)');
sessionStorage.setItem=()=>{throw Error('quota')};
run('remember(true)');
assert.ok(run('storageFailed&&P.th===40'));
assert.equal(values.size,0);
console.log('Hub → calculators → Hub: tab storage, AI separation, weighted W/TH, saved discount, pageshow, incomplete CSV, reset and quota OK');

// Exercise the market strip with deterministic quotes, including unavailable data.
const current=Date.now();
const prices={rates:[
 {value:46000,at:current,source:'CoinGecko'},
 {value:.3222,at:current,source:'HashFarm',daily:true},
 {value:47,raw:46.8,difficulty:1e14,average:10000,count:144,source:'mempool.space',at:current}
],running:false};
window.HashFarmPrices={create:()=>prices};
el('hubQuotes').children=['btc','gmt','sat'].map(el);
values.set('hfHubFarm','[1010,17.1]');
let prefs='[250,15,12]';
const strip=vm.createContext({...D,HashFarmCard:{label:()=>"Share"},settlements,accounts,forecast,protectionLog,copy,window,messages,sessionStorage,document:context.document,location:context.location,navigator:context.navigator,URL,URLSearchParams,history:context.history,
 localStorage:{getItem:k=>k==='hfDemo3'?prefs:null,setItem:(k,v)=>{assert.equal(k,'hfDemo3');prefs=v}}});
const evaluate=cmd=>vm.runInContext(cmd,strip);
evaluate(source);
for(const lang of languages){
 const html=read(lang.toLowerCase()+'/gomining-portfolio/index.html');
 for(const part of ['id="hubQuotes"','id="hubFarm"','/scripts/hashfarm-prices.js','https://mempool.space','https://api.coingecko.com'])assert.ok(html.includes(part));
 strip.langCode=lang;
 evaluate('applyLanguage(langCode);hidden=false;paintProfile();paintQuotes();farmEditor();quoteDialog(2)');
 assert.match(el('hubFarm').innerHTML,/CSV.*W\/TH/);
 assert.match(el('gmt').innerHTML,/GMT \*/);
 assert.match(el('quoteDetails').innerHTML,/mempool.space/);
 assert.doesNotMatch(el('quoteDetails').innerHTML,/NaN|undefined/);
}
evaluate('hidden=true;paintProfile()');
assert.doesNotMatch(el('hubFarm').innerHTML,/W\/TH/);
assert.equal(evaluate('headerFarm().values.join()'),'1010,17.1,12');
prices.rates[0]=null;
evaluate('paintQuotes()');
assert.match(el('btc').innerHTML,/–/);
['250,5','19','0'].forEach((value,i)=>el('hfValue'+i).value=value);
evaluate('saveProfile()');
assert.equal(prefs,'[250.5,19,0]');
assert.ok(!values.has('hfHubFarm'));
console.log('Market strip: 20 locales, feed, details, fallback, privacy and shared farm edit OK');

// No customer data: synthetic rows for the account views.
sessionStorage.setItem=(k,v)=>values.set(k,v);
context.bankRows={
 wallet:[{'Wallet ID':'42',Gesamtbalance:'1.03'},{'Wallet ID':'2',Gesamtbalance:'0.3',Asset:'BTC'}],
 cards:[{'Karten-ID':'123','Nummer (maskiert)':'1234****2222',Status:'ACTIVE'}],
 payments:[{'Karten-ID':'123',Datum:'2026-07-14',Haendler:'<shop>',Asset:'USDC',Status:'completed','Betrag mit Vorzeichen':'-2,01','Betrag EUR':'1,80'}],
 assets:[{Asset:'USDC',Guthaben:'1.5'}]
};
context.location.hash='#wallet';
for(const language of languages){
 context.code=language;
 run("applyLanguage(code);hidden=false;data=bankRows;bank.tab='cards';refresh()");
 assert.match(el('screen').innerHTML,/bank-payment/);
 assert.doesNotMatch(el('screen').innerHTML,/<shop>|1234\*\*/);
 check();
 run("bank.tab='wallet';render()");
 assert.match(el('screen').innerHTML,/walletUnit0/);
 assert.doesNotMatch(el('screen').innerHTML,/walletUnit1/);
 check();
 run("hidden=true;render()");
 assert.doesNotMatch(el('screen').innerHTML,/walletUnit0|1\.03/);
}
run("hidden=false;demo=false;bank.units={'id:42':'ETH'};remember();bank.units={};restoreImports()");
assert.equal(run("bank.units['id:42']"),'ETH');
run("data={};resetBank(['wallet'])");
assert.equal(run('Object.keys(bank.units).length'),0);
console.log('Cards & Wallet in all languages, privacy and currency labels OK');

prices.rates[0]={value:60000,at:current,source:'Test'};
strip.location.hash='#income';
strip.testData={
 farm:[{'Miner ID':'1','Miner Name':'Miner <A>',Hashrate:'10','Energy Efficiency':'12',Unit:'TH'},
       {'Miner ID':'2','Miner Name':'Miner B',Hashrate:'10','Energy Efficiency':'30',Unit:'TH'}],
 detail:[{'NFT ID':'1',Datum:'2026-10-12','BTC Einnahme (value)':'0','Reward Protection':'ja'}],
 wars:[{'Wars Woche Ende':'2026-10-14','Total Reward (BTC)':'0,00007',Status:'exported'}]
};
for(const code of languages){
 strip.langCode=code;
 assert.equal(copy[code].split('|').length,10);
 evaluate("applyLanguage(langCode);hidden=false;resetIncome();data=testData;refresh()");
 assert.match(el('screen').innerHTML,/rpMethod/);
 assert.doesNotMatch(el('screen').innerHTML,/source-wars|Miner <A>/);
 assert.equal(evaluate("estimate().r.stopped"),1);
 evaluate("edits.btc='120000';updateForecast()");
 assert.equal(evaluate("estimate().r.stopped"),0);
 evaluate("forecastFilter='paused';updateForecast()");
 assert.ok(el('rpRows').innerHTML.includes(messages[code].noResults));
 evaluate("miningView='history';render()");
 assert.match(el('screen').innerHTML,/rpDay/);
 assert.ok(el('screen').innerHTML.includes(copy[code].split('|')[4]));
 evaluate("incomeMode='wars';render()");
 assert.match(el('screen').innerHTML,/source-wars/);
 assert.doesNotMatch(el('screen').innerHTML,/rpDay|rpMethod/);
 evaluate("incomeMode='mining';miningView='tomorrow';hidden=true;render()");
 assert.doesNotMatch(el('screen').innerHTML,/rpMethod|rp-miner/);
 check();
}
console.log('Income switch, preview, historical protection, privacy and filters in all 20 languages OK');
