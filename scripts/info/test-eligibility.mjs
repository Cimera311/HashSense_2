import fs from 'node:fs'
import {promoLocale} from './promo-locales.mjs'
import assert from 'node:assert/strict'
import {eligibility, guidance, ask} from '../../docs/scripts/eligibility.mjs'
import {checker} from './checker.mjs'
import {promoInfo} from './promo.mjs'

const cases = [
  [{age:'new',miner:'btc'},'possible','possible','register'],
  [{age:'new',miner:'ai'},'ai','possible','register'],
  [{},'possible','possible','enter'],
  [{purchase:'yes'},'closed','possible','after'],
  [{purchase:'yes',used:'yes'},'closed','used','done'],
  [{purchase:'yes',used:'unknown'},'closed','check','after'],
  [{miner:'ai'},'ai','possible','aiInfo'],
  [{miner:'ai',used:'yes'},'ai','used','aiInfo'],
  [{age:'unknown'},'check','check','verify'],
  [{age:'unknown',purchase:'yes'},'closed','check','verify'],
  [{age:'expired'},'expired','expired','late'],
  [{used:'yes'},'possible','used','enter']
]
const codes=['en','de',...fs.readdirSync(new URL('./promos/',import.meta.url)).filter(p=>p.endsWith('.json')).map(p=>p.slice(0,-5))]
for(const lang of codes){
  const locale=promoLocale(lang)
  const t=locale?.translate??((de,en)=>lang==='de'?de:en)
  const html=checker(t)
  assert.doesNotMatch(html,/My Friends|Zuordnung|name="referral"|attribution|check the extra TH/i)
  const fields=Array.from(html.matchAll(/<select name="(.*?)"/g),m=>m[1])
  assert.deepEqual(fields,['age','purchase','miner','used'])
  const copy=Object.fromEntries(Array.from(html.matchAll(/<template data-key="(.*?)">(.*?)<\/template>/g),m=>[m[1],m[2]]))
  assert.match(copy.checkout,/Enter promo code.*Apply.*Verified/)
  assert.match(copy.activate,/Your account.*Referred by.*Your friend's code.*ICjK3/)
  for(const [patch,...expected] of cases){
    const inputs={age:'recent',purchase:'no',miner:'btc',used:'no',...patch}
    const answers={}
    for(const key of fields)if(ask(key,answers))answers[key]=inputs[key]
    const values=eligibility(answers)
    assert.deepEqual(values,expected)
    const steps=guidance(values)
    assert.equal(steps.power,['possible','check'].includes(expected[0])?'checkout':null)
    assert.equal(steps.vip,['possible','check'].includes(expected[1])?'activate':null)
    for(const key of [...values,...Object.values(steps)])if(key)assert.ok(copy[key])
  }
  const {schema,details,examples}=promoInfo(lang,t,'https://hashfarm.me',locale)
  assert.equal(schema.mainEntity.length,16)
  assert.equal((details.match(/<details>/g)||[]).length,17)
  for(const q of schema.mainEntity)assert.ok(details.includes('<summary>'+q.name+'</summary><p>'+q.acceptedAnswer.text+'</p>'))
  assert.equal((examples.match(/<th scope="row">/g)||[]).length,7)
  assert.equal(examples.split('<td>+'+new Intl.NumberFormat(lang).format(25)+'</td>').length-1,2)
}
console.log(codes.length*cases.length+' bonus paths, instructions, FAQ data and examples passed')
