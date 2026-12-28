// Only aggregate values belong here. No CSV rows, owner details, balances or IDs.
(function(root){
 const fmt=(n,d=2)=>n.toLocaleString('en-US',{maximumFractionDigits:d})
 const pct=n=>n>0&&n<.05?'<0.1%':fmt(n,1)+'%'
 const usd=n=>'$'+n.toFixed(5)
 function draw(ctx,miner,model,withSize,now){
  const {w,th,shares,discount,demo,partial}=model
  const violet='#c6a9ff',white='#faf9ff',muted='#c3bdd5',mint='#6ee2c0'
  const palette=[mint,'#95bbff','#ba98ff','#f2a9ce','#ffba7d']
  function text(str,x,y,size,color=white,width=1450,align='left',weight=700){
   ctx.font=weight+' '+size+'px Arial, sans-serif'
   ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y,width)
  }
  function box(x,y,a,b,color,r=0){
   ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,a,b,r);ctx.fill()
  }
  box(0,0,1600,1600,'#100d21')
  if(miner){
   ctx.drawImage(miner,866,-90,735,735)
   for(const [x,y,a,b] of [[866,0,1090,0],[0,416,0,645]]){
    const g=ctx.createLinearGradient(x,y,a,b)
    g.addColorStop(0,x?'#100d21':'#100d2100');g.addColorStop(1,x?'#100d2100':'#100d21')
    box(866,0,735,646,g)
   }
  }
  const title=shares?'BTC portfolio':'My mining farm'
  const tag=demo?'DEMO':partial?'PARTIAL DATA':shares?'BTC MINERS':'SCENARIO'
  text('HashFarm',74,96,56,white,263);text('Hub',349,96,56,violet,115)
  text(tag+'   /   '+now.toISOString().slice(0,10)+' UTC',514,92,30,muted,518)
  text(title,68,263,106,white,854)
  text('GoMining  /  '+(withSize?fmt(th,5)+' TH':'Bitcoin mining'),75,344,44,violet,810)
  text(fmt(w,4)+' W/TH',69,513,103,mint,801)
  text(shares?'Hashrate-weighted efficiency':'Farm efficiency',76,579,39,muted,854,'left',400)
  box(70,651,1460,2,'#443854')
  const size=withSize?' · '+fmt(th,5)+' TH':''
  let line,detail
  if(shares){
   const bands=['≤ 12','>12 to 15','>15 to 18','>18 to 20','>20']
   text('Hashrate by efficiency',72,752,57)
   text('W/TH',1519,750,36,muted,240,'right')
   shares.forEach((v,i)=>{
    const y=846+101*i
    text(bands[i],77,y,42,white,265)
    box(365,y-36,914,38,'#2d2840',12)
    if(v>0)box(365,y-36,914*v/100,38,palette[i],12)
    text(pct(v),1518,y,45,palette[i],223,'right')
   })
   const efficient=shares[0]+shares[1]
   line=pct(efficient)+' of hashrate runs at 15 W/TH or better.'
   detail=partial?'BTC miners with complete TH and W/TH data only.':'BTC miners only. AI computing power is excluded.'
  }else{
   // Normalize costs to 1 TH. Only the USD maintenance fields are used.
   const cost=d=>root.HashFarmCalculations.calculateMining({hashrateTH:1,efficiencyWPerTH:w,maintenanceDiscountPct:d,btcUsd:1,gmtUsd:1,satPerTH:0})
   const base=cost(0),net=cost(discount)
   text('Daily maintenance',72,752,57)
   text('USD per TH',1519,750,36,muted,345,'right')
   const rows=[['Electricity',base.electricity.usd],['Service',base.service.usd],['Before discount',base.maintenance.usd],['Discount  ·  '+fmt(discount,4)+'%',base.maintenance.usd-net.maintenance.usd],['After discount',net.maintenance.usd]]
   rows.forEach(([label,v],i)=>{
    const y=846+i*101,c=i===4?mint:i===3?violet:white
    if(i===2||i===4)box(76,y-70,1448,2,'#443854')
    text(label,77,y,i===4?48:42,c,945)
    text((i===3&&v>0?'−':'')+usd(v),1519,y,46,c,480,'right')
   })
   line=fmt(discount,4)+'% discount · '+usd(net.maintenance.usd)+'/TH per day'
   detail='Estimates at $0.05/kWh and $0.0089/TH per day for service.'
  }
  box(75,1350,8,105,violet,4)
  text(shares?'Portfolio Hub':'My Farm',109,1385,37,violet)
  text(line,109,1453,48,white,1403)
  text(detail,75,1544,30,muted,1060,'left',400)
  text('HashFarm.me',1525,1545,43,violet,342,'right')
  return (demo?'Demo · ':partial?'Partial data · ':'')+(shares?'My GoMining BTC portfolio':'My GoMining farm')+size+'\n'+fmt(w,4)+' W/TH\n'+line+'\n\n'
 }
 root.HashFarmCard={draw}
})(globalThis)

;(function(){
 const card=window.HashFarmCard
 const labels=lang=>window.hfInfoLabels[lang]?.card
 card.label=lang=>labels(lang)?.[3]||'Share'
 card.open=function(lang,model){
  const words=labels(lang)||window.hfInfoLabels.en.card||['','','','Share','Save PNG','Share image','','Draft X post','Copy text','Open X','Copied','Attach the PNG in X.','','','','','Save the PNG first.']
  const t=k=>window.HashFarmI18n.translate(lang,k)
  const box=document.createElement('dialog')
  box.id='hfCard'
  box.setAttribute('aria-labelledby','cardTitle')
  box.innerHTML=`<style>
#hfCard{background:#191925;color:#f8f6ff;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,800px);height:auto;max-height:94dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #49445c;border-radius:20px;padding:17px;font:15px/1.45 system-ui,sans-serif}
#hfCard::backdrop{background:#05040bd9}
#hfCard .postBox[hidden]{display:none!important}
#hfCard .topline{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
#hfCard .pane{display:grid;grid-template-columns:1.55fr 1fr;gap:14px}
#hfCard canvas{display:block;width:100%;height:auto;border-radius:12px}
#hfCard .buttons{display:flex;flex-direction:column;gap:9px;min-width:0}
#hfCard button,#hfCard a{display:flex;align-items:center;justify-content:center;min-height:44px;background:#323245;border:0;border-radius:10px;color:white;font:600 14px system-ui;padding:6px 12px;text-align:center;cursor:pointer;text-decoration:none}
#hfCard button:disabled{opacity:.5}
#hfCard .primaryCard{background:#caafff;color:#180e2b}
#hfCard label{display:flex;align-items:center;gap:9px;min-height:40px;color:#e3ddf8;font-size:15px}
#hfCard input{width:20px;height:20px;accent-color:#c5a5ff}
#hfCard textarea{width:100%;padding:10px;box-sizing:border-box;border-radius:9px;border:1px solid #65627c;background:#10101c;color:white;font:16px/1.35 system-ui}
#hfCard small{color:#c3bdd5;font-size:13px}
#hfCard .postBox{display:grid;gap:7px}
body:has(#hfCard[open]){overflow:hidden}
@media(max-width:640px){#hfCard .pane{display:block}#hfCard canvas{max-width:380px;margin:auto}#hfCard .buttons{display:grid;grid-template-columns:1fr 1fr;gap:7px}#hfCard .buttons>*:not(button),#hfCard .xpost{grid-column:1/-1}}
</style>
<div class="topline"><strong id="cardTitle">${model.shares?'Portfolio Hub':t('My Farm')} · ${words[3]}</strong><button class="dismiss" aria-label="${t('Close')}">×</button></div>
<div class="pane">
<canvas width="1600" height="1600" dir="ltr" aria-label="HashFarm · PNG"></canvas>
<div class="buttons"><label><input type="checkbox" autocomplete="off">${t('Hashrate')} (TH)</label>
<button class="primaryCard" disabled>${words[4]}</button><button class="native" disabled>${words[5]}</button>
<button class="xpost" disabled>${words[7]}</button>
<div class="postBox" hidden><textarea rows="7" dir="ltr" maxlength="280" aria-label="${words[7]}"></textarea><button class="copy">${words[8]}</button><a target="_blank" rel="noopener noreferrer">${words[9]} ↗</a><small>${words[11]}</small></div>
<small>PNG · 1600 × 1600 · EN</small><small role="status"></small></div></div>`
  document.body.append(box)
  const get=sel=>box.querySelector(sel),art=get('canvas'),size=get('input'),draft=get('textarea'),post=get('.postBox'),note=get('[role=status]')
  const img=new Image(),now=new Date()
  const link='https://hashfarm.me/en/gomining-'+(model.shares?'portfolio':'calculator')+'/'
  const buttons=['.primaryCard','.native','.xpost'].map(get)
  let file,sequence=0
  draft.oninput=()=>get('a').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(draft.value)
  function paint(){
   const token=++sequence
   buttons.forEach(b=>b.disabled=true)
   note.textContent=''
   post.hidden=true
   draft.value=card.draw(art.getContext('2d'),img.naturalWidth?img:null,model,size.checked,now)+link+'\n#GoMining #BitcoinMining'
   draft.oninput()
   art.toBlob(blob=>{
    if(sequence!==token||!box.open)return
    if(!blob){note.textContent='PNG ×';return}
    file=new File([blob],'HashFarm-'+(model.shares?'Portfolio':'MyFarm')+'-'+now.toISOString().slice(0,10)+'.png',{type:'image/png'})
    buttons.forEach(b=>b.disabled=false)
   },'image/png')
  }
  size.checked=false
  size.onchange=paint
  get('.dismiss').onclick=()=>box.close()
  box.onclose=()=>{sequence++;file=null;box.remove()}
  buttons[0].onclick=()=>{
   const a=document.createElement('a'),url=URL.createObjectURL(file)
   a.href=url;a.download=file.name;box.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
  }
  buttons[1].onclick=async()=>{
   try{
    if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})
    else note.textContent=words[16]
   }catch(e){if(e.name!=='AbortError')note.textContent=words[16]}
  }
  buttons[2].onclick=()=>{post.hidden=false;post.scrollIntoView({block:'nearest'})}
  get('.copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(draft.value);note.textContent=words[10]}
   catch{draft.focus();draft.select();note.textContent=words[8]}
  }
  box.showModal()
  img.src='/assets/mining/first-miner.webp'
  img.decode().catch(()=>{}).then(()=>{if(box.open)paint()})
 }
})()
