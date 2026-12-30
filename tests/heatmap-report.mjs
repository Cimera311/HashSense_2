import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const read=path=>fs.readFileSync(new URL('../docs/'+path,import.meta.url),'utf8')
const ctx={window:{}}
vm.createContext(ctx)
for(const name of ['hashfarm-calculations','heatmap-report'])vm.runInContext(read('scripts/'+name+'.js'),ctx)
const {weather,model}=ctx.window.HeatmapReport
const calc=(w,p,s,d)=>ctx.HashFarmCalculations.calculateMining({hashrateTH:100,efficiencyWPerTH:w,btcUsd:p,gmtUsd:1,satPerTH:s,maintenanceDiscountPct:d})
const report=(btc,de=false,sim=false)=>model({btc,s:49,diff:0,sim,btcChanged:sim,url:'https://hashfarm.me/#example'},calc,de)
const r=report(47927)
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
for(const lang of ['en','de'])for(const kind of ['','what-if/']){
 const page=read(lang+'/gomining-heatmap/'+kind+'index.html')
 assert(page.includes('twitter:card')&&page.includes('summary_large_image'))
 assert(page.includes('HashFarm-'+(kind?'What-If':'Weather')+(lang==='de'?'-DE':'')+'.jpg'))
 assert(page.includes('name="robots" content="'+(kind?'noindex':'index')+',follow"'))
 assert(page.includes('id="reportDE"')&&page.includes('heatmap-report.js'))
}
console.log('Heatmap report calculations, thresholds, translations and previews OK')
