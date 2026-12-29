import assert from 'node:assert/strict';
import {cycles,drawCycle,demoWeeks} from '../docs/hub/cycle.js';
import {ingest} from '../docs/hub/data.js';
const csv=`Wars Woche Ende;Total Reward (BTC);Reward Protection;Transaction ID;Status
2026-10-13;0;Ja;11;exported
2026-10-06;0,0000004;Nein;12;success
2026-10-06;0,0000004;Nein;12;success
2026-10-06;0,0000002;Nein;13;paid
2026-10-20;0.00015;Nein;16;failed
2026-10-27;0.00123456;Nein;17;exported
2026-11-03;;Nein;18;exported
2026-11-32;0.001;Nein;19;exported`;
const {data}=await ingest([{name:'wars.csv',text:async()=>csv}],{});
const weeks=cycles(data.wars);
assert.deepEqual(weeks,[
  {end:'2026-10-27',sat:123456,covered:false},
  {end:'2026-10-13',sat:0,covered:true},
  {end:'2026-10-06',sat:60,covered:false}
]);
const drawn=[];
const noop=()=>{};
const ctx={createRadialGradient:()=>({addColorStop:noop}),fillRect:noop,fillText:t=>drawn.push(t),stroke:noop,beginPath:noop,arc:noop};
const post=drawCycle(ctx,weeks,1,{compare:true,number:'123'});
assert.match(post,/My Cycle #123\nWeek ending 13 Oct 2026\n0 sat · Reward protection/);
assert(drawn.includes('-60 sat vs previous week'));
assert(!post.includes('123,456'));
assert(drawn.includes('0.00000000 BTC'));
drawn.length=0;
drawCycle(ctx,weeks,0,{compare:true});
assert(!drawn.some(v=>v.includes('vs previous')));
assert(drawn.includes('0.00123456 BTC'));
assert.match(drawCycle(ctx,demoWeeks,0,{demo:true}),/^DEMO/);
console.log('My Cycle OK');
