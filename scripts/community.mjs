import {checker} from './info/checker.mjs';
import fs from 'node:fs';
import path from 'node:path';

const support='support.html', promo='gomining-promocode.html';
const code='ICjK3', wallet='0x3229E3118F803d8EaCB52D5f598395F5bf888bad';
const brand='<img src="/assets/mining/hashfarm.webp" width="44" height="44" alt="">HashFarm';
const read=(docs,file)=>fs.readFileSync(path.join(docs,file),'utf8');

export function community(docs,info,origin){
 const write=(file,html)=>fs.writeFileSync(path.join(docs,file),html);
 // Use the generated calculator links, including their icons and legal destinations.
 function menu(lang,file){
  const html=read(docs,lang+'/gomining-calculator/index.html');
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
 for(const lang of ['en','de']){
  const de=lang==='de',t=(a,b)=>de?a:b;
  const prefix=de?'de/':'',url=file=>'/'+prefix+file;
  for(const name of [support,promo]){
   const isPromo=name===promo,file=prefix+name;
   const {links,legal}=menu(lang,file);
   const title=isPromo?t('GoMining Promo-Code ICjK3','GoMining promo code ICjK3'):t('HashFarm unterstützen','Support HashFarm');
   const description=isPromo?t('GoMining-Code ICjK3 für berechtigte Neukunden. Berechne deinen 5 % TH-Bonus und erfahre, wie du einen Monat VIP Platinum+ gratis aktivierst.','GoMining code ICjK3 for eligible new users. Calculate your 5% TH bonus and find out how to activate a free month of VIP Platinum+.'):t('Empfiehl HashFarm weiter, sende Feedback oder unterstütze die kostenlosen GoMining-Rechner mit einer freiwilligen Spende.','Share HashFarm, send feedback or make a voluntary contribution to help maintain the free GoMining calculators.');
   const copy=(value,label)=>`<div class="copy"><code>${value}</code><button type="button" data-copy aria-label="${t('Kopieren','Copy')} · ${label}">${t('Kopieren','Copy')}</button></div>`;
   const disclosure=t('Werbung · HashFarm kann eine Vergütung erhalten, wenn du diesen Link oder Code verwendest.','Referral disclosure · HashFarm may earn rewards if you use this link or code.');
   const intro=t('Die Rechner, CSV-Exporte und der Portfolio Hub sind kostenlos. Du entscheidest, wie du mithilfst.','The calculators, CSV exports and Portfolio Hub are free. Choose how you’d like to help.');
   const hero=isPromo?`
    <img class="whale" src="/assets/mining/whale.webp" alt="" width="660" height="660" fetchpriority="high">
    <div class="offer-body">
      <div class="eyebrow">${t('Für berechtigte Neukunden','For eligible new users')}</div>
      <h1>${t('GoMining Promo-Code','GoMining promo code')}</h1>
      <div class="perks">
        <div><strong>${t('+5 % Leistung','+5% power')}</strong>${t('Bis zu 25 TH extra für deinen ersten BTC-Miner.','Up to 25 TH extra on your first BTC miner.')}</div>
        <div><strong>VIP Platinum+</strong>${t('1 Monat gratis. Innerhalb von 30 Tagen nach Registrierung aktivieren.','1 month free. Activate within 30 days of signing up.')}</div>
      </div>
      <div class="redeem">${copy(code,'GoMining')}<a class="cta" id="invite" href="https://gomining.com/?ref=${code}" rel="sponsored noopener noreferrer" target="_blank">${t('Weiter zu GoMining','Continue to GoMining')} ↗</a></div>
      <small>${disclosure}</small>
    </div>
    `:
    `<div class="eyebrow">HashFarm · Community</div><h1>${title}</h1><p>${intro}</p>
    <a class="cta" href="mailto:HashFarmme@gmail.com?subject=HashFarm%20Feedback">${t('Feedback senden','Send feedback')} ↗</a>
    <small>${t('Bei Fehlern helfen Seitenname, Gerät und eine kurze Beschreibung. Bitte keine privaten Exporte oder Zugangsdaten senden.','For bug reports, include the page, device and what happened. Please keep private exports and login details to yourself.')}</small>`;
   const side=isPromo?`<h2>${t('Dein TH-Bonus','Your TH bonus')}</h2>
    <label for="power">${t('Erster BTC-Miner','First BTC miner')} · TH</label>
    <input id="power" inputmode="decimal" value="20" maxlength="14" autocomplete="off">
    <output for="power" id="bonus" aria-live="polite">+1 TH</output>
    <p id="total">${t('Gesamt','Total')} · 21 TH</p><small>${t('Beispielrechnung. Prüfe den Bonus vor dem Bezahlen. AI-Miner können ausgeschlossen sein.','Illustration only. Check the bonus before paying. AI miners may be excluded.')}</small>`:
    `<h2>${t('HashFarm teilen','Share HashFarm')}</h2><p>${t('Kennst du jemanden, der seine Mining-Kosten durchrechnen möchte? Teile den Rechner direkt.','Know someone comparing mining costs? Send them a direct link to the calculator.')}</p>
    ${copy(origin+'/'+lang+'/gomining-calculator/','HashFarm')}<button class="secondary" id="share" hidden>${t('Link teilen','Share link')} ↗</button>`;
   const more=isPromo?`<section><h2>${t('So löst du den Code ein','How to use the code')}</h2>
    <ol><li>${t('Registriere dich über den Link oder melde dich mit deinem bestehenden Konto an.','Follow the link to register or sign in to your existing account.')}</li>
    <li>${t('Für Platinum+ öffne dein persönliches Profil → Referral / My Friends und prüfe die Empfehlung. Falls sie fehlt, trage ICjK3 innerhalb von 30 Tagen nach der Registrierung und vor dem ersten Kauf ein.','For Platinum+, check your personal profile → Referral / My Friends. If missing, enter ICjK3 within 30 days of registration and before your first purchase.')}</li>
    ${t('<li>Auch nach Registrierung per Link kannst du beim Erstkauf den passenden Code im Feld „Promo-Code“ eingeben. Prüfe vor der Zahlung, ob der TH-Bonus angezeigt wird.</li><li>Aktiviere deinen Gratismonat für VIP Platinum+ innerhalb von 30 Tagen nach der Registrierung. Prüfe vorher die Kosten für eine Verlängerung.</li></ol></section>','<li>Even if you registered via a link, you can enter the matching code in the “Promo code” field at first checkout. Check the extra TH before paying.</li><li>Activate your free month of VIP Platinum+ within 30 days of signing up. Check the renewal price first.</li></ol></section>')}
    <section class="faq"><h2>${t('Häufige Fragen','Common questions')}</h2>
    <details><summary>${t('Warum wird der Code abgelehnt?','Why might the code be rejected?')}</summary><p>${t('Ein früherer Kauf, eine bestehende Empfehlung, eine Werbeaktion oder eine Registrierung vor mehr als 30 Tagen können die Zuordnung verhindern.','An earlier purchase, another referral, advertising attribution or an account older than 30 days can prevent linking.')}</p></details>
    ${t('<details><summary>Wie lange kann ich Platinum+ aktivieren?</summary><p>Berechtigte Nutzer können einen kostenlosen Monat innerhalb von 30 Tagen nach Registrierung aktivieren. Prüfe vorher Verlängerung und Kosten in GoMining.</p></details>','<details><summary>When can I activate Platinum+?</summary><p>Eligible users can activate one free month within 30 days of registering. Review renewal and pricing in GoMining first.</p></details>')}
    <a class="more" href="https://docs.gomining.com/${lang}/product/promos/referral-program" target="_blank" rel="noopener noreferrer">${t('Offizielle Bedingungen bei GoMining','Official GoMining terms')} ↗</a></section>`:
    `<section><h2>${t('GoMining empfehlen','GoMining referral')}</h2><p>${t('Du planst deinen ersten Miner? Auf der Promo-Seite findest du den Code, die Voraussetzungen und einen TH-Bonusrechner.','Planning your first miner? The promo page includes the code, eligibility details and a TH bonus calculator.')}</p>
    ${copy(code,'GoMining')}<small>${disclosure}</small><a id="invite" class="more" href="https://gomining.com/?ref=${code}" rel="sponsored noopener noreferrer" target="_blank">${t('Zu GoMining','Go to GoMining')} ↗</a><br><a class="more"  href="${url(promo)}">${t('Zum Promo-Code','View promo code')} →</a></section>
    <section><h2>${t('Weitere Möglichkeiten','More ways to help')}</h2>
    <details><summary>${t('Freiwillig GMT spenden','Donate GMT voluntarily')}</summary><p>${t('Nur GMT auf BNB Smart Chain (BSC · BEP-20). Prüfe Adresse und Netzwerk vor dem Senden.','GMT on BNB Smart Chain only (BSC · BEP-20). Check the address and network before sending.')}</p>${copy(wallet,'BSC')}</details>
    <details><summary>Miner Wars · Wagmington</summary><a class="more" href="https://app.gomining.com/miner-wars/mining/select-pool?inviteToClan=2232" target="_blank" rel="noopener noreferrer">${t('Clan bei GoMining ansehen','View clan on GoMining')} ↗</a></details></section>`;
   write(file,`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | HashFarm</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${origin+url(name)}">
<link rel="alternate" hreflang="en" href="${origin}/${name}">
<link rel="alternate" hreflang="de" href="${origin}/de/${name}">
<link rel="alternate" hreflang="x-default" href="${origin}/${name}">
<meta property="og:title" content="${title} | HashFarm"><meta property="og:description" content="${description}">
<meta property="og:url" content="${origin+url(name)}"><meta property="og:image" content="${origin}/assets/preview.png">
<meta name="theme-color" content="#11131c"><link rel="icon" href="/assets/mining/hashfarm.webp">
<link rel="stylesheet" href="/exports/export-theme.css"><link rel="stylesheet" href="/scripts/community.css"><link rel="stylesheet" href="/scripts/info.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,url:origin+url(name),description,inLanguage:lang})}</script>
${isPromo?'<script defer data-domain="hashfarm.me" src="https://plausible.io/js/script.js"></script>':''}
<script src="/src/scripts/cookie-consent.js"></script><script defer src="/scripts/community.js"></script>${isPromo?'<link rel="stylesheet" href="/scripts/promo.css?v=2"><script type="module" src="/scripts/eligibility.mjs?v=2"></script>':''}</head>
<body class="community">
<header id="bar"><nav class="frame"><button id="openMenu" aria-haspopup="dialog" aria-controls="drawer" aria-label="${t('Menü','Menu')}"><svg width="24" height="22" stroke="currentColor" stroke-width="2"><path d="M1 4h22M1 11h22M1 18h15"/></svg></button><a class="brand" href="/${lang}/gomining-calculator/">${brand}</a><a class="switch" lang="${de?'en':'de'}" href="${de?'/':'/de/'}${name}">${t('English','Deutsch')}</a></nav></header>
<dialog id="drawer" aria-label="${t('Menü','Menu')}"><div><strong class="brand">${brand}</strong><button aria-label="${t('Schließen','Close')}">×</button></div>${links}<footer>${legal}</footer></dialog>
<main class="frame"><div class="community-grid"><section class="lead${isPromo?' offer':''}">${hero}</section>${isPromo?checker(t):''}<section>${side}</section>${more}</div>
<a class="more" href="${url(isPromo?support:promo)}">${isPromo?t('HashFarm unterstützen','Support Us'):t('Promo-Codes','Promo Codes')} →</a>
<div role="status" id="notice"></div></main>
<!-- hf:footer -->${info.foot(lang)}<!-- /hf:footer --></body></html>
`);
  }
 }
}
