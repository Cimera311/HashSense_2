import fs from 'node:fs'
import path from 'node:path'
export function installHeaders(docs){
 const paths=new Set(['hashsense3.html','portfolio-hub.html','exports/gomining-referral-export-guide.html'])
 const xml=fs.readFileSync(path.join(docs,'sitemap.xml'),'utf8')
 for(const [,url] of xml.matchAll(/<loc>(.*?)<\/loc>/g)){
   const p=new URL(url).pathname.slice(1)
   paths.add(!p||p.endsWith('/')?p+'index.html':p)
 }
 for(const p of paths){
   const f=path.join(docs,p)
   let html=fs.readFileSync(f,'utf8')
   html=html.replace('/hub/app.js?v=cycle1','/hub/app.js?v=wars2')
    .replace('[46821,.3222,50,1000','[46821,.3222,49,1000')
    .replace(/(id="sat-TH"[^>]*value=")50"/g,(_,s)=>s+'49"')
    .replace("(i<2?'$':'')+num(v[i],4)",()=>"(i<2?window.hfDisplay?.quote(v[i])||('$'+num(v[i],4)):num(v[i],4))")
    .replace(/money\((r\.daily|a)\.usd\)/g,'(window.hfDisplay?.convert||money)($1.usd)')
   if(!html.includes('hfDisplay.euro'))html=html.replace("if(mode==='USD')return money(amounts.usd)","if(mode==='EUR')return window.hfDisplay.euro(amounts.usd)\nif(mode==='USD')return money(amounts.usd)")
   if(!html.includes('/hub/app.js')&&!html.includes('/scripts/site-header.js')){
    const i=html.lastIndexOf('</body>')
    const tags=(html.includes('/scripts/hashfarm-prices.js')?'':'<script defer src="/scripts/hashfarm-prices.js?v=2"></script>\n')+'<script defer src="/scripts/site-header.js?v=1"></script>\n'
    html=i<0?html+tags:html.slice(0,i)+tags+html.slice(i)
   }
   fs.writeFileSync(f,html)
 }
}
