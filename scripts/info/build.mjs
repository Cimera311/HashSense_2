import {texts} from './heatmap/build.mjs'
import {offer,localOffers} from './offers.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {content,email,mail} from './legal.mjs'
const copy=Object.fromEntries(fs.readFileSync(new URL('./copy.txt',import.meta.url),'utf8').trim().split(/\r?\n/).map(line=>{
 const [lang,about,contact,note,lead,story]=line.split('|')
 if(!story)throw Error('Missing copy for '+lang)
 return [lang,{about,contact,note,lead,story}]
}))
const legal={'imprint':'Impressum','privacy-policy':'Privacy Policy','terms-of-service':'Terms of Service'}
const url=(lang,key)=>key==='about'?'/'+lang.toLowerCase()+'/about/':(lang==='de'?'/de/':'/')+key+'.html'
const style='<link rel="stylesheet" href="/scripts/info.css">'
const mark=(id,html)=>'<!-- hf:'+id+' -->'+html+'<!-- /hf:'+id+' -->'
function patch(html,id,value){
 const start='<!-- hf:'+id+' -->',end='<!-- /hf:'+id+' -->'
 if(!html.includes(start)||!html.includes(end))throw Error('Missing '+id)
 return html.slice(0,html.indexOf(start))+mark(id,value)+html.slice(html.indexOf(end)+end.length)
}
export function infoSite(docs,{meta,translate},origin){
 const languages=Object.keys(meta)
 const data={}
 for(const lang of languages){
  const c=copy[lang]
  const labels=[c.about,...Object.values(legal).map(key=>lang==='en'&&key==='Impressum'?'Legal notice':translate(lang,key)),c.contact]
  const urls=['about',...Object.keys(legal)].map(k=>url(lang,k)).concat('mailto:'+email)
  data[lang]={card:texts[lang],offer:offer(lang),note:c.note,links:urls.map((href,i)=>[href,labels[i]])}
 }
 const links=l=>data[l].links.map(([href,label],i)=>'<a data-hf="'+i+'" href="'+href+'">'+label+'</a>').join('')
 const foot=l=>'<div class="hf-info" role="contentinfo"><div class="hf-links"><a data-promo href="'+data[l].offer.url+'"><span data-offer="title">'+data[l].offer.title+'</span></a>'+links(l)+'</div><div class="hf-note">'+copy[l].note+'</div><div class="hf-credit">© 2026 HashFarm.me</div></div>'
 const write=(file,html)=>{
  const dest=path.join(docs,file)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,html)
 }
 const pages=[]
 for(const l of languages){
  const de=l==='de',c=copy[l]
  const layout=(key,title,body)=>{
   const available=key==='about'?languages:['en','de']
   const alternate=available.map(x=>'<link rel="alternate" hreflang="'+x+'" href="'+origin+url(x,key)+'">').join('\n')
   const choice=available.map(x=>'<option value="'+url(x,key)+'" lang="'+x+'"'+(x===l?' selected':'')+'>'+meta[x].name+'</option>').join('')
   const page=url(l,key)
   const description=key==='about'?c.lead:de?{
    imprint:'Anbieter, Verantwortlicher und Kontaktmöglichkeiten für das unabhängige GoMining-Projekt HashFarm.',
    'privacy-policy':'Wie HashFarm mit lokalen Einstellungen, CSV-Dateien und Webanalyse umgeht. Verwalte deine gespeicherten Daten und Einwilligungen.',
    'terms-of-service':'Bedingungen für die Nutzung der HashFarm-Rechner, Exporte und Portfolio-Schätzungen.'
   }[key]:{
    imprint:'Publisher, responsibility and contact information for HashFarm, an independent GoMining community project.',
    'privacy-policy':'How HashFarm handles local preferences, CSV files and analytics. Manage your stored data and consent settings.',
    'terms-of-service':'Terms for using HashFarm calculators, data exports and portfolio estimates.'
   }[key]
   pages.push(origin+page)
   write(page.slice(1)+(page.endsWith('/')?'index.html':''),`<!doctype html>
<html lang="${l}" dir="${meta[l].dir}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${key==='about'?title+' – '+meta[l].name:title+' | HashFarm'}</title>
<meta name="description" content="${description.replaceAll('&','&amp;').replaceAll('"','&quot;')}">
<link rel="canonical" href="${origin+page}">
${alternate}
<link rel="alternate" hreflang="x-default" href="${origin+url('en',key)}">
<script type="application/ld+json">${JSON.stringify({
  '@context':'https://schema.org','@type':key==='about'?'AboutPage':'WebPage',
  name:title,url:origin+page,inLanguage:l,description,
  isPartOf:{'@type':'WebSite',name:'HashFarm',url:origin+'/'}
}).replaceAll('<','\\u003c')}</script>
${style}<script defer src="/scripts/info.js"></script>
</head><body class="hf-page">
<header><div><a class="brand" href="/"><b>Hash</b>Farm</a>
<a href="/${l.toLowerCase()}/gomining-portfolio/">Portfolio Hub</a>
<select id="hf-language" aria-label="${translate(l,'Language')}">${choice}</select></div></header>
<main><h1>${title}</h1>
${body}
</main>${foot(l)}</body></html>\n`)
  }
  layout('about',c.about,`<p class="intro">${c.lead}</p>
<p style="margin-bottom:28px">${c.story}</p>
<section><h2>${c.contact}</h2><p>Sebastian Müller · ${mail}</p></section>
<details><summary>${translate(l,'Language')}</summary>${languages.map(x=>'<a lang="'+x+'" href="'+url(x,'about')+'">'+meta[x].name+'</a>').join('')}</details>`)
  if(l!=='de'&&l!=='en')continue
  for(const [key,sections] of Object.entries(content(de))){
   const title=data[l].links[1+Object.keys(legal).indexOf(key)][1]
   let body='<p class="date">'+(key==='privacy-policy'?(de?'Stand 28. Dezember 2026':'Updated 28 December 2026'):(de?'Stand 21. Dezember 2026':'Updated 21 December 2026'))+' · <a href="'+url(de?'en':'de',key)+'">'+(de?'English':'Deutsch')+'</a></p>'
   for(const [i,[heading,...text]] of sections.entries()){
    body+='<section><h2>'+heading+'</h2>'+text.map(t=>'<p>'+t+'</p>').join('')+'</section>\n'
    if(key==='privacy-policy'&&i===1){
     const controls=de?['Browser-Einstellungen','Farm löschen','Sprachwahl löschen','Google Analytics widerrufen']:['Browser settings','Delete saved farm','Clear language choice','Withdraw Google Analytics consent']
     body+='<section><h2>'+controls[0]+'</h2><div class="choices">'+['hfDemo3','hfLanguage','cookie_consent'].map((k,j)=>'<button data-remove="'+k+'">'+controls[j+1]+'</button>').join('')+'</div><p role="status" id="hf-result"></p></section>'
    }
   }
   layout(key,title,body)
  }
 }
 write('scripts/info-labels.js','window.hfInfoLabels='+JSON.stringify(data,null,2)+';\n')
 function decorate(html,l){
  return localOffers(patch(patch(html,'drawer',links(l)),'footer',foot(l)),l)
 }
 for(const file of [...fs.readdirSync(docs).filter(f=>f.endsWith('.html')),...fs.readdirSync(path.join(docs,'exports')).filter(f=>f.endsWith('.html')).map(f=>'exports/'+f)]){
  const html=fs.readFileSync(path.join(docs,file),'utf8')
  if(!html.includes('<!-- hf:footer -->'))continue
  const l=html.includes('<html lang="de"')?'de':'en'
  write(file,file==='hashsense3.html'?decorate(html,l):patch(html,'footer',foot(l)))
 }
 return {pages,decorate,foot}
}
