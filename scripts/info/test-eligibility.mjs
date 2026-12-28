import assert from 'node:assert/strict'
import {eligibility} from '../../docs/scripts/eligibility.mjs'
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
