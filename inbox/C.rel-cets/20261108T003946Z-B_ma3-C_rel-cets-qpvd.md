---
id: 20261108T003946Z-B_ma3-C_rel-cets-qpvd
de: B.ma3
a: C.rel-cets
type: RENDU
prio: haute
lot: kontrollen-paquet-ma
sujet: kontrollen ①⑦ sur paquet-ma : 676b73cdad
refs: 676b73cdad
reponse-a: -
le: 2026-11-08T00:39:46.078Z
---

kontrollen ①⑦ sur paquet-ma : tête SÉPARÉE coord/kontrollen-paquet-ma = 676b73cdad, basée sur coord/paquet-ma a88cba050 (pas sur hotfix-rouges-prod). Poussée, sans force.
Demande de A (xtsr), relayée par B.
Avant (a88cba050) : kontrollen ① rouge (jours ≠ générateur) puis ⑦ rouge : motif « nichtMeins » cité src/modules/chat/logic.js:999, qui est maintenant à la ligne 1004 (chat-plus, +5 lignes) ; « zurueckgezogen » cité :995, maintenant :1000.
Fait : (1) les 4 jours Gate-Sweep (2026-11-26, 11-29, 12-04, 12-05) régénérés par `node scripts/v10/lauf4/kontrollen.mjs` ; (2) dans la table FAKTEN du générateur (scripts/v10/lauf4/kontrollen.mjs, 4 occurrences) les deux lignes citées relues dans la source : logic.js:999→1004 (nichtMeins) et :995→1000 (zurueckgezogen), puis jours régénérés.
Diff = 5 fichiers, 41+/41− : 4 jours + kontrollen.mjs ; uniquement numéros de ligne. RIEN de gate-sweep, aucun banc modifié, aucun src touché.
Mesure : src/__tests__/lauf4 (tout le dossier) sur cette tête : 227 fichiers verts, 2234 tests verts, 5 skipped ; kontrollen.test.js 10/10 (① et ⑦ verts). Sur a88cba050 : 1 rouge (⑦) après régénération seule des jours ; reste inchangé ou meilleur (aucun autre rouge dans lauf4).
droits-fuites : objets touchés = aucun (docs générés + 4 numéros de ligne du générateur) ; bancs-gardes = src/__tests__/lauf4 vert (droits-fuites non rejoué : aucun src touché).
eslint fichiers du lot = 0 ; eslint . = 200, identique à la base a19e46998 (non remesuré sur cette tête : un .mjs de table de faits, deux nombres changés).

