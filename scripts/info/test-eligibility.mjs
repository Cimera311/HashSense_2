import assert from 'node:assert/strict'
import {eligibility, guidance} from '../../docs/scripts/eligibility.mjs'
const fresh={age:'recent',purchase:'no',referral:'none',ad:'no',used:'no'}
const check=(patch,expected)=>assert.deepEqual(eligibility({...fresh,...patch}),expected)
check({age:'new'},['possible','possible','register'])
check({age:'expired'},['closed','expired','late'])
check({},['possible','possible','enter'])
check({ad:'yes'},['check','check','verify'])
check({age:'unknown'},['check','check','verify'])
check({referral:'linked'},['possible','possible','linked'])
check({purchase:'yes'},['closed','check','profile'])
check({purchase:'yes',referral:'linked'},['closed','possible','profile'])
check({purchase:'yes',used:'yes'},['closed','used','done'])
check({purchase:'yes',used:'unknown'},['closed','check','profile'])
check({used:'yes'},['possible','used','enter'])
console.log('11 bonus scenarios passed')

const steps = patch => guidance(eligibility({...fresh,...patch}))
assert.deepEqual(steps({age:'new'}),{vip:'activate', power:'checkout'})
assert.deepEqual(steps({referral:'linked'}),{vip:'linkedActivate', power:'linkedCheckout'})
assert.deepEqual(steps({used:'yes'}),{vip:null, power:'checkout'})
assert.deepEqual(steps({purchase:'yes'}),{vip:null, power:null})
assert.deepEqual(steps({age:'expired'}),{vip:null, power:null})
console.log('5 guidance scenarios passed')
