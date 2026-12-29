import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../docs/'+p,import.meta.url),'utf8');
const source=read('scripts/site-header.js');
new vm.Script(source);
assert.match(read('hub/app.js'),/import\('\/scripts\/site-header\.js/);
const css=read('scripts/site-header.css');
assert.ok(!css.includes('data:'));
for(const [,file] of css.matchAll(/url\((hf-quote-\d.svg)\)/g))assert.match(read('scripts/'+file),/^<svg/);
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)];
for(const [,url] of urls){
 const pathname=new URL(url).pathname.slice(1);
 const html=read(pathname+(!pathname||pathname.endsWith('/')?'index.html':''));
 assert.equal((html.match(/src="\/(scripts\/site-header|hub\/app)\.js/g)||[]).length,1,url);
 assert.ok(html.includes('/scripts/hashfarm-prices.js'),url);
}
for(const file of ['exports/index.html','exports/en.html']){
 const policy=read(file).match(/Content-Security-Policy" content="([^"]+)"/)[1];
 assert.doesNotMatch(policy,/unsafe-inline|unsafe-eval/);
 const connect=policy.match(/connect-src ([^;]+)/)[1].split(' ');
 for(const [,host] of read('scripts/hashfarm-prices.js').matchAll(/(https:\/\/[\w.-]+)/g))assert.ok(connect.includes(host),host);
}
console.log(urls.length+' sitemap pages, shared entry points, export CSP and price endpoints OK');
