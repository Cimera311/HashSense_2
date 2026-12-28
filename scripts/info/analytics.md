# HashFarm – Auswertung in Google Analytics 4

Nur Aufrufe mit Zustimmung gehen in die GA4-Auswertung ein. Analysiere zunächst 28 Tage und vergleiche identische Zeiträume. Plausible und die Search Console haben andere Datengrundlagen.

## Ereignisse

| Ereignis | Auslöser |
|---|---|
| bonus_preview_open | TH-Vergleich aufgeklappt |
| first_miner_click | Miner-Button zur Promoseite angeklickt |
| platinum_preview_open | VIP-Vergleich aufgeklappt |
| platinum_info_click | Aktivierungsanleitung angeklickt |
| promo_menu_click | Promo-Link im Seitenmenü angeklickt |
| promo_footer_click | Promo-Link im Footer der Rechner, Promo- oder Supportseite angeklickt |
| eligibility_open | Checker aufgeklappt |
| eligibility_start | Erste Auswahl im Checker |
| eligibility_complete | Erstes vollständiges Ergebnis pro Durchlauf |
| copy_promo_code | Kopieren von ICjK3 auf der Promoseite erfolgreich |
| copy_referral_code_profile | Kopieren von ICjK3 auf der Supportseite erfolgreich |
| click_referral_link | Klick von der Promo- oder Supportseite zu GoMining |

Ein Reset startet einen neuen Checker-Durchlauf. Öffnungen und Klicks können sich wiederholen. Keine Aussagen zu tatsächlichen Registrierungen oder Käufen ableiten.

## Auswertung

1. Im Echtzeitbericht nach Ereignisname prüfen. Bei blockierten Analytics-Skripten oder fehlender Zustimmung erscheinen keine eigenen Ereignisse.
2. Unter Verwaltung → Benutzerdefinierte Definitionen eine ereignisbezogene Dimension „HashFarm-Sprache“ mit dem Parameter `hf_language` anlegen. Die GA4-Standardsprache kann von der gewählten Seitensprache abweichen.
3. In der explorativen Datenanalyse nach Ereignisname, Seitenpfad und Landingpage aufschlüsseln. Die Landingpage bezeichnet den ersten von GA4 gemessenen Seitenaufruf der Sitzung. Die englische Promoseite hat kein Sprachpräfix.
4. Einen offenen Trichter mit indirekt aufeinanderfolgenden Schritten verwenden. Für den Mining-Rechner `bonus_preview_open` → `first_miner_click` → `click_referral_link` und für den VIP-Rechner `platinum_preview_open` → `platinum_info_click` → `click_referral_link` vergleichen. Direkte Einstiege auf die Promoseite getrennt betrachten.
5. Checker-Abschlüsse und erfolgreiche Kopien separat auswerten. Beides ist optional. Für Quoten Nutzer oder Sitzungen mit der jeweiligen Aktion zählen, nicht bloße Ereignissummen.
