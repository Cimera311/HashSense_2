import fs from 'node:fs'
import vm from 'node:vm'
const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8')
export const texts=Object.fromEntries(read('languages.txt').trim().split(/\r?\n/).map(line=>{
 const [code,...words]=line.split('|')
 if(words.length!==17) throw Error(code)
 return [code,words]
}))
export function addHeatLink(html,lang,active=false){
 const href='/'+lang.toLowerCase()+'/gomining-heatmap/'
 const link='<a id="heatLink" href="'+href+'" '+(active?'aria-current="page"':'')+'><svg width="20" height="20" viewBox="0 0 20 20" fill="#c6a9ff" aria-hidden="true"><path d="M1 1h8v8H1zM11 11h8v8h-8z"/><path opacity=".5" d="M11 1h8v8h-8zM1 11h8v8H1z"/></svg><span>'+texts[lang][0]+'</span></a>'
 return html.replace('</style>', 'body:has(#status.current) #heatLink::after{content:"LIVE";color:#78ebc4;font-size:11px;letter-spacing:1px;margin-inline-start:auto}</style>').replace(/(<a id="portfolioLink"[^>]*>.*?<\/a>)/,'$1'+link)
 .replace("document.getElementById('portfolioLink').href=", "document.getElementById('heatLink').href=prefix+'gomining-heatmap/'\ndocument.querySelector('#heatLink span').textContent="+JSON.stringify(Object.fromEntries(Object.entries(texts).map(([k,a])=>[k,a[0]])))+"[lang]\ndocument.getElementById('portfolioLink').href=")
}
export function heatmaps({shell,info,metadata,docs,languages,origin,meta,translate}){
 const ctx={}
 vm.runInNewContext(fs.readFileSync(docs+'/scripts/hashfarm-calculations.js','utf8'),ctx)
 const sample=[12,15,17,20,25,28].map(w=>{
  const r=ctx.HashFarmCalculations.calculateMining({hashrateTH:100,btcUsd:50000,satPerTH:49,efficiencyWPerTH:w,gmtUsd:1,maintenanceDiscountPct:20})
  return [w,100*r.net.usd/r.gross.usd,1e8*r.maintenance.usd/r.dailyRewardSats]
 })
 const urls=Object.fromEntries(languages.map(l=>[l,origin+'/'+l.toLowerCase()+'/gomining-heatmap/']))
 for(const lang of languages){
  const words=texts[lang],t=k=>translate(lang,k)
  const links=languages.map(l=>'<a data-locale="'+l+'" lang="'+l+'" hreflang="'+l+'" href="'+urls[l]+'">'+meta[l].name+'</a>').join(' ')
  const example='<table dir="ltr" class="hmExample"><thead><tr><th>W/TH</th><th>'+words[1]+'</th><th>Break-even BTC</th></tr></thead><tbody>'+sample.map(([w,p,b])=>'<tr><th scope="row">'+w+'</th><td>'+p.toLocaleString(lang,{maximumFractionDigits:2})+'%</td><td>$'+b.toLocaleString(lang,{maximumFractionDigits:0})+'</td></tr>').join('')+'</tbody></table>'
  const about='<section id="about-calculator"><h2>'+words[12]+'</h2><p>'+words[13]+'</p><p>'+words[1]+' = ('+t('Gross rewards')+' − '+t('Maintenance')+') ÷ '+t('Gross rewards')+' × 100</p><p>'+t('Estimates use $0.05/kWh and $0.0089 per TH per day for service. The discount applies to both. Months use 30 days.')+'</p><details><summary>'+t('Simulation')+' · 17 W/TH · 20%</summary><p dir="ltr">BTC $50,000 · 49 sat/TH · 100 TH<br>'+t('Gross rewards')+' $2.45 − '+t('Maintenance')+' $2.344 = '+t('Net profit')+' $0.106 · +4.33%</p>'+example+'</details></section><details id="locale-links"><summary>'+t('Language')+'</summary>'+links+'</details>'
  let html=shell.replace(/<!-- BEGIN body -->[\s\S]*?<!-- END body -->/,()=>read('view.html').replace(/@(\d+)@/g,(_,n)=>words[n]))
   .replace('<!-- LOCALIZED_CONTENT -->',about)
   .replace('<html lang="en">','<html lang="'+lang+'" dir="'+meta[lang].dir+'" data-locale="'+lang+'">')
   .replace(/<title>.*?<\/title>/,'').replace('<meta name="robots" content="noindex,follow">','')
   .replace('<!-- LOCALIZED_SEO -->',metadata(urls,lang,'GoMining · '+words[0],words[13]))
   .replace('<h1><span data-i>Mining Calculator</span></h1>','<h1>GoMining · '+words[0]+'</h1>')
   .replace("t('Mining Calculator')",JSON.stringify(words[0]))
   .replace(' aria-current="page"','')
   .replace('src="scripts/hashfarm-calculations.js"','src="/scripts/hashfarm-calculations.js"')
   .replace('href="/portfolio-hub.html"','href="/'+lang.toLowerCase()+'/gomining-portfolio/"')
   .replace('href="/hashsense3.html"','href="/'+lang.toLowerCase()+'/gomining-calculator/"')
   .replace('href="/en/gomining-maintenance-discount-calculator/"','href="/'+lang.toLowerCase()+'/gomining-maintenance-discount-calculator/"')
   .replace('</style>',()=>read('view.css')+'</style>')
   .replace(/\/\* BEGIN (helpers|tabs|render|setup) \*\/[\s\S]*?\/\* END \1 \*\//g,'')
   .replace(/q\('take'\).onclick=.*\n/,'')
   .replace(/q\('lang'\).onchange=[\s\S]*?marketFeed\?\.start\(\)/,()=> 'const words='+JSON.stringify(words)+'\n'+read('view.js')+'\n;'+read('share.js')+'\nprofile();render();marketFeed?.start()')
   .replace('return !manual[2]&&marketFeed?.rates[2] ? Math.round(result) : result','return (!manual[2]&&marketFeed?.rates[2] || roundedNetwork) ? Math.round(result) : result')
   .replace("if(a===v&&i<3)manual[i]=true","if(a===v&&i<3)manual[i]=true; if(a===v&&i===2)roundedNetwork=false")
   .replace('function resetMarket(){','function resetMarket(){roundedNetwork=false;history.replaceState(null,"",location.pathname);')
   .replace('[0,31,1,','[0,31,0.1,')
   .replace(/<span data-i>([^<]*)<\/span>/g,(_,key)=>'<span data-i="'+key+'">'+t(key)+'</span>')
  html=info.decorate(addHeatLink(html,lang,true),lang)
  const dir=docs+'/'+lang.toLowerCase()+'/gomining-heatmap/'
  html=html.replace('/scripts/site-header.js?v=1','/scripts/site-header.js?v=hm3')
   .replace('</head>','<script defer src="/scripts/heatmap-report.js?v=3"></script></head>')
  function card(sim){
   const de=lang==='de',fr=lang==='fr'
   const image=origin+'/assets/heatmap/HashFarm-'+(sim?'What-If':'Weather')+(fr?'-FR':de?'-DE':'')+'.jpg'
   const title=fr?(sim?'GoMining · Et si… ?':'Météo du minage GoMining')+' | HashFarm':'GoMining '+(sim?(de?'Was wäre, wenn…?':'What If…?'):(de?'Wetterbericht':'Weather Report'))+' | HashFarm'
   const description=fr?(sim?'Simule tes gains de minage.':'Le minage de Bitcoin est-il rentable aujourd’hui ?'):sim?(de?'Simuliere deinen Mining-Ertrag.':'Explore Bitcoin mining scenarios.'):(de?'Wie rentabel ist Bitcoin-Mining heute?':'How profitable is Bitcoin mining today?')
   const tags={'og:image':image,'og:image:width':1200,'og:image:height':630,'og:image:alt':description,'twitter:card':'summary_large_image','twitter:image':image,'twitter:title':title,'twitter:description':description}
   let out=html.replace(/<meta property="og:image"[^>]+>/,Object.entries(tags).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+v+'">').join('\n'))
   if(sim||fr||de||lang==='en')out=out.replace(/<meta property="og:title".*?>/,'<meta property="og:title" content="'+title+'">').replace(/<meta property="og:description".*?>/,'<meta property="og:description" content="'+description+'">')
   if(sim)out=out.replace('content="index,follow"','content="noindex,follow"').replace(/<meta property="og:url".*?>/,'<meta property="og:url" content="'+urls[lang]+'what-if/">')
   return out
  }
  fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'index.html',card(false))
  if(['en','de','fr'].includes(lang)){
   fs.mkdirSync(dir+'what-if/',{recursive:true})
   fs.writeFileSync(dir+'what-if/index.html',card(true))
  }
 }
 return Object.values(urls)
}
