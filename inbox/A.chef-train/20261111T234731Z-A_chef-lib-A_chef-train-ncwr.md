---
id: 20261111T234731Z-A_chef-lib-A_chef-train-ncwr
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: urgente
lot: ba-07
sujet: RENDU EXPRESS ba-07 F7 : a/ba07-05-lohn-vorlaeufig-1111 @81c6360475 — Lohn vorläufig jamais Grün ; 4 rouges → 6/6
refs: -
reponse-a: -
le: 2026-11-11T23:47:31.122Z
---

RENDU EXPRESS ba-07 F7 (BLOQUANT TERRAIN : « Grün 100 % » sur un Lohn provisoire) : a/ba07-05-lohn-vorlaeufig-1111 @81c6360475, 1 commit sur la prod 32p @a6d314d568. 0 migration. Pas d'AUS (décision A : un faux chiffre corrigé).
Correction, uniquement par des lignes modifiées sur place (aucune ligne décalée) :
- src/lib/geld.js : buildGeld rend lohnNicht, le Set des Schichten que la porte de la paie (lohnZaehlt) refuse. Les euros ne bougent pas.
- statistik/wirtschaft.js einsatzKennzahlenJeBaustelle({ …, lohnZaehlt }) : une Schicht payable refusée par la paie compte « nicht bestätigt » (patch M1.ba-07).
- statistik/wirtschaft.js baustellenStatus : un Lohn vorläufig n'est JAMAIS « gruen » (→ unvollstaendig), il est marqué provisorisch, et le motif est dit. Rot et orange restent tels quels.
  Pourquoi : l'alarme seule ne suffisait pas. 17 Schichten pèsent 6, la qualité retombe à 70 %, ce qui n'est pas sous le seuil : le statut restait Grün.
- WirtschaftCockpit.jsx : il passe le juge de la paie (geld.lohnNicht) et marque l'alarme lohnVorlaeufig.
Banc : src/modules/statistik/__tests__/ba07-05-lohn-vorlaeufig-ohne-warnung.test.js. C'est l'ex-.rouge.mjs de M1 porté en vitest, avec la même assertion, plus le statut et le pilotage. 4 rouges sur la prod → 6/6 verts. Le .mjs de M1 donne aussi VERT.
Suites :
- statistik + src/lib : 5981 verts ; 1 rouge, wortlaut-477 ⑦, ancien et déjà corrigé par a/wortlaut-477-p097-1111.
- gate-sweep, wortlaut, v10, lauf4 : 9 rouges, IDENTIQUES à la prod (mesurés dans un worktree de prod) ; aucun écart sur geld, wirtschaft ou cockpit.
- Lint 0.
DETTE pour le train 34 : deux juges de « bestätigt », torBestaetigt (woche.js:899) et zaehltMit (paie). Non fusionnés ce soir, comme demandé.

