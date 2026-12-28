export function checker(t) {
  const yesNo = {yes:t('Ja','Yes','yes'), no:t('Nein','No','no')}
  const unknown = t('Weiß ich nicht','Not sure','unsure')
  function question(name, label, options) {
    return `<label hidden>${label}<select name="${name}" disabled>
      <option value="">${t('Bitte wählen','Choose an answer','choose')}</option>
      ${Object.entries(options).map(([v,s])=>`<option value="${v}">${s}</option>`).join('')}
    </select></label>`
  }
  const messages = {
    possible:t('Voraussichtlich möglich','Likely eligible','possible'),
    check:t('Bitte prüfen','Check eligibility','verify'),
    ai:t('Kein TH-Bonus für AI-Miner','No TH bonus on AI miners','ai'),
    aiInfo:t('Bei AI-Minern entfällt der Leistungsbonus. Platinum+ kannst du unabhängig davon nutzen.','AI miners do not receive the power bonus. Platinum+ is available separately.','aiInfo'),
    after:t('Der Erstkauf ist abgeschlossen. Den Gratismonat kannst du unabhängig davon nutzen.','Your first purchase is complete. The free month is a separate benefit.','after'),
    closed:t('Kein Erstkaufbonus mehr','First purchase bonus unavailable','closed'),
    expired:t('Frist abgelaufen','Window closed','expired'),
    used:t('Bereits aktiviert','Already activated','used'),
    register:t('Um frühere Cookies auszuschließen, kannst du den Link oben in einem neuen privaten Fenster (Inkognito) öffnen und dich dort registrieren.','To avoid using existing cookies, open the link above in a new private (incognito) window and sign up there.','incognito'),
    enter:t('Dein TH-Bonus gilt für den ersten berechtigten BTC-Miner.','The TH bonus applies to your first eligible BTC miner.','extra'),
    verify:t('Die 30-Tage-Frist und frühere Aktionen können beeinflussen, ob GoMining deinen Code akzeptiert.','The 30-day limit and previous promotions may affect whether GoMining accepts your code.','deadline'),
    checkout:t('Für 5 % mehr Leistung tippe beim ersten Miner-Kauf auf „Enter promo code“. Gib ICjK3 ein, tippe auf „Apply“ und achte vor dem Bezahlen auf „Verified“.','For 5% extra power on your first miner, tap “Enter promo code”, enter ICjK3 and tap “Apply”. Look for “Verified” before paying.','checkout'),
    activate:t("Für Platinum+ öffne „Your account“ → „Referred by“ → „Your friend's code“. Wenn das Feld leer ist, trage ICjK3 ein und speichere den Code, um deinen Gratismonat zu aktivieren.","For Platinum+, go to “Your account” → “Referred by” → “Your friend's code”. If the field is empty, enter ICjK3 and save it to activate your free month.",'activate'),
    done:t('Dein Gratismonat wurde bereits aktiviert. Prüfe die Laufzeit im Profil.','You already activated the free month. Check the subscription dates in your profile.','used'),
    late:t('Die 30-Tage-Frist für die Aktivierung ist vorbei. Bereits aktivierte Vorteile bleiben davon unberührt.','The 30-day window for activating the offer has closed. Existing benefits are unaffected.','expired')
  }
  return `<section id="bonus-check"><details>
    <summary>${t('Welche Boni kann ich noch nutzen?','Which bonuses can I still claim?','check')}</summary>
    <small>${t('Der Check läuft lokal ohne Kontozugriff. GoMining entscheidet über die Berechtigung.','This check runs locally without account access. GoMining determines eligibility.','local')}</small>
    <form hidden autocomplete="off">
      ${question('age',t('Wann hast du dich registriert?','When did you register?','age'),{
        new:t('Noch nicht registriert','Not registered yet','new'),recent:t('Innerhalb der letzten 30 Tage','Within the last 30 days','recent'),
        expired:t('Vor mehr als 30 Tagen','More than 30 days ago','old'),unknown})}
      ${question('purchase',t('Schon einen Miner oder etwas anderes bei GoMining gekauft?','Already bought a miner or made another GoMining purchase?','bought'),yesNo)}
      ${question('miner',t('Welchen Miner möchtest du kaufen?','Which miner are you buying?','miner'),{btc:t('BTC-Miner','BTC miner','btc'),ai:t('AI-Miner','AI miner','aiMiner')})}
      ${question('used',t('Platinum+-Gratismonat schon aktiviert?','Already activated your free Platinum+ month?','activated'),{...yesNo,unknown})}
      <div role="status" aria-atomic="true" hidden>
        <div>${t('+5 % BTC-Mining-Leistung','+5% BTC mining power','power')} <strong data-answer></strong></div>
        <div>${t('1 Monat Platinum+','1 month Platinum+','month')} <strong data-answer></strong></div>
        <p data-answer></p>
        <p data-step="vip" hidden></p>
        <p data-step="power" hidden></p>
      </div>
      <button type="reset">${t('Zurücksetzen','Reset','reset')}</button>
      ${Object.entries(messages).map(([key,msg])=>`<template data-key="${key}">${msg}</template>`).join('')}
    </form>
    <small>${t('Die 5 % gelten nur beim berechtigten Erstkauf. Den Gratismonat kannst du auch nach dem Kauf nutzen. Aktiviere ihn innerhalb von 30 Tagen nach Registrierung und prüfe vorher die Verlängerungskosten.','The 5% applies only to an eligible first purchase. You can still claim the free month after buying. Review renewal costs and activate within 30 days of registration.','rules')}</small>
    <a class="more" target="_blank" rel="noopener noreferrer" href="https://app.gomining.com/">${t('GoMining öffnen → Profil','Open GoMining → Profile','open')} ↗</a>
  </details></section>`
}
