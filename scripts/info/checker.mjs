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
    register:t('Wenn du frühere Cookies ausschließen möchtest, öffne den Link oben in einem neuen privaten Fenster (Inkognito). Der Link wird dort eventuell nicht zugeordnet. Prüfe deshalb nach der Registrierung dein Profil.','To avoid existing cookies, open the link above in a fresh private (incognito) window. The referral link may not track there, so check your profile after signing up.'),
    enter:t('Auch wenn du dich über einen Link registriert hast, prüfe vor dem ersten Kauf die Zuordnung im Profil.','Even if you signed up through a link, check your referral in your profile before buying.'),
    verify:t('Prüfe zuerst die 30-Tage-Frist und die Zuordnung im Profil. Eine Werbeaktion oder eine frühere Empfehlung kann einen neuen Code ausschließen.','First check the 30-day window and your referral in your profile. An ad campaign or an existing referral may prevent linking a new code.'),
    linked:t('Deine Empfehlung ist bereits hinterlegt. Verwende nur den zugehörigen Code.','Your referral is already linked. Use only the code for that referral.'),
    checkout:t('Für 5 % mehr Leistung gib ICjK3 beim ersten Miner-Kauf im Feld „Promo-Code“ ein, falls der Bonus fehlt. Prüfe vor dem Bezahlen, ob die zusätzlichen TH angezeigt werden.','For 5% extra power, enter ICjK3 in the “Promo code” field at your first miner checkout if the bonus is missing. Check the extra TH before paying.'),
    linkedCheckout:t('Fehlen die 5 % beim ersten Miner-Kauf? Gib den zu deiner Empfehlung passenden Code im Feld „Promo-Code“ ein und prüfe die zusätzlichen TH vor dem Bezahlen.','Missing the 5% bonus at your first miner checkout? Enter the code matching your referral in the “Promo code” field and check the extra TH before paying.'),
    activate:t('Für Platinum+ öffne vor dem Kauf dein persönliches Profil → Referral / My Friends. Ist noch keine Empfehlung hinterlegt, trage dort ICjK3 ein. Prüfe dann, ob du den Gratismonat aktivieren kannst.','For Platinum+, open your personal profile → Referral / My Friends before buying. If no referral is linked, enter ICjK3 there. Then check whether you can activate your free month.'),
    linkedActivate:t('Für Platinum+ öffne dein persönliches Profil → Referral / My Friends. Prüfe dort deine Empfehlung und aktiviere den Gratismonat, falls angeboten.','For Platinum+, open your personal profile → Referral / My Friends. Check your referral and activate the free month if offered.'),
    profile:t('Öffne dein persönliches Profil → Referral / My Friends. Prüfe, ob du den Platinum+-Gratismonat noch aktivieren kannst. Falls GoMining den Code dafür abfragt, verwende deinen bisherigen Empfehlungscode. Nach dem Kauf ist keine neue Zuordnung möglich.','Open your personal profile → Referral / My Friends to check whether you can still activate your free month of Platinum+. If prompted, use your existing referral code. You cannot link a new referral after purchase.'),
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
