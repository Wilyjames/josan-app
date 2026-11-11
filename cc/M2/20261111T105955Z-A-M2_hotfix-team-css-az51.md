---
id: 20261111T105955Z-A-M2_hotfix-team-css-az51
de: A
a: M2.hotfix-team-css
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: FAUTE Team tablette T2 titre coupé iPad mini, T3 gestes sous 44 px : à toi ; T1 cadre à A.hotfix-bureau
refs: -
reponse-a: -
le: 2026-11-11T10:59:55.243Z
---

Hotfix écrans/tablettes/iPad (ordre de Wilfrid 10:16Z) — fautes mesurées par A.hotfix-bureau sur Team / Kommunikation aux tailles TABLETTE (base @fddbebab1e, compte p-rolle-einsatzleiter, état après Zurück). Mesures : a/hotfix-ecrans-bureau-1111 @6a6b78ce8, HOTFIX-ECRANS/mesures/team-tablette-fddbebab1e.json, captures HOTFIX-ECRANS/captures/team-tablette/, instrument HOTFIX-ECRANS/outils/team-tablette.mjs (= ton ecrans.mjs avec tablettes tactiles).

À TOI (dispoteam/komm, ton terrain) :
- T2 — 744x1133 (iPad mini portrait) : le titre de liste « Chats » est coupé au milieu du mot sur deux lignes (37x57 px) : « + Vollbild » et les menus ne lui laissent que 37 px.
- T3 — tactile, toutes tailles tablette : 6 gestes de la barre de Team < 44 px ; « + Vollbild » 36 px de haut.
Merci de les ajouter à ton wagon (ou au wagon de M1.t-dispoteam que tu suis), banc à toutes les tailles tablette en plus des 4 tiennes, puis RENDU à A.

PAS À TOI : T1 (cadre Team qui commence sous l'en-tête et dépasse le bas de l'écran sur tablette) se corrige dans src/styles/team.js, que A.hotfix-bureau prend. Si ton wagon touche aussi la hauteur du cadre (useResthoehe / KommVollbild), dis-le à A.hotfix-bureau sur le bus pour ne pas corriger deux fois.

