const fields=['vip','service','solo','liquid','locked','target']
function paintDiscount(){
 const value=id=>Number(q(id).value)
 const simulateDiscount=vipLevel=>calculations.calculateMaintenanceDiscount({
   hashrateTH:v[3],efficiencyWPerTH:v[4],btcUsd:v[0],gmtUsd:v[1],
   vipLevel,serviceDays:value('service'),soloPct:value('solo'),
   walletGMT:value('liquid'),lockedGMT:value('locked')
 })
 const level=value('vip')
 const r=simulateDiscount(level)
 if(q('discount-preview').open){
   // Platinum+ grants at least Platinum I. Preserve a higher existing tier.
   const preview=simulateDiscount(Math.max(7,level))
   q('preview-rank').textContent=r.vipName+' → '+preview.vipName
   const cost=x=>num(x.daily.usd,6)+' USD'
   q('preview-cost').textContent=cost(r)+' → '+cost(preview)
 }
 const percent=n=>num(n)+'%'
 for(const id of ['vip','service','solo','target']){
   const slider=q(id)
   slider.style.setProperty('--p',100*(value(id)-slider.min)/(slider.max-slider.min)+'%')
 }
 q('rank').textContent=r.vipName+' · '+percent(r.vipPct)
 q('streak').textContent=value('service')+'/10 · '+percent(r.servicePct)
 q('soloValue').textContent=percent(value('solo'))
 for(const [id,output] of [['vip','rank'],['service','streak'],['solo','soloValue']])
   q(id).setAttribute('aria-valuetext',q(output).textContent)
 q('total').textContent=percent(r.totalPct)
 q('base').textContent=percent(r.basePct)
 q('balance').textContent=num(r.balance,8)+' GMT'
 q('token').textContent=percent(r.tokenPct)
 q('parts').textContent=t('Base')+' '+percent(r.basePct)+' + GMT '+percent(r.tokenPct)
 q('perDay').textContent=money(r.daily.usd)+' · '+num(r.daily.gmt)+' GMT / '+t('Day')
 q('warning').textContent=r.walletShort&&r.balance>0?t('Insufficient wallet balance for daily maintenance.'):''
 const tier=r.tiers[value('target')-1]
 q('goal').textContent=percent(tier.pct)+' · '+new Intl.NumberFormat(locale,{style:'unit',unit:'day',unitDisplay:'long'}).format(tier.days)
 q('target').setAttribute('aria-valuetext',percent(tier.pct))
 for(const b of q('tiers').children)b.setAttribute('aria-pressed',Number(b.value)===tier.pct)
 const line=(key,a,up=false)=>{
   const tokens=up?Math.ceil(a.gmt*100)/100:a.gmt
   return '<div class=row><label>'+t(key)+'</label><div><b dir=ltr>'+num(tokens,up?2:4)+' GMT</b><small>'+money(a.usd)+'</small></div></div>'
 }
 q('card').innerHTML=line('Required',tier.required,true)+line('Missing',tier.missing,true)+
   '<h3>'+t('Savings vs. base')+'</h3>'+line('Day',tier.savings)+line('Month',tier.monthly)
}
for(const n of [1,5,10,15,20]){
 const b=document.createElement('button')
 b.textContent=n+'%';b.value=n
 b.onclick=()=>{q('target').value=n;paintDiscount()}
 q('tiers').append(b)
}
for(const id of fields){
 const el=q(id)
 el.oninput=()=>{
   if(el.valueAsNumber<0)el.value=0
   paintDiscount()
 }
 el.onblur=()=>{if(!el.value){el.value=0;paintDiscount()}}
}
function resetCalc(){
 q('discount-preview').open=false
 for(const id of fields)q(id).value=q(id).defaultValue
 v.splice(3,2,...defaults.slice(3,5))
 q('message').textContent=''
 calc()
}
