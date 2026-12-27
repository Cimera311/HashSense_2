import {model, number, iso, sum} from './data.js?v=photos1';

// Compare each miner separately, before rounding or combining results.
// Modeled day of production, not a promise about the next wallet credit.
export function forecast(miners,p){
  if(![p.btc,p.sat,p.power,p.fee,p.discount].every(n=>Number.isFinite(n)&&n>=0)
      || !p.btc || !p.sat || p.discount>31 || !['gmt','btc','unprotected'].includes(p.method))return null;
  const rows=[];
  for(const miner of miners){
    if(miner.ai||!(miner.h>0&&miner.w>0)||!Number.isFinite(miner.h+miner.w))continue;
    const m=model(miner.h,miner.w,p);
    const fee=m.energy+m.service;
    if(!Number.isFinite(m.gross+fee+m.be))return null;
    // At exact break-even, tolerate floating point noise.
    const paused=p.method!=='unprotected' && m.gross-fee<=8*Number.EPSILON*Math.max(m.gross,fee);
    rows.push({miner,paused,be:m.be,nominalFee:fee,nominalGross:m.gross,
      fee:paused?0:fee,net:paused?0:m.net,
      gross:paused?0:m.gross,paidSat:paused?0:p.method==='btc'?m.net*1e8/p.btc:m.sat});
  }
  rows.sort((a,b)=>Number(b.paused)-Number(a.paused)||b.be-a.be);
  const stopped=rows.filter(r=>r.paused),active=rows.filter(r=>!r.paused);
  const total=key=>sum(rows,r=>r[key]);
  return {rows,stopped:stopped.length,active:active.length,activeTH:sum(active,r=>r.miner.h),
    stoppedTH:sum(stopped,r=>r.miner.h),fee:total('fee'),gross:total('gross'),net:total('net'),
    paidSat:total('paidSat'),avoided:sum(stopped,r=>r.nominalFee-r.nominalGross)};
}

// Missing flags and zero payouts are not proof that protection triggered.
export function protectionLog(details=[]){
  const days=new Map();
  for(const r of details){
    const id=r['NFT ID'],date=r.Datum;
    if(!id||!iso(date))continue;
    if(!days.has(date))days.set(date,new Map());
    const group=days.get(date), flag=r['Reward Protection'];
    const paused=/^(ja|yes|true|1)$/i.test(flag)?true:/^(nein|no|false|0)$/i.test(flag)?false:null;
    const prev=group.get(id);
    group.set(id,{id,name:r['Miner Name']||'',h:number(r['Power (TH)']),w:number(r['Energie-Effizienz (W/TH)']),
      paused:prev&&prev.paused!==paused?null:paused,
      sat:(prev?.sat??0)+number(r['BTC Einnahme (value)'])*1e8});
  }
  return days;
}

// Localized labels used only in the income view.
export const copy={
 en:'Mining mode|History|Simulate tomorrow|Earning|Paused|Avoided loss|Before protection|Assumes enough GMT. Enter the total discount for the chosen payment method.|Protection off · no reinvestment|Exported status',
 de:'Mining-Modus|Verlauf|Morgen simulieren|Mit Ertrag|Pausiert|Vermiedener Verlust|Vor Schutz|Bei GMT wird ausreichendes Guthaben angenommen. Gib den Gesamtrabatt für die gewählte Zahlungsart ein.|Schutz aus · ohne Reinvestition|Status laut Export',
 es:'Modo de minería|Historial|Simular mañana|Con ingresos|En pausa|Pérdida evitada|Antes de la protección|Se supone suficiente GMT. Introduce el descuento total del método de pago.|Sin protección ni reinversión|Estado exportado',
 fr:'Mode minage|Historique|Simuler demain|Actifs|En pause|Perte évitée|Avant protection|Solde GMT supposé suffisant. Entrez la remise totale du mode de paiement choisi.|Sans protection ni réinvestissement|Statut exporté',
 it:'Modalità mining|Storico|Simula domani|Attivi|In pausa|Perdita evitata|Prima della protezione|Si assume un saldo GMT sufficiente. Inserisci lo sconto totale per il metodo di pagamento.|Senza protezione né reinvestimento|Stato esportato',
 'pt-BR':'Modo de mineração|Histórico|Simular amanhã|Com receita|Pausados|Perda evitada|Antes da proteção|Pressupõe saldo GMT suficiente. Insira o desconto total do método de pagamento.|Sem proteção nem reinvestimento|Status exportado',
 ru:'Режим майнинга|История|Прогноз на завтра|С доходом|На паузе|Предотвращённый убыток|До защиты|Предполагается достаточный баланс GMT. Укажите общую скидку для способа оплаты.|Без защиты и реинвестиций|Статус из файла',
 tr:'Madencilik modu|Geçmiş|Yarını simüle et|Kazandıran|Duraklatıldı|Önlenen zarar|Koruma öncesi|Yeterli GMT olduğu varsayılır. Ödeme yönteminin toplam indirimini girin.|Koruma ve yeniden yatırım kapalı|Dosyadaki durum',
 pl:'Tryb wydobycia|Historia|Symuluj jutro|Z przychodem|Wstrzymane|Uniknięta strata|Przed ochroną|Zakładamy wystarczające saldo GMT. Wpisz łączną zniżkę dla metody płatności.|Bez ochrony i reinwestycji|Status z eksportu',
 nl:'Miningmodus|Geschiedenis|Morgen simuleren|Met opbrengst|Gepauzeerd|Vermeden verlies|Vóór bescherming|Voldoende GMT verondersteld. Vul de totale korting voor de betaalmethode in.|Geen bescherming of herinvestering|Status uit export',
 uk:'Режим майнінгу|Історія|Прогноз на завтра|З доходом|На паузі|Уникнений збиток|До захисту|Передбачається достатній баланс GMT. Вкажіть загальну знижку для способу оплати.|Без захисту й реінвестицій|Статус з файлу',
 ro:'Mod de minare|Istoric|Simulează mâine|Cu venit|În pauză|Pierdere evitată|Înainte de protecție|Se presupune un sold GMT suficient. Introdu reducerea totală pentru metoda de plată.|Fără protecție și reinvestire|Stare exportată',
 cs:'Režim těžby|Historie|Simulovat zítřek|S výnosem|Pozastaveno|Odvrácená ztráta|Před ochranou|Předpokládá se dostatek GMT. Zadejte celkovou slevu pro způsob platby.|Bez ochrany a reinvestování|Stav z exportu',
 id:'Mode mining|Riwayat|Simulasi besok|Menghasilkan|Dijeda|Kerugian dihindari|Sebelum perlindungan|Saldo GMT dianggap cukup. Masukkan total diskon untuk metode pembayaran.|Tanpa perlindungan dan reinvestasi|Status dari ekspor',
 vi:'Chế độ đào|Lịch sử|Mô phỏng ngày mai|Có thu nhập|Tạm dừng|Lỗ tránh được|Trước bảo vệ|Giả sử đủ GMT. Nhập tổng chiết khấu cho phương thức thanh toán.|Tắt bảo vệ và tái đầu tư|Trạng thái đã xuất',
 ja:'マイニングモード|履歴|明日の試算|報酬あり|一時停止|回避した損失|保護前|GMT残高が十分と仮定します。支払い方法に応じた合計割引率を入力してください。|保護なし・再投資なし|出力時の状態',
 ko:'채굴 모드|기록|내일 시뮬레이션|수익 발생|일시 중지|방지한 손실|보호 전|GMT 잔액이 충분하다고 가정합니다. 결제 방식에 맞는 총 할인율을 입력하세요.|보호 및 재투자 해제|내보낸 상태',
 zh:'挖矿模式|历史记录|模拟明天|有收益|已暂停|避免的损失|保护前|假设 GMT 余额充足。请输入所选支付方式的总折扣。|关闭保护和再投资|导出状态',
 hi:'माइनिंग मोड|इतिहास|कल का अनुमान|कमाई|रुके हुए|बचा नुकसान|सुरक्षा से पहले|पर्याप्त GMT मानकर गणना। भुगतान विधि की कुल छूट दर्ज करें।|सुरक्षा और पुनर्निवेश बंद|निर्यात की स्थिति',
 ar:'وضع التعدين|السجل|محاكاة الغد|تنتج عوائد|متوقفة|الخسارة المتجنبة|قبل الحماية|نفترض توفر رصيد GMT كافٍ. أدخل الخصم الإجمالي لطريقة الدفع.|بلا حماية أو إعادة استثمار|الحالة في الملف'
};
