(()=>{
const $=q,canvas=$('art'),ctx=canvas.getContext('2d'),miner=new Image()
miner.src='/assets/mining/first-miner.webp'
const en=(v,n=2)=>v.toLocaleString('en-US',{maximumFractionDigits:n})
const signedEn=(v,n)=>Math.abs(v)<1e-8?'0':(v>0?'+':'−')+en(Math.abs(v),n)
let data,personal=false,file,version=0,language="en"
const languages=['en','de','fr']
try{const saved=localStorage.hfReportLanguage;if(languages.includes(saved))language=saved}catch{}
const uiDE=lang==='de'
function capture(){
 const btc=v[0],sat=satBase(),diff=v[6],s=effectiveSat(),rates=marketFeed?.rates||[],now=new Date()
 const valid=i=>rates[i]?.value>0&&!rates[i].daily&&Math.abs(now-rates[i].at)<900000
 const btcChanged=manual[0]&&(!valid(0)||btc!==rates[0].value)
 const satChanged=manual[2]&&(!valid(2)||sat!==(roundedNetwork?rates[2].raw:rates[2].value))
 const sim=!!(diff||btcChanged||satChanged)
 const missing=!(s>0&&btc>0)||(!manual[0]&&!valid(0))||(!manual[2]&&!valid(2))
 return {btc,sat,diff,s,sim,missing,btcChanged,satChanged,now,hash:scenario(true),
 label:sim||missing?'SIMULATION':'MARKET SNAPSHOT',watt,col,rate,share,mode,fine,discount:v[5]}
}
function link(x=false){
 const path='/'+(personal?lang.toLowerCase():language)+'/gomining-heatmap/'+(!personal&&data.sim?'what-if/':'')
 return location.origin+path+(x?'?src=x':'')+data.hash
}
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
function draft(){
 const text=$('tweet').value
 $('openX').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(text.replace(link(),link(true)))
}
async function renderReport(farm){
 const token=++version
 personal=farm
 const de=language==='de',fr=language==='fr'
 $('marketArt').textContent=fr?(data.sim?'Et si… ?':'Météo du minage'):data.sim?(de?'Was wäre, wenn…?':'What If…?'):de?'Wetterbericht':'Weather Report'
 for(const [id,on] of [['marketArt',!farm],['farmArt',farm],['reportEN',language==='en'],['reportDE',de],['reportFR',fr]])press(id,on)
 $('reportLanguages').hidden=farm
 $('farmHint').hidden=!farm
 $('draftPost').hidden=false
 $('urlOut').hidden=true
 $('feedback').textContent=''
 $('download').disabled=$('sendImage').disabled=true
 file=null
 // Freeze the conversion with this snapshot, including when switching EN → DE → EN.
 $('copyText').disabled=true
 $('openX').removeAttribute('href')
 $('tweet').value=''
 const needEuro=!farm&&(de||fr)&&!data.missing
 if(needEuro&&!data.eurRate){
  $('reportLayout').hidden=true
  $('missingFeed').hidden=false
  $('missingFeed').querySelector('p').textContent=fr?'Chargement du taux de change…':'Euro-Kurs wird geladen…'
  const rate=await window.hfDisplay?.euroRate?.()
  if(token!==version)return
  if(Number.isFinite(rate)&&rate>0)data.eurRate=rate
 }
 const blocked=!farm&&(data.missing||(needEuro&&!data.eurRate))
 $('reportLayout').hidden=blocked
 $('missingFeed').hidden=!blocked
 if(blocked){
  $('missingFeed').querySelector('p').textContent=fr?(needEuro?'Taux de change indisponible. Réessaie ou choisis EN.':'Données de marché indisponibles. Réessaie.'):needEuro?'Euro-Kurs fehlt. Bitte aktualisieren oder Englisch wählen.':uiDE?'Aktuelle Marktdaten fehlen. Bitte aktualisieren.':'Live market data unavailable. Please refresh and try again.'
  return
 }
 const art=document.createElement('canvas')
 let text,title
 if(farm){
  await miner.decode().catch(()=>{})
  if(token!==version)return
  canvas.width=1600
  title='My-Farm';text=draw()+'\n'+link()
 }else{
  const snapshot={...data,url:link()}
  const report=HeatmapReport.model(snapshot,calc,language)
  title=data.sim?'What-If':'Weather'
  text=report.post
  await HeatmapReport.draw(art,snapshot,report)
  if(token!==version)return
  canvas.width=art.width;canvas.height=art.height;ctx.drawImage(art,0,0)
 }
 $('copyText').disabled=false
 $('tweet').value=text;draft()
 $('caption').textContent=canvas.width+' × '+canvas.height+' px · PNG · '+(farm?'EN':language.toUpperCase())
 canvas.toBlob(blob=>{
  if(token!==version)return
  if(!blob){$('feedback').textContent=words[16];return}
  file=new File([blob],'HashFarm-'+title+'-'+(farm?'EN':language.toUpperCase())+'-'+data.now.toISOString().slice(0,10)+'.png',{type:'image/png'})
  $('download').disabled=$('sendImage').disabled=false
 },'image/png')
}
$('openShare').onclick=()=>{
 data=capture()
 $('exportBox').showModal();$('exportBox').scrollTop=0;renderReport(false)
}
$('retryFeed').onclick=async()=>{
 const token=++version
 $('retryFeed').disabled=true
 try{await marketFeed?.refresh();if(token===version){data=capture();renderReport(false)}}
 finally{$('retryFeed').disabled=false}
}
for(const key of languages)$('report'+key.toUpperCase()).onclick=()=>{
 language=key
 try{localStorage.hfReportLanguage=key}catch{}
 renderReport(false)
}
$('marketArt').onclick=()=>renderReport(false)
$('farmArt').onclick=()=>renderReport(true)
$('closeBox').onclick=()=>$('exportBox').close()
$('download').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(file)
 a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
$('sendImage').onclick=async()=>{
 const payload={files:[file],text:$('tweet').value}
 try{
  if(!navigator.share||!navigator.canShare?.(payload)){
   $('feedback').textContent=words[16]
   return
  }
  await navigator.share(payload)
 }catch(e){if(e.name!=='AbortError')$('feedback').textContent=words[16]}
}
async function copy(el){
 try{await navigator.clipboard.writeText(el.value);$('feedback').textContent=words[10]}
 catch{el.hidden=false;el.focus();el.select();$('feedback').textContent=words[8]}
}
$('copyLink').onclick=()=>{$('urlOut').value=link();copy($('urlOut'))}
$('copyText').onclick=()=>copy($('tweet'))
$('tweet').oninput=draft
})()
