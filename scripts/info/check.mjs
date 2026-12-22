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
 const generated=/\/gomining-(?:maintenance-discount-)?calculator\/index\.html$/.test(file)
 if(!html.includes('hf:footer')&&!html.includes('class="hf-page"')&&!generated)continue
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
