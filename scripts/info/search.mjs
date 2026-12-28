// Canonical pages have useful HTML even before any calculator or CSV code runs.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {messages} from '../../docs/hub/messages.js'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const file=url=>new URL(url).pathname.slice(1)+(url.endsWith('/')?'index.html':'')
const mark=(s,id,html)=>s.replace(new RegExp('<!-- '+id+' -->[\\s\\S]*?<!-- /'+id+' -->'),()=> '<!-- '+id+' -->\n'+html+'\n  <!-- /'+id+' -->')
export function metadata(urls,l,name,description,type='WebApplication',index=true){
 const url=urls[l],title=name+' | HashFarm',origin=new URL(url).origin
 const item={'@context':'https://schema.org','@type':type,name,url,description,inLanguage:l,
  isPartOf:{'@type':'WebSite',name:'HashFarm',url:origin+'/'}}
 if(type==='WebApplication')Object.assign(item,{operatingSystem:'Web',applicationCategory:'UtilitiesApplication'})
 return [
  '<title>'+esc(title)+'</title>',
  '<meta name="robots" content="'+(index?'index':'noindex')+',follow">',
  '<link rel="canonical" href="'+url+'">',
  ...Object.entries({...urls,'x-default':urls.en}).map(([code,href])=>'<link rel="alternate" hreflang="'+code+'" href="'+href+'">'),
  '<meta name="description" content="'+esc(description)+'">',
  ...Object.entries({title,description,url,type:type==='TechArticle'?'article':'website',site_name:'HashFarm',image:origin+'/assets/mining/hashfarm.webp'}).map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">'),
  '<script id="calc-schema" type="application/ld+json">'+JSON.stringify(item).replaceAll('<','\\u003c')+'</script>'
 ].join('\n')
}
export function portfolios(docs,origin,meta,info){
 const source=fs.readFileSync(path.join(docs,'portfolio-hub.html'),'utf8')
 const urls=Object.fromEntries(Object.keys(meta).map(l=>[l,origin+'/'+l.toLowerCase()+'/gomining-portfolio/']))
 for(const [l,url] of Object.entries(urls)){
  const m=messages[l],tools=l==='de'?'/exports/':'/exports/en.html'
  const head=metadata(urls,l,m.pageTitle,m.description)
  const html=mark(mark(source,'portfolio:head',head),'hf:footer',info.foot(l))
   .replace('<html lang="de">','<html lang="'+l+'" dir="'+meta[l].dir+'" data-locale="'+l+'">')
   .replace('<p>Portfolio Hub …</p>','<h1>'+esc(m.pageTitle)+'</h1><p>'+esc(m.importCSV)+' · '+esc(m.miners)+' · '+esc(m.income)+' · Miner Wars · '+esc(m.lab)+'</p>')
   .replace(/(<section class="wrap" id="portfolioIntro">).*?<\/section>/,'$1<h2>'+esc(m.pageTitle)+'</h2><p>'+esc(m.description)+'</p><a href="'+tools+'">'+esc(m.guide)+'</a></section>')
   .replace('<nav id="sections"></nav>','<nav id="sections"><a href="'+tools+'">'+esc(m.exports)+'</a><a href="/'+l.toLowerCase()+'/gomining-calculator/">GoMining</a></nav>')
  fs.mkdirSync(path.dirname(path.join(docs,file(url))),{recursive:true})
  fs.writeFileSync(path.join(docs,file(url)),html)
 }
 return Object.values(urls)
}
const exportsCopy=[
 ['','GoMining CSV-Export für iPhone und PC','GoMining CSV Export for iPhone and Desktop',
 'Sichere Miner, Erträge, Miner Wars und Wallet-Transaktionen als CSV. Richte den Safari-Kurzbefehl am iPhone ein oder nutze die Browser-Konsole am PC.',
 'Download GoMining miners, rewards, Miner Wars and wallet transactions as CSV files. Set up a Safari shortcut on iPhone or use the browser console on desktop.'],
 ['gomining-getthemall-export-guide.html','GoMining Get Them All – Sammelexport als CSV','GoMining Get Them All – Bulk CSV Export',
 'Starte den GoMining-Sammelexport, prüfe den Fortschritt und lade die CSV-Dateien für Miner, Wallets, Erträge und Miner Wars einzeln herunter.',
 'Run the GoMining bulk export, check progress, resume a paused session and download separate CSV files for miners, wallets, earnings and Miner Wars.'],
 ['gomining-miner-export-guide.html','GoMining-Miner exportieren – Bestand und Historie','Export GoMining Miners and Purchase History',
 'Exportiere deine aktuellen GoMining-Miner und ihre Historie als CSV. Die Anleitung zeigt, wie du Käufe, Upgrades und Verkäufe getrennt sicherst.',
 'Export your current GoMining miners as CSV and download separate records for purchases, upgrades and sales with the browser console.'],
 ['gomining-export-guide.html','GoMining-Transaktionen als CSV exportieren','Export GoMining Wallet Transactions to CSV',
 'Exportiere GoMining-Wallet-Transaktionen für ein Jahr, einen Monat oder einen eigenen Zeitraum als CSV. Mit Anleitung für die Browser-Konsole.',
 'Download GoMining wallet transactions for a year, a month or a custom date range. Follow the step-by-step CSV export guide for the browser console.']
]
function englishGuide(html,filename){
 // Reuse only the existing translation dictionary. Do not execute export scripts.
 const dict=html.match(/const translations = (\{[\s\S]*?\n        \});/)[1]
 const translations=vm.runInNewContext('('+dict+')',{}, {timeout:1000,contextCodeGeneration:{strings:false,wasm:false}})
 return html.replace(/<main\b[\s\S]*?<\/main>/,main=>{
  main=main.replaceAll('Drücke <kbd','Press <kbd').replaceAll('Strg + Shift + J','Ctrl + Shift + J').replaceAll('href="gomining-','href="en-gomining-').replaceAll('href="./#referrals"','href="en.html#referrals"')
  if(filename.includes('getthemall'))return main.replace(/>([^<>]+)</g,(whole,text)=>{
   const key=text.trim().replaceAll('&amp;','&')
   return Object.hasOwn(translations,key)?'>'+text.replace(text.trim(),()=>esc(translations[key]))+'<':whole
  })
  return main.replace(/<(\w+)([^>]* data-i18n="([^"]+)"[^>]*)>[\s\S]*?<\/\1>/g,(all,tag,attrs,key)=>
   translations.en[key]?'<'+tag+attrs+'>'+translations.en[key]+'</'+tag+'>':all)
 })
}
export function exportsSite(docs,origin,info){
 const pages=[]
 for(const [filename,...copy] of exportsCopy){
  const prefix=origin+'/exports/'
  const urls={de:prefix+filename,en:prefix+(filename?'en-'+filename:'en.html')}
  const source=fs.readFileSync(path.join(docs,file(urls.de)),'utf8')
  for(const [lang,url] of Object.entries(urls)){
   const en=lang==='en',name=copy[+en],description=copy[2+Number(en)]
   const header=metadata(urls,lang,name,description,filename?'TechArticle':'WebApplication')
   let html=mark(source,'exports:head',header)
   if(en)html=html.replace('<html lang="de">','<html lang="en">')
   if(filename){
    if(en)html=englishGuide(html,filename)
    html=mark(html,'hf:footer',info.foot(lang))
    html=html.replace(/<nav id="guide-links">.*?<\/nav>/,'<nav id="guide-links"><a href="'+(en?'en.html':'./')+'">'+(en?'All export tools':'Alle Export-Werkzeuge')+'</a></nav>')
   }else{
    const links=exportsCopy.slice(1).map(row=>'<a href="'+(en?'en-':'')+row[0]+'">'+esc(row[en?2:1])+'</a>')
    links.push('<a href="/'+lang+'/gomining-portfolio/">Portfolio Hub</a>')
    html=html.replace(/<div id="heading">.*?<\/div>/,'<div id="heading"><h1>'+esc(name)+'</h1></div>')
    html=mark(html,'exports:links','<section class="frame export-guides"><h2>'+(en?'CSV export guides':'Anleitungen zum CSV-Export')+'</h2><p>'+esc(description)+'</p>'+links.join(' ')+'</section>')
   }
   fs.writeFileSync(path.join(docs,file(url)),html)
   pages.push(url)
  }
 }
 return pages
}
export function sitemap(docs,origin,urls){
 // HashFarm publishes a single global crawl policy. Flag changes for review.
 const rules=fs.readFileSync(path.join(docs,'robots.txt'),'utf8').split(/\r?\n/)
  .map(line=>line.split('#')[0].trim()).filter(Boolean)
 assert.deepEqual(rules,['User-agent: *','Allow: /','Sitemap: '+origin+'/sitemap.xml'],'Review public crawler access and sitemap location')
 const pages=new Set(urls)
 assert.equal(pages.size,urls.length,'Repeated sitemap URL')
 const out=[],titles=new Set(),descriptions=new Set(),graph=new Map(),alternateSets=new Map()
 for(const url of pages){
  assert(url.startsWith(origin+'/')&&!/[?#]/.test(url),url)
  const html=fs.readFileSync(path.join(docs,file(url)),'utf8')
  const head=html.split('</head>')[0]
  assert(!/<meta[^>]+noindex/i.test(head),url)
  assert.deepEqual([...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url],url)
  const title=head.match(/<title>([^<]+)<\/title>/)?.[1]
  const description=head.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert(title&&!titles.has(title),'Missing or duplicate title '+url)
  assert(description&&!descriptions.has(description),'Missing or duplicate description '+url)
  titles.add(title);descriptions.add(description)
  assert(/<meta name="?viewport/.test(head)&&/<h1[ >]/.test(html),url)
  const alternates=Object.fromEntries([...head.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([,lang,href])=>[lang,href]))
  alternateSets.set(url,alternates)
  const staticHtml=html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
  const heading=staticHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]
  assert(heading?.replace(/<[^>]+>/g,'').trim(),'Missing static heading '+url)
  if(url.endsWith('/gomining-promocode.html')){
   for(const token of ['<code>ICjK3</code>','Platinum+','id="bonus-check"','/scripts/eligibility.mjs'])
    assert(staticHtml.includes(token)|| (token.endsWith('.mjs')&&head.includes(token)),url+' missing '+token)
  }
  const targets=new Set()
  for(const [,href] of staticHtml.matchAll(/<a\s[^>]*?href="([^"]+)"/gi)){
   const target=new URL(href,url);target.hash='';target.search=''
   if(pages.has(target.href))targets.add(target.href)
  }
  graph.set(url,targets)
  for(const [,json] of head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
   const item=JSON.parse(json)
   if(item.url)assert.equal(item.url,url,'Structured URL mismatch '+url)
  }
  out.push('  <url><loc>'+esc(url)+'</loc></url>')
 }
 for(const [url,set] of alternateSets){
  if(!Object.keys(set).length)continue
  assert(set['x-default']&&Object.values(set).includes(url),url)
  for(const href of Object.values(set))assert.deepEqual(alternateSets.get(href),set,href)
 }
 const reached=new Set([origin+'/'])
 for(const url of reached)for(const href of graph.get(url))reached.add(href)
 for(const url of pages)assert(reached.has(url),'No internal links from home to '+url)
 fs.writeFileSync(path.join(docs,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+out.join('\n')+'\n</urlset>\n')
 console.log(pages.size+' canonical sitemap pages checked')
}
