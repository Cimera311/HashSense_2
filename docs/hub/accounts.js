import {success,iso} from './data.js?v=photos1';

// Use the exported decimal strings, including all 18 fractional digits.
const scale=10n**18n;
export function amount(v){
  const m=/^([+-]?)(\d+)(?:[.,](\d{1,18}))?$/.exec(String(v??'').trim());
  return m ? (m[1]==='-'?-1n:1n)*(BigInt(m[2])*scale+BigInt((m[3]||'').padEnd(18,'0'))) : null;
}
const plus=(map,key,v)=>map.set(key,(map.get(key)||0n)+v);
const asset=r=>String(r.Asset||r.Currency||r.Währung||r.WalletType||'').trim().toUpperCase().replace(/^VIRTUAL_/,'');
const symbol=s=>/^[A-Z0-9][A-Z0-9._-]{0,20}$/.test(s)?s:'';
export function cardStats(data,month='',card=''){
  const ledger=new Map(), balances=new Map(), shops=new Map(), countries=new Map(), currencies=new Map();
  const payments=data.payments||[], rows=[], debits=[], deposits=new Map(), months=new Set();
  let excluded=0, spend=0n, missing=0, topups=0;
  for(const r of payments){
    const value=amount(r['Betrag mit Vorzeichen']), key=symbol(asset(r));
    if(!success(r)||/^(ja|yes|1|true)$/i.test(r.Storno)||value===null||!key){excluded++;continue}
    plus(ledger,key,value);
    const m=iso(r.Datum)?r.Datum.slice(0,7):'';
    if(m)months.add(m);
    if((month&&m!==month)||(card&&r['Karten-ID']!==card))continue;
    const eur=amount(r['Betrag EUR']);
    rows.push({r,key,value,eur});
    if(value<0n){
      debits.push(r);
      if(eur===null){missing++;continue}
      const cost=eur<0n?-eur:eur;
      spend+=cost;
      plus(shops,r.Haendler||'–',cost);
      plus(countries,r.Land||'–',cost);
      plus(currencies,r.Originalwaehrung||'–',cost);
    }else if(value>0n){
      if(r.Typ==='topup-order'){topups++;plus(deposits,key,value)}
    }
  }
  for(const r of data.assets||[]){
    const key=symbol(asset(r)), v=amount(r.Guthaben);
    if(!key||v===null){excluded++;continue}
    plus(balances,key,v);
  }
  rows.sort((a,b)=>(b.r.Datum||'').localeCompare(a.r.Datum||'')||(b.r['Zeit (UTC)']||'').localeCompare(a.r['Zeit (UTC)']||''));
  return {rows,months:[...months].sort().reverse(),ledger,balances,shops,countries,currencies,spend,missing,excluded,topups,n:debits.length,deposits};
}

const words={
 en:'Spending|Top-ups|Average|Merchants|Country|Currency|Balance minus net transactions · all cards and months|Assign missing currencies manually. Only labeled balances are grouped.|Frozen|Month|Excluded',
 de:'Ausgaben|Aufladungen|Durchschnitt|Händler|Land|Währung|Guthaben minus Buchungssaldo · alle Karten und Monate|Fehlende Währungen manuell zuordnen. Nur zugeordnete Guthaben werden je Währung addiert.|Eingefroren|Monat|Ausgeschlossen',
 es:'Gastos|Recargas|Media|Comercios|País|Moneda|Saldo menos movimientos netos · todas las tarjetas y meses|Asigna las monedas que faltan. Solo se agrupan saldos identificados.|Bloqueado|Mes|Excluidos',
 fr:'Dépenses|Recharges|Moyenne|Commerces|Pays|Devise|Solde moins flux nets · toutes cartes et tous mois|Précisez les devises manquantes. Seuls les soldes identifiés sont regroupés.|Gelé|Mois|Exclus',
 it:'Spese|Ricariche|Media|Esercenti|Paese|Valuta|Saldo meno movimenti netti · tutte le carte e i mesi|Assegna le valute mancanti. Solo i saldi identificati vengono raggruppati.|Congelato|Mese|Esclusi',
 'pt-BR':'Gastos|Recargas|Média|Lojas|País|Moeda|Saldo menos movimentação líquida · todos os cartões e meses|Defina as moedas ausentes. Só os saldos identificados são agrupados.|Congelado|Mês|Excluídos',
 ru:'Расходы|Пополнения|Среднее|Магазины|Страна|Валюта|Баланс минус сумма операций · все карты и месяцы|Укажите валюты вручную. Суммируются только известные валюты.|Заморожено|Месяц|Исключено',
 tr:'Harcamalar|Yüklemeler|Ortalama|Satıcılar|Ülke|Para birimi|Bakiye eksi net işlemler · tüm kartlar ve aylar|Eksik para birimlerini seçin. Yalnızca tanımlı bakiyeler gruplanır.|Dondurulmuş|Ay|Hariç',
 pl:'Wydatki|Doładowania|Średnia|Sprzedawcy|Kraj|Waluta|Saldo minus suma operacji · wszystkie karty i miesiące|Przypisz brakujące waluty. Sumowane są tylko rozpoznane salda.|Zamrożone|Miesiąc|Pominięto',
 nl:'Uitgaven|Stortingen|Gemiddeld|Winkels|Land|Valuta|Saldo min netto transacties · alle kaarten en maanden|Kies de ontbrekende valuta. Alleen bekende saldi worden gegroepeerd.|Bevroren|Maand|Uitgesloten',
 uk:'Витрати|Поповнення|Середнє|Продавці|Країна|Валюта|Баланс мінус сума операцій · усі картки й місяці|Вкажіть відсутні валюти. Групуються лише визначені залишки.|Заморожено|Місяць|Виключено',
 ro:'Cheltuieli|Alimentări|Medie|Comercianți|Țară|Monedă|Sold minus tranzacții nete · toate cardurile și lunile|Alege monedele lipsă. Se grupează doar soldurile identificate.|Blocat|Lună|Excluse',
 cs:'Výdaje|Dobití|Průměr|Obchodníci|Země|Měna|Zůstatek minus čisté transakce · všechny karty a měsíce|Doplňte měny. Sčítají se pouze známé zůstatky.|Zmrazeno|Měsíc|Vyloučeno',
 id:'Pengeluaran|Isi ulang|Rata-rata|Pedagang|Negara|Mata uang|Saldo dikurangi transaksi bersih · semua kartu dan bulan|Pilih mata uang yang belum ada. Hanya saldo yang dikenali yang dikelompokkan.|Dibekukan|Bulan|Dikecualikan',
 vi:'Chi tiêu|Nạp tiền|Trung bình|Cửa hàng|Quốc gia|Tiền tệ|Số dư trừ giao dịch ròng · mọi thẻ và tháng|Chọn loại tiền còn thiếu. Chỉ cộng các số dư đã xác định.|Đóng băng|Tháng|Loại trừ',
 ja:'支出|チャージ|平均|加盟店|国|通貨|残高と純取引額の差 · 全カード・全期間|未設定の通貨を選択してください。通貨が判明した残高のみ集計します。|凍結|月|除外',
 ko:'지출|충전|평균|가맹점|국가|통화|잔액과 순 거래액의 차이 · 전체 카드 및 기간|누락된 통화를 선택하세요. 확인된 잔액만 합산됩니다.|동결|월|제외',
 zh:'支出|充值|平均|商户|国家|币种|余额减去交易净额 · 所有卡和月份|请手动选择缺失的币种。仅汇总币种已知的余额。|冻结|月份|已排除',
 hi:'खर्च|टॉप अप|औसत|व्यापारी|देश|मुद्रा|शेष और शुद्ध लेनदेन का अंतर · सभी कार्ड और महीने|छूटी हुई मुद्रा चुनें। केवल पहचानी गई शेष राशि जोड़ी जाती है।|फ़्रीज़|महीना|बाहर',
 ar:'المصروفات|الشحن|المتوسط|التجار|البلد|العملة|الرصيد ناقص صافي الحركات · جميع البطاقات والأشهر|حدّد العملات الناقصة يدوياً. تُجمع الأرصدة المعروفة فقط.|مجمّد|الشهر|مستبعد'
};

export function accounts({data,L,lang,locale,state,esc,metric,pair,btn,empty,options,short,cash,hidden}){
  const [spent,loads,avg,shops,country,currency,compare,help,frozen,month,skip]=words[lang].split('|');
  const raw=k=>btn('source-'+k,labelFor(k)+' ↗','link');
  const labelFor=k=>({wallet:L.wallet,cards:L.cards,assets:L.assets,payments:L.payments})[k];
  const stamp=r=>r?.['Exportiert am (UTC)']?short(r['Exportiert am (UTC)']):'';
  const eur=v=>cash(Number(v)/1e18,'EUR');
  const dec=new Intl.NumberFormat(locale,{maximumFractionDigits:18});
  function fmt(v){
    if(v===null)return '–';
    const a=v<0n?-v:v;
    return dec.format((v<0n?'-':'')+String(a/scale)+'.'+String(a%scale).padStart(18,'0'));
  }
  const compact=(v,key)=>{
    if(v===null)return '–';
    const places=['USDC','USDT','EUR','USD'].includes(key)?2:8;
    const value=Number(v)/1e18;
    if(v!==0n&&Math.abs(value)<10**-places)return fmt(v);
    return new Intl.NumberFormat(locale,{maximumFractionDigits:places}).format(value);
  };
  const lines=map=>[...map].map(([key,v])=>pair(esc(key),compact(v,key))).join('');
  const tab=k=>`<button data-do="account-${k}" aria-pressed="${state.tab===k}" class="${state.tab===k?'selected':''}">${labelFor(k)}</button>`;
  const header=`<div class="segments account-tabs">${tab('cards')}${tab('wallet')}</div>`;
  const missing=k=>empty(labelFor(k)+' · '+L.missing);
  function wallet(){
    if(!data.wallet?.length)return missing('wallet');
    const totals=new Map(), units=['BTC','GMT','USDC','USDT','ETH','BNB','SOL','TON','TRX','LTC','DOGE','XRP','BCH','DAI','USD','EUR'];
    let unassigned=0;
    const rows=data.wallet.map((r,i)=>{
      const total=amount(r.Gesamtbalance);
      const id=r['Wallet ID'];
      const fixed=symbol(asset(r)), key=fixed||symbol(state.units["id:"+id]||'');
      if(key&&total!==null)plus(totals,key,total);
      else if(total!==0n)unassigned++;
      const choice=fixed?esc(fixed):`<select aria-label="${currency} · ${esc(id)}" id="walletUnit${i}">${options({'':'–',...Object.fromEntries(units.map(u=>[u,u]))},key)}</select>`;
      const parts=[['Gesamtbalance',L.total],['GMT Balance','GMT'],['Time-Locked Balance','Time-Locked'],['Flexible-Staking Balance','Flexible Staking'],['Eingefrorene Balance',frozen]]
        .filter(([k])=>amount(r[k])!==null).map(([k,name])=>pair(name,fmt(amount(r[k])))).join('');
      return {zero:total===0n,html:`<div class="wallet-line"><div><small>ID · ${esc(id||'–')}</small><b dir="auto">${compact(total,key)}</b></div>${choice}</div><details><summary>${L.data}</summary>${parts||'–'}</details>`};
    }).sort((a,b)=>a.zero-b.zero);
    return `<div class="grid wallet-grid"><article><h2>${L.wallet} · ${rows.length}</h2><small>${stamp(data.wallet[0])}</small>
      <p>${help}</p><div class="private">${rows.map(x=>x.html).join('')}</div></article>
      <article class="wallet-total"><h2>${L.total} · ${currency}</h2>${lines(totals)||'–'}
      ${unassigned?pair(currency+' · '+L.missing,unassigned,'amber'):''}
      ${raw('wallet')}</article></div>`;
  }
  function cards(){
    const cards=data.cards||[], balances=data.assets||[], payments=data.payments||[];
    if(!cards.length&&!balances.length&&!payments.length)return empty([L.cards,L.payments,L.assets].join(' · '));
    const masked=r=>'•••• '+String(r['Nummer (maskiert)']||r.Karte||'').replace(/\D/g,'').slice(-4);
    const names=new Map();
    for(const r of [...cards,...payments])if(r['Karten-ID']&&!names.has(r['Karten-ID']))names.set(r['Karten-ID'],masked(r));
    const x=cardStats(data,state.month,state.card);
    const dateFormat=new Intl.DateTimeFormat(locale,{month:'short',year:'numeric',timeZone:'UTC'});
    const filter=(id,title,items,selected)=>`<label>${title}<select id="${id}">${options({'':L.all,...Object.fromEntries(items)},selected)}</select></label>`;
    const list=(name,map)=>`<details><summary>${name} · ${map.size}</summary>${[...map].sort((a,b)=>a[1]>b[1]?-1:a[1]<b[1]?1:0).map(([k,v])=>pair(esc(k),eur(v))+'<div class="bank-meter"><i style="width:'+Number(x.spend?v*10000n/x.spend:0n)/100+'%"></i></div>').join('')}</details>`;
    const cardFilter=filter('bankCard',L.cards,[...names],state.card);
    const dateFilter=filter('bankMonth',month,x.months.map(m=>[m,dateFormat.format(Date.parse(m+'-01'))]),state.month);
    const difference=new Map([...x.balances].map(([k,v])=>[k,v-(x.ledger.get(k)||0n)]));
    for(const k of x.ledger.keys())if(!difference.has(k))difference.set(k,null);
    const overview=`<article class="card-balance"><h2>${L.assets}</h2><small>${stamp(balances[0])}</small>
      ${balances.length?lines(x.balances)+raw('assets'):missing('assets')}
      ${balances.length&&payments.length?`<details><summary>${compare}</summary>${[...difference].map(([k,v])=>pair(esc(k),fmt(v),v===0n&&!x.excluded?'green':'amber')).join('')}</details>`:''}</article>
      <article><h2>${L.cards} · ${cards.length}</h2>${cards.length?cards.map(r=>pair('<span class="private">'+esc(masked(r))+'</span>',esc([r['Prioritaets-Asset'],r.Status].filter(Boolean).join(' · ')))).join('')+raw('cards'):missing('cards')}</article>`;
    const summary=`<div class="summary">${metric(spent,x.missing?'–':eur(x.spend))}${metric(avg,x.n&&!x.missing?cash(Number(x.spend)/1e18/x.n,'EUR') : '–')}${metric(L.payments,x.n)}${metric(loads,x.topups)}</div>`;
    const history=x.rows.slice(0,state.limit).map(({r,key,value,eur:price})=>`<div class="bank-payment">
      <div><b>${esc(r.Haendler||(r.Typ==='topup-order'?loads:r.Typ)||'–')}</b><small>${esc([short(r.Datum),r.Land,r.MCC?'MCC '+r.MCC:'',r.Originalwaehrung].filter(Boolean).join(' · '))}</small></div>
      <div><b class="${value>0n?'green':''}">${value>0n?'+':''}${compact(value,key)} ${esc(key)}</b><small>${price===null?'–':eur(price)}</small></div></div>`).join('');
    return `<div class="grid"><article><h2>${L.payments}</h2>
      ${payments.length?`<div class="bank-filters private">${dateFilter}${names.size?cardFilter:''}</div>
      ${x.excluded?pair(skip+' · '+L.all,x.excluded,'amber'):''}
      ${x.missing?pair('EUR · '+L.missing,x.missing,'amber'):''}
      ${x.rows.length?`${summary}<div class="private">
      ${x.topups?`<details><summary>${loads} · ${x.topups}</summary>${lines(x.deposits)}</details>`:""}${list(shops,x.shops)}${list(country,x.countries)}${list(currency,x.currencies)}
      ${history}</div>${x.rows.length>state.limit?btn('bankMore',L.more,'soft'):''}`:'<p>'+L.empty+'</p>'}
      ${raw('payments')}`:missing('payments')}</article><div class="bank-side">${overview}</div></div>`;
  }
  return header+`<div class="bank">${hidden?empty(L.show,'privacy',L.show):state.tab==='wallet'?wallet():cards()}</div>`;
}
