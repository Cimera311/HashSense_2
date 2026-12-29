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
   ctx.font=weight+' '+size+'px Arial, "Liberation Sans", "DejaVu Sans", sans-serif'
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
 // Landscape export. Only selected, visible values are passed to the X draft.
 function identity(c,image,m,settings){
  const {name,extra,goal,stats,custom,zoom,x,y}=settings
  const height=(stats.length?900:710)+(extra.length?155:0)+(goal?125:0)
  c.canvas.height=height
  const white='#fbfbff',lav='#d3baff',bg='#060a19'
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function type(value,x,y,size,width,color=white,right=false){
   c.fillStyle=color;c.textAlign=right?'right':'left'
   do{c.font='700 '+size+'px Arial, "Liberation Sans", "DejaVu Sans", sans-serif';size-=2}while(size>28&&c.measureText(value).width>width)
   c.fillText(value,x,y,width)
  }
  rect(0,0,1600,height,bg)
  c.save()
  c.translate(1230,298)
  const glow=c.createRadialGradient(0,32,8,0,32,430)
  glow.addColorStop(0,'#7425c9');glow.addColorStop(1,bg)
  rect(-440,-298,810,558,glow)
  const fade=c.createLinearGradient(0,170,0,260)
  fade.addColorStop(0,'#060a1900');fade.addColorStop(1,bg)
  rect(-440,170,810,90,fade)
  c.beginPath();c.arc(0,0,211,0,Math.PI*2);c.strokeStyle=lav;c.lineWidth=3;c.stroke()
  if(image){
   c.save()
   c.beginPath();c.arc(0,0,207,0,Math.PI*2);c.clip()
   const scale=414/Math.min(image.width,image.height)*(custom?zoom:1.42)
   const w=image.width*scale,h=image.height*scale
   c.drawImage(image,-207-(w-414)*(custom?x:.5),-207-(h-414)*(custom?y:.5),w,h)
   c.restore()
  }
  c.restore()
  type('HashFarm',60,91,74,540)
  type('MINING IDENTITY',1540,61,34,490,lav,true)
  const words=name.split(/\s+/)
  let split=0
  for(let i=1;i<words.length;i++){
   const diff=j=>Math.abs(words.slice(0,j).join(' ').length-name.length/2)
   if(diff(i)<=diff(split))split=i
  }
  if(split){
   type(words.slice(0,split).join(' '),54,317,147,900)
   type(words.slice(split).join(' '),54,459,147,900)
  }else type(name,54,369,151,895)
  function row(items,top,sz){
   const col=1500/items.length
   items.forEach(([key,val],i)=>{
    const start=60+col*i
    type(val,start,top,sz,col-42)
    rect(start,top+24,col-50,2,'#937bbd')
    type(key,start,top+76,40,col-36,lav)
   })
  }
  rect(60,564,1480,2,lav)
  if(stats.length)row(stats,672,88)
  if(extra.length)row(extra,stats.length?827:638,64)
  if(goal){
   const p=Math.min(100,m.th/goal*100),top=height-183
   type('ROAD TO '+fmt(goal>=1000?goal/1000:goal,5)+(goal>=1000?' PH':' TH'),60,top,36,1180)
   type(fmt(Math.floor(p*10)/10,1)+'%',1540,top,38,245,lav,true)
   rect(60,top+24,1480,14,'#32284c');rect(60,top+24,1480*p/100,14,lav)
  }
  const tag=m.demo?'DEMO':m.partial?'PARTIAL DATA':m.shares?'BTC MINERS':'MY FARM'
  type('HashFarm.me',60,height-42,40,325)
  rect(380,height-54,815,2,'#937bbd')
  type(tag,1540,height-42,33,318,lav,true)
  return (m.demo||m.partial?tag+' · ':'')+name+'\n'+stats.map(v=>v[1]).join(' · ')+'\n\n'
 }
 root.HashFarmCard={draw,identity,fmt}
})(globalThis)

;(function(){
 const card=window.HashFarmCard
 const {fmt}=card
 const copy={
  en:'Name|Miner photo|Remove|Miners|Mining since|Clan|Goal|Details|Invalid image|Remember on this device (except photo)',
  de:'Anzeigename|Miner-Bild|Entfernen|Miner|Mining seit|Clan|Ziel|Details|Ungültiges Bild|Auf diesem Gerät merken (ohne Bild)',
  es:'Nombre|Foto del minero|Quitar|Mineros|Minando desde|Clan|Meta|Detalles|Imagen no válida|Recordar aquí (sin foto)',
  it:'Nome|Foto miner|Rimuovi|Miner|Mining dal|Clan|Obiettivo|Dettagli|Immagine non valida|Ricorda qui (senza foto)',
  fr:'Nom|Photo du mineur|Supprimer|Mineurs|Minage depuis|Clan|Objectif|Détails|Image invalide|Mémoriser ici (sans photo)',
  'pt-BR':'Nome|Foto do minerador|Remover|Mineradores|Mineração desde|Clã|Meta|Detalhes|Imagem inválida|Lembrar aqui (sem foto)',
  ru:'Имя|Фото майнера|Удалить|Майнеры|Майнинг с|Клан|Цель|Детали|Ошибка фото|Запомнить здесь (без фото)',
  tr:'Ad|Madenci resmi|Sil|Madenciler|Başlangıç|Klan|Hedef|Ayrıntılar|Geçersiz resim|Burada hatırla (resim hariç)',
  pl:'Nazwa|Zdjęcie koparki|Usuń|Koparki|Kopię od|Klan|Cel|Szczegóły|Błędny obraz|Zapamiętaj tutaj (bez zdjęcia)',
  nl:'Naam|Minerfoto|Verwijderen|Miners|Mining sinds|Clan|Doel|Details|Ongeldige foto|Hier onthouden (zonder foto)',
  uk:'Ім’я|Фото майнера|Видалити|Майнери|Майнінг з|Клан|Ціль|Деталі|Помилка фото|Запам’ятати тут (без фото)',
  ro:'Nume|Imagine miner|Șterge|Mineri|Minerit din|Clan|Obiectiv|Detalii|Imagine invalidă|Reține aici (fără poză)',
  cs:'Jméno|Foto těžaře|Odstranit|Těžaři|Těžba od|Klan|Cíl|Podrobnosti|Neplatný obrázek|Uložit zde (bez fotky)',
  id:'Nama|Foto miner|Hapus|Miner|Menambang sejak|Klan|Target|Detail|Gambar tidak valid|Ingat di sini (tanpa foto)',
  vi:'Tên|Ảnh máy đào|Xóa|Máy đào|Đào từ|Bang hội|Mục tiêu|Chi tiết|Ảnh lỗi|Ghi nhớ ở đây (trừ ảnh)',
  ja:'名前|マイナー画像|削除|マイナー数|開始月|クラン|目標|詳細|画像エラー|この端末に保存（画像を除く）',
  ko:'이름|채굴기 사진|삭제|채굴기|시작일|클랜|목표|상세|이미지 오류|기기에 저장 (사진 제외)',
  zh:'名称|矿机图片|移除|矿机数|开始时间|战队|目标|详情|图片无效|保存到此设备（不含图片）',
  hi:'नाम|माइनर फ़ोटो|हटाएँ|माइनर|शुरुआत|क्लैन|लक्ष्य|विवरण|अमान्य चित्र|यहाँ याद रखें (बिना फ़ोटो)',
  ar:'الاسم|صورة المعدّن|إزالة|المعدّنون|التعدين منذ|العشيرة|الهدف|التفاصيل|صورة غير صالحة|تذكّر هنا (بدون الصورة)'
 }
 const labels=lang=>window.hfInfoLabels[lang]?.card
 card.label=lang=>labels(lang)?.[3]||'Share'
 card.open=function(lang,model){
  const ui=(copy[lang]||copy.en).split('|')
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
#hfCard [hidden]{display:none!important}
#hfCard .formats{display:flex;gap:6px;margin-bottom:12px}
#hfCard .formats button{flex:1}
#hfCard .formats [aria-pressed=true]{color:#150e2c;background:#cfbaff}
#hfCard .editor{display:grid;gap:5px;min-width:0}
#hfCard .editor label{display:flex;flex-wrap:wrap;margin:0;padding:0;gap:6px;min-width:0}
#hfCard input[type=checkbox]{appearance:auto;position:static;opacity:1;margin:0;flex:none}
#hfCard .editor input:not([type=checkbox]){min-width:0;flex:1 1 112px;max-width:100%;width:100%;height:39px;background:#0d0e1e;color:white;border:1px solid #47445b;border-radius:8px;box-sizing:border-box;padding:6px;font:16px system-ui}
#hfCard .editor input[type=file]{flex-basis:100%;font-size:14px}
#hfCard .editor summary{display:block;cursor:pointer;padding:9px;color:#d4beff}
#hfCard .editor details{width:auto;margin:0;padding:0}
#hfCard .editor input:disabled{opacity:.55}
#hfCard .pane{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)}
#hfCard canvas{position:sticky;top:0;z-index:2;align-self:start;box-shadow:0 0 0 4px #191925;pointer-events:none}
@media(max-width:640px){#hfCard .buttons{margin-top:10px;grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-height:550px){#hfCard canvas{position:static}}
</style>
<div class="topline"><strong id="cardTitle">${model.shares?'Portfolio Hub':t('My Farm')} · ${words[3]}</strong><button class="dismiss" aria-label="${t('Close')}">×</button></div>
<div class="formats"><button class="wide" aria-pressed="true">Mining Identity</button><button class="square" aria-pressed="false">${ui[7]} · 1:1</button></div>
<div class="pane">
<canvas width="1600" height="1600" dir="ltr" aria-label="HashFarm · PNG"></canvas>
<div class="buttons"><label><input type="checkbox" autocomplete="off">${t('Hashrate')} (TH)</label>
<div class="editor">
<label>${ui[0]}<input id="alias" maxlength="36" placeholder="My Farm"></label>
<label>${ui[1]}<input id="photo" type="file" accept="image/png,image/jpeg,image/webp,image/avif"></label>
<div id="crop" hidden>
<label>Zoom<input id="zoom" type="range" min="1" max="4" step=".01" value="1"></label>
<label>↔<input id="horizontal" type="range" min="0" max="100" value="50"></label>
<label>↕<input id="vertical" type="range" min="0" max="100" value="50"></label>
<button id="removePhoto">${ui[2]}</button></div>
<label><input type="checkbox" id="showW" checked>${t('Efficiency')}</label>
<label><input type="checkbox" id="showD" checked>${t('Discount')} · ${t('My Farm')}</label>
<details><summary>+ ${ui[7]}</summary>
<label>${ui[3]}<input id="count" type="number" min="1" max="9999999" placeholder="—"></label>
${model.count>0?`<label><input id="useCount" type="checkbox">${ui[3]} · Portfolio (${model.count})</label>`:''}
<label>${ui[4]}<input id="since" type="month"></label>
<label>${ui[5]}<input id="clan" maxlength="26"></label>
<label>${ui[6]} (TH)<input id="goal" type="number" min=".00001" max="1000000000" step=".00001" placeholder="1000"></label>
<label><input type="checkbox" id="remember">${ui[9]}</label>
</details></div>
<button class="primaryCard" disabled>${words[4]}</button><button class="native" disabled>${words[5]}</button>
<button class="xpost" disabled>${words[7]}</button>
<div class="postBox" hidden><textarea rows="7" dir="ltr" maxlength="280" aria-label="${words[7]}"></textarea><button class="copy">${words[8]}</button><a target="_blank" rel="noopener noreferrer">${words[9]} ↗</a><small>${words[11]}</small></div>
<small class="dimensions">PNG · 1600 × 1600 · EN</small><small role="status"></small></div></div>`
  document.body.append(box)
  const get=sel=>box.querySelector(sel),art=get('canvas'),size=get('input'),draft=get('textarea'),post=get('.postBox'),note=get('[role=status]')
  const img=new Image(),now=new Date()
  const link='https://hashfarm.me/en/gomining-'+(model.shares?'portfolio':'calculator')+'/'
  const buttons=['.primaryCard','.native','.xpost'].map(get)
  let file,sequence=0
  draft.oninput=()=>get('a').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(draft.value)
  let wide=true,photo=null,load=0,busy=false
  const val=id=>get('#'+id).value.trim()
  const key='hfIdentity1',fields=['alias','since','clan','goal'],remember=get('#remember')
  try{
   const stored=JSON.parse(localStorage.getItem(key))
   if(stored){
    remember.checked=true
    for(const id of fields)if(typeof stored[id]==='string')get('#'+id).value=stored[id].slice(0,36)
   }
  }catch{}
  function save(){
   try{
    if(remember.checked)localStorage.setItem(key,JSON.stringify(Object.fromEntries(fields.map(id=>[id,val(id)]))))
    else localStorage.removeItem(key)
   }catch{remember.checked=false;note.textContent='Storage ×'}
  }
  const efficiency=get('#showW'),discount=get('#showD')
  discount.checked=Number.isFinite(model.discount)
  discount.parentElement.hidden=!discount.checked
  function settings(){
   const stats=[],extra=[]
   if(size.checked)stats.push(['Hashrate',fmt(model.th,5)+' TH'])
   if(efficiency.checked)stats.push(['Efficiency',fmt(model.w,4)+' W/TH'])
   if(discount.checked)stats.push(['Maintenance discount',fmt(model.discount,4)+'%'])
   const count=get('#useCount')?.checked?model.count:+val('count'),goal=+val('goal')
   if(count>0&&(get('#count').disabled||get('#count').validity.valid))extra.push(['Miners',fmt(count)])
   if(/^\d{4}-(0[1-9]|1[0-2])$/.test(val('since')))extra.push(['Mining since',new Date(val('since')+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})])
   if(val('clan'))extra.push(['Clan',val('clan')])
   return {name:val('alias')||'My Farm',stats,extra,goal:size.checked&&goal>0&&get('#goal').validity.valid?goal:0,
    custom:!!photo,zoom:+val('zoom'),x:+val('horizontal')/100,y:+val('vertical')/100}
  }
  function format(next){
   wide=next
   get('.wide').setAttribute('aria-pressed',String(wide))
   get('.square').setAttribute('aria-pressed',String(!wide))
   get('.editor').hidden=!wide
   paint()
  }
  get('.wide').onclick=()=>format(true)
  get('.square').onclick=()=>format(false)
  function update(){
   if(wide){
    get('#count').disabled=!!get('#useCount')?.checked
    get('#goal').disabled=!size.checked
    get('#goal').placeholder=size.checked?'1000':t('Hashrate')+' (TH)'
   }
   paint()
   if(wide)save()
  }
  get('.editor').oninput=e=>{if(e.target.id!=='photo')update()}
  function resetCrop(){
   get('#zoom').value=1
   get('#vertical').value=get('#horizontal').value=50
  }
  get('#photo').onchange=async e=>{
   const input=e.target,f=input.files[0]
   if(!f)return
   const current=++load,next=new Image(),url=URL.createObjectURL(f)
   busy=true;paint()
   try{
    if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)||f.size>20*1024*1024)throw Error()
    next.src=url
    await next.decode()
    if(current!==load)return
    photo=next;resetCrop();get('#crop').hidden=false
    busy=false;paint()
   }catch{
    if(current===load){busy=false;paint();note.textContent=ui[8]+' · PNG / JPG / WebP / AVIF ≤ 20 MB'}
   }finally{URL.revokeObjectURL(url);input.value=''}
  }
  get('#removePhoto').onclick=()=>{load++;busy=false;photo=null;get('#crop').hidden=true;paint()}
  function paint(){
   const token=++sequence
   buttons.forEach(b=>b.disabled=true)
   note.textContent=''
   post.hidden=true
   if(busy)return
   art.height=1600
   const ctx=art.getContext('2d'),miner=img.naturalWidth?img:null
   const options=wide?settings():null
   const body=wide?card.identity(ctx,photo||miner,model,options):card.draw(ctx,miner,model,size.checked,now)
   get('.dimensions').textContent='PNG · 1600 × '+art.height+' · EN'
   draft.value=body+link+'\n#GoMining #BitcoinMining'
   draft.oninput()
   art.toBlob(blob=>{
    if(sequence!==token||!box.open)return
    if(!blob){note.textContent='PNG ×';return}
    file=new File([blob],'HashFarm-'+(wide?'MiningIdentity':model.shares?'Portfolio':'MyFarm')+'-'+now.toISOString().slice(0,10)+'.png',{type:'image/png'})
    buttons.forEach(b=>b.disabled=false)
   },'image/png')
  }
  size.checked=false
  size.onchange=update
  get('#goal').disabled=true
  get('.dismiss').onclick=()=>box.close()
  box.onclose=()=>{sequence++;load++;photo=null;file=null;box.remove()}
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
