import {promoLocale,promoPath} from './promo-locales.mjs'

const actions={
 en:['Get your first miner','How to activate Platinum+'],
 de:['Hol dir deinen ersten Miner','So aktivierst du Platinum+'],
 es:['Consigue tu primer minero','Cómo activar Platinum+'],
 it:['Ottieni il tuo primo miner','Come attivare Platinum+'],
 fr:['Obtiens ton premier mineur','Comment activer Platinum+'],
 'pt-BR':['Adquira seu primeiro minerador','Como ativar o Platinum+'],
 ru:['Получить первый майнер','Как активировать Platinum+'],
 tr:['İlk madencini al','Platinum+ nasıl etkinleştirilir?'],
 pl:['Zdobądź pierwszą koparkę','Jak aktywować Platinum+'],
 nl:['Haal je eerste miner','Zo activeer je Platinum+'],
 uk:['Отримати перший майнер','Як активувати Platinum+'],
 ro:['Obține primul tău miner','Cum activezi Platinum+'],
 cs:['Získej svůj první miner','Jak aktivovat Platinum+'],
 id:['Dapatkan miner pertamamu','Cara mengaktifkan Platinum+'],
 vi:['Mua máy đào đầu tiên','Cách kích hoạt Platinum+'],
 ja:['最初のマイナーを入手','Platinum+ の有効化方法'],
 ko:['첫 마이너 구매하기','Platinum+ 활성화 방법'],
 zh:['获取你的第一台矿机','如何激活 Platinum+'],
 hi:['अपना पहला माइनर लें','Platinum+ कैसे सक्रिय करें'],
 ar:['احصل على أول جهاز تعدين لك','كيفية تفعيل Platinum+']
}

export function offer(lang){
 const [first,activate]=actions[lang]
 const local=promoLocale(lang)?.values || (lang==='de'
  ? {title:'GoMining Promo-Code',extra:'5 % zusätzliche Leistung beim ersten BTC-Miner, maximal 25 TH extra.',eligible:'Für berechtigte Neukunden',month:'Ein Gratismonat VIP Platinum+.',deadline:'Aktiviere ihn innerhalb von 30 Tagen nach der Registrierung. Prüfe den Preis der Verlängerung.'}
  : {title:'GoMining promo code',extra:'5% more power on your first BTC miner, up to 25 extra TH.',eligible:'For eligible new users',month:'One free month of VIP Platinum+.',deadline:'Activate within 30 days of signing up. Check the renewal price.'})
 const {title,extra,eligible,month,deadline}=local
 return {first,activate,title,extra,eligible,month,deadline,url:'/'+promoPath(lang)}
}

export function localOffers(html,lang){
 const o=offer(lang)
 return html.replace(/data-offer="(\w+)">[^<]*/g,(_,key)=>'data-offer="'+key+'">'+o[key])
  .replace(/(id="promoLink"|data-promo) href="[^"]*"/g,'$1 href="'+o.url+'"')
}
