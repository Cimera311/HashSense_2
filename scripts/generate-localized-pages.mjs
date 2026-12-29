import {heatmaps,addHeatLink} from './info/heatmap/build.mjs'
import {methods} from './info/methods.mjs'
import {promoPath} from './info/promo-locales.mjs'
// Build deterministic, crawlable pages from registered calculator templates.
import {community} from './community.mjs';
import {metadata,portfolios,exportsSite,sitemap} from './info/search.mjs';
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
 const example=methods(c.view==='discount',context.window.HashFarmI18n)
 const css=fs.readFileSync(path.join(root,'scripts/info/methods.css'),'utf8')
 template=template.replace('</style>',css+'</style>').replace('function localize(){','function localize(){\nupdateMethod(lang)')
 const titleKey=c.title||'Mining Calculator';
 if(!template.includes('<!-- LOCALIZED_SEO -->')||!template.includes('<!-- LOCALIZED_CONTENT -->'))throw Error('Missing template markers: '+c.template);
 const urls=Object.fromEntries(languages.map(l=>[l,config.origin+'/'+l.toLowerCase()+'/'+c.slug+'/']));
 for(const lang of languages){
  if(!c.descriptions[lang])throw Error('Missing description '+lang);
  const title='GoMining · '+translate(lang,titleKey)+' | HashFarm';
  const seo=metadata(urls,lang,title.replace(' | HashFarm',''),c.descriptions[lang],'WebApplication',c.indexable);
  const links=languages.map(l=>'<a data-locale="'+l+'" lang="'+l+'" hreflang="'+l+'" href="'+urls[l]+'">'+esc(meta[l].name)+'</a>').join('\n');
  const body='<section id="about-calculator"><h2>GoMining · <span data-i="'+esc(titleKey)+'">'+esc(translate(lang,titleKey))+'</span></h2><p id="localized-description">'+esc(c.descriptions[lang])+'</p>'+example(lang)+'</section><details id="locale-links"><summary><span data-i="Language">'+esc(translate(lang,'Language'))+'</span></summary>'+links+'</details><script>window.hashfarmDescriptions='+JSON.stringify(c.descriptions).replaceAll('<','\\u003c')+'</script>';
  let html=info.decorate(addHeatLink(template,lang),lang).replace('<html lang="en">','<html lang="'+lang+'" dir="'+meta[lang].dir+'" data-locale="'+lang+'">')
   .replace(/<title>[^<]*<\/title>/,'')
   .replace('<meta name="robots" content="noindex,follow">','')
   .replace('<!-- LOCALIZED_SEO -->',seo)
   .replace('href="/portfolio-hub.html"','href="/'+lang.toLowerCase()+'/gomining-portfolio/"')
   .replace('href="/exports/"','href="'+(lang==='de'?'/exports/':'/exports/en.html')+'"')
   .replace('href="/hashsense3.html"','href="/'+lang.toLowerCase()+'/gomining-calculator/"')
   .replace('href="/en/gomining-maintenance-discount-calculator/"','href="/'+lang.toLowerCase()+'/gomining-maintenance-discount-calculator/"')
   .replace('src="scripts/hashfarm-calculations.js"','src="/scripts/hashfarm-calculations.js"')
   .replace(/<span data-i>([^<]*)<\/span>/g,(_,key)=>'<span data-i="'+esc(key)+'">'+esc(translate(lang,key))+'</span>')
   .replace('<!-- LOCALIZED_CONTENT -->',body);
  if(lang==='de')html=html.replace('href="/support.html"','href="/de/support.html"').replace('>Support Us<','>Unterstützen<')
  const dest=path.join(docs,lang.toLowerCase(),c.slug,'index.html');
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);
 }
 console.log(c.slug+': '+languages.length+' pages, indexable='+c.indexable);
}
// Keep independent tools and guides. Aliases, prototypes and old variants are not sitemap targets.
community(docs,info,config.origin,context.window.HashFarmI18n);
const standalone=['','de/support.html','HashSense.html','GoBoxMatrix.html','reinvest-calculator.html','reinvest-calculator_enh.html',
 'reinvest-calculator_enh_mw.html','HelpingSkripts.html',
 'checkminer.html','minercheck.html','support.html','how-to-copy-paste-miners.html'];
const calculators=config.calculators.filter(c=>c.indexable).flatMap(c=>languages.map(l=>config.origin+'/'+l.toLowerCase()+'/'+c.slug+'/'));
sitemap(docs,config.origin,[
 ...heatmaps({shell:fs.readFileSync(path.join(docs,"hashsense3.html"),"utf8"),info,metadata,docs,languages,origin:config.origin,meta,translate}),
 ...standalone.map(name=>config.origin+'/'+name),...languages.map(l=>config.origin+'/'+promoPath(l)),...calculators,...portfolios(docs,config.origin,meta,info),
 ...exportsSite(docs,config.origin,info),...info.pages
]);

import {installHeaders} from './site-header.mjs'
installHeaders(docs)
