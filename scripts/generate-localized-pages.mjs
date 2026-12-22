// Build deterministic, crawlable pages from registered calculator templates.
import {infoSite} from './info/build.mjs';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const docs=path.join(root,'docs');
const config=JSON.parse(fs.readFileSync(path.join(root,'scripts/localized-calculators.json'),'utf8'));
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(docs,'scripts/hashfarm-i18n.js'),'utf8'),context);
const {meta,translate}=context.window.HashFarmI18n;
const languages=Object.keys(meta);
const info=infoSite(docs,context.window.HashFarmI18n,config.origin);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function discountTemplate(shell){
 const view=ext=>fs.readFileSync(path.join(root,'scripts/discount-view.'+ext),'utf8');
 function section(name,content){
  const [a,b]=name==='body'?['<!-- ',' -->']:['/* ',' */'];
  const start=a+'BEGIN '+name+b, end=a+'END '+name+b;
  const i=shell.indexOf(start),j=shell.indexOf(end);
  if(i<0||j<i)throw Error('Missing template section '+name);
  shell=shell.slice(0,i)+content+'\n'+shell.slice(j+end.length);
 }
 section('body',view('html'));
 section('helpers',view('js'));
 section('render','function render(){paintHeader();paintDiscount()}');
 section('setup',"function calc(){q('controls').replaceChildren();[3,4].forEach(i=>control('controls',i))}");
 section('tabs','');
 return shell.replace('</style>',view('css')+'</style>')
 .replace('<h1><span data-i>Mining Calculator','<h1><span data-i>Maintenance Discount Calculator')
 .replaceAll("t('Mining Calculator')","t('Maintenance Discount Calculator')")
 .replace('id="miningLink" aria-current="page"','id="miningLink"')
 .replace('id="discountLink"','id="discountLink" aria-current="page"')
 .replace('v.splice(3,3,...saved)','v.splice(3,2,...saved.slice(0,2))');
}
for(const c of config.calculators){
 let template=fs.readFileSync(path.join(docs,c.template),'utf8');
 if(c.view==='discount')template=discountTemplate(template);
 const titleKey=c.title||'Mining Calculator';
 if(!template.includes('<!-- LOCALIZED_SEO -->')||!template.includes('<!-- LOCALIZED_CONTENT -->'))throw Error('Missing template markers: '+c.template);
 const urls=Object.fromEntries(languages.map(l=>[l,config.origin+'/'+l.toLowerCase()+'/'+c.slug+'/']));
 for(const lang of languages){
  if(!c.descriptions[lang])throw Error('Missing description '+lang);
  const title='GoMining · '+translate(lang,titleKey)+' | HashFarm';
  const alternates=languages.map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+urls[l]+'">').join('\n');
  const seo='<link rel="canonical" href="'+urls[lang]+'">\n'+alternates+'\n<link rel="alternate" hreflang="x-default" href="'+urls.en+'">\n<meta name="description" content="'+esc(c.descriptions[lang])+'">\n<meta property="og:title" content="'+esc(title)+'">\n<meta property="og:description" content="'+esc(c.descriptions[lang])+'">\n<meta property="og:url" content="'+urls[lang]+'">\n<meta property="og:type" content="website">';
  const links=languages.map(l=>'<a data-locale="'+l+'" lang="'+l+'" hreflang="'+l+'" href="'+urls[l]+'">'+esc(meta[l].name)+'</a>').join('\n');
  const body='<section id="about-calculator"><h2>GoMining · <span data-i="'+esc(titleKey)+'">'+esc(translate(lang,titleKey))+'</span></h2><p id="localized-description">'+esc(c.descriptions[lang])+'</p></section><details id="locale-links"><summary><span data-i="Language">'+esc(translate(lang,'Language'))+'</span></summary>'+links+'</details><script>window.hashfarmDescriptions='+JSON.stringify(c.descriptions).replaceAll('<','\\u003c')+'</script>';
  let html=info.decorate(template,lang).replace('<html lang="en">','<html lang="'+lang+'" dir="'+meta[lang].dir+'" data-locale="'+lang+'">')
   .replace(/<title>[^<]*<\/title>/,'<title>'+esc(title)+'</title>')
   .replace('content="noindex,follow"','content="'+(c.indexable?'index,follow':'noindex,follow')+'"')
   .replace('<!-- LOCALIZED_SEO -->',seo)
   .replace('href="/portfolio-hub.html"','href="/portfolio-hub.html?lang='+lang+'"')
   .replace('href="/hashsense3.html"','href="/'+lang.toLowerCase()+'/gomining-calculator/"')
   .replace('href="/en/gomining-maintenance-discount-calculator/"','href="/'+lang.toLowerCase()+'/gomining-maintenance-discount-calculator/"')
   .replace('src="scripts/hashfarm-calculations.js"','src="/scripts/hashfarm-calculations.js"')
   .replace(/<span data-i>([^<]*)<\/span>/g,(_,key)=>'<span data-i="'+esc(key)+'">'+esc(translate(lang,key))+'</span>')
   .replace('<!-- LOCALIZED_CONTENT -->',body);
  const dest=path.join(docs,lang.toLowerCase(),c.slug,'index.html');
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);
 }
 console.log(c.slug+': '+languages.length+' pages, indexable='+c.indexable);
}
// Preserve all existing sitemap entries and replace only generator-owned entries.
const sitemapPath=path.join(docs,'sitemap.xml');
let sitemap=fs.readFileSync(sitemapPath,'utf8').replace(/\s*<!-- BEGIN HASHFARM LOCALIZED -->[\s\S]*?<!-- END HASHFARM LOCALIZED -->\s*/g,'\n');
const entries=config.calculators.filter(c=>c.indexable).flatMap(c=>languages.map(l=>'  <url><loc>'+esc(config.origin+'/'+l.toLowerCase()+'/'+c.slug+'/')+'</loc></url>'));
for(const page of info.pages)if(!sitemap.includes('<loc>'+page+'</loc>'))entries.push('  <url><loc>'+esc(page)+'</loc></url>');
if(entries.length)sitemap=sitemap.replace('</urlset>','  <!-- BEGIN HASHFARM LOCALIZED -->\n'+entries.join('\n')+'\n  <!-- END HASHFARM LOCALIZED -->\n</urlset>');
fs.writeFileSync(sitemapPath,sitemap);
