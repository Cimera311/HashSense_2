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
  root.HashFarmCalculations = Object.freeze({ calculateEffectiveSatPerTH, convertUsd, calculateMining, calculateMiningWallet });
})(globalThis);
