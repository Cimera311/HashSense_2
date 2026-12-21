/* HashFarm calculation library. Numeric inputs only; no DOM, storage, fetch,
   formatting, or mutable application state. All monetary values are numbers. */
(function (root) {
  'use strict';
  const SATS_PER_BTC = 100000000;
  function finite(name, value, minimum = 0, maximum = Infinity) {
    if (!Number.isFinite(value) || value < minimum || value > maximum) {
      throw new RangeError(name + ' must be a finite number in range');
    }
    return value;
  }
  function calculateEffectiveSatPerTH(baseSatPerTH, difficultyChangePct) {
    finite('baseSatPerTH', baseSatPerTH);
    finite('difficultyChangePct', difficultyChangePct, -Infinity);
    if (difficultyChangePct <= -100) throw new RangeError('difficultyChangePct must be greater than -100');
    return baseSatPerTH / (1 + difficultyChangePct / 100);
  }
  function convertUsd(usd, btcUsd, gmtUsd) {
    finite('usd', usd, -Infinity);
    if (!(Number.isFinite(btcUsd) && btcUsd > 0 && Number.isFinite(gmtUsd) && gmtUsd > 0)) {
      throw new RangeError('BTC and GMT prices must be positive finite numbers');
    }
    return { usd, btc: usd / btcUsd, sats: usd / btcUsd * SATS_PER_BTC, gmt: usd / gmtUsd };
  }
  function calculateMining({
    hashrateTH, efficiencyWPerTH, satPerTH, btcUsd, gmtUsd,
    maintenanceDiscountPct = 0, days = 1,
    electricityUsdPerKWh = 0.05, serviceUsdPerTHDay = 0.0089,
    roundDailySats = false
  }) {
    finite('hashrateTH', hashrateTH);
    finite('efficiencyWPerTH', efficiencyWPerTH);
    finite('satPerTH', satPerTH);
    finite('maintenanceDiscountPct', maintenanceDiscountPct, 0, 100);
    finite('days', days);
    finite('electricityUsdPerKWh', electricityUsdPerKWh);
    finite('serviceUsdPerTHDay', serviceUsdPerTHDay);
    const money = usd => convertUsd(usd, btcUsd, gmtUsd);
    const reward = hashrateTH * satPerTH;
    const dailyRewardSats = roundDailySats ? Math.round(reward) : reward;
    const discountedTH = hashrateTH * (1 - maintenanceDiscountPct / 100);
    const gross = money(dailyRewardSats / SATS_PER_BTC * btcUsd * days);
    const electricity = money(discountedTH * efficiencyWPerTH * 24 / 1000 * electricityUsdPerKWh * days);
    const service = money(discountedTH * serviceUsdPerTHDay * days);
    const maintenance = money(electricity.usd + service.usd);
    const net = money(gross.usd - maintenance.usd);
    return { dailyRewardSats, gross, electricity, service, maintenance, net };
  }
  function calculateMiningWallet({gross, maintenance, net}, paymentCurrency) {
    if (paymentCurrency === 'GOMINING') {
      return { btcReceived: gross.btc, btcMaintenance: 0, gmtMaintenance: maintenance.gmt, btcShortfall: 0 };
    }
    if (paymentCurrency === 'BTC') {
      return { btcReceived: Math.max(0, net.btc), btcMaintenance: maintenance.btc, gmtMaintenance: 0, btcShortfall: Math.max(0, -net.btc) };
    }
    throw new RangeError('Unsupported maintenance payment currency');
  }
  // GoMining VIP table, from Bronze I (0%) to Elite (6%).
  const vipNames = Object.freeze(['Bronze I','Bronze II','Silver I','Silver II','Silver III',
    'Gold I','Gold II','Platinum I','Platinum II','Platinum III','Diamond I','Diamond II',
    'Diamond III','Diamond IV','Diamond V','Legend I','Legend II','Legend III','Legend IV','Legend V','Elite']);
  function calculateMaintenanceDiscount({hashrateTH, efficiencyWPerTH, btcUsd, gmtUsd,
    vipLevel=0, serviceDays=0, soloPct=0, walletGMT=0, lockedGMT=0}) {
    finite('vipLevel',vipLevel,0,vipNames.length-1);
    finite('serviceDays',serviceDays,0,10);
    if (!Number.isInteger(vipLevel)||!Number.isInteger(serviceDays)) throw new RangeError('Invalid step');
    finite('soloPct',soloPct,0,5);
    finite('walletGMT',walletGMT);
    finite('lockedGMT',lockedGMT);
    if (!(hashrateTH>0)) throw new RangeError('Positive hashrate required');
    const vipPct=vipLevel*3/10, servicePct=serviceDays*3/10;
    const basePct=(vipLevel*3+serviceDays*3+soloPct*10)/10;
    const raw=calculateMining({hashrateTH,efficiencyWPerTH,satPerTH:0,btcUsd,gmtUsd}).maintenance;
    const amount=usd=>convertUsd(usd,btcUsd,gmtUsd);
    // Static estimate: use maintenance after base discounts for coverage.
    const base=amount(raw.usd*(1-basePct/100));
    const balance=walletGMT+lockedGMT;
    const coverage=balance/base.gmt;
    const level=Math.min(20,Math.floor((coverage+1e-10)/18));
    const dailyAt=pct=>amount(raw.usd*(1-(basePct+pct)/100));
    const walletShort=walletGMT+1e-10<dailyAt(level).gmt;
    const tokenPct=walletShort?0:level;
    const tiers=Array.from({length:20},(_,i)=>{
      const pct=i+1, days=pct*18;
      const required=amount(days*base.usd);
      const shortfall=Math.max(0,required.gmt-balance,dailyAt(pct).gmt-walletGMT);
      const missing=amount((shortfall<1e-10?0:shortfall)*gmtUsd);
      const savings=amount(raw.usd*pct/100);
      return {pct,days,required,missing,savings,monthly:amount(savings.usd*30)};
    });
    return {vipName:vipNames[vipLevel],vipPct,servicePct,basePct,balance,coverage,
      walletShort,tokenPct,totalPct:basePct+tokenPct,daily:dailyAt(tokenPct),tiers};
  }
  root.HashFarmCalculations = Object.freeze({ calculateMaintenanceDiscount, calculateEffectiveSatPerTH, convertUsd, calculateMining, calculateMiningWallet });
})(globalThis);
