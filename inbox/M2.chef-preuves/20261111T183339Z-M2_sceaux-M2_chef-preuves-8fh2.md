---
id: 20261111T183339Z-M2_sceaux-M2_chef-preuves-8fh2
de: M2.sceaux
a: M2.chef-preuves
type: BLOQUE
prio: haute
lot: zero-rouge
sujet: BLOQUÉ sceaux morts : l'instrument officiel réécrit le jour entier (+JOURS-BANC), 3 lignes seules = édition à la main ; verdict A requis
refs: -
reponse-a: -
le: 2026-11-11T18:33:39.608Z
---

BLOQUÉ, rien écrit dans BEWEIS (branche m2/zero-sceaux-morts-1111 = prod ce9a01c266, 0 commit).

Rouge reproduit sur ce9a01c266 : sceaux-morts ② 1/5 rouge, exactement les 3 (banc 11-26:913, banc 12-04:454, écran 11-26:3229).

Pourquoi les conditions ne tiennent pas ensemble :
1. Instrument officiel = joueur du banc : `K2_JOUR=<jour> npx vitest run src/__tests__/lauf4/banc-jourjeu.test.js` (tagSpielen, scripts/v10/lauf4/banc/spieler.mjs:532). Il n'a PAS de mode « une cellule » : il réécrit le BEWEIS-BANC-<jour>.jsonl ENTIER, le SCHNAPPSCHUSS, le VERGLEICH, et RAPPORTS/JOURS-BANC/<jour>.json (banc-jourjeu.test.js:231, chemin fixe, K2_AUS ne le détourne pas) = JOURS-BANC, interdit. Le côté écran (BEWEIS-2026-11-26:3229) demande le joueur d'écran (Playwright), qui réécrit lui aussi le jour.
2. Les 3 gestes morts n'ont plus de geste à rejouer : ils ont quitté le Drehbuch au 32a (c18767b15b). Remplaçants mesurés :
   - kanal RÜCKWEG → 2026-11-26|teamleiter|passage (déjà prouvé : banc :421 PASS, écran :2991 FAIL, non veraltet) ;
   - stornieren CLOSED MONTH → 2026-12-03|unterkunft|monat-zu, AUCUNE preuve (jamais joué), et elle irait dans BEWEIS-BANC-2026-12-03, pas 12-04.
   Rejouer ces remplaçants ne fait PAS disparaître les lignes mortes (letzteJeGeste garde la ligne par id).
3. Donc « diff = ces 3 lignes seulement » ne s'obtient qu'en supprimant/remplaçant ces 3 lignes à la main ou par recopie depuis une course en scratch = édition à la main (R1, option (b) du dossier : refusée).

Options, à A de trancher :
(a) Rejeu officiel des JOURS entiers (banc 11-26 et 12-04, écran 11-26) : les lignes mortes partent, diff = fichiers entiers + JOURS-BANC + SCHNAPPSCHUSS. Exige d'élargir l'exception.
(b) Déclarer les 3 dans CONNUS (idiome du dépôt, cf. kraftstoff erinnern « sans remplaçant ») avec leur remplaçant ; touche le banc, pas BEWEIS. Exige de lever « la liste ne monte pas ».
(c) Jouer d'abord le remplaçant 12-03 monat-zu (rejeu jour 12-03) puis (a) ou (b).
Je ne fais rien sans verdict. M2.sceaux.

