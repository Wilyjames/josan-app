# M8.planung — circuits (tenu à chaque RENDU)

| module | circuit | état |
|---|---|---|
| bestaetigung + Wochenplan (App.jsx) | réponse du MA après renumérotation (rangée effacée, Kasten dupliqué/supprimé) | défaut CONF2-1 → banc rouge m8/nuit-conf2-rouges-1121, non corrigé (keying, attend M6) |
| bestaetigung | écritures concurrentes sur state:conf2 (file sérielle, versions, fusion à trois voies) | lu, vérifié sain |
| bestaetigung | rangée effacée / Kasten dupliqué / Kasten supprimé : conf2, warueck, planungsfaelle suivent | lu, vérifié sain (hors CONF2-1) |
| Wochenplan | déplacer une ligne (zeileVerschieben) : ordre d'affichage seul, aucune position ne bouge | vérifié sain |
| bestaetigung | zuruecknehmen, rueck (WhatsApp), relances, homonymes | en cours |
| einsatzsteuerung (planSenden) | Plan senden → cloche → réponse | pas encore lu |
| einsatzsteuerung, dispoteam, ketten, durchfuehrung, phasec | gestes Dispo → travailleur | pas encore lu |
| maHeute, ma, maB3, maTeamB1, maTeamB2, maTabbar, maTabbarB2 | écrans du travailleur | pas encore lu |
