import assert from 'node:assert/strict';
import '../docs/scripts/hashfarm-calculations.js';

const {calculateMining, calculateEffectiveSatPerTH, calculateMiningWallet, convertUsd} = globalThis.HashFarmCalculations;
const near = (a,b) => assert.ok(Math.abs(a-b) <= 1e-10*Math.max(1,Math.abs(b)), `${a} != ${b}`);
let scenarios=0;
for (const hashrateTH of [0,1.32,1000,1206.37])
for (const efficiencyWPerTH of [12,15,20,28])
for (const maintenanceDiscountPct of [0,10.41,20,30.5])
for (const btcUsd of [25000,46821,100000])
for (const gmtUsd of [.12,.3222])
for (const difficulty of [-10,0,10])
for (const days of [1,7,30,365]) {
  const satPerTH=calculateEffectiveSatPerTH(50,difficulty);
  near(satPerTH,50/(1+difficulty/100));
  const options={hashrateTH,efficiencyWPerTH,maintenanceDiscountPct,btcUsd,gmtUsd,satPerTH,days};
  for (const roundDailySats of [false,true]) {
    const actual=calculateMining({...options,roundDailySats});
    // Reference formulas from the old calculateCost / calculateDailyReward functions.
    const dailyReward=roundDailySats?Math.round(hashrateTH*satPerTH):hashrateTH*satPerTH;
    const electricity=((efficiencyWPerTH*hashrateTH*.05*24)/1000)*((100-maintenanceDiscountPct)/100)*days;
    const service=(.0089*hashrateTH)*((100-maintenanceDiscountPct)/100)*days;
    const gross=dailyReward*.00000001*btcUsd*days;
    const maintenance=electricity+service;
    const net=gross-maintenance;
    near(actual.dailyRewardSats,dailyReward);
    for(const [key,value] of Object.entries({electricity,service,gross,maintenance,net})) {
      near(actual[key].usd,value);
      near(actual[key].btc,value/btcUsd);
      near(actual[key].sats,value/btcUsd*1e8);
      near(actual[key].gmt,value/gmtUsd);
    }
    const token=calculateMiningWallet(actual,'GOMINING');
    near(token.btcReceived,gross/btcUsd);
    near(token.gmtMaintenance,maintenance/gmtUsd);
    near(token.btcReceived*btcUsd-token.gmtMaintenance*gmtUsd,net);
    const btc=calculateMiningWallet(actual,'BTC');
    near(btc.btcReceived,Math.max(0,net/btcUsd));
    near(btc.btcShortfall,Math.max(0,-net/btcUsd));
    near(btc.btcMaintenance,maintenance/btcUsd);
    scenarios++;
  }
}
assert.throws(()=>calculateEffectiveSatPerTH(50,-100),RangeError);
assert.throws(()=>convertUsd(10,0,.32),RangeError);
assert.throws(()=>calculateMining({hashrateTH:-1}),RangeError);
console.log(`${scenarios} scenarios passed (all periods, currencies and both payment modes)`);

const discount = options => globalThis.HashFarmCalculations.calculateMaintenanceDiscount({
  hashrateTH:1000, efficiencyWPerTH:15, btcUsd:50000, gmtUsd:0.269,...options
});
near(discount({}).daily.usd,26.9);
for(let i=1;i<=20;i++){
  const walletGMT=i*1800;
  assert.equal(discount({walletGMT}).tokenPct,i);
  assert.equal(discount({walletGMT:walletGMT-.01}).tokenPct,i-1);
  near(discount({walletGMT}).tiers[i-1].missing.gmt,0);
}
assert.equal(discount({lockedGMT:40000}).tokenPct,0);
assert.equal(discount({walletGMT:80,lockedGMT:40000}).tokenPct,20);
near(discount({lockedGMT:40000}).tiers[19].missing.gmt,80);
const sample=discount({vipLevel:20,serviceDays:10,soloPct:2,walletGMT:50000});
near(sample.totalPct,31);
near(sample.daily.usd,26.9*.69);
near(sample.tiers[19].monthly.usd,26.9*.2*30);
for(let i=0;i<=10;i++) near(discount({serviceDays:i}).basePct,i*.3);
assert.throws(()=>discount({serviceDays:11}),RangeError);
assert.throws(()=>discount({walletGMT:-1}),RangeError);
