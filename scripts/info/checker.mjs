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
    register:t('Registriere dich über den Link oben. Prüfe vor dem ersten Kauf die Zuordnung im Profil und den TH-Bonus im Checkout.','Register using the link above. Before buying, check the referral in your profile and the power bonus at checkout.'),
    enter:t('Trage ICjK3 vor dem ersten Kauf im GoMining-Profil ein. Prüfe den TH-Bonus vor der Zahlung.','Enter ICjK3 in your GoMining profile before buying. Check the power bonus before payment.'),
    verify:t('Prüfe Frist und Zuordnung im GoMining-Profil vor dem Kauf. Eine Werbeaktion oder eine frühere Empfehlung kann einen neuen Code ausschließen.','Check timing and referral status in your GoMining profile before buying. A campaign or previous referral may prevent linking a new code.'),
    linked:t('Deine bestehende Empfehlung gilt. Prüfe den TH-Bonus vor dem Bezahlen. Du brauchst keinen weiteren Code.','Keep your existing referral. Check the power bonus before paying. No additional code is needed.'),
    profile:t('Öffne dein GoMining-Profil und prüfe, ob du den Platinum+-Gratismonat noch aktivieren kannst. Nach dem Kauf lässt sich keine neue Empfehlung zuordnen.','Open your GoMining profile to see if you can still activate your free month of Platinum+. You cannot link a new referral after purchase.'),
    done:t('Dein Gratismonat wurde bereits aktiviert. Prüfe die Laufzeit im Profil.','You already activated the free month. Check the subscription dates in your profile.'),
    late:t('Die 30-Tage-Frist für eine neue Zuordnung und die Aktivierung ist vorbei. Bereits aktivierte Vorteile bleiben davon unberührt.','The 30-day window for linking a referral and activating the offer has closed. Existing benefits are unaffected.')
  }
  return `<section id="bonus-check"><details>
    <summary>${t('Welche Boni kann ich noch nutzen?','Which bonuses can I still claim?')}</summary>
    <small>${t('Nur für BTC-Miner. Der Check läuft lokal ohne Kontozugriff. GoMining entscheidet über die Berechtigung.','For BTC miners. This check runs locally without account access. GoMining determines eligibility.')}</small>
    <form hidden autocomplete="off">
      ${question('age',t('Wann hast du dich registriert?','When did you register?'),{
        new:t('Noch nicht registriert','Not registered yet'),recent:t('Innerhalb der letzten 30 Tage','Within the last 30 days'),
        expired:t('Vor mehr als 30 Tagen','More than 30 days ago'),unknown})}
      ${question('purchase',t('Schon einen Miner oder etwas anderes bei GoMining gekauft?','Already bought a miner or made another GoMining purchase?'),yesNo)}
      ${question('referral',t('Ist im Profil schon eine Empfehlung hinterlegt?','Is a referral already linked in your profile?'),{linked:yesNo.yes,none:yesNo.no,unknown})}
      ${question('ad',t('Über eine Anzeige oder Aktion registriert?','Registered via an ad or campaign?'),{...yesNo,unknown})}
      ${question('used',t('Platinum+-Gratismonat schon aktiviert?','Already activated your free Platinum+ month?'),{...yesNo,unknown})}
      <div role="status" aria-atomic="true" hidden>
        <div>${t('+5 % BTC-Mining-Leistung','+5% BTC mining power')} <strong data-answer></strong></div>
        <div>${t('1 Monat Platinum+','1 month Platinum+')} <strong data-answer></strong></div>
        <p data-answer></p>
      </div>
      <button type="reset">${t('Zurücksetzen','Reset')}</button>
      ${Object.entries(messages).map(([key,msg])=>`<template data-key="${key}">${msg}</template>`).join('')}
    </form>
    <small>${t('Die 5 % gelten nur beim berechtigten Erstkauf. Danach kannst du im Profil prüfen, ob der Gratismonat noch verfügbar ist. Aktiviere ihn innerhalb von 30 Tagen nach Registrierung und prüfe vorher die Verlängerungskosten.','The 5% applies only to an eligible first purchase. After buying, check your profile for the free month. Review renewal costs and activate within 30 days of registration.')}</small>
    <a class="more" target="_blank" rel="noopener noreferrer" href="https://app.gomining.com/">${t('GoMining öffnen → Profil','Open GoMining → Profile')} ↗</a>
  </details></section>`
}
