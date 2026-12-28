// Reviewed manually. Do not advance this date on unrelated builds.
const reviewed = '2026-12-28'
const profile = "Your account → Referred by → Your friend's code"
const faq = [
  ["Was ist ein GoMining-Promo-Code?",
   "Ein Promo-Code schaltet einen Vorteil bei GoMining frei. Mit dem HashFarm-Code ICjK3 kannst du als berechtigter Neukunde 5 % zusätzliche Leistung für deinen ersten BTC-Miner und einen Gratismonat VIP Platinum+ erhalten.",
   "What is a GoMining promo code?",
   "A promo code unlocks an offer on GoMining. Eligible new users can use HashFarm’s ICjK3 for 5% extra power on their first BTC miner and a free month of VIP Platinum+."],
  ["Mit welchem Code bekomme ich 5 % zusätzliche TH?",
   "Gib ICjK3 beim ersten berechtigten BTC-Miner-Kauf ein. Du erhältst bis zu 25 TH zusätzlich, ohne Aufpreis.",
   "Which GoMining promo code gives me 5% extra TH?",
   "Enter ICjK3 on your first eligible BTC miner purchase for 5% more power, capped at 25 extra TH at no additional cost."],
  ["Wie bekomme ich einen Monat VIP Platinum+ gratis?",
   `Öffne ${profile}. Trage ICjK3 ein und speichere den Code innerhalb von 30 Tagen nach der Registrierung. Prüfe vorher die Verlängerungskosten.`,
   "How do I get one month of VIP Platinum+ for free?",
   `Open ${profile}. Enter ICjK3 and save the code within 30 days of signing up. Check the renewal cost first.`],
  ["Wo gebe ich den GoMining-Promo-Code ein?",
   "Für zusätzliche TH wählst du beim ersten Kauf „Enter promo code“, gibst ICjK3 ein und tippst auf „Apply“. Für Platinum+ speicherst du ICjK3 im Profil unter „Your friend's code“.",
   "Where do I enter my GoMining promo code?",
   "For extra TH, select “Enter promo code” at first checkout, enter ICjK3 and tap “Apply”. For Platinum+, save ICjK3 in “Your friend's code” in your profile."],
  ["Kann ich den Code nach der Registrierung eingeben?",
   "Ja. Innerhalb der ersten 30 Tage kannst du ICjK3 eingeben. Für die zusätzlichen TH gilt das spätestens beim ersten berechtigten Miner-Kauf.",
   "Can I enter the code after registration?",
   "Yes. You can enter ICjK3 within 30 days of registering. For extra TH, apply it no later than checkout for your first eligible miner."],
  ["Kann ich Platinum+ nach meinem ersten Miner-Kauf aktivieren?",
   `Ja, auch wenn du ohne Code gekauft hast. Nach unserer Erfahrung kannst du ICjK3 innerhalb der ersten 30 Tage nach Registrierung noch unter ${profile} speichern. Die zusätzlichen TH bekommst du nicht rückwirkend.`,
   "Can I activate Platinum+ after buying my first miner?",
   `Yes, even if you bought without a code. In our experience, you can still save ICjK3 under ${profile} within 30 days of registration. Extra TH cannot be applied retroactively.`],
  ["Brauche ich für den Promo-Code einen Einladungslink?",
   "Nein. Du kannst dich direkt bei GoMining registrieren. Nutze anschließend ICjK3 beim ersten Miner-Kauf, für Platinum+ im Profil oder für beides.",
   "Do I need a referral link to use a promo code?",
   "No. You can sign up directly with GoMining, then use ICjK3 at first checkout, in your profile for Platinum+, or both."],
  ["Kann ich mehrere Promo-Codes kombinieren?",
   "Pro Kauf gilt nur ein Angebot. Wählst du ein anderes, ersetzt es das erste. Den Platinum+-Gratismonat kannst du unabhängig vom Kaufbonus im Profil aktivieren.",
   "Can I combine multiple promo codes?",
   "Only one offer applies per purchase. Selecting another replaces the first. You can activate the free month of Platinum+ separately in your profile."],
  ["Senkt der Code den Kaufpreis?",
   "Nein. Bei einem Kauf von 100 TH zahlst du mit ICjK3 den regulären Preis für 100 TH und erhältst mit dem Bonus insgesamt 105 TH.",
   "Does the code reduce the purchase price?",
   "No. When you buy 100 TH with ICjK3, you pay the usual price for 100 TH and receive 105 TH in total with the bonus."],
  ["Warum funktioniert mein GoMining-Promo-Code nicht?",
   "Prüfe die Schreibweise und die 30-Tage-Frist. Beim Kauf können ein früherer Kauf, ein AI-Miner oder eine andere Aktion den Bonus ausschließen. Beachte den Hinweis unter dem Eingabefeld. Bei Platinum+ prüfe, ob du den Gratismonat schon aktiviert hast.",
   "Why isn’t my GoMining promo code working?",
   "Check the spelling and the 30-day window. A previous purchase, an AI miner or another promotion can rule out the power bonus. Read the message below the code field. For Platinum+, check whether you already activated the free month."],
  ["Gilt der Promo-Code auch für AI-Miner?",
   "Für AI-Miner gibt es mit ICjK3 nach unserer Erfahrung keine zusätzliche Rechenleistung. Den Platinum+-Monat kannst du trotzdem im Profil aktivieren. Je nach VIP-Stufe profitierst du von niedrigeren Wartungskosten für BTC-Miner und einer höheren APR bei berechtigten Simple-Earn-Angeboten.",
   "Does the promo code work for AI miners?",
   "In our experience, ICjK3 gives no extra computing power on AI miners. You can still activate Platinum+ in your profile. Depending on your VIP tier, benefits include lower BTC miner maintenance costs and a higher APR on eligible Simple Earn offers."],
  ["Wie viele zusätzliche TH kann ich erhalten?",
   "Du bekommst 5 % der gekauften Leistung, höchstens 25 TH. Ab 500 TH ist diese Grenze erreicht. Gib deine gewünschte Leistung oben im Bonusrechner ein.",
   "How much extra mining power can I get?",
   "You get 5% of the power purchased, up to 25 TH. You reach the cap at 500 TH. Enter your planned purchase in the bonus calculator above."],
  ["Wann erhalte ich die zusätzlichen TH?",
   "„Verified“ bestätigt, dass GoMining den Code akzeptiert hat. Die zusätzlichen TH werden deinem Miner nach Abschluss des Kaufs gutgeschrieben.",
   "When do I receive the extra TH?",
   "“Verified” confirms that GoMining accepted the code. The extra TH are added to your miner after the purchase is complete."],
  ["Welcher GoMining-Promo-Code ist der beste?",
   "Alle regulären GoMining-Empfehlungscodes bieten dieselben Vorteile. Mit ICjK3 erhältst du bei erfüllten Voraussetzungen 5 % zusätzliche TH und einen Monat Platinum+ gratis. Gleichzeitig unterstützt du den Betrieb von HashFarm.",
   "Which GoMining promo code is best?",
   "All standard GoMining referral codes offer the same benefits. Eligible users get 5% extra TH and a free month of Platinum+ with ICjK3 while supporting HashFarm."],
  ["Kostet die Nutzung von ICjK3 etwas?",
   "Nein. Die Nutzung des Codes ist kostenlos. HashFarm kann dafür eine Vergütung erhalten. Prüfe vor der Aktivierung von Platinum+ die Konditionen für eine Verlängerung.",
   "Does it cost anything to use ICjK3?",
   "No. Using the code is free. HashFarm may receive a referral reward. Check the renewal terms before activating Platinum+."],
  ["Muss ich den Code zweimal eingeben?",
   "Für beide Vorteile verwendest du ICjK3 an zwei Stellen. Beim ersten BTC-Miner-Kauf gibst du ihn unter „Enter promo code“ ein. Für den kostenlosen Platinum+-Monat speicherst du ihn unter „Your friend's code“ im Profil. Du kannst jeden Vorteil einzeln nutzen.",
   "Do I need to enter the code twice?",
   "For both benefits, use ICjK3 in two places. Enter it under “Enter promo code” at your first BTC miner checkout and save it under “Your friend's code” in your profile for the free Platinum+ month. You can claim either benefit independently."]
]

export function promoInfo(lang, t, origin, locale) {
  const offset = lang === 'de' ? 0 : 2
  const questions = locale?.questions ?? faq.map(row => row.slice(offset,offset+2))
  const schema = {
    '@type':['WebPage','FAQPage'], dateModified:reviewed, lastReviewed:reviewed,
    publisher:{'@type':'Organization',name:'HashFarm',url:origin+'/'},
    mainEntity:questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))
  }
  const summary = `<p class="promo-summary">${t(
    'Mit dem GoMining-Promo-Code <strong>ICjK3</strong> von HashFarm kannst du beim ersten BTC-Miner-Kauf 5 % zusätzliche Leistung (bis zu 25 TH) erhalten. Den kostenlosen Monat VIP Platinum+ aktivierst du separat im Profil. Für beide Vorteile hast du ab Registrierung 30 Tage Zeit.',
    'Eligible new users can enter HashFarm’s GoMining promo code <strong>ICjK3</strong> at first BTC miner checkout for 5% extra power (up to 25 TH). Activate your free month of VIP Platinum+ separately in your profile. Both offers have a 30-day window from registration.','summary')}</p>`
  const fmt = new Intl.NumberFormat(lang,{maximumFractionDigits:2})
  const examples = `<details id="bonus-examples"><summary>${t('7 Rechenbeispiele','7 bonus examples','examples')}</summary>
    <table aria-labelledby="example-caption"><caption id="example-caption">${t('Leistung in TH','Power in TH','powerUnit')}</caption>
    <thead><tr><th scope="col">${t('Kauf','Purchase','buy')}</th><th scope="col">${locale?.values.reward??'Bonus'}</th><th scope="col">${t('Gesamt','Total','total')}</th></tr></thead>
    <tbody>${[1,10,25,50,100,500,1000].map(th=>{
      const bonus = Math.min(th/20,25)
      return `<tr><th scope="row">${fmt.format(th)}</th><td>+${fmt.format(bonus)}</td><td>${fmt.format(th+bonus)}</td></tr>`
    }).join('')}</tbody></table></details>`
  const benefits = [
    t('2,1 % Wartungsrabatt für BTC-Miner','2.1% maintenance discount on BTC miners','maintenance'),
    t('1,2× Multiplikator für Simple Earn','1.2× Simple Earn multiplier','earn'),
    t('3 % Cashback auf berechtigte GoMining-Card-Umsätze, maximal 10 TH pro Kalendermonat','3% cashback on eligible GoMining Card purchases, up to 10 TH per calendar month','cash'),
    t('12 % Vergütung für berechtigte Empfehlungen','12% referral royalty rate','royalty'),
    t('Launchpad-Zuteilung auf Stufe 6','Tier 6 Launchpad allocation','tier'),
    t('Persönlicher VIP-Manager','Personal VIP manager','manager'),
    t('Eigenen Miner-Wars-Clan gründen (gekaufter Digital Miner erforderlich)','Create a Miner Wars clan with a paid Digital Miner','clan')
  ]
  const links = [
    ['promos/referral-program',t('Empfehlungsprogramm','Referral program','program')],
    ['promos/offers',t('Angebote und Codes','Offers and codes','offers')],
    ['subscriptions/vip-subscription','VIP Platinum+']
  ]
  const details = `<section class="faq vip"><details>
    <summary>${t('Welche Vorteile bietet Platinum+?','What are the Platinum+ benefits?','vip')}</summary>
    <h3>${t('Für alle VIP-Stufen','All VIP tiers','all')}</h3>
    <ul><li>${t('15 % Rabatt auf Miner-Wars-Boosts. Bei einem Avatar-Rabatt gilt der höhere der beiden Rabatte.','15% off Miner Wars boosts. If you have an avatar discount, the higher discount applies.','boost')}</li>
    <li>${t('GoMining Card · Wechselkursaufschlag von 1 % für BTC und GOMINING, 0 % für USDT und USDC.','GoMining Card · 1% conversion markup on BTC and GOMINING, 0% on USDT and USDC.','conversion')}</li></ul>
    <h3>${t('Zusätzlich bei Bronze, Silber oder Gold','Additional benefits for Bronze, Silver or Gold','tiers')}</h3>
    <ul>${benefits.map(b=>'<li>'+b+'</li>').join('')}</ul>
    <small>${t('Deine VIP-Stufe bleibt gleich. Die Vorteile gelten während des Abos und hängen vom Land ab. Prüfe vorab die Verlängerungskosten.','Your VIP tier stays the same. Benefits apply during the subscription and vary by region. Check renewal costs before activating.','region')}</small>
    </details></section>
    <section class="faq" id="promo-faq"><h2>${t('Häufige Fragen','Frequently asked questions','faq')}</h2>
    ${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('\n    ')}
    </section>
    <section class="faq promo-sources"><h2>${t('Quellen und Transparenz','Sources and disclosure','sources')}</h2>
    ${links.map(([path,label])=>`<a class="more" href="https://docs.gomining.com/en/product/${path}" target="_blank" rel="noopener noreferrer">GoMining · ${label} ↗</a>`).join(' ')}
    <small>${t('HashFarm ist unabhängig und kann für die Nutzung von ICjK3 eine Vergütung erhalten. Inhalt geprüft am','HashFarm is independent and may earn a referral reward when you use ICjK3. Content reviewed on','notice')} <time datetime="${reviewed}">${t('28. Dezember 2026','28 December 2026','date')}</time>.</small></section>`
  return {summary,examples,details,schema}
}
