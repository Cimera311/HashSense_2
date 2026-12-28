(()=>{
const $=q
const canvas=$('art'),ctx=canvas.getContext('2d'),miner=new Image()
miner.src='/assets/mining/first-miner.webp'
const en=(v,n=2)=>v.toLocaleString('en-US',{maximumFractionDigits:n})
const signedEn=(v,n)=>Math.abs(v)<1e-8?'0':(v>0?'+':'−')+en(Math.abs(v),n)
let data,personal=false,file,version=0
function capture(){
 const btc=v[0],sat=v[2],diff=v[6],feed=marketFeed
 const now=new Date(),fresh=[0,2].every(i=>!manual[i]&&feed.rates[i]&&!feed.rates[i].daily&&now-feed.rates[i].at<900000)
 return {btc,sat,diff,s:effectiveSat(),farmHash:scenario(true),marketHash:scenario(false),now,
 label:fresh&&!diff?'LIVE ESTIMATE':'SIMULATION',watt,col,rate,share,mode,fine,discount:v[5]}
}
function link(){return location.origin+location.pathname+(personal?data.farmHash:data.marketHash)}
function draw(){
 const {btc,s,diff,now,label,watt,col,rate,share,mode,fine,discount}=data
 const rows=rowList(fine,personal?watt:null)
 const columns=share?mergeRow(discounts,personal?rate:null):changes.map(k=>btc*(100+k)/100)
 const height=1600+Math.max(0,rows.length-13)*72
 canvas.height=height
 const purple='#c8adff',white='#faf9ff',muted='#c2bdd5'
 function text(x,y,str,size,color=white,width=1450,align='left',weight=700){
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial, sans-serif';ctx.textAlign=align;ctx.fillText(str,x,y,width)
 }
 ctx.fillStyle='#100d21';ctx.fillRect(0,0,1600,height)
 if(miner.naturalWidth){
  ctx.drawImage(miner,1040,-110,560,560)
  for(const [x,y,a,b] of [[1040,0,1240,0],[0,235,0,378]]){
   const g=ctx.createLinearGradient(x,y,a,b);g.addColorStop(0,x?'#100d21':'#100d2100');g.addColorStop(1,x?'#100d2100':'#100d21')
   ctx.fillStyle=g;ctx.fillRect(1040,0,560,450)
  }
 }
 const date=now.toISOString().slice(0,16).replace(' ','T').replace('T',' ')
 text(58,72,'HashFarm',52,white,245);text(314,72,'Hub',52,purple,105)
 text(465,69,label+'   /   '+date+' UTC',28,muted,645)
 text(54,181,'GoMining heatmap',96,white,1000)
 text(60,251,'BTC  $'+en(btc,5)+'    /    '+en(s,4)+' sat/TH per day'+(diff?'    /    Difficulty '+signedEn(diff,0)+'%':''),43,purple,1050)
 const unit=share?'Net share of gross rewards by maintenance discount':(['Daily USD','30-day USD','Daily sats'][mode]+' net per 100 TH   /   '+en(discount)+'% discount   /   BTC price in USD')
 text(60,324,unit,36,white,1460,'left',500)
 const dx=1340/columns.length
 text(58,395,'W/TH',36,muted,137)
 columns.forEach((v,j)=>text(206+(j+.5)*dx,395,share?en(v,5)+'%':'$'+en(v,2),40,white,dx-15,'center'))
 let selected
 rows.forEach((w,i)=>{
  const y=420+i*72
  text(174,y+51,en(w,5),41,white,128,'right')
  columns.forEach((v,j)=>{
   const x=206+j*dx,r=calc(w,share?btc:v,s,share?v:discount)
   const pct=r.net.usd/r.gross.usd*100
   const val=share?pct:mode===2?r.net.sats:r.net.usd*(mode===1?30:1)
   const active=personal&&w===watt&&(share?v===rate:j===col)
   if(active)selected={pct,val,v}
   const intensity=Math.min(1,Math.abs(pct)/45)**.73
   const rgb=(pct>0?[8,114,86]:[156,38,77]).map((a,k)=>Math.round(a*intensity+[47,38,65][k]*(1-intensity)))
   ctx.fillStyle='rgb('+rgb.join(',')+')'
   ctx.beginPath();ctx.roundRect(x+4,y+4,dx-8,64,13);ctx.fill()
   if(active){ctx.strokeStyle=white;ctx.lineWidth=5;ctx.stroke()}
   const precision=share?Math.abs(val)<.5?2:0:mode===2?0:2
   const small=Math.abs(val)>1e-8&&Math.abs(val)<.5*10**(-precision)
   const str=(small?(val<0?'−':' +')+'<'+10**(-precision):signedEn(val,precision))+(share?'%':'')
   text(x+dx/2,y+51,str,42,white,dx-26,'center')
  })
 })
 const at17=calc(17,btc,s,0),threshold=(1-at17.gross.usd/at17.maintenance.usd)*100
 let insight=threshold<=0?'17 W/TH covers costs even without a discount.':threshold>31?'At 17 W/TH, even 31% off falls short of costs.':'17 W/TH breaks even at ~'+en(threshold,2)+'% discount.'
 let title='Market  /  Break-even'
 if(personal){
  title='My Farm  /  '+watt+' W/TH  ·  '+en(share?selected.v:discount,5)+'% discount'+(share?'':'  ·  BTC $'+en(selected.v))
  const p=selected.pct
  insight=Math.abs(p)<1e-8?'Gross rewards cover costs exactly.':p>0?'I keep '+(p<.005?'<0.01':en(p))+'% of gross rewards.':'Costs exceed gross rewards by '+(-p<.005?'<0.01':en(-p))+'%.'
 }
 const y=height-169
 ctx.fillStyle=purple;ctx.fillRect(60,y-38,8,105)
 text(94,y,title,37,purple,1390)
 text(94,y+61,insight,48,white,1070)
 text(1540,y+61,'HashFarm.me',45,purple,336,'right')
 text(94,y+119,'Net after electricity and service fees   ·   $0.05/kWh   ·   $0.0089/TH/day',31,muted,1440,'left',400)
 return ['GoMining '+(personal?'· '+title:'heatmap')+' · '+label.toLowerCase(),'BTC $'+en(btc,5)+' · '+en(s,4)+' sat/TH/day'+(diff?' · Difficulty '+signedEn(diff,0)+'%':''),insight,'HashFarm.me  #GoMining #BitcoinMining'].join('\n\n')
}
function render(isFarm){
 personal=isFarm;const token=++version
 $('marketArt').setAttribute('aria-pressed',!personal);$('farmArt').setAttribute('aria-pressed',personal)
 $('draftPost').hidden=$('urlOut').hidden=true
 $('feedback').textContent=''
 $('download').disabled=$('sendImage').disabled=true
 file=null
 $('tweet').value=draw()
 $('caption').textContent=canvas.width+' × '+canvas.height+' px · PNG · EN'
 canvas.toBlob(blob=>{
  if(token!==version)return
  if(!blob){$('feedback').textContent=words[16];return}
  file=new File([blob],'HashFarm-'+(personal?'My-Farm':'Market')+'-'+data.now.toISOString().slice(0,16).replace(':','')+'.png',{type:'image/png'})
  $('download').disabled=$('sendImage').disabled=false
 },'image/png')
}
$('openShare').onclick=async()=>{

 data=capture()
 await miner.decode().catch(()=>{})
 render(false);$('exportBox').showModal();$('exportBox').scrollTop=0
}
$('marketArt').onclick=()=>render(false)
$('farmArt').onclick=()=>render(true)
$('closeBox').onclick=()=>$('exportBox').close()
$('download').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(file)
 a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
$('sendImage').onclick=async()=>{
 const payload={files:[file]}
 try{
  if(!navigator.share||!navigator.canShare?.(payload)){
   $('feedback').textContent=words[16]
   return
  }
  await navigator.share(payload)
 }catch(e){if(e.name!=='AbortError')$('feedback').textContent=words[16]}
}
async function copy(el,msg){
 try{await navigator.clipboard.writeText(el.value);$('feedback').textContent=msg}
 catch{el.hidden=false;el.focus();el.select();$('feedback').textContent=words[8]}
}
$('copyLink').onclick=()=>{$('urlOut').value=link();copy($('urlOut'),words[10])}
$('copyText').onclick=()=>copy($('tweet'),words[10])
$('tweet').oninput=()=>{$('openX').href='https://twitter.com/intent/tweet?text='+encodeURIComponent($('tweet').value)}
$('makePost').onclick=()=>{
 $('draftPost').hidden=false;$('tweet').oninput();$('draftPost').scrollIntoView({block:'nearest'})
}
})()
