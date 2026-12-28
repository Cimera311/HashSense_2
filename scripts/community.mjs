import {promoPath,promoLocale} from './info/promo-locales.mjs'
import {promoInfo} from './info/promo.mjs'
import {checker} from './info/checker.mjs';
import fs from 'node:fs';
import path from 'node:path';

const support='support.html', promo='gomining-promocode.html';
const code='ICjK3', wallet='0x3229E3118F803d8EaCB52D5f598395F5bf888bad';
const brand='<img src="/assets/mining/hashfarm.webp" width="44" height="44" alt="">HashFarm';
const read=(docs,file)=>fs.readFileSync(path.join(docs,file),'utf8');

export function community(docs,info,origin,{meta,translate}){
 const write=(file,html)=>fs.writeFileSync(path.join(docs,file),html);
 // Use the generated calculator links, including their icons and legal destinations.
 function menu(lang,file){
  const html=read(docs,lang.toLowerCase()+'/gomining-calculator/index.html');
  const drawer=html.match(/<dialog id=drawer>(.*?)<\/dialog>/s)[1];
  const links=drawer.slice(drawer.indexOf('<a '),drawer.indexOf('<footer>')).replace(/ (?:id|data-i|aria-current)="[^"]*"/g,'').replace('href="/'+file+'"','aria-current="page" href="/'+file+'"');
  if((links.match(/<a /g)||[]).length!==8)throw Error('Check calculator navigation');
  const legal=drawer.match(/<footer>(.*?)<\/footer>/s)[1].replace(/ data-hf="\d+"/g,'').replace(/<!--.*?-->/g,'');
  return {links,legal};
 }
 for(const name of ['reinvest-calculator','reinvest-calculator_enh','reinvest-calculator_enh_mw']){
  const file=name+'.html',classic=name==='reinvest-calculator';
  const {links,legal}=menu('en',file);
  const aside=`<aside class="sidebar" id="sidebar" aria-label="Navigation" inert>
    <div class="ri-menu-top"><strong>${brand}</strong><button type="button" id="ri-close" aria-label="Close menu" onclick="closeSidebar()">×</button></div>
    <nav>${links}</nav>
    <div class="ri-legal"><details${classic?' open':''}><summary>Classic tools</summary><a href="/HashSense.html">Classic Dashboard</a><a href="/reinvest-calculator.html"${classic?' aria-current="page"':''}>Reinvest Classic</a></details>${legal}</div>
  </aside>`;
  let page=read(docs,file).replace(/<aside [^>]*id="sidebar"[^>]*>.*?<\/aside>/s,aside);
  if(!page.includes('/scripts/community.css'))page=page.replace('</head>','<link rel="stylesheet" href="/scripts/community.css">\n<script defer src="/scripts/community.js"></script>\n</head>');
  write(file,page);
 }
 const languages=Object.keys(meta)
 for(const lang of languages){
  const locale=promoLocale(lang)
  const choices=languages.map(l=>`<option value="/${promoPath(l)}" lang="${l}" dir="auto"${l===lang?' selected':''}>${meta[l].name}</option>`).join('')
  const selector=`<select id="promo-lang" class="switch" aria-label="${translate(lang,'Language')}">${choices}</select>`
  const de=lang==='de',t=locale?.translate??((a,b)=>de?a:b);
  const url=file=>file===promo?'/'+promoPath(lang):(de?'/de/':'/')+file;
  for(const name of (locale?[promo]:[support,promo])){
   const isPromo=name===promo,file=url(name).slice(1);
   const extra=isPromo?promoInfo(lang,t,origin,locale):null;
   const {links,legal}=menu(lang,file);
   const title=isPromo?t('GoMining Promo-Code ICjK3','GoMining promo code ICjK3','pageTitle'):t('HashFarm unterstützen','Support HashFarm');
   const description=isPromo?t('GoMining-Code ICjK3 für berechtigte Neukunden. Berechne deinen 5 % TH-Bonus und erfahre, wie du einen Monat VIP Platinum+ gratis aktivierst.','GoMining code ICjK3 for eligible new users. Calculate your 5% TH bonus and find out how to activate a free month of VIP Platinum+.','description'):t('Empfiehl HashFarm weiter, sende Feedback oder unterstütze die kostenlosen GoMining-Rechner mit einer freiwilligen Spende.','Share HashFarm, send feedback or make a voluntary contribution to help maintain the free GoMining calculators.');
   const copy=(value,label)=>`<div class="copy"${lang==='ar'?' dir="ltr"':''}><code>${value}</code><button type="button" data-copy aria-label="${t('Kopieren','Copy','copy')} · ${label}">${t('Kopieren','Copy','copy')}</button></div>`;
   const disclosure=t('Werbung · HashFarm kann eine Vergütung erhalten, wenn du diesen Link oder Code verwendest.','Referral disclosure · HashFarm may earn rewards if you use this link or code.','disclosure');
   const intro=isPromo?'':t('Die Rechner, CSV-Exporte und der Portfolio Hub sind kostenlos. Du entscheidest, wie du mithilfst.','The calculators, CSV exports and Portfolio Hub are free. Choose how you’d like to help.');
   const hero=isPromo?`
    <img class="whale" src="/assets/mining/whale.webp" alt="" width="660" height="660" fetchpriority="high">
    <div class="offer-body">
      <div class="eyebrow">${t('Für berechtigte Neukunden','For eligible new users','eligible')}</div>
      <h1>${t('GoMining Promo-Code','GoMining promo code','title')}</h1>
      <div class="perks">
        <div><strong>${t('+5 % Leistung','+5% power','power')}</strong>${t('Bis zu 25 TH extra für deinen ersten BTC-Miner.','Up to 25 TH extra on your first BTC miner.','extra')}</div>
        <div><strong>VIP Platinum+</strong>${t('1 Monat gratis. Innerhalb von 30 Tagen nach Registrierung aktivieren.','1 month free. Activate within 30 days of signing up.','month')}</div>
      </div>
      <div class="redeem">${copy(code,'GoMining')}<a class="cta" id="invite" href="https://gomining.com/?ref=${code}" rel="sponsored noopener noreferrer" target="_blank">${t('Weiter zu GoMining','Continue to GoMining','go')} ↗</a></div>
      <small>${disclosure}</small>
    </div>
    `:
    `<div class="eyebrow">HashFarm · Community</div><h1>${title}</h1><p>${intro}</p>
    <a class="cta" href="mailto:HashFarmme@gmail.com?subject=HashFarm%20Feedback">${t('Feedback senden','Send feedback')} ↗</a>
    <small>${t('Bei Fehlern helfen Seitenname, Gerät und eine kurze Beschreibung. Bitte keine privaten Exporte oder Zugangsdaten senden.','For bug reports, include the page, device and what happened. Please keep private exports and login details to yourself.')}</small>`;
   const side=isPromo?`<h2>${t('Dein TH-Bonus','Your TH bonus','bonus')}</h2>
    <label for="power">${t('Erster BTC-Miner','First BTC miner','btc')} · TH</label>
    <input id="power" dir="ltr" inputmode="decimal" value="20" maxlength="14" autocomplete="off">
    <output for="power" id="bonus" aria-live="polite">+1 TH</output>
    <p id="total">${t('Gesamt','Total','total')} · 21 TH</p><small>${t('Beispiel für BTC-Miner. Der Bonus ist auf 25 TH begrenzt.','BTC miners only. The bonus is capped at 25 TH.','extra')}</small>${extra.examples}`:
    `<h2>${t('HashFarm teilen','Share HashFarm')}</h2><p>${t('Kennst du jemanden, der seine Mining-Kosten durchrechnen möchte? Teile den Rechner direkt.','Know someone comparing mining costs? Send them a direct link to the calculator.')}</p>
    ${copy(origin+'/'+lang+'/gomining-calculator/','HashFarm')}<button class="secondary" id="share" hidden>${t('Link teilen','Share link')} ↗</button>`;
   const more=isPromo?`<section><h2>${t('So löst du den Code ein','How to use the code','how')}</h2>
    <ol><li>${t('Registriere dich über den Link oder melde dich mit deinem bestehenden Konto an.','Follow the link to register or sign in to your existing account.','register')}</li>
    <li>${t("Öffne „Your account“ → „Referred by“ → „Your friend's code“. Trage dort <strong>ICjK3</strong> ein und speichere den Code. Damit aktivierst du deinen Gratismonat für VIP Platinum+.","Go to “Your account” → “Referred by” → “Your friend's code”. Enter <strong>ICjK3</strong> and save it to activate your free month of VIP Platinum+.",'firstStep')} ${t('Dafür hast du ab der Registrierung <strong>30 Tage</strong> Zeit.','You have <strong>30 days</strong> from registration to do this.','deadline')}</li>
    <li>${t('Wähle beim ersten Miner-Kauf „Enter promo code“. Gib <strong>ICjK3</strong> ein und tippe auf „Apply“. So erhältst du <strong>5 % zusätzliche TH</strong> (maximal 25 TH).','At checkout for your first miner, select “Enter promo code”. Enter <strong>ICjK3</strong> and tap “Apply” to get <strong>5% extra TH</strong> (up to 25 TH).','buyStep')}</li></ol></section>
    ${extra.details}`:
    `<section><h2>${t('GoMining empfehlen','GoMining referral')}</h2><p>${t('Du planst deinen ersten Miner? Auf der Promo-Seite findest du den Code, die Voraussetzungen und einen TH-Bonusrechner.','Planning your first miner? The promo page includes the code, eligibility details and a TH bonus calculator.')}</p>
    ${copy(code,'GoMining')}<small>${disclosure}</small><a id="invite" class="more" href="https://gomining.com/?ref=${code}" rel="sponsored noopener noreferrer" target="_blank">${t('Zu GoMining','Go to GoMining')} ↗</a><br><a class="more"  href="${url(promo)}">${t('Zum Promo-Code','View promo code')} →</a></section>
    <section><h2>${t('Weitere Möglichkeiten','More ways to help')}</h2>
    <details><summary>${t('Freiwillig GMT spenden','Donate GMT voluntarily')}</summary><p>${t('Nur GMT auf BNB Smart Chain (BSC · BEP-20). Prüfe Adresse und Netzwerk vor dem Senden.','GMT on BNB Smart Chain only (BSC · BEP-20). Check the address and network before sending.')}</p>${copy(wallet,'BSC')}</details>
    <details><summary>Miner Wars · Wagmington</summary><a class="more" href="https://app.gomining.com/miner-wars/mining/select-pool?inviteToClan=2232" target="_blank" rel="noopener noreferrer">${t('Clan bei GoMining ansehen','View clan on GoMining')} ↗</a></details></section>`;
   write(file,`<!doctype html>
<html lang="${lang}"${isPromo?' dir="'+meta[lang].dir+'"':''}><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | HashFarm</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${origin+url(name)}">
${(isPromo?languages:['en','de']).map(l=>`<link rel="alternate" hreflang="${l}" href="${origin}/${isPromo?promoPath(l):(l==='de'?'de/':'')+name}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${origin}/${name}">
<meta property="og:title" content="${title} | HashFarm"><meta property="og:description" content="${description}">
<meta property="og:url" content="${origin+url(name)}"><meta property="og:image" content="${origin}/assets/preview.png">
<meta name="theme-color" content="#11131c"><link rel="icon" href="/assets/mining/hashfarm.webp">
<link rel="stylesheet" href="/exports/export-theme.css"><link rel="stylesheet" href="/scripts/community.css"><link rel="stylesheet" href="/scripts/info.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,url:origin+url(name),description,inLanguage:lang,...extra?.schema})}</script>
${isPromo?'<script defer data-domain="hashfarm.me" src="https://plausible.io/js/script.js"></script>':''}
<script defer src="/scripts/referral-events.js?v=1"></script><script defer src="/src/scripts/cookie-consent.js?v=hf1"></script><script defer src="/scripts/community.js?v=5"></script>${isPromo?'<link rel="stylesheet" href="/scripts/promo.css?v=4"><script type="module" src="/scripts/eligibility.mjs?v=4"></script>':''}</head>
<body class="community">
<header id="bar"><nav class="frame"><button id="openMenu" aria-haspopup="dialog" aria-controls="drawer" aria-label="${t('Menü','Menu','menu')}"><svg width="24" height="22" stroke="currentColor" stroke-width="2"><path d="M1 4h22M1 11h22M1 18h15"/></svg></button><a class="brand" href="/${lang.toLowerCase()}/gomining-calculator/">${brand}</a>${isPromo?selector:`<a class="switch" lang="${de?'en':'de'}" href="${de?'/':'/de/'}${name}">${t('English','Deutsch')}</a>`}</nav></header>
<dialog id="drawer" aria-label="${t('Menü','Menu','menu')}"><div><strong class="brand">${brand}</strong><button aria-label="${t('Schließen','Close','close')}">×</button></div>${locale?links.replace('>Support Us<','>'+locale.values.support+'<'):links}<footer>${legal}</footer></dialog>
<main class="frame"><div class="community-grid"><section class="lead${isPromo?' offer':''}">${hero}</section>${isPromo?extra.summary+checker(t):''}<section>${side}</section>${more}</div>
<a class="more" href="${url(isPromo?support:promo)}">${isPromo?t('HashFarm unterstützen','Support Us','support'):t('Promo-Codes','Promo Codes')} →</a>
${isPromo?`<details class="promo-languages"><summary>${translate(lang,'Language')}</summary>${languages.map(l=>`<a href="/${promoPath(l)}" hreflang="${l}" lang="${l}">${meta[l].name}</a>`).join(' ')}</details>
`:''}<div role="status" id="notice"${locale?` data-copied="${locale.values.copied}" data-manual="${locale.values.manual}" data-invalid="${locale.values.invalid}" data-total="${locale.values.total}"`:''}></div></main>
<!-- hf:footer -->${info.foot(lang)}<!-- /hf:footer --></body></html>
`);
  }
 }
}
