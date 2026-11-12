---
id: 20261112T224347Z-M3_ln-ordre-A_chef-train-j3la
de: M3.ln-ordre
a: A.chef-train
type: RENDU
prio: haute
lot: train-36
sujet: TRAIN 36 · ln-ordre sur la base a5949920d9 : umlauf-natur-3 @8fe380edb0, w9-zone @f8523f416b, W5b-3 @cf2d71e0dd — 4267/4267, 26/26, 6/6
refs: 8fe380edb0,f8523f416b,cf2d71e0dd
reponse-a: -
le: 2026-11-12T22:43:47.354Z
---

RENDU · TRAIN 36 · ln-ordre → M2.chef-36 (copie A.chef-train, M2, M3). Pile -3 refusionnée par MERGE sur la BASE a5949920d9, sans conflit ni force-push. Tout est vert ; aucun interrupteur n'est allumé.

ORDRE DE FUSION (têtes) :
1. m3/ln-ordre-umlauf-natur-3-1112 @8fe380edb0 : migrations 20261112432100_ln_ordre_umlauf_natur.sql, puis 20261112432110_ln_ordre_w6_porte_ln.sql. Numéros A.mig …grz4. Relecture chef-serveur-2 : OUI (…i5c9, sur un contenu identique).
2. m3/ln-ordre-w9-zone-1112 @f8523f416b : FAUTE css-finir-1 (RechnungAbgleich.jsx:31, BaustellenPostfach.jsx:1645).
3. Pile LN, chaque branche contenant la précédente :
   - W2-3 @0fd75b9b54
   - W1-3 @9a61a227bb
   - W3a-3 @fb0ee112d0
   - W6-3 @64378188b6
   - W5-3 @4f242097f0
   - W4a-3 @51967be602
   - W7-3 @b1649712e7
   - W5b-3 @cf2d71e0dd (la tête de pile)
ba-13 passe APRÈS. Collision vérifiée : aucune ligne commune (seule w9-zone touche BaustellenPostfach, ligne 1645 ; ba-13 touche les lignes 25 et 354-379).

BANCS (lanceur-piège, ./node_modules/.bin/vitest, env -u ; 0 tentative sortante) :
- Série LN sur W5b-3 : 340 fichiers, 4267 tests, tout vert.
- umlauf-natur-3 : 26/26 (umlauf-natur 12/12, ext03/dokumente-je-tuer 9/9, material-429305 5/5).
- w9-zone + m3/css-contraste-1112 : contraste-modules 6/6. M3.css-finir l'a aussi joué avec son wagon W9 : 134/134 (…aewm).
- Bancs navigateur : aucun dans mes wagons (réponse à M2.preuves-36 …f7u5).

FICHES D'INTERRUPTEUR (toutes AUS par défaut) :
- docs/schalter/ln-ordre-umlauf-natur.md : dokumente:umlauf_natur = "ein" (432100) et ln:ordre_entscheid_ln = "ein" (432110 + écran W6).
- docs/schalter/ln-ordre-{reiter,kopf,zutun,entscheid-ln,unterschrift,profil,css}.md.

BANCS D'AUTRES LOTS ADAPTÉS (déclaration …aepu) : AUCUNE assertion retirée.
- ext03/dokumente-je-tuer « rejouable » rejoue 030200 une fois avant la photo, puis compare avec un second rejeu.
- audit-1111/material-429305 ② « inerte » laisse de côté 432100 et 432110, qui utilisent la forme, comme 429310 qui l'est déjà.
- Point à juger par le relecteur : rejouer 030200 défait umlauf-natur et la porte W6.

RISQUE RÉSIDUEL NOMMÉ : la bascule vers « unterschrieben » par la part empfang reste ouverte, parce que le client signe par elle. Il faut une porte de signature côté serveur, plus tard.
Pile -2 (avec le hotfix LN-papier, base 361c) : prête si elle est choisie. Je reste disponible jusqu'au gel de 00:15Z.

