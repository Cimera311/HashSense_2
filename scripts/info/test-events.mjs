import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const source=name=>fs.readFileSync(new URL('../../docs/'+name,import.meta.url),'utf8')
function setup(consent){
 const listeners={},tags=[],nodes={}
 const node=id=>nodes[id]??={style:{},dataset:{},addEventListener(type,fn){(listeners[id+type]??=[]).push(fn)},querySelector:node,querySelectorAll:()=>[node('no'),node('yes')],remove(){}}
 const fire=(id,type,props={})=>(listeners[id+type]||[]).forEach(fn=>fn({currentTarget:node(id),...props}))
 const document={documentElement:{lang:'de'},head:{appendChild(el){if(el.src)tags.push(el.src)}},body:{appendChild(){}},createElement:node,querySelector:node,getElementById:id=>nodes[id]||null,querySelectorAll:()=>[node('copy')]}
 const context={document,location:{origin:'https://hashfarm.me',pathname:'/de/gomining-promocode.html',search:'?sensitive'},localStorage:{getItem:()=>consent,setItem:(_,v)=>consent=v},MutationObserver:class{observe(){} disconnect(){}},addEventListener:node('win').addEventListener,navigator:{clipboard:{writeText:async()=>{}}},setTimeout(){},clearTimeout(){},getSelection:()=>({removeAllRanges(){},addRange(){}})}
 document.createRange=()=>({selectNodeContents(){}})
 context.window=context
 for(const file of ['scripts/referral-events.js','src/scripts/cookie-consent.js'])vm.runInNewContext(source(file),context)
 return {fire,tags,context,node,events:()=>Array.from(context.dataLayer||[]).filter(a=>a[0]==='event').map(a=>a[1])}
}
for(const choice of [null,'rejected','accepted']){
 const {fire,tags,node,events,context}=setup(choice)
 const preview='#power-preview'
 node(preview).open=true
 fire(preview,'toggle')
 if(choice!=='accepted'){
  assert.deepEqual(tags,[])
  assert.deepEqual(events(),[])
  if(choice===null)node('no').onclick()
  fire(preview,'toggle')
  assert.deepEqual(tags,[])
  assert.deepEqual(events(),[])
 }else{
  assert.equal(tags.length,1)
  node(preview).open=false
  fire(preview,'toggle')
  fire(preview+' .hf-action','click')
  assert.deepEqual(events(),['bonus_preview_open','first_miner_click'])
  assert(!JSON.stringify(context.dataLayer).includes('sensitive'))
 }
}
const {context,node,fire,tags,events}=setup(null)
node('yes').onclick()
assert.equal(tags.length,1)
node('drawer');node('openMenu');node('notice');node('invite');node('bonus');node('total');node('power').value='100';node('power').setAttribute=()=>{}
node('copy').previousElementSibling={textContent:'ICjK3'}
vm.runInNewContext(source('scripts/community.js'),context)
await node('copy').onclick()
context.navigator.clipboard.writeText=async()=>{throw Error()}
await node('copy').onclick()
fire('invite','click')
assert.deepEqual(events(),['copy_promo_code','click_referral_link'])
context.localStorage.setItem('cookie_consent','rejected')
fire('invite','click')
assert.equal(events().length,2)
const fields=['age','purchase','miner','used'].map(name=>({name,value:'',closest(){return this},addEventListener(_,fn){this.change=fn}}))
const result={querySelectorAll:()=>[]}
const form={querySelectorAll:()=>fields,addEventListener(_,fn){this.reset=fn},querySelector:()=>result}
const log=[]
globalThis.document={querySelectorAll:()=>[form]}
globalThis.hfTrack=name=>log.push(name)
await import('../../docs/scripts/eligibility.mjs?referral-test')
delete globalThis.document
function answer(i,value){fields[i].value=value;fields[i].change()}
answer(0,'new');answer(2,'btc');answer(2,'ai')
assert.deepEqual(log,['eligibility_start','eligibility_complete'])
fields.forEach(f=>f.value='');form.reset();await Promise.resolve()
answer(0,'expired')
assert.equal(log.length,4)
delete globalThis.hfTrack
console.log('Referral events and consent checks passed')
