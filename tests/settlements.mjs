import assert from 'node:assert/strict';
import {settlements} from '../docs/hub/wars.js';
const week=(d,btc)=>({'Wars Woche Ende':d,'Total Reward (BTC)':btc,Status:'exported','Reward Protection':'ja','BTC Kurs (USD)':60000,'GMT Preis':0.30});
const rows=[week('2026-06-29',0),week('2026-07-06',.001),week('2026-07-06',.002)];
let i=0;
const tx=(Date,FromType,Amount,Currency='GMT')=>({Date,FromType,Amount,Currency,Status:'success',Type:Amount<0?'withdraw':'deposit',ID:String(++i)});
const tuesday='2026-06-30',end='2026-07-07';
const ledger=[tx('2026-06-23','maintenance',-8),tx('2026-06-29','nft-game-ability-payment',-2),
 tx(tuesday,'gmt-fund',4),tx(tuesday,'nft-game-ability-payment',-3),
 tx(end,'nft-game-maintenance',-6),tx(end,'gmt-fund-clan-owner',1),tx(end,'nft-game-income',.003,'BTC')];
const {list:[a,b]}=settlements(rows,[...ledger,ledger.at(-1)]);
assert.equal(a.reward,.003);
assert.equal(a.gmt,-8);
assert.equal(a.usd,177.6);
assert.ok(a.protected&&b.protected);
assert.equal(b.usd,.6);
assert.ok(!settlements(rows,ledger.slice(1)).list[1].ready);
assert.ok(!settlements(rows,ledger.slice(0,-1)).list[0].ready);
assert.ok(!settlements(rows).list[1].ready);
assert.equal(settlements(rows,ledger.concat(tx(end,'nft-game-maintenance',-3,'BTC'))).list[0].ready,false);
console.log('Weekly grouping, zero BTC, partial protection, Tuesday splitting, coverage and duplicate payouts passed');
