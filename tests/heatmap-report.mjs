import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const read=path=>fs.readFileSync(new URL('../docs/'+path,import.meta.url),'utf8')
const ctx={window:{}}
vm.createContext(ctx)
for(const name of ['hashfarm-calculations','heatmap-report'])vm.runInContext(read('scripts/'+name+'.js'),ctx)
const {weather,model}=ctx.window.HeatmapReport
const calc=(w,p,s,d)=>ctx.HashFarmCalculations.calculateMining({hashrateTH:100,efficiencyWPerTH:w,btcUsd:p,gmtUsd:1,satPerTH:s,maintenanceDiscountPct:d})
const report=(btc,de=false,sim=false)=>model({btc,eurRate:0.9,s:49,diff:0,sim,btcChanged:sim,url:'https://hashfarm.me/#example'},calc,de)
const r=report(47927)
const german=report(47927,true)
const french=report(47927,'fr')
assert.equal(french.price,'43\u202f134,30 €')
assert.equal(french.miners[0].net,r.miners[0].net)
assert.match(french.post,/Météo du minage/)
assert.match(french.post,/Protection des gains/)
assert.match(report(50000,'fr',true).title,/Et si le bitcoin valait 45\s000 €/)
assert.match(model({btc:50000,s:49,diff:-5,sim:true,eurRate:0.9},calc,'fr').title,/baissait de 5 %/)
assert.throws(()=>model({btc:47927,s:49},calc,'fr'),/Missing EUR rate/)
assert.equal(german.price,'43.134,30 €')
assert.equal(r.price,'$47,927')
assert.equal(german.miners[0].net,r.miners[0].net)
assert.equal(german.pct(15,5),r.pct(15,5))
assert.equal(report(50000,true,true).title,'Was, wenn Bitcoin bei 45.000 € steht?')
for(const eurRate of [null,undefined,NaN,0,-1])assert.throws(()=>model({btc:47927,s:49,eurRate},calc,true),/Missing EUR rate/)
// Exercise the PNG text drawing path without browser fonts or remote assets.
ctx.Image=class { async decode(){throw Error('offline')} }
ctx.Path2D=class {}
for(const [de,m] of [['de',german],['en',r],['fr',french]]){
 assert(m.post.includes('$BTC '+m.price))
 const labels=[]
 const canvasContext=new Proxy({
  fillText:t=>labels.push(t),createLinearGradient:()=>({addColorStop(){}})
 },{get:(obj,key)=>obj[key]??(()=>{})})
 await ctx.window.HeatmapReport.draw({getContext:()=>canvasContext},{now:new Date(),diff:0,sim:false},m,de)
 if(m===french){
  assert(labels.includes('Gains nets selon la remise (%)'))
  assert(!labels.join(' ').match(/undefined|Break-even|discount|Rabatt/))
 }
 assert(labels.some(label=>label.startsWith('BTC '+m.price+' ')))
}
assert.equal(r.miners[0].value,'+5.75%')
assert.equal(r.miners[1].value,'−8.82%')
assert.equal(r.miners[0].need,'9.29%')
assert.equal(r.miners[1].need,'21.43%')
assert.equal(r.be,'13.18 W/TH')
assert.equal(r.badge,'🌧️')
assert.equal(r.post.match(/Reward Protection/g).length,1)
assert.match(report(47927,true).post,/15 W\/TH → −8,82%\n🛡️ Reward Protection/)
assert.equal(report(30000).post.match(/Reward Protection/g).length,2)
assert.equal(report(30000).be,'< 12 W/TH')
assert.match(report(30000).miners[1].need,/⚠/)
assert.equal(report(100000).be,'> 20 W/TH')
assert.equal(report(100000).miners[0].need,'0%')
assert(!report(100000).post.includes('Protection'))
assert.equal(weather(25),'☀️')
assert.equal(weather(30),'☀️')
assert.equal(weather(30.01),'🌈')
assert.equal(report(50000).pct(13,0),0)
assert.equal(report(50000,false,true).title,'What if Bitcoin hits $50,000?')
for(const lang of ['en','de','fr'])for(const kind of ['','what-if/']){
 const page=read(lang+'/gomining-heatmap/'+kind+'index.html')
 assert(page.includes('twitter:card')&&page.includes('summary_large_image'))
 assert(page.includes('HashFarm-'+(kind?'What-If':'Weather')+(lang==='fr'?'-FR':lang==='de'?'-DE':'')+'.jpg'))
 assert(page.includes('name="robots" content="'+(kind?'noindex':'index')+',follow"'))
 assert(['EN','DE','FR'].every(code=>page.includes('>'+code+'</button>'))&&page.includes('heatmap-report.js'))
}
console.log('Heatmap report calculations, thresholds, translations and previews OK')
