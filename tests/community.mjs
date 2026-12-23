import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=file=>fs.readFileSync(new URL('../docs/'+file,import.meta.url),'utf8');
const program=read('scripts/community.js');
for(const lang of ['en','de']){
 const base=lang==='en'?'':'de/';
 for(const page of ['support.html','gomining-promocode.html',...(lang==='en'?['reinvest-calculator_enh.html','reinvest-calculator_enh_mw.html','reinvest-calculator.html']:[])]){
  const html=read(base+page);
  const panel=html.match(/<(?:dialog id="drawer"|aside class="sidebar")[^>]*>(.*?)<\/(?:dialog|aside)>/s)[1];
  const links=[...panel.matchAll(/<a [^>]*href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(links.slice(0,8),['/'+lang+'/gomining-calculator/','/'+lang+'/gomining-portfolio/','/'+lang+'/gomining-maintenance-discount-calculator/','/reinvest-calculator_enh.html','/reinvest-calculator_enh_mw.html',base?'/exports/':'/exports/en.html','/'+base+'support.html','/'+base+'gomining-promocode.html']);
  const active=panel.match(/<a [^>]*aria-current="page"[^>]*>/g);
  assert.equal(active.length,1);assert.ok(active[0].includes('href="/'+base+page+'"'));
  assert.ok(panel.includes('hashfarm.webp')&&panel.includes('mailto:HashFarmme@gmail.com'));
  if(page==='support.html'){
   assert.ok(html.includes('0x3229E3118F803d8EaCB52D5f598395F5bf888bad'));
   assert.ok(html.includes('inviteToClan=2232'));
  }
  if(page==='gomining-promocode.html')assert.ok(html.includes('https://gomining.com/?ref=ICjK3')&&html.includes('<code>ICjK3</code>'));
 }
 const elements={openMenu:{},drawer:{querySelector:()=>({}),addEventListener(){}},power:{value:'20',setAttribute(){}},bonus:{},total:{},notice:{}};
 const copy={previousElementSibling:{textContent:'ICjK3'}};
 let value;
 const document={documentElement:{lang},getElementById:id=>elements[id],querySelectorAll:()=>[copy]};
 vm.runInNewContext(program,{document,navigator:{clipboard:{writeText:async text=>{value=text}}},setTimeout(){},clearTimeout(){}});
 await copy.onclick();assert.equal(value,'ICjK3');
 for(const [input,bonus] of [['20','+1 TH'],['1000','+25 TH'],['0','–'],['1,5',base?'+0,075 TH':'+0.075 TH'],['-10','–'],['2abc','–']]){
  elements.power.value=input;elements.power.oninput();
  assert.equal(elements.bonus.textContent,bonus);
 }
}
console.log('Reinvest menus, community links, code copy and bonus calculations in DE and EN OK');
