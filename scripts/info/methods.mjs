import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'

const copy = Object.fromEntries(fs.readFileSync(new URL('./methods.txt',import.meta.url),'utf8').trim().split(/\r?\n/).map(line=>{
 const [key,...words]=line.split('|')
 assert(words.length===7 && words.every(s=>s && !/[<>]/.test(s)),key)
 return [key,words]
}))
const answers=Object.fromEntries(fs.readFileSync(new URL('./answers.txt',import.meta.url),'utf8').trim().split(/\r?\n/).map(line=>{
 const [key,mining,maintenance]=line.split('|')
 assert(mining.includes('{net}') && maintenance.includes('{raw}') && maintenance.includes('{cost}') && !/[<>]/.test(line))
 return [key,[mining,maintenance]]
}))
const ctx={}
vm.runInNewContext(fs.readFileSync(new URL('../../docs/scripts/hashfarm-calculations.js',import.meta.url),'utf8'),ctx)
const {calculateMining,calculateEffectiveSatPerTH,calculateMaintenanceDiscount}=ctx.HashFarmCalculations
const inputs={hashrateTH:100,btcUsd:60000,gmtUsd:0.30,satPerTH:49,days:1}
const rows=[12,15,20,25,28].map(efficiencyWPerTH=>{
 const base={...inputs,efficiencyWPerTH}
 const full=calculateMining(base)
 const discounted=calculateMining({...base,maintenanceDiscountPct:20})
 const tier=calculateMaintenanceDiscount(base).tiers[19]
 const actual=calculateMaintenanceDiscount({...base,walletGMT:tier.required.gmt})
 assert.equal(actual.tokenPct,20)
 assert(Math.abs(actual.daily.usd-discounted.maintenance.usd)<1e-8)
 return {efficiencyWPerTH,full,discounted,tier}
})
const {full,discounted,tier}=rows[1]
const sat=calculateEffectiveSatPerTH(inputs.satPerTH,10)
// Guard the published unit prices and assumptions against a change of model.
assert.equal(full.service.usd.toFixed(2),'0.89')
assert.equal(full.electricity.usd.toFixed(2),'1.80')
assert.equal(tier.days,360)
assert.equal(discounted.net.usd.toFixed(3),'0.788')

export function methods(discount,{meta,translate}){
 const strings={}
 function render(lang){
  const words=copy[lang], dict=strings[lang]={}
  const phrase=(key,value)=>{
   dict[key]=value
   return '<span data-method="'+key+'">'+value+'</span>'
  }
  const key=name=>phrase(name,translate(lang,name))
  const n=(x,d=2)=>Number(x).toLocaleString(meta[lang].locale,{minimumFractionDigits:d,maximumFractionDigits:d})
  const amount=(x,d=2)=>phrase(x.toFixed(d)+'_'+d,n(x,d))
  const math=expr=>'<bdi dir="ltr">'+expr+'</bdi>'
  const line=(name,expr)=>'<li>'+key(name)+' '+math(expr)+'</li>'
  const lead=answers[lang][Number(discount)].replace('{net}',n(discounted.net.usd)).replace('{raw}',n(full.maintenance.usd)).replace('{cost}',n(discounted.maintenance.usd))
  const headers=discount?[key('Efficiency'),key('Maintenance')+' (0%)',key('Maintenance')+' (20%)']:[key('Efficiency'),key('Maintenance'),key('Net profit')]
  const body=rows.map(({efficiencyWPerTH:w,full:a,discounted:b})=>{
   const values=discount?[a.maintenance.usd,b.maintenance.usd]:[b.maintenance.usd,b.net.usd]
   return '<tr><th scope="row">'+math(w+' W/TH')+'</th>'+values.map(v=>'<td>'+math(amount(v))+'</td>').join('')+'</tr>'
  }).join('')
  const costs=line('Electricity','100 TH × 15 W/TH × 24 h ÷ 1 000 × '+amount(.05)+' USD/kWh = '+amount(full.electricity.usd)+' USD')+
   line('Service','100 TH × '+amount(.0089,4)+' USD/TH = '+amount(full.service.usd)+' USD')+
   line('Maintenance','('+amount(full.electricity.usd)+' + '+amount(full.service.usd)+') × (1 − 20%) = '+amount(discounted.maintenance.usd,3)+' USD')
  const reward=line('Gross rewards','100 TH × 49 sat/TH = '+amount(full.dailyRewardSats,0)+' sat = '+amount(full.dailyRewardSats/1e8,6)+' BTC = '+amount(full.gross.usd)+' USD')+
   line('Net profit',amount(full.gross.usd)+' USD − '+amount(discounted.maintenance.usd,3)+' USD = '+amount(discounted.net.usd,3)+' USD')
  const detail=discount?
   '<p>'+key('Base')+' = VIP + '+key('Daily Service')+' + Solo Mining. '+phrase('rule',words[4])+'</p><p>'+key('Base')+' 0% · '+math('1 GMT = '+amount(inputs.gmtUsd)+' USD')+'</p><p>'+key('Required')+' (20%)<br>'+math(tier.days+' × '+amount(full.maintenance.usd)+' USD ÷ '+amount(inputs.gmtUsd)+' USD/GMT = '+amount(tier.required.gmt,0)+' GMT')+'</p>':
   '<p>'+phrase('rule',words[3])+'</p><p>'+key('Difficulty change')+' '+math('+10% → 49 ÷ (1 + 10%) ≈ '+amount(sat)+' sat/TH')+'</p>'
  return `<details id="hf-method" class="hf-method">
<summary><span>${phrase('question',words[discount?1:0])}</span></summary>
<p>${phrase('note',words[2])}</p>
<p><strong>${phrase('answer',lead)}</strong></p>
${discount?'':'<p>'+math('1 BTC = '+amount(inputs.btcUsd,0)+' USD · 49 sat/TH')+' / '+key('Day')+'</p>'}
<table><caption>100 TH · USD / ${key('Day')}${discount?'':' · '+key('Discount')+' 20%'}</caption>
<thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${body}</tbody></table>
<h3>${phrase('method',words[6])} · ${phrase('case',words[5])}</h3>
<ul>${costs}${discount?'':reward}</ul>${detail}
<p>GoMining · <a href="https://docs.gomining.com/en/product/miners/maintenance-fees-and-discounts">${key('Maintenance')}</a> · <a href="https://docs.gomining.com/en/product/miners/rewards">${key('Gross rewards')}</a> · <a href="/scripts/hashfarm-calculations.js">HashFarm JS</a></p>
</details>`
 }
 const pages=Object.fromEntries(Object.keys(meta).map(l=>[l,render(l)]))
 const script=`<script>
function updateMethod(language){
 const values=${JSON.stringify(strings).replaceAll('<','\\u003c')}[language]
 for(const el of document.querySelectorAll('#hf-method [data-method]'))el.textContent=values[el.dataset.method]
}
</script>`
 return lang=>pages[lang]+script
}
