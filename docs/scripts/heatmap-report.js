// Inputs are captured once, so price updates never change an open report.
window.HeatmapReport=(()=>{
 'use strict'
 const images=new Map()
 async function asset(name){
  if(!images.has(name)){
   const image=new Image()
   image.src='/assets/'+name
   images.set(name,image)
  }
  const image=images.get(name)
  try{await image.decode();return image}catch{images.delete(name);return null}
 }
 const weather=p=>p>30?'🌈':p>=25?'☀️':p>=10?'🌤️':p>=0?'🌥️':p<=-15?'⛈️':'🌧️'
 function model(d,calc,language){
  const fr=language==='fr',de=language==='de'||language===true,useEuro=de||fr
  const tr=(en,ger,french)=>fr?french:de?ger:en
  const locale=tr('en-US','de-DE','fr-FR')
  const fmt=(n,min=0,max=min)=>n.toLocaleString(locale,{minimumFractionDigits:min,maximumFractionDigits:max})
  const percent=fr?' %':'%'
  const signed=(n,k=2)=>(n>0?'+':n<0?'−':'')+fmt(Math.abs(n),k)
  const pct=(w,disc)=>{
   const r=calc(w,d.btc,d.s,disc)
   const n=r.net.usd/r.gross.usd*100
   return Math.abs(n)<1e-10?0:n
  }
  const miners=[12,15].map(w=>{
   const net=pct(w,5),r=calc(w,d.btc,d.s,0)
   // Round up to the smallest hundredth of a percentage point meeting the target.
   const min=Math.max(0,Math.ceil(1e4*(1-.9*r.gross.usd/r.maintenance.usd)-1e-9)/100)
   const need=fmt(min,min?2:0)+percent+(min>31?' ⚠️':'')
   return {w,net,icon:weather(net),value:signed(net)+percent,need}
  })
  const average=(miners[0].net+miners[1].net)/2
  const limit=12+3*miners[0].net/(miners[0].net-miners[1].net)
  const be=(limit<12-1e-9?'< 12':limit>20+1e-9?'> 20':fmt(limit,2))+' W/TH'
  // Currency is presentation only. Scenario URLs and mining math stay in USD.
  if(useEuro&&(!Number.isFinite(d.eurRate)||d.eurRate<=0))throw new RangeError('Missing EUR rate')
  const euro=useEuro?Math.round(d.btc*d.eurRate*100)/100:0
  const price=useEuro?fmt(euro,Number.isInteger(euro)?0:2)+' €':'$'+fmt(d.btc,0,2)
  const sats=fmt(d.s,0,4),difficulty=signed(d.diff,0)+percent
  const changes=[]
  if(d.btcChanged)changes.push('BTC '+price)
  if(d.diff)changes.push((fr?'Difficulté ':'Difficulty ')+difficulty)
  if(d.satChanged)changes.push(sats+' sat/TH')
  let title=tr('GoMining Weather Report','GoMining Wetterbericht','Météo du minage GoMining')
  if(d.sim){
   title=tr('What if…?','Was wäre, wenn…?','Et si… ?')
   if(changes.length===1){
    if(d.diff)title=tr('What if difficulty '+(d.diff>0?'rises':'drops')+' by '+Math.abs(d.diff)+'%?', 'Was, wenn die Difficulty um '+Math.abs(d.diff)+' % '+(d.diff>0?'steigt':'sinkt')+'?', 'Et si la difficulté '+(d.diff>0?'augmentait':'baissait')+' de '+Math.abs(d.diff)+' % ?')
    else if(d.btcChanged)title=tr('What if Bitcoin hits '+price+'?', 'Was, wenn Bitcoin bei '+price+' steht?', 'Et si le bitcoin valait '+price+' ?')
    else title=tr('What if rewards hit '+sats+' sat/TH?', 'Was wäre bei '+sats+' sat/TH?', 'Et si on gagnait '+sats+' sat/TH ?')
   }else title+=' '+changes.join(' · ')
  }
  const badge=weather(average)
  const lines=miners.map(m=>[(d.sim?'':m.icon+' ')+m.w+' W/TH → '+m.value,m.net<0?(fr?'🛡️ Protection des gains':'🛡️ Reward Protection'):'',tr('10% net needs ','10% netto ab ','10 % nets dès ')+m.need].filter(Boolean).join('\n'))
  const headline=d.sim?title:badge+' @GoMining '+tr('Weather Report','Wetterbericht','Météo du minage')
  const action=d.sim?tr('Create your scenario','Erstelle dein Szenario','Crée ton scénario'):tr('Check your miners','Prüfe deine Miner','Teste tes mineurs')
  const parts=[headline,'🟠 $BTC '+price+' · '+sats+' sats/TH\n🏷️ 5'+percent+' '+tr('discount','Rabatt','de remise'),...lines,(fr?'⚡ Seuil → ':'⚡ Break-even → ')+be,'🔗 '+action+' 👇']
  // Leave room for a link. Always preserve the two miners and protection notices.
  function fits(text){
   return Array.from(text.replace(/\uFE0F/g,'')).reduce((n,ch)=>n+(ch.codePointAt(0)>0x10ff?2:1),0)<=256
  }
  let body=parts.join('\n\n')
  if(!fits(body))body=parts.join('\n')
  if(!fits(body))body=parts.slice(0,-1).join('\n')
  if(!fits(body)){
   parts[0]=d.sim?tr('What if…?','Was wäre, wenn…?','Et si… ?')+(d.diff?(fr?' · Difficulté ':' · Difficulty ')+difficulty:''):badge+' @GoMining'
   body=parts.slice(0,-1).join('\n').replaceAll(' → ',' ').replaceAll('10% net needs ','10% net: ').replaceAll('10% netto ab ','10% netto: ')
  }
  if(fr&&!fits(body)){
   const compact=miners.map(m=>m.w+' W/TH '+m.value+(m.net<0?' 🛡️ Protection des gains':'')+'\n10 % nets dès '+m.need)
   body=[parts[0],parts[1],...compact,'⚡ Seuil '+be].join('\n')
  }
  const post=body+'\n'+d.url
  return {tr,fr,locale,fmt,signed,pct,miners,be,price,sats,difficulty,title,post,badge}
 }
 // Draw icons as paths so the PNG also works without a colour emoji font.
 function icon(c,type,x,y,size){
  c.save();c.translate(x,y);c.scale(size/64,size/64)
  c.lineWidth=3.5;c.lineCap='round';c.lineJoin='round'
  function path(p,color,fill){
   c.strokeStyle=color
   const shape=new Path2D(p)
   if(fill){c.fillStyle=fill;c.fill(shape)}
   c.stroke(shape)
  }
  if(type==='🌈'){
   c.lineWidth=6
   ;['#ff7b78','#ffbd62','#ffe66e','#6de9aa','#62baff','#c698ff'].forEach((col,i)=>{
    const r=30-i*5
    path('M'+(32-r)+' 47a'+r+' '+r+' 0 0 1 '+(2*r)+' 0',col)
   })
  }else{
   if(['☀️','🌤️','🌥️'].includes(type)){
    c.save()
    if(type!=='☀️'){c.translate(21,-2);c.scale(.65,.65)}
    path('M18 32a14 14 0 1 0 28 0a14 14 0 1 0 -28 0','#ffe9a8','#ffc34b')
    for(let i=0;i<8;i++){c.translate(32,32);c.rotate(Math.PI/4);c.translate(-32,-32);path('M0 32h8','#ffdb89')}
    c.restore()
   }
   if(type!=='☀️'){
    if(type==='🌤️'){c.translate(2,20);c.scale(.75,.75)}
    path('M16 43a12 12 0 0 1-1-24A17 17 0 0 1 48 21a11 11 0 1 1 0 22Z','#fff','#272943')
    if(type==='🌧️')path('M20 50l-5 10m19-10-5 10m19-10-5 10','#86caff')
    if(type==='⛈️')path('M35 32l-11 15h10l-6 15 16-21H33Z','#ffde75','#ffde75')
   }
  }
  c.restore()
 }
 async function draw(canvas,d,m){
  const [bg,logo]=await Promise.all([asset('heatmap/'+(d.sim?'bitcoin':'wind')+'.webp'),asset('mining/hashfarm.webp')])
  const {tr,fr,locale,fmt,signed,pct,miners,be,price,sats,title,badge}=m
  const c=canvas.getContext('2d'),accent=d.sim?'#ffba61':'#c6a9ff',dark=d.sim?'#130f0d':'#0e0e1e',white='#fbf9ff',gray='#c9cadd'
  canvas.width=canvas.height=1800
  c.scale(1.5,1.5)
  function box(x,y,w,h,color,r=0,stroke=false){
   c.beginPath();c.roundRect(x,y,w,h,r)
   if(stroke){c.lineWidth=3;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
  }
  function text(x,y,str,size,max,color=white,align='left',weight=700){
   c.font=weight+' '+size+'px system-ui, sans-serif';c.textAlign=align;c.fillStyle=color
   c.fillText(str,x,y,max)
  }
  box(0,0,1200,1200,dark)
  if(bg)c.drawImage(bg,0,0,1200,343)
  const grad=c.createLinearGradient(0,0,1180,0)
  grad.addColorStop(0,dark);grad.addColorStop(.52,dark+'cf');grad.addColorStop(1,dark+'20')
  box(0,0,1200,344,grad)
  const fade=c.createLinearGradient(0,140,0,344)
  fade.addColorStop(0,dark+'00');fade.addColorStop(1,dark);box(0,140,1200,205,fade)
  if(logo)c.drawImage(logo,40,22,48,48)
  text(98,58,'HashFarm',34,215)
  if(d.sim){
   text(310,55,'GOMINING   /   SIMULATION',21,406,accent)
   const split=title.indexOf('? ')>0?title.indexOf('? ')+1:title.includes(price)?title.indexOf(price):title.lastIndexOf(' ',Math.ceil(title.length*.67))
   text(42,140,title.slice(0,split),58,730)
   text(42,221,title.slice(split).trim(),79,760,accent)
  }else{
   text(42,164,title,63,905)
   icon(c,badge,982,42,145)
  }
  text(43,d.sim?279:224,'BTC '+price+'   ·   '+sats+' sat/TH/'+tr('day','Tag','jour')+'   ·   5'+(fr?' %':'%')+' '+tr('discount','Rabatt','de remise')+(d.diff?(fr?'   ·   Difficulté ':'   ·   Difficulty ')+m.difficulty:''),29,1110)
  const top=d.sim?312:267
  box(40,top,1120,173,d.sim?'#312219':'#1b1a31',22)
  for(const [i,x] of [68,449,831].entries()){
   if(i)box(x-26,top+24,2,125,'#ffffff2e')
   const a=miners[i]
   if(a&&!d.sim)icon(c,a.icon,x,top+9,52)
   text(x+(a&&!d.sim?65:0),top+45,a?a.w+' W/TH':tr('Break-even','Effizienzgrenze','Seuil de rentabilité'),29,305)
   text(x,top+107,a?a.value:be,a?54:45,302,a?(a.net<0?'#ff9086':'#78f2c5'):accent)
   text(x,top+149,a?tr('10% net needs ','10% netto ab ','10 % nets dès ')+a.need.replace(' ⚠️','')+tr(' off',' Rabatt',' de remise')+(a.need.includes('⚠')?' ⚠':''):tr('At 5% discount','Bei 5% Rabatt','Avec 5 % de remise'),22,326,gray,'left',500)
  }
  const y=top+225
  text(42,y,tr('Net rewards by discount (%)','Nettoertrag nach Rabatt (%)','Gains nets selon la remise (%)'),28,530)
  box(654,y-16,16,16,'#109775',4);text(680,y,tr('Net positive','Positiv','Gain net'),20,128,gray)
  box(826,y-16,16,16,'#c23c51',4);text(852,y,tr('Shortfall','Defizit','Déficit'),20,115,gray)
  c.strokeStyle=white;c.lineWidth=2;c.stroke(new Path2D('M976 '+(y-3)+'h13v-10h13'))
  text(1014,y,fr?'Seuil':'Break-even',20,139,gray)
  const start=y+64,h=(1111-start)/9,left=152,w=144
  text(43,start-13,'W/TH',22,100,gray)
  box(left+w+3,start-45,w-6,41,d.sim?'#794722':'#503575',8)
  for(let j=0;j<7;j++)text(left+w*(j+.5),start-14,j*5+(fr?' %':'%'),24,130,j===1?white:gray,'center')
  const edges=[]
  for(let i=0;i<9;i++){
   const row=start+i*h,hi=i===0||i===3
   text(45,row+h/2+9,i+12,27,90,hi?accent:white)
   let edge=0
   for(let j=0;j<7;j++){
    const n=pct(i+12,j*5),x=left+j*w
    if(n<0)edge=j+1
    const scale=n<0?['#442333','#592636','#742b40','#872b42','#a2314a','#b73750','#c23c51']:['#173634','#155047','#106453','#0a7660','#098565','#079068','#059e73']
    box(x+3,row+3,w-6,h-6,n===0?'#444456':scale[Math.min(6,Math.floor(Math.abs(n)/5))],7)
    if(hi&&j===1)box(x+3,row+3,w-6,h-6,white,7,true)
    text(x+w/2,row+h/2+9,signed(n,1),27,w-15,white,'center')
   }
   edges.push(edge)
  }
  c.beginPath()
  edges.forEach((j,i)=>{
   const x=left+j*w,y=start+i*h
   c.moveTo(x,y)
   if(j>0&&j<7)c.lineTo(x,y+h)
   if(i&&edges[i-1]!==j){c.moveTo(x,y);c.lineTo(left+edges[i-1]*w,y)}
  })
  c.strokeStyle=white;c.lineWidth=2;c.stroke()
  box(42,1136,1116,1,'#ffffff44')
  text(42,1177,(d.sim?tr('Create your scenario','Erstelle dein Szenario','Crée ton scénario'):tr('Check your miners','Prüfe deine Miner','Teste tes mineurs'))+' → HashFarm.me',25,730,accent)
  text(1158,1177,d.now.toLocaleDateString(locale==='en-US'?'en-GB':locale,{day:'numeric',month:'short',year:'numeric'}),23,340,gray,'right')
 }
 return {model,draw,weather}
})()
