import "../../tests/my-cycle.mjs"
import "./test-events.mjs"
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const docs=fileURLToPath(new URL('../../docs/',import.meta.url))
const pages=fs.readdirSync(docs,{recursive:true}).filter(p=>p.endsWith('.html'))
let count=0
for(const file of pages){
 const html=fs.readFileSync(path.join(docs,file),'utf8')
 const generated=file.endsWith('/gomining-heatmap/what-if/index.html')||file.endsWith('/gomining-heatmap/index.html')||/\/gomining-(?:maintenance-discount-)?calculator\/index\.html$/.test(file)
 if(generated||file.endsWith("gomining-promocode.html")||file.endsWith("support.html")){
  assert.equal(html.split("/scripts/referral-events.js?").length,2,file)
  assert.equal(html.split("/src/scripts/cookie-consent.js?").length,2,file)
 }
 if(!html.includes('hf:footer')&&!html.includes('class="hf-page"')&&!generated)continue
 assert.ok(html.includes('class="hf-links"><a data-promo href="'),file)
 assert.equal(html.match(/class="hf-info"/g)?.length,1,file)
 const links=Array.from(html.matchAll(/data-hf="(\d)" href="([^"]+)"/g))
 assert.equal(links.length,generated||file==='hashsense3.html'?10:5,file)
 for(const [,key,href] of links){
  if(key==='4'){assert.ok(href.startsWith('mailto:'));continue}
  assert.ok(fs.existsSync(path.join(docs,href,href.endsWith('/')?'index.html':'')),file+' -> '+href)
 }
 if(generated||file==='hashsense3.html'){
  for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(match[1],{filename:file})
 }
 count++
}
assert.ok(count>=89)
console.log(count+' pages checked')

// Validate the published language cluster, including the static (no JS) paths.
const promoUrls=Array.from(fs.readFileSync(path.join(docs,'sitemap.xml'),'utf8')
  .matchAll(/<loc>([^<]+\/gomining-promocode\.html)<\/loc>/g),m=>m[1])
const languages=new Set()
for(const url of promoUrls){
 const html=fs.readFileSync(path.join(docs,new URL(url).pathname),'utf8')
 const lang=html.match(/<html lang="([^"]+)"/)[1]
 assert(!languages.has(lang),lang)
 languages.add(lang)
 assert(!/\bundefined\b|\[object Object\]/.test(html),url)
 const alternates=[...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
 assert.equal(alternates.length,promoUrls.length+1,url)
 assert.equal(html.match(/<option value="\/[^"]*gomining-promocode.html"/g)?.length,promoUrls.length)
 for(const target of promoUrls){
  const href=new URL(target).pathname
  assert(alternates.some(m=>m[2]===target) && html.includes('<a href="'+href+'" hreflang='),target)
 }
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
 assert.equal(schema.inLanguage,lang)
 assert.equal(schema.mainEntity.length,16)
 for(const q of schema.mainEntity){
  assert(q.name && q.acceptedAnswer.text && html.includes('<summary>'+q.name+'</summary><p>'+q.acceptedAnswer.text+'</p>'),url)
 }
 assert.equal(html.match(/<th scope="row">/g)?.length,7)
 assert(html.includes('ICjK3')&&html.includes("Your friend's code")&&html.includes('Enter promo code'),url)
 for(const slug of ['gomining-calculator','gomining-maintenance-discount-calculator']){
  const calc=fs.readFileSync(path.join(docs,lang.toLowerCase(),slug,'index.html'),'utf8')
  assert.equal(calc.split('data-promo href="'+new URL(url).pathname+'"').length,3,lang)
  assert(!calc.includes('data-offer="first"></span>')&&!calc.includes('data-offer="activate"></span>'),lang)
  assert(calc.includes('id="promoLink" href="'+new URL(url).pathname+'"'),lang)
 }
}
assert.equal(languages.size,fs.readdirSync(new URL('./promos/',import.meta.url)).filter(p=>p.endsWith('.json')).length+2)
console.log(languages.size+' promo locales, '+languages.size*16+' FAQ pairs checked')

// Compare server-rendered examples with every in-place language switch.
for(const slug of ['gomining-calculator','gomining-maintenance-discount-calculator']){
 const examples=new Map()
 let update
 for(const lang of languages){
  const html=fs.readFileSync(path.join(docs,lang.toLowerCase(),slug,'index.html'),'utf8')
  const block=html.match(/<details id="hf-method"[^>]*>([\s\S]*?)<\/details>/)?.[1]
  assert(block && !/undefined|NaN|\{net\}|\{cost\}|\{raw\}/.test(block),lang)
  assert.equal(block.match(/scope="row"/g)?.length,5)
  assert(block.includes('docs.gomining.com/en/product/miners/maintenance-fees-and-discounts'))
  const spans=[...block.matchAll(/data-method="([^"]+)">([^<]+)</g)].map(([,method,value])=>({dataset:{method},textContent:value}))
  assert(spans.some(s=>s.dataset.method==='answer'))
  examples.set(lang,spans)
  if(!update)update=new vm.Script(html.match(/<script>(\s*function updateMethod[\s\S]*?)<\/script>/)[1]+';updateMethod')
 }
 const nodes=structuredClone(examples.get('en'))
 const switchTo=update.runInNewContext({document:{querySelectorAll:()=>nodes}})
 for(const [lang,expected] of examples){
  switchTo(lang)
  assert.deepEqual(nodes,expected,slug+' '+lang)
 }
}
console.log('Static and interactive calculator examples match in all languages')

for(const lang of languages){
 const prefix='/'+lang.toLowerCase()+'/'
 for(const slug of ['gomining-calculator','gomining-maintenance-discount-calculator','gomining-heatmap']){
  const page=fs.readFileSync(path.join(docs,prefix,slug,'index.html'),'utf8')
  assert(page.includes('id="heatLink" href="'+prefix+'gomining-heatmap/"'),lang)
  if(slug!=='gomining-heatmap')continue
  assert(page.includes('id="heatLink" href="'+prefix+'gomining-heatmap/" aria-current="page"'))
  assert(page.includes('id="heatGrid"')&&page.includes('id="exportBox"')&&!/@\d+@/.test(page))
  assert.equal(page.match(/class="hmExample"/g)?.length,1)
  assert.equal(page.match(/<link rel="alternate"/g)?.length,languages.size+1)
  assert(page.includes('https://hashfarm.me'+prefix+slug+'/'))
 }
}
console.log(languages.size+' heatmap languages and calculator menus checked')
