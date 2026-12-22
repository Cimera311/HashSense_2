// The public USD feeds used by HashFarm's fetchBTCPrice/fetchGMTPrice.
// Keep legacy DOM handlers and global calculator state out of these pages.
(function (root) {
  'use strict';
  const ids = ['bitcoin','gomining-token'];
  const symbols = ['BTC','GMT'];
  const day = 86400000;
  const interval = 5 * 60000;

  async function request(url, csv=false) {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), 4500);
    try {
      const response = await fetch(url, {
        signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer',
        cache:csv?'default':'no-cache'
      });
      if (!response.ok) throw Error('HTTP '+response.status);
      return await (csv ? response.text() : response.json());
    } finally { clearTimeout(timer); }
  }

  function quote(index, raw, source, at, daily=false) {
    if (typeof raw!=='number' && typeof raw!=='string') return null;
    const value = Number(Number(raw).toFixed(index===0 ? 0 : 4));
    const age = Date.now()-at;
    if (!Number.isFinite(value) || value<=0 || value>1e9 ||
        !Number.isFinite(age) || age < -300000 || age > (daily?3*day:3600000)) return null;
    return {value, source, at, daily};
  }

  async function paprika(index) {
    const key = index===0 ? 'btc-bitcoin' : 'gmt-gomining-token';
    const data = await request('https://api.coinpaprika.com/v1/tickers/'+key);
    if (data.id!==key) return null;
    return quote(index,data.quotes?.USD?.price,'CoinPaprika',Date.parse(data.last_updated));
  }

  async function dailyPrice(index) {
    const asset = index===0 ? 'bitcoin' : 'gomining';
    const csv = await request('https://raw.githubusercontent.com/Cimera311/Tagesgenaue-Preise/main/data/price_lists/'+asset+'_prices.csv',true);
    const [head,...lines] = csv.trim().split(/\r?\n/);
    const columns=head.replace(/^\uFEFF/,'').split(';');
    const d=columns.indexOf('date_iso'), s=columns.indexOf('symbol'), p=columns.indexOf('price_usd');
    let best=null;
    for(const line of lines) {
      const row=line.split(';',Math.max(d,s,p)+1);
      if(row[s]!==symbols[index] || !/^\d{4}-\d{2}-\d{2}$/.test(row[d])) continue;
      const at=Date.parse(row[d]+'T00:00:00Z');
      if(!Number.isFinite(at) || new Date(at).toISOString().slice(0,10)!==row[d]) continue;
      const result=quote(index,row[p]?.replace(',','.'),'HashFarm',at,true);
      if(result && (!best || at>best.at)) best=result;
    }
    return best;
  }

  async function load(index, gecko) {
    const item = gecko?.[ids[index]];
    const first = quote(index,item?.usd,'CoinGecko',item?.last_updated_at*1000);
    if(first) return first;
    const next = await paprika(index).catch(()=>null);
    if(next) return next;
    if(index===0) {
      try {
        const {data} = await request('https://api.coinbase.com/v2/prices/BTC-USD/spot');
        const spot = data.base==='BTC' && data.currency==='USD' && quote(0,data.amount,'Coinbase',Date.now());
        if(spot) return spot;
      } catch { /* Continue with HashFarm's dated snapshot. */ }
    }
    return dailyPrice(index).catch(()=>null);
  }

  // Mainnet difficulty is dimensionless. Fees and subsidy are in satoshis.
  function networkEstimate(blocks, stats) {
    if(!Array.isArray(blocks)) return null;
    const valid=blocks.filter(b=>b && !b.stale && Number.isSafeInteger(b.height) && b.height>=840000 &&
      Number.isFinite(b.difficulty) && b.difficulty>1e12 && Number.isFinite(b.timestamp));
    const tip=valid[0];
    if(!tip || Date.now()-tip.timestamp*1000>6*3600000 || tip.timestamp*1000>Date.now()+7200000) return null;
    const subsidy=Math.floor(50e8 / 2**Math.floor(tip.height/210000));
    const fees=valid.map(b=>b.extras?.totalFees).filter(n=>Number.isSafeInteger(n) && n>=0);
    let count=fees.length,total=fees.reduce((sum,n)=>sum+n,0);
    if(stats && Number.isSafeInteger(stats.endBlock) && stats.endBlock-stats.startBlock===143 &&
       Math.abs(tip.height-stats.endBlock)<=3 && /^\d+$/.test(String(stats.totalFee)) &&
       Number.isSafeInteger(Number(stats.totalFee))) {
      count=144;
      total=Number(stats.totalFee);
    }
    const average=count ? total/count : 0;
    const raw=(subsidy+average)*86400*1e12/(tip.difficulty*2**32);
    if(!(raw>0 && Number.isFinite(raw)))return null;
    return {source:'mempool.space', at:Date.now(), height:tip.height, difficulty:tip.difficulty,
      count, average, raw, value:Math.round(raw)};
  }

  async function loadNetwork() {
    const api='https://mempool.space/api/';
    const [blocks,stats]=await Promise.all([
      request(api+'v1/blocks').catch(()=>request(api+'blocks').catch(()=>null)),
      request(api+'v1/mining/reward-stats/144').catch(()=>null)
    ]);
    return networkEstimate(blocks,stats);
  }

  function create(onChange) {
    const rates = [null,null,null];
    let running=false, lastStart=0;
    async function refresh() {
      if(running) return;
      running=true;
      lastStart=Date.now();
      try {
        onChange();
        const gecko = request('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,gomining-token&vs_currencies=usd&include_last_updated_at=true').catch(()=>null);
        const jobs=[gecko.then(data=>load(0,data)),gecko.then(data=>load(1,data)),loadNetwork()];
        await Promise.all(jobs.map(async (job,i)=>{
          const rate = await job.catch(()=>null);
          const old = rates[i];
          if(rate && (!old || rate.at>=old.at || old.daily && !rate.daily)){
            rates[i]=rate;
            onChange(i, rate);
          } else if(old && Date.now()-old.at>(i===2?6*3600000:3*day)) {
            rates[i]=null;
            onChange(i,null);
          }
        }));
      } finally {
        running=false;
        onChange();
      }
    }
    function check() {
      if(!document.hidden && Date.now()-lastStart>=interval) refresh();
    }
    function start() {
      refresh();
      setInterval(check,interval);
      document.addEventListener('visibilitychange',check);
      root.addEventListener('pageshow',check);
    }
    return {rates,refresh,start,get running(){return running;}};
  }
  root.HashFarmPrices = Object.freeze({create, networkEstimate});
})(window);
