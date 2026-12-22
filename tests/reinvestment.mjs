// Run with an optional path to an earlier docs/ to compare every row and chart point.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import vm from 'node:vm';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));
const reference = process.argv[2];
class FixedDate extends Date {
  constructor(...args) { super(...(args.length ? args : ['2026-12-22T12:00:00Z'])); }
}

function load(root, page) {
  const read = path => readFileSync(join(root, path),'utf8');
  const html = read(page+'.html').replace(/<!--[\s\S]*?-->/g,'');
  const fields = {};
  const attr = (source,key) => source.match(new RegExp('\\b'+key+'="([^"]*)"'))?.[1];
  for (const [tag] of html.matchAll(/<input\b[^>]*>/gi)) {
    const id = attr(tag,'id');
    if (id) fields[id] = {value:attr(tag,'value') ?? '', checked:/\schecked\b/.test(tag)};
  }
  for (const [tag,select] of html.matchAll(/(<select\b[^>]*>)[\s\S]*?<\/select>/gi)) {
    const options = tag.match(/<option\b[^>]*>/gi) ?? [];
    fields[attr(select,'id')] = {value:attr(options.find(o=>/\sselected\b/.test(o)) ?? options[0] ?? '','value') ?? ''};
  }
  const context = vm.createContext({
    Date:FixedDate, addEventListener(){}, alert(message){throw Error(message);},
    console:{log(){},warn(){},error:console.error},
    document:{getElementById:id=>fields[id]??null,addEventListener(){},querySelectorAll:()=>[]}
  });
  context.window = context;
  for (const path of ['priceMatrix.js','src/scripts/greedy-scripts.js','src/scripts/'+page+'.js'])
    vm.runInContext(read(path),context,{filename:path});
  for (const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInContext(script,context);
  function run(strategy, scenario) {
    const wars = strategy.endsWith('-mw');
    const values = {
      'bitcoin-price-dropdown':70000,'gmt-token-price':0.33,'sat-TH':47,
      'farm-total-th':1000,'farm-efficiency':18,'miner-th':10,'miner-efficiency':15,
      'gmt-wallet-balance':scenario===1 ? 0 : 900,'locked-gmt':100,
      'weekly-additional-income':15,'vip-level-slider':4,'service-button-slider':4,
      'calculation-period':wars ? 12 : [84,12,3,1][scenario],
      'chart-period':wars ? 'cycles' : ['daily','weekly','monthly','yearly'][scenario]
    };
    for (const [id,value] of Object.entries(values)) if(fields[id]) fields[id].value=String(value);
    const toggles = {
      'miner-wars-toggle':wars,'dynamic-discount-enabled':scenario!==1,
      'service-button-enabled':scenario!==1,'greedy-miner-enabled':scenario>=2,
      'target-is-greedy-toggle':scenario===3,'save-first-toggle-v2-mw':scenario===1
    };
    for (const [id,value] of Object.entries(toggles)) if(fields[id]) fields[id].checked=value;
    context.strategyName=strategy;
    const result = vm.runInContext('currentStrategy=strategyName;calculateReinvestmentStrategy()',context);
    assert.ok(result.results.length && result.chartData.labels.length, strategy);
    assert.ok(Object.values(result.summary).every(Number.isFinite),strategy+' invalid summary');
    return JSON.parse(JSON.stringify(result));
  }
  return {fields,run,strategies:Array.from(html.matchAll(/data-strategy="([^"]+)"/g),m=>m[1])};
}

for (const suffix of ['', '_mw']) {
  const page = 'reinvest-calculator_enh'+suffix;
  const current = load(docs,page);
  const old = reference && load(reference,page);
  if(old) assert.deepEqual(current.fields,old.fields);
  const strategies = ['auto','manual','controlled','controlledv2'];
  if(suffix) strategies.push('saving','auto-mw','manual-mw','controlledv2-mw','saving-mw');
  assert.deepEqual(current.strategies.sort(),strategies.sort());
  for(const name of strategies) for(let i=0;i<4;i++) {
    const result = current.run(name,i);
    if(old) assert.deepEqual(result,old.run(name,i),name+' scenario '+i);
  }
  console.log(page,Object.keys(current.fields).length,'controls,',strategies.length*4,old?'matching simulations':'simulations passed');
}
