export function checker(t) {
  const yesNo = {yes:t('Ja','Yes'), no:t('Nein','No')}
  const unknown = t('Weiß ich nicht','Not sure')
  function question(name, label, options) {
    return `<label hidden>${label}<select name="${name}" disabled>
      <option value="">${t('Bitte wählen','Choose an answer')}</option>
      ${Object.entries(options).map(([v,s])=>`<option value="${v}">${s}</option>`).join('')}
    </select></label>`
  }
  const messages = {
    possible:t('Voraussichtlich möglich','Likely eligible'),
    check:t('Im Profil prüfen','Check profile'),
    closed:t('Kein Erstkaufbonus mehr','First purchase bonus unavailable'),
    expired:t('Frist abgelaufen','Window closed'),
    used:t('Bereits aktiviert','Already activated'),
    register:t('Um frühere Cookies auszuschließen, kannst du den Link oben in einem neuen privaten Fenster (Inkognito) öffnen und dich dort registrieren.','To avoid using existing cookies, open the link above in a new private (incognito) window and sign up there.'),
    enter:t('Den Promo-Code kannst du auch eingeben, wenn du dich über einen Link registriert hast.','You can enter the promo code even if you signed up through a link.'),
    verify:t('Die 30-Tage-Frist und frühere Aktionen können beeinflussen, ob GoMining deinen Code akzeptiert.','The 30-day limit and previous promotions may affect whether GoMining accepts your code.'),
    linked:t('Verwende den Code, den du bereits eingetragen hast.','Use the code you already entered.'),
    checkout:t('Für 5 % mehr Leistung tippe beim ersten Miner-Kauf auf „Enter promo code“. Gib ICjK3 ein, tippe auf „Apply“ und achte vor dem Bezahlen auf „Verified“.','For 5% extra power on your first miner, tap “Enter promo code”, enter ICjK3 and tap “Apply”. Look for “Verified” before paying.'),
    linkedCheckout:t('Für 5 % mehr Leistung tippe beim ersten Miner-Kauf auf „Enter promo code“. Gib deinen Code ein, tippe auf „Apply“ und achte vor dem Bezahlen auf „Verified“.','For 5% extra power on your first miner, tap “Enter promo code”, enter your code and tap “Apply”. Look for “Verified” before paying.'),
    activate:t("Für Platinum+ öffne „Your account“ → „Referred by“ → „Your friend's code“. Wenn das Feld leer ist, trage ICjK3 ein und speichere den Code, um deinen Gratismonat zu aktivieren.","For Platinum+, go to “Your account” → “Referred by” → “Your friend's code”. If the field is empty, enter ICjK3 and save it to activate your free month."),
    linkedActivate:t("Öffne „Your account“ → „Referred by“ → „Your friend's code“ und prüfe, ob du den Platinum+-Gratismonat aktivieren kannst.","Go to “Your account” → “Referred by” → “Your friend's code” to see if you can activate your free month of Platinum+."),
    profile:t("Öffne „Your account“ → „Referred by“ → „Your friend's code“. Prüfe, ob du den Platinum+-Gratismonat noch aktivieren kannst.","Go to “Your account” → “Referred by” → “Your friend's code” to see if you can still activate your free month of Platinum+."),
    done:t('Dein Gratismonat wurde bereits aktiviert. Prüfe die Laufzeit im Profil.','You already activated the free month. Check the subscription dates in your profile.'),
    late:t('Die 30-Tage-Frist für die Aktivierung ist vorbei. Bereits aktivierte Vorteile bleiben davon unberührt.','The 30-day window for activating the offer has closed. Existing benefits are unaffected.')
  }
  return `<section id="bonus-check"><details>
    <summary>${t('Welche Boni kann ich noch nutzen?','Which bonuses can I still claim?')}</summary>
    <small>${t('Nur für BTC-Miner. Der Check läuft lokal ohne Kontozugriff. GoMining entscheidet über die Berechtigung.','For BTC miners. This check runs locally without account access. GoMining determines eligibility.')}</small>
    <form hidden autocomplete="off">
      ${question('age',t('Wann hast du dich registriert?','When did you register?'),{
        new:t('Noch nicht registriert','Not registered yet'),recent:t('Innerhalb der letzten 30 Tage','Within the last 30 days'),
        expired:t('Vor mehr als 30 Tagen','More than 30 days ago'),unknown})}
      ${question('purchase',t('Schon einen Miner oder etwas anderes bei GoMining gekauft?','Already bought a miner or made another GoMining purchase?'),yesNo)}
      ${question('referral',t("Steht schon ein Code im Feld „Your friend's code“?","Is there already a code in “Your friend's code”?"),{linked:yesNo.yes,none:yesNo.no,unknown})}
      ${question('ad',t('Über eine Anzeige oder Aktion registriert?','Registered via an ad or campaign?'),{...yesNo,unknown})}
      ${question('used',t('Platinum+-Gratismonat schon aktiviert?','Already activated your free Platinum+ month?'),{...yesNo,unknown})}
      <div role="status" aria-atomic="true" hidden>
        <div>${t('+5 % BTC-Mining-Leistung','+5% BTC mining power')} <strong data-answer></strong></div>
        <div>${t('1 Monat Platinum+','1 month Platinum+')} <strong data-answer></strong></div>
        <p data-answer></p>
        <p data-step="vip" hidden></p>
        <p data-step="power" hidden></p>
      </div>
      <button type="reset">${t('Zurücksetzen','Reset')}</button>
      ${Object.entries(messages).map(([key,msg])=>`<template data-key="${key}">${msg}</template>`).join('')}
    </form>
    <small>${t('Die 5 % gelten nur beim berechtigten Erstkauf. Danach kannst du im Profil prüfen, ob der Gratismonat noch verfügbar ist. Aktiviere ihn innerhalb von 30 Tagen nach Registrierung und prüfe vorher die Verlängerungskosten.','The 5% applies only to an eligible first purchase. After buying, check your profile for the free month. Review renewal costs and activate within 30 days of registration.')}</small>
    <a class="more" target="_blank" rel="noopener noreferrer" href="https://app.gomining.com/">${t('GoMining öffnen → Profil','Open GoMining → Profile')} ↗</a>
  </details></section>`
}
