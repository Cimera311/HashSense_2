// Run with Node 24 from the repository root using node tests/portfolio-hub.mjs
import assert from 'node:assert/strict';
import * as D from '../docs/hub/data.js';
import fs from 'node:fs';
globalThis.fetch=async url=>new Response(url==='/priceMatrix.js'?fs.readFileSync(new URL('../docs/priceMatrix.js',import.meta.url)):'date_iso;symbol;price_usd;price_eur\n2026-01-01;BTC;90000;84000\n2026-01-01;GMT;0,35;0,31')
await Promise.all([D.loadMatrix(),D.loadRates('BTC'),D.loadRates('GMT')]);
const csv=(text)=>new File(['\ufeff'+text],'test.csv');
const farms='Miner ID;Miner Name;Collection;Hashrate;Energy Efficiency;Level;Unit;Status;Owner Since;Last Update;Collection ID\r\n123;"Name; Test";S1;10;20;0;TH;active;;;4\n124;Two;S2;30;12;1;TH;active;;;4';
const sales='Date;Time;Miner ID;Miner Name;Collection;Hashrate;Energy Efficiency;Unit;Price For Buyer;You Get;Fee Amount;Fee %;Currency;Status;Order ID\n2026-01-01;;135;Test;C;10;20;TH;0,001;0,00095;0,00005;5%;BTC;completed;77';
const buys='Date;Time;Miner ID;Miner Name;Collection;Hashrate;Unit;Price;Currency;Status;Transaction ID\n2026-01-01;;123;Name;C;10;TH;0,001;BTC;success;1\n2026-01-01;;124;Two;C;30;TH;200;USDT;success;2';
const ups='Date;Time;Miner ID;Miner Name;Collection;Upgrade Type;From Value;To Value;Unit;Cost (GMT);Cost (USDT);Status;Upgrade ID\n2026-01-01;;123;Name;C;Power;8;10;TH;10;;success;1\n2026-01-01;;123;Name;C;Power;8;10;TH;10;500;pending;2';
const ai='Miner ID;Miner Name;TF\n20;AI Box;2,5';
const daily='Nr;Datum;BTC Gesamt (value)\n1;2026-01-01;0,000003';
const detail='Nr;Datum;NFT ID;BTC Einnahme (value)\n1;2026-01-01;123;0,000002';
const fixture=[farms,buys,ups,sales,ai,daily,detail];
let {data}=await D.ingest(fixture.map(csv),{});
let p=D.portfolio(data,20);
assert.equal(p.th,40);assert.equal(p.w,14);assert.equal(p.tf,2.5);
assert.equal(p.cost,293.5);assert.equal(p.matched.length,2);
assert.equal(D.convert(data.sales[0],"You Get"),85.5)
assert.equal(D.income(data).series[0][1],300)
assert.equal(D.income(data).byMiner.get('123'),200)
await assert.rejects(D.ingest([csv(farms),csv(farms)],{}));
await assert.rejects(D.ingest([csv(ai.replace('20;','123;'))],data));
for(const [k,v] of Object.entries(D.schemas))assert.ok((await D.ingest([csv(v.slice(1).join(';'))],{})).data[k]);
const params={sat:47,btc:90000,power:.05,fee:.0089,discount:6};
assert.ok(Math.abs(D.model(40,14,params).net-(1.692-(.672+.356)*.94))<1e-8);

// Exported weeks (including zero rewards and blank transaction IDs) belong in Wars only.
const warsFile=csv([
  'Nr;Wars Woche Ende;Total Reward (BTC);Status;Reward Protection;Transaction ID',
  '"1";"2025-02-03";"0,0000075";"exported";"nein";""',
  '"2";"2025-02-10";"0";"exported";"ja";""',
  '"3";"2025-02-17";"0,01";"pending";"nein";""',
  '"4";"2025-02-24";"0,02";"error";"nein";""'
].join('\n'));
const warsData=(await D.ingest([warsFile],{})).data;
assert.deepEqual(D.warsHistory(warsData.wars),[
  {end:'2025-02-10',sat:0,protected:true},
  {end:'2025-02-03',sat:750,protected:false}
]);
assert.equal(D.success({Status:'exported'}),false);
assert.ok(D.warsIncluded({Status:'success'}));
assert.ok(D.warsIncluded({Status:''}));
assert.equal(D.income(warsData).series.length,0);
