const baseRows=[12,13,14,15,16,17,18,19,20,22,24,26,28],discounts=[0,10,15,20,25,31],changes=[-20,-10,0,10,20]
const params=new URLSearchParams(location.hash.slice(1))
const param=(key,min,max,def)=>params.get(key)?.trim()&&+params.get(key)>=min&&+params.get(key)<=max?+params.get(key):def
let roundedNetwork=false
let share=params.get('view')!=='price',fine=params.get('fine')==='1',mode=Math.round(param('mode',0,2,0)),col=Math.round(param('col',0,4,2))
let watt=param('w',.00001,1e9,17),rate=param('rate',0,31,20)
let ownW=params.has('w')?watt:null,ownD=params.has('rate')?rate:null
if(param('btc',.00001,1e9,0)&&param('sat',.00001,1e9,0)){
 v[0]=+params.get('btc');v[2]=+params.get('sat')
 manual[0]=manual[2]=true
 roundedNetwork=params.get('network')==='1'&&v[2]>=1
 v[6]=Math.round(param(params.has('dif')?'dif':'difficulty',-30,30,0))
}
v[5]=param(params.has('disc')?'disc':'discount',0,31,20)
const mergeRow=(a,x)=>x===null?a:[...new Set([...a,x])].sort((a,b)=>a-b)
const rowList=(fine,x)=>mergeRow(fine?Array.from({length:33},(_,i)=>12+i/2):baseRows,x)
const calc=(w,p,s,d)=>calculations.calculateMining({hashrateTH:100,efficiencyWPerTH:w,btcUsd:p,gmtUsd:1,satPerTH:s,maintenanceDiscountPct:d})
const press=(id,on)=>q(id).setAttribute('aria-pressed',String(on))
function scenario(personal){
 const hash=new URLSearchParams({btc:v[0],sat:satBase(),dif:v[6],disc:v[5],view:share?'net':'price',fine:+fine})
 if(roundedNetwork||!manual[2]&&marketFeed?.rates[2])hash.set('network',1)
 if(!share)hash.set('mode',mode)
 if(personal){hash.set('w',watt);hash.set('rate',rate);if(!share)hash.set('col',col)}
 return '#'+hash
}
q('lang').onchange=()=>{
 const next=q('lang').value
 try{localStorage.hfLanguage=next}catch{}
 location.assign('/'+next.toLowerCase()+'/gomining-heatmap/'+(manual[0]||manual[2]||v[6]||ownW!==null||fine||!share||watt!==17||rate!==20?scenario(true):''))
}
window.addEventListener('hashchange',()=>location.reload())
function render(){
 paintHeader()
 const grid=q('heatGrid'),s=effectiveSat(),b=v[0]
 const rows=rowList(fine,ownW),cols=share?mergeRow(discounts,ownD):changes.map(k=>b*(100+k)/100)
 if(!rows.includes(watt))watt=rows.reduce((a,x)=>Math.abs(a-watt)<=Math.abs(x-watt)?a:x)
 const unit=share?'%':['USD','USD','sat'][mode]
 q('priceControls').hidden=share
 q('axes').textContent=share?t('Discount')+' · '+words[1]+' (%)':'BTC (USD) · 100 TH'
 q('hmDiff').textContent=pct()+' · '+num(s,4)+' sat/TH'
 q('fine').textContent=fine?words[15]:num(.5)+' W/TH'
 press('netView',share);press('pricesView',!share);press('fine',fine)
 Array.from(q('units').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===mode))
 grid.classList.toggle('wide',cols.length>6)
 grid.setAttribute('aria-label',words[share?1:2])
 grid.tHead.innerHTML='<tr><th scope="col">W/TH</th>'+cols.map((x,j)=>'<th scope="col" class="'+((share?x===rate:j===col)?'picked':'')+'">'+(share?num(x,5)+'%':num(x,x<100?3:0))+'</th>').join('')+'</tr>'
 grid.tBodies[0].innerHTML=rows.map(w=>'<tr><th scope="row" class="'+(w===watt?'picked':'')+'">'+num(w,5)+'</th>'+cols.map((x,j)=>{
  const r=calc(w,share?b:x,s,share?x:v[5]),ratio=r.net.usd/r.gross.usd*100
  const val=share?ratio:mode===2?r.net.sats:r.net.usd*(mode===1?30:1)
  const signed=n=>(val>0?'+':'')+num(val,n)
  const active=w===watt&&(share?x===rate:j===col)
  const context=num(w,5)+' W/TH · '+(share?num(x,5)+'%':'$'+num(x))
  const result=signed(mode===2&&!share?0:2)+' '+unit
  if(active)q('resultBar').innerHTML='<span>'+context+'</span><b style="color:'+(val>=0?'#84f1cc':'#ffa6be')+'">'+result+'</b><span>Break-even BTC $'+num(r.maintenance.usd*1e8/r.dailyRewardSats,0)+'</span>'
  const bg=Math.abs(ratio)<1e-8?'#37334c':ratio>0?'hsl(165 65% '+(16+Math.min(14,ratio*.4))+'%)':'hsl(345 52% '+(20+Math.min(18,-ratio*.45))+'%)'
  return '<td><button data-w="'+w+'" data-j="'+j+'" data-x="'+x+'" aria-pressed="'+active+'" aria-label="'+context+' · '+result+'" style="background:'+bg+'">'+signed(share?(Math.abs(val)<.5?2:0):mode===2?0:2)+(share?'<span class="pc">%</span>':'')+'</button></td>'
 }).join('')+'</tr>').join('')
}
q('heatGrid').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 watt=+btn.dataset.w
 if(share)rate=+btn.dataset.x
 else col=+btn.dataset.j
 render();q('heatGrid').querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
q('fine').onclick=()=>{fine=!fine;render()}
q('diffView').onclick=()=>{show(2);q('prices').scrollIntoView()}
q('netView').onclick=()=>{share=true;render()}
q('pricesView').onclick=()=>{share=false;render()}
Array.from(q('units').children).forEach((el,i)=>el.onclick=()=>{mode=i;render()})
q('take').onclick=()=>{
 q('farm').open=false
 ownW=watt=Math.max(.00001,saved[1])
 ownD=rate=v[5]=Math.min(31,Math.max(0,saved[2]))
 col=2;share=true
 q('hmDiscount').replaceChildren();control('hmDiscount',5)
 q('message').textContent=t('Farm copied. Changes here stay in the calculator.')
}
control('hmDiscount',5)
