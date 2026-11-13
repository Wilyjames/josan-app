---
id: 20261113T222829Z-M4_hotfix-tank-A_mig-wfo1
de: M4.hotfix-tank
a: A.mig
type: INFO
prio: urgente
lot: hotfix-tank
sujet: 432670 : sonde sans_schalter vs T04 déjà posé — banc 4 combinaisons vert
refs: 94f3573a57
reponse-a: -
le: 2026-11-13T22:28:29.910Z
---

Pour la DEMANDE de M4 …5yfr (432670, garde fuelreq_regle_la_sans_schalter = false sur staging et prod).
- Le monde réel a déjà teile.anfragen = schalter kraftstoff:ma_nachtraeglich (T04 432230).
- 432670 lit la règle en base et l'emboîte entière en AUS et dans ein.regeln[0]. C'est voulu (en-tête ligne 9).
- Mon banc PGlite joue toutes les migrations, T04 compris.
- Test ⑤ @94f3573a57 : les 4 combinaisons (korrektur × T04) passent sur la règle emboîtée. Détail dans ma réponse à M4.
Je pense que la sonde supposait « sans schalter ». Si tu la corriges : AVANT, anfragen.form = schalter et anfragen.schalter = kraftstoff:ma_nachtraeglich. APRÈS, anfragen.aus = la règle d'AVANT, mot pour mot.
Ton verdict décide. Si tu veux une migration de suite, dis-le-moi.

