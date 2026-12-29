'use strict';
const $=id=>document.getElementById(id);
const wide=matchMedia('(min-width:841px)');
const read=k=>{try{return localStorage.getItem('hf-tools-'+k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem('hf-tools-'+k,v)}catch{}};
let lang=location.pathname?.endsWith('/en.html')?'en':'de';
let device=['ios','pc'].includes(read('device'))?read('device'):(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'ios':'pc');
const t=(de,en)=>lang==='de'?de:en;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const paths={
 stack:'m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 farm:'M3 21V8l9-5 9 5v13H3Zm4 0V10h10v11M7 14h10M7 17h10',
 money:'M20 9V6H5a2 2 0 0 1 0-4h12v4M3 4v15q0 2 2 2h15v-5M22 10h-5a3 3 0 1 0 0 6h5zM17 13h.1',
 people:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM17 4a4 4 0 0 1 0 7m1 4q4 1 4 6',
 market:'M3 10v11h18V10M2 10l2-7h16l2 7q-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0Zm6 11v-6h5v6',
 prices:'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
 folder:'M2 19V5a1 1 0 0 1 1-1h6l3 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z',
 file:'M5 3a1 1 0 0 1 1-1h8l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1ZM14 2v6h5',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',arrow:'M3 12h18m-8-8 8 8-8 8',out:'M6 18 18 6M6 6h12v12',
 ios:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 19h2',pc:'M2 4h20v13H2ZM12 17v4m-5 0h10',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5',copy:'M9 8h11v13H9zM5 16H3V3h11v1',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.4 9a2.7 2.7 0 1 1 4 2.4Q12 12 12 14m0 3h.01',
 setup:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 19h2M9 10h6m-3-3v6',close:'M5 5l14 14M5 19 19 5'
};
const icon=(name,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const groups=[
 ['farm','Meine Farm','My farm',['miners','income','wars']],
 ['money','Finanzen','Finances',['balances','transactions','cards']],
 ['people','Referrals','Referrals',['referrals','referralUsers']],
 ['market','Marktplatz','Marketplace',['offers']],
 ['prices','Preismatrix','Price matrix',['matrix']]
];
const modules=['balances','miners','income','wars','referrals','referralUsers','transactions','cards'];
const files={
 miners:[
 ['Bestand','Current miners','gomining-current-miners-@.csv','Miner ID · Hashrate · Energy Efficiency · Status · Image URL · Small Image URL','Für den Farmwert genügt diese Datei. Die ID verbindet den Miner mit seiner Historie. Für Minerbilder den Bestand neu exportieren und die Bilder beim Import aktivieren. Auf dem iPhone zuerst den Code im Kurzbefehl aktualisieren.','This file is enough to value your farm. The ID links a miner to its history. For miner pictures, export a fresh inventory and enable images on import. On iPhone, update the code in your shortcut first.'],
 ['Käufe','Purchases','gomining-purchases-@.csv','Miner ID · Date · Price · Currency','Der Kaufpreis steht in der angegebenen Währung. Bei Sammelkäufen die Zuordnung zum Miner prüfen.','Read the purchase price in the stated currency. Check miner IDs for bundled purchases.'],
 ['Upgrades','Upgrades','gomining-upgrades-@.csv','Upgrade Type · From Value · To Value · Cost (GMT) · Cost (USDT)','Vergleiche alten und neuen Wert. Die beiden Kostenspalten können dasselbe Upgrade in zwei Währungen zeigen. Nur einmal zählen.','Compare old and new values. Both cost columns may represent the same upgrade in different currencies. Count it once.'],
 ['Verkäufe','Sales','gomining-sales-@.csv','Price For Buyer · You Get · Fee Amount · Currency','Nur erfolgreiche Verkäufe. „You Get“ kommt direkt vom Marktplatz. BTC-Beträge stehen zusätzlich in sat. Date und Time zeigen den Angebotsstart in UTC, Updated At die letzte Änderung.','Successful sales only. “You Get” is the marketplace net amount. BTC amounts also appear in sats. Date and Time show listing creation in UTC, Updated At the last change.']],
 income:[
 ['Je Miner','Per miner','gomining_income_all_detail_@.csv','Datum · NFT ID · BTC Einnahme (value)','Zeigt, welcher Miner an einem Tag wie viel BTC beigetragen hat.','Shows how much BTC each miner contributed on a given day.'],
 ['Tagesübersicht','Daily totals','gomining_income_all_summary_@.csv','Datum · BTC Gesamt (value) · Anzahl Miner (incomeList)','Ein Gesamtwert je Tag. Die Einzelwerte sind darin enthalten. Extern in GMT gezahlte Wartung separat prüfen.','One total per day, already including individual rewards. Check maintenance paid separately in GMT.']],
 wars:[['Wochenabrechnung','Weekly rewards','gomining_miners_wars_all_@.csv','Wars Woche Ende · Datum Ausgezahlt · Total Reward (BTC) · Maintenance BTC','Nutze „Wars Woche Ende“ für die Zuordnung zum Zyklus. Auszahlung und Abrechnungsende können abweichen. Persönliche GMT-Prämien und Spells findest du in den Transaktionen.','Group by the end of the Wars week. The payout may come later. See transactions for personal GMT rewards and spells.']],
 balances:[
 ['Wallet-Guthaben','Wallet balances','gomining-wallet-balances_@.csv','Wallet ID · GMT Balance · Time-Locked Balance · Gesamtbalance','Momentaufnahme je Wallet. Die Gesamtbalance enthält bereits Teilbeträge. Für das Portfolio diese CSV wählen.','A snapshot of each wallet. The total includes its components. Select this CSV for the portfolio.'],
 ['Rohdaten','Raw data','gomining-wallet-balances_@.json','exportedAt · balances','Zusätzliche strukturierte Kopie für eigene Auswertungen. Das Portfolio liest die CSV.','An additional structured copy for custom analysis. The portfolio reads the CSV.']],
 transactions:[['Buchungen','Transactions','gomining_export_@.csv','Date · Time · Type · FromType · Amount · Currency · Status · ID','Prüfe Status und Währung. Auszahlungen haben ein Minuszeichen. Bei Datumsfiltern ersetzt der Zeitraum das Datum im Dateinamen.','Check the status and currency. Withdrawals are negative. With a date filter, the filename includes the range.']],
 cards:[
 ['Zahlungen','Payments','gomining-card-payments_@.csv','Zahlungs-ID · Richtung · Betrag mit Vorzeichen · Asset · Status','Trenne Aufladungen und Ausgaben anhand der Richtung. Prüfe Stornos vor dem Summieren.','Separate top-ups from purchases by direction. Check reversals before adding amounts.'],
 ['Kartenliste','Cards','gomining-cards_@.csv','Karten-ID · Nummer (maskiert) · Anbieter · Status','Die Karten-ID verbindet die maskierte Karte mit den Zahlungen.','The card ID connects each masked card to its payments.'],
 ['Kartenguthaben','Card balances','gomining-card-balances_@.csv','Asset · Guthaben · Exportiert am (UTC)','Kontostand pro Währung zum Exportzeitpunkt. Für die Anzeige die Spalte „Guthaben“ verwenden.','Balance by currency at export time. Use the “Guthaben” column for display.']],
 referrals:[['Provisionen','Commissions','gomining_referral_@.csv','Datum · User ID · Typ · Währung · Betrag (GMT/USDT) · Status','Ordne Auszahlungen über die User ID zu. Gruppiere bestätigte Buchungen nach Währung.','Match rewards using the user ID. Group confirmed entries by currency.']],
 referralUsers:[['Geworbene Nutzer','Referred users','gomining_referral_users_@.csv','User ID · Alias · VIP Level · Registriert am','Eine Registrierung bedeutet noch keine Provision. Behandle IDs und Aliasnamen vertraulich.','A registration does not imply a commission. Keep user IDs and aliases private.']],
 offers:[
 ['Angebote','Listings','gomining_marketplace_range_0_100_@.csv','id · price · currency · power · energyEfficiency','Die ersten 100 Angebote. Beachte die Währung, wenn du den Preis pro TH vergleichst.','The first 100 listings. Check currency when comparing prices per TH.'],
 ['Angebotsdaten','Listing data','gomining_marketplace_range_0_100_@.json','JSON','Dieselbe Auswahl mit zusätzlichen Rohdaten für die eigene Analyse.','The same selection with additional raw data for custom analysis.']],
 matrix:[['Preisdatei','Price data','priceMatrix.js','priceMatrixdatei','Die Matrix enthält USD-Preise nach Effizienz und Leistung. Werte über 20 W/TH sind abgeleitet und unbestätigt.','The matrix contains USD prices by efficiency and power. Values above 20 W/TH are extrapolated and unverified.']]
};
files.all=modules.flatMap(k=>files[k]);
const names={
 all:['Get Them All','Get Them All','Alle acht Module in einem Durchlauf. Du bekommst einzelne Dateien und kannst sie später gemeinsam importieren.','Run all eight modules together. Save individual files and import the CSVs together later.'],
 miners:['Meine Miner','My miners','Für deinen Farmwert reicht der aktuelle Bestand. Mit Käufen, Upgrades und Verkäufen kannst du auch die Historie auswerten.','Current miners are enough to value your farm. Add purchases, upgrades and sales to explore its history.'],
 income:['Mining-Erträge','Mining income','Vergleiche deine täglichen BTC-Erträge oder schau dir einzelne Miner an.','Compare daily BTC rewards or inspect individual miners.'],
 wars:['Miner Wars','Miner Wars','Verfolge deine wöchentlichen BTC-Erträge und die Wartung pro Zyklus.','Review weekly BTC rewards and maintenance by cycle.'],
 balances:['Wallet-Guthaben','Wallet balances','Sichere den aktuellen Stand deiner Wallets inklusive gesperrter Beträge.','Save a snapshot of your wallets, including locked balances.'],
 transactions:['Transaktionen','Transactions','Prüfe Einzahlungen, Auszahlungen und einzelne Buchungen. Wähle am iPhone oder Computer einen Zeitraum in UTC.','Review deposits, withdrawals and individual entries. Choose a UTC date range on iPhone or desktop.'],
 cards:['Karten','Cards','Prüfe Kartenzahlungen, Aufladungen und Guthaben. Ohne Kartendaten können Dateien entfallen.','Review card payments, top-ups and balances. Empty reports may be skipped.'],
 referrals:['Referral-Erträge','Referral rewards','Prüfe Provisionen nach Nutzer, Typ und Währung.','Review commissions by user, type and currency.'],
 referralUsers:['Geworbene Nutzer','Referred users','Sieh nach, wann sich geworbene Nutzer registriert haben und welches VIP-Level sie haben.','Review signup dates and VIP levels for your referrals.'],
 offers:['Aktuelle Angebote','Current listings','Teste den Marktplatzexport mit bis zu 100 aktuellen Angeboten. Deine eigenen Verkäufe findest du unter „Meine Miner“.','Sample up to 100 current listings. Find your own sales under “My miners”.'],
 matrix:['Preise pro TH','Prices per TH','Erstelle eine eigene Preisdatei für 12 bis 50 W/TH. Die HashFarm-Webseite bleibt unverändert.','Generate a personal price file for 12 to 50 W/TH. The HashFarm website stays unchanged.'],
 setup:['Kurzbefehl anlegen','Create shortcut'],help:['Hilfe & FAQ','Help & FAQ']
};
const title=k=>t(names[k][0],names[k][1]);
const isExtra=k=>k==='matrix'||k==='offers';
const article={all:'gomining-getthemall-export-guide.html',miners:'gomining-miner-export-guide.html',transactions:'gomining-export-guide.html'};
const sources={all:'getthemall-export',miners:'miners-exportall_purchase_upgrades_sales_current_approved',transactions:'export-final_transactions_approved',offers:'marketplace-export',matrix:'price-matrix-export'};
const script=k=>'../src/scripts/console_scripts/gomining-'+(sources[k]||sources.all)+'.js';
const go='<a href="https://app.gomining.com/" target="_blank" rel="noopener">app.gomining.com '+icon('out',15)+'</a>';
const steps=items=>'<ol class="steps">'+items.map(s=>'<li>'+s+'</li>').join('')+'</ol>';
const detail=(label,body)=>'<details class="detail"><summary><span>'+label+'</span>'+icon('down',16)+'</summary><div>'+body+'</div></details>';
const jump=(id,label)=>'<button class="link" data-open="'+id+'">'+(label||title(id))+' '+icon('arrow',16)+'</button>';
const copyBtn=(key,label)=>'<button class="primary" data-source="'+key+'">'+icon('copy',17)+label+'</button>';
const viewBtn=key=>'<button class="link" data-view="'+key+'">'+t('Code ansehen','View code')+'</button>';
const command=s=>'<div class="command"><code>'+esc(s)+'</code><button class="copy" data-copy>'+icon('copy',16)+t('Befehl kopieren','Copy command')+'</button></div>';
const tabs=['guide','files','help'];
let active='',tab='guide',search='';
const expanded=new Set(['farm','money']);
const folderOf=k=>groups.find(g=>g[3].includes(k))?.[0];
function selectRoute(){
 const [id,part]=location.hash.slice(1).split('/');
 active=Object.hasOwn(names,id)?id:wide.matches?'all':'';
 tab=tabs.includes(part)?part:'guide';
 if(folderOf(active))expanded.add(folderOf(active));
}
function change(id,part='guide',replace=false){
 active=id;tab=part;
 if(folderOf(id))expanded.add(folderOf(id));
 history[replace?'replaceState':'pushState'](null,'',location.pathname+location.search+(id?'#'+id+(part==='guide'?'':'/'+part):''));
 renderTree(true);
}
function render(){
 document.documentElement.lang=lang;
 
 $('heading').innerHTML='<h1>'+t('<span class="full-title">Export-Werkzeuge</span><span class="short-title">Exporte</span>','Export tools')+'</h1><div class="devices" role="group" aria-label="'+t('Gerät','Device')+'">'+
  ['ios','pc'].map(id=>'<button data-device="'+id+'" aria-pressed="'+(device===id)+'">'+icon(id,17)+(id==='ios'?'iPhone':'PC &amp; Mac')+'</button>').join('')+'</div>';
 $('tree').innerHTML='<div class="search">'+icon('search',18)+'<input id="find" type="search" autocomplete="off" placeholder="'+t('Export oder Datei suchen','Find an export or file')+'" aria-label="'+t('Suche','Search')+'"></div><div id="list"></div>';
 $('find').value=search;
 renderTree();
}
function renderTree(focus=false){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
 const q=norm(search);
 function row(id,kind='entry',symbol='file'){
  const on=id===active;
  return '<button class="'+kind+(on?' active':'')+'" data-row="'+id+'" aria-expanded="'+on+'"'+(on?' aria-controls="panel"':'')+'>'+icon(symbol,id==='all'?22:18)+'<span>'+title(id)+'</span>'+(id==='all'?'<small>'+t('8 Module','8 modules')+'</small>':'')+icon(wide.matches?'right':on?'minus':kind==='helper'?'right':'plus',17)+'</button>';
 }
 let html=norm(names.all.join(' ')).includes(q)?row('all','entry big','stack'):'';
 for(const [key,de,en,ids] of groups){
  const found=ids.filter(id=>norm([de,en,id,...names[id],...files[id].flat()].join(' ')).includes(q));
  if(!found.length)continue;
  const open=!!q||expanded.has(key);
  html+='<div class="group"><button class="treeHead" data-group="'+key+'" aria-expanded="'+open+'" '+(q?'disabled':'')+'>'+icon(key,20)+t(de,en)+icon('down',16)+'</button>'+(open?'<div class="branch">'+found.map(id=>row(id)).join('')+'</div>':'')+'</div>';
 }
 if(!html)html='<p class="empty">'+t('Kein Treffer. Probiere „Miner“ oder „Wallet“.','No matches. Try “Miner” or “Wallet”.')+'</p>';
 const shortcut=row('setup','helper','setup');
 const quickAccess=device==='ios'&&!wide.matches;
 if(quickAccess)html=shortcut+html;
 $('list').innerHTML=html+'<div class="helpers">'+(quickAccess?'':shortcut)+row('help','helper','help')+'</div>';
 const el=document.querySelector('[data-row="'+active+'"]');
 $('reader').replaceChildren();
 if(!el){
  if(wide.matches)$('reader').innerHTML='<p class="muted empty">'+t('Wähle links einen Export oder öffne die Hilfe.','Select an export or help on the left.')+'</p>';
  return;
 }
 const panel=document.createElement('section');
 panel.id='panel';panel.className='panel';panel.setAttribute('aria-label',title(active));
 panel.innerHTML=reader(active);
 if(wide.matches)$('reader').append(panel);else el.after(panel);
 if(focus){
  const target=wide.matches?panel:el;
  target.tabIndex=wide.matches?-1:0;
  target.focus({preventScroll:true});
  if(target.getBoundingClientRect().top<(wide.matches?0:64)||(!wide.matches&&target.getBoundingClientRect().top>110))target.scrollIntoView({block:'start'});
 }
}
function setup(){
 const apple='https://support.apple.com/'+t('de-de','en-us')+'/guide/shortcuts/';
 return '<p><b>HashFarm Hub · Get Them All V0.7.5</b></p><p>'+t('Schon eingerichtet? Ersetze nur den Code in „JavaScript auf Webseite ausführen“. Schließe erst das alte Menü in Safari. Neu unter „Transaktionen“ ist die aufklappbare Auswahl „Zeitraum“.','Already set up? Replace just the code in Run JavaScript on Webpage. Close the previous Safari menu first. Open the new Date range option under Transactions.')+'</p>'+
 '<div class="options">'+copyBtn('setup',t('iPhone-Code kopieren','Copy iPhone code'))+viewBtn('setup')+'</div>'+
 steps([
  t('<b>Skripte erlauben</b><p>Suche in den iPhone-Einstellungen nach „Kurzbefehle“. Öffne „Erweitert“ und aktiviere „Ausführen von Skripten erlauben“. Prüfe fremden Code immer vor dem Ausführen.</p>','<b>Allow scripts</b><p>Search iPhone Settings for Shortcuts. Under Advanced, enable Allow Running Scripts. Always review code before running it.</p>'),
  t('<b>Neuen Kurzbefehl anlegen</b><p>Öffne die App „Kurzbefehle“. Tippe oben auf + und gib dem Kurzbefehl den Namen „HashFarm Export“.</p>','<b>Create a shortcut</b><p>Open Shortcuts, tap + and name the shortcut “HashFarm Export”.</p>'),
  t('<b>Eine Aktion hinzufügen</b><p>Suche nach „JavaScript“ und wähle „JavaScript auf Webseite ausführen“. Diese eine Aktion genügt.</p>','<b>Add one action</b><p>Search for JavaScript and select Run JavaScript on Webpage. This is the only action you need.</p>'),
  t('<b>In Safari anzeigen</b><p>Öffne die Details über ⓘ und aktiviere „Im Share-Sheet anzeigen“. Schließe die Details. Tippe oben bei „Empfangen“ auf die Eingabetypen und lass nur „Safari-Webseiten“ aktiv. Die JavaScript-Aktion muss die Kurzbefehleingabe als Webseite nutzen.</p>','<b>Show in Safari</b><p>Open Details via ⓘ and enable Show in Share Sheet. Close Details. In Receive, select Safari Web Pages as the only input type. The JavaScript action should use Shortcut Input as the webpage.</p>'),
  t('<b>Beispielcode ersetzen</b><p>Kehre kurz hierher zurück. Kopiere den gesamten Code. Wechsle zur Aktion, markiere den vollständigen Beispieltext und ersetze ihn durch den kopierten Code. Der Abschluss mit <code>completion</code> ist schon enthalten. Speichere mit „Fertig“ bzw. dem Häkchen.</p>','<b>Replace the sample</b><p>Return here and copy the full code. In the action, select all the sample text and paste over it. The code already includes <code>completion</code>. Tap Done or the checkmark to save.</p>')+
  t('<b>In Safari testen</b><p>Öffne ','<b>Test in Safari</b><p>Open ')+go+t(' in Safari und melde dich an. Tippe auf „Teilen“ und dann auf „HashFarm Export“. Bestätige die Abfrage nur für diese Website, wenn du den Code geprüft hast.</p>',' in Safari and sign in. Tap Share, then HashFarm Export. Approve only for this site after reviewing the code.</p>'),
  t('<b>Die erste CSV sichern</b><p>Tippe direkt neben „Current Miners“ auf „Laden“. Der Fortschritt und die Anzahl der Bildlinks stehen unter dem Eintrag. Tippe auf die Datei mit „current-miners“. Prüfe den Download in Safari und in der App „Dateien“.</p>','<b>Save your first CSV</b><p>Tap Load next to Current Miners. The row shows progress and the number of miners with image links. Tap the file containing “current-miners”. Check Safari downloads and the Files app.</p>')])+
 detail(t('Was macht der Code?','What does the code do?'),'<p>'+t('Diese Version öffnet ein Menü auf app.gomining.com. „Laden“ oder „Auswahl laden“ ruft die gewählten Daten über deine aktive GoMining-Sitzung ab. Das Skript verarbeitet private Kontodaten. Es sendet keine Exporte an HashFarm. Schließe den Tab nach dem Speichern.','This version opens a menu on app.gomining.com. Load or Load selection retrieves selected data using your active GoMining session. The script processes private account data. It does not send exports to HashFarm. Close the tab after saving.')+'</p>')+
 detail(t('Der Kurzbefehl fehlt beim Teilen','Shortcut missing from Share'),'<p>'+t('Öffne die angemeldete Website direkt in Safari. Prüfe Schritt 4 und scrolle im Teilen-Menü unter die App-Symbole. Beim Start direkt aus der Kurzbefehle-App fehlt die Webseite.','Open the signed-in site directly in Safari. Check step 4 and scroll below the app icons in Share. Running from Shortcuts itself provides no webpage.')+'</p>')+
 '<div class="bottom"><a target="_blank" rel="noopener" href="'+apple+'apdb71a01d93/ios">'+t('Apple-Handbuch','Apple user guide')+icon('out',15)+'</a>'+jump('miners')+'</div>';
}
function ios(k){
 if(isExtra(k))return '<div class="limit">'+t('Dieses separate Skript benötigt die Browserkonsole am Computer. Es gehört nicht zum iPhone-Menü.','This separate script requires a desktop browser console. It is outside the iPhone menu.')+'</div><button class="action" data-pc>'+t('PC-Anleitung öffnen','Show desktop guide')+icon('arrow')+'</button>';
 return jump('setup',t('Kurzbefehl einrichten','Set up shortcut'))+
 steps([
  go+t(' in Safari öffnen und anmelden.',' — open in Safari and sign in.'),
  t('Auf <b>Teilen</b> tippen und <b>HashFarm Export</b> wählen.','Tap <b>Share</b> and choose <b>HashFarm Export</b>.'),
  k==='miners'?t('Tippe auf <b>Laden</b> neben <b>Current Miners</b> für den Bestand mit Bildlinks. Für alle vier Dateien wähle <b>Portfolio</b> und <b>Auswahl laden</b>.','Tap <b>Load</b> next to <b>Current Miners</b> for the inventory with image links. For all four files choose <b>Portfolio</b> then <b>Load selection</b>.'):
  k==='transactions'?t('Öffne unter <b>Transaktionen</b> den <b>Zeitraum</b>. Wähle eine Vorgabe oder stelle unter <b>Benutzerdefiniert</b> beide Daten ein. Tippe auf <b>Laden</b>. Start- und Endtag zählen in UTC mit.','Open <b>Date range</b> under <b>Transactions</b>. Choose a preset or set both dates under <b>Custom</b>. Tap <b>Load</b>. Both dates are included in UTC.'):
  k==='all'?t('Tippe auf <b>Alle wählen</b>. Unter <b>Transaktionen → Zeitraum</b> kannst du nur die Buchungen eingrenzen. Tippe auf <b>Auswahl laden</b>.','Tap <b>Select all</b>. Use <b>Transactions → Date range</b> to limit wallet transactions only. Tap <b>Load selection</b>.'):
  t('Neben „'+title(k)+'“ direkt auf <b>Laden</b> tippen. Safari offen lassen.','Tap <b>Load</b> next to “'+title(k)+'”. Keep Safari open.'),
  t('Auf die gewünschten Dateien tippen und den Download bestätigen. Du findest sie in der App <b>Dateien</b> im Safari-Downloadordner.','Tap each file you want and confirm the download. Look in Safari’s downloads folder in <b>Files</b>.')]);
}
function pc(k){
 const single=sources[k]&&k!=='all';
 const code={miners:'exportAllMiners()',transactions:'exportAll()',offers:'await exportMarketplaceRangeJsonCsv(0, 100)',all:'await getthemall()'}[k]||"await getthemall({ modules: ['"+k+"'] })";
 const options={
  miners:[['Alle vier Dateien','All four files',code],['Nur Bestand','Current miners only','exportCurrentMiners()'],['Nur Historie','History only','exportMinerHistory()'],['Nur Käufe','Purchases only','exportPurchases()'],['Nur Upgrades','Upgrades only','exportUpgrades()'],['Nur Verkäufe','Sales only','exportSales()'],['Testlauf','Test run','testAllExports()']],
  transactions:[['Alle Buchungen','All transactions',code],['Testlauf','Test run','testExport()'],['Zeitraum in UTC','Date range in UTC','range']],
  all:[['Alle acht Module','All eight modules',code],['Test mit Wallet-Guthaben','Test with balances',"await getthemall({ modules: ['balances'] })"],['Nur Portfolio und Erträge','Portfolio and income only',"await getthemall({ modules: ['miners', 'income', 'wars'] })"]],
  offers:[['Erste 100 Angebote','First 100 listings',code],['Nur Anzahl prüfen','Count only','await exportMarketplaceCount()']]
 }[k];
 let run=options?'<label>'+t('Umfang','Scope')+'<select id="scope">'+options.map(([d,e,c])=>'<option value="'+esc(c)+'">'+t(d,e)+'</option>').join('')+'</select></label>':'';
 run+='<div id="run">'+command(code)+'</div>';
 let html=steps([
  t('Melde dich in einem neuen Tab bei ','Sign in to ')+go+t(' an. Öffne dort die Konsole in Chrome oder Edge mit <b>Strg + Umschalt + J</b>, am Mac mit <b>⌘ + ⌥ + J</b>.',' in a new tab. In Chrome or Edge, open the console there with <b>Ctrl + Shift + J</b> or <b>⌘ + ⌥ + J</b> on Mac.'),
  t('Prüfe das Skript. Kopiere es und füge es nur in die GoMining-Konsole ein. Drücke die Eingabetaste.','Review the script. Copy and paste it only into the GoMining console. Press Enter.')+
  '<div class="options">'+copyBtn(k,t('Skript kopieren','Copy script'))+viewBtn(k)+'</div>',
  k==='matrix'?t('Das Skript startet sofort. Gib den aktuellen USD-Preis für <b>1 TH bei 12 W/TH</b> ohne Währungszeichen ein. Bestätige und prüfe den Download von <code>priceMatrix.js</code>.','The script starts immediately. Enter the current USD price for <b>1 TH at 12 W/TH</b> without the currency symbol. Confirm, then check for <code>priceMatrix.js</code>.'):
  t('Führe jetzt den Startbefehl in derselben Konsole aus.','Run the start command in that same console.')+run,
  ...(k==='matrix'?[]:[t('Lass den Tab offen. Bestätige bei Bedarf mehrere Downloads für GoMining und prüfe den Downloadordner.','Keep the tab open. If prompted, allow multiple downloads for GoMining and check your downloads folder.')])
 ]);
 if(!single)html+=detail(t('Fortschritt, Pause und Downloads','Progress, pause and downloads'),[['Status prüfen','Check progress','gmExport.status()'],['Pausieren','Pause','gmExport.pause()'],['Fortsetzen','Resume','gmExport.resume()'],['Stoppen','Stop','gmExport.stop()'],['Fertige Dateien erneut laden','Download finished files again','await gmExport.downloadAll()']].map(([d,e,c])=>t(d,e)+command(c)).join(''));
 if(k==='offers')html+=detail(t('Export abbrechen','Cancel export'),command('stopMarketplaceExport = true'));
 if(article[k])html+='<a class="link" href="'+(lang==='en'?'en-':'')+article[k]+'">'+t('Ausführliche Konsolenanleitung','Full console guide')+icon('arrow',16)+'</a>';
 return html;
}
function fileList(k){
 const list=files[k];
 const label=list.filter(f=>f[2].endsWith('.csv')).length;
 const count=label?label+' CSV'+(list.length>label?' + 1 JSON':''):'1 JS';
 return '<h3>'+t('Mögliche Dateien','Available files')+' · '+count+'</h3><p>'+t('Tippe auf eine Datei für die wichtigsten Spalten.','Select a file to explore key columns.')+'</p>'+
 list.map(([de,en,path,fields,d,e])=>detail(t(de,en)+'<code>'+path.replace('@','YYYY-MM-DD')+'</code>','<p>'+t(d,e)+'</p><p>'+fields+'</p>')).join('')+
 (k==='matrix'?'':'<p>'+t('YYYY-MM-DD steht für das Exportdatum. Leere Bereiche können entfallen.','YYYY-MM-DD represents the export date. Empty categories may be skipped.')+'</p>');
}
function help(k){
 const faq=[
  ['Welchen Export brauche ich?','Which export do I need?',t('Für den Farmwert genügt „Current Miners“ im iPhone-Menü. Für tägliche BTC-Einnahmen wähle „Mining-Erträge“. Für Buchungen und persönliche GMT-Rewards wähle „Transaktionen“.','Choose My miners for your farm value, Mining income for daily BTC, or Transactions for wallet entries and personal GMT rewards.')+jump('all')],
  ['Wie lege ich den Kurzbefehl an?','How do I create the shortcut?',t('Ein einziger Kurzbefehl genügt für alle acht Module.','One shortcut covers all eight modules.')+jump('setup')],
  ['Wie sichere ich mehrere Dateien?','How do I save multiple files?',t('Tippe auf „Auswahl teilen / sichern“ und dann auf „In Dateien sichern“.','Tap “Share / save selection” and then Save to Files.')],
  ['Warum fehlt eine Datei?','Why is a file missing?',t('Prüfe, ob es passende Einträge gibt. Öffne die Downloadliste im Browser. Am iPhone jede Datei einzeln antippen. Am PC bei gesperrten Downloads nur für GoMining mehrere Dateien erlauben.','Check for matching records and open the browser downloads list. On iPhone tap each file. On desktop check multiple download permissions for GoMining.')],
  ['Anmeldung abgelaufen oder Export pausiert?','Session expired or export paused?',t('Prüfe im selben Tab, ob GoMining noch angemeldet ist. Sichere fertige Dateien, bevor du den Tab neu lädst. Nach einer neuen Anmeldung den Kurzbefehl oder das Skript erneut starten.','Check whether you are signed in on the same tab. Save ready files before reloading. After signing in again, restart the shortcut or script.')],
  ['Was tun bei einem Kopierfehler?','What if copying fails?',t('Öffne „Code ansehen“, markiere den ganzen Text und kopiere ihn manuell. Ersetze in Kurzbefehle den gesamten Beispielcode. Am PC gehört der Startbefehl in dieselbe Konsole wie das Skript.','Open View code, select everything and copy manually. Replace all sample code in Shortcuts. On desktop run the command in the same console as the script.')],
  ['Die CSV zeigt nur eine Spalte','My CSV has only one column',t('Importiere die CSV als UTF-8 mit Semikolon als Trennzeichen. Für das HashFarm-Portfolio die ursprünglichen CSV-Dateien direkt auswählen.','Import the CSV as UTF-8 with a semicolon delimiter. For the HashFarm portfolio choose the original CSV files directly.')],
  ['Welche Daten bleiben privat?','How should I protect my data?',t('Das Exportmenü nutzt deine angemeldete Sitzung. Prüfe den Code und die Domain. Teile niemals Anmeldedaten, Sitzungsschlüssel oder rohe Kontodateien. Das Portfolio verarbeitet die ausgewählten CSVs im Browser.','The export menu uses your signed-in session. Check the code and domain. Never share credentials, session keys or raw account files. The portfolio processes selected CSVs in your browser.')]
 ];
 if(k==='wars')faq.unshift(['Miner Wars wird nicht erkannt','Miner Wars is not recognised',t('Wähle die unveränderte CSV mit „Wars Woche Ende“ und „Total Reward (BTC)“. Die Wallet-Datei enthält andere Buchungen. Prüfe im Portfolio unter Daten, ob Miner Wars erkannt wurde.','Choose the original CSV containing “Wars Woche Ende” and “Total Reward (BTC)”. The wallet file covers different entries. Check the portfolio data tab for the Miner Wars import.')]);
 if(isExtra(k))faq.unshift(['Wo ist der Eintrag am iPhone?','Where is this on iPhone?',t('Marktplatz und Preismatrix sind separate Konsolenskripte. Wähle oben „PC & Mac“.','Marketplace and price matrix are separate console scripts. Select PC & Mac above.')]);
 return faq.map(([d,e,b])=>detail(t(d,e),b)).join('');
}
function reader(k){
 const cap='<div class="cap">'+icon(files[k]?'book':k,21)+'<h2>'+title(k)+'</h2></div>';
 if(!files[k])return cap+'<div class="content">'+(k==='help'?help(k):setup())+'</div>';
 const nav='<div class="tabs">'+tabs.map((key,i)=>'<button data-tab="'+key+'" aria-pressed="'+(tab===key)+'">'+t(['Anleitung','Dateien','Hilfe'][i],['Guide','Files','Help'][i])+'</button>').join('')+'</div>';
 let body=tab==='help'?help(k):tab==='files'?fileList(k):'<p>'+t(names[k][2],names[k][3])+'</p>'+(device==='pc'?pc(k):ios(k));
 if(tab==='guide')body+='<button class="link" data-tab="files">'+t('Dateien & Spalten','Files & columns')+' ('+files[k].length+') '+icon('arrow',16)+'</button>';
 body+='<div class="bottom">'+(isExtra(k)?'':'<a href="/'+lang+'/gomining-portfolio/#import" target="_blank" rel="noopener">'+t('CSV im Portfolio öffnen','Import CSV in portfolio')+icon('out',16)+'</a>')+'<button class="link" data-share>'+t('Link kopieren','Copy link')+'</button></div>';
 return cap+nav+'<div class="content">'+body+'</div>';
}
let toastId;
function toast(message){
 clearTimeout(toastId);$('notice').textContent=message;
 toastId=setTimeout(()=>$('notice').textContent='',3500);
}
function showCode(str,manual=false){
 const dialog=$('source'),input=dialog.querySelector('textarea');
 $('sourceTitle').textContent=t('Quelltext / Kopiervorlage','Source / Copy');
 $('close').ariaLabel=t('Schließen','Close');
 $('copySource').textContent=t('Alles kopieren','Copy all');
 input.value=str;
 input.setAttribute('aria-label',$('sourceTitle').textContent);
 $('copyNote').textContent=manual?t('Bitte den markierten Text manuell kopieren.','Please copy the selected text manually.'):'';
 if(!dialog.open)dialog.showModal();
 if(manual){input.focus();input.select();input.setSelectionRange(0,input.value.length)}
}
async function copy(str){
 try{
  await navigator.clipboard.writeText(str);
  if($('source').open)$('source').close();
  toast(t('Kopiert','Copied'));
 }catch{showCode(str,true)}
}
const cache=new Map();
async function source(key){
 const path=script(key);
 const text=async url=>{
  if(cache.has(url))return cache.get(url);
  const r=await fetch(url,{redirect:'error',cache:'no-cache'});
  if(!r.ok)throw Error('load');
  const body=await r.text();
  if(!body.trim()||/^\s*</.test(body))throw Error('unexpected content');
  cache.set(url,body);return body;
 };
 if(key!=='setup')return text(path);
 const mobile=await text('iphone.txt');
 if(!mobile.includes('GET THEM ALL · V0.7.5')||!mobile.includes('HF_LANGUAGE')||!mobile.includes('Small Image URL'))throw Error('version');
 return mobile.replace('HF_LANGUAGE',lang);
}
function loadSources(){
 const key=active==='setup'?'setup':files[active]&&device==='pc'?active:null;
 if(key)source(key).catch(()=>{});
}
function range(){
 const a=$('from').value,b=$('to').value;
 const ok=/^\d{4}-\d{2}-\d{2}$/.test(a)&&/^\d{4}-\d{2}-\d{2}$/.test(b)&&a<=b;
 $('rangeCmd').innerHTML=ok?command("exportFromTo('"+a+"', '"+b+"')"):t('Wähle ein gültiges Start- und Enddatum.','Choose valid start and end dates.');
}
function goTo(id){
 if(search){search='';render()}
 if(id==='setup'){device='ios';save('device',device);render()}
 change(id);
 loadSources();
}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='lang'){
  lang=el.value;save('lang',lang);
  location.assign(document.querySelector('link[hreflang="'+lang+'"]').href+location.hash);
 }else if(el.id==='scope'){
  if(el.value!=='range')$('run').innerHTML=command(el.value);
  else{
   $('run').innerHTML='<label>'+t('Von','From')+'<input type="date" id="from"></label><label>'+t('Bis','To')+'<input type="date" id="to"></label><div id="rangeCmd" aria-live="polite"></div>';
   range();
  }
 }else if(['from','to'].includes(el.id))range();
});
document.addEventListener('input',e=>{
 if(e.target.id!=='find')return;
 search=e.target.value;
 if(search&&active){active='';tab='guide';history.replaceState(null,'',location.pathname+location.search)}
 renderTree();
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.device){
  if(device===d.device)return;
  device=d.device;save('device',device);
  if(active==='setup'&&device==='pc')change('all','guide',true);
  else if(tab!=='guide')change(active,'guide',true);
  render();loadSources();
  if(active&&!wide.matches)document.querySelector('[data-row="'+active+'"]')?.scrollIntoView({block:'start'});
  document.querySelector('[data-device="'+device+'"]').focus({preventScroll:true});
  return;
 }
 if(d.group){
  const collapsing=expanded.has(d.group);
  if(collapsing)expanded.delete(d.group);else expanded.add(d.group);
  if(collapsing&&folderOf(active)===d.group)change('', 'guide',true);
  else renderTree();
  document.querySelector('[data-group="'+d.group+'"]').focus({preventScroll:true});
 }else if(d.row||d.open){
  const k=d.row||d.open;
  if(d.row===active){change('');document.querySelector('[data-row="'+k+'"]').focus({preventScroll:true})}
  else goTo(k);
 }else if(d.tab){
  change(active,d.tab,true);
  document.querySelector('.tabs [aria-pressed=true]').focus({preventScroll:true});
 }else if('pc' in d){
  device='pc';save('device',device);render();renderTree(true);loadSources();
 }else if('copy' in d)copy(b.previousElementSibling.textContent);
 else if('share' in d){
  const u=new URL(location.href);u.hash=active+(tab==='guide'?'':'/'+tab);u.search='';
  copy(u.href);
 }else if(d.source||d.view){
  b.disabled=true;
  try{
   const code=await source(d.source||d.view);
   if(d.view)showCode(code);else await copy(code);
  }catch{toast(t('Code konnte nicht geladen werden. Verbindung prüfen und erneut versuchen.','Unable to load code. Check your connection and retry.'))}
  finally{b.disabled=false}
 }else if(b.id==='close')$('source').close();
 else if(b.id==='copySource')copy($('source').querySelector('textarea').value);
});
function init(){
 search='';selectRoute();
 if(active==='setup')device='ios';
 render();loadSources();
 if(active&&location.hash&&!wide.matches)document.querySelector('[data-row="'+active+'"]')?.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',init);
wide.addEventListener('change',()=>{if(!active&&wide.matches)active='all';render();loadSources()});
init();
