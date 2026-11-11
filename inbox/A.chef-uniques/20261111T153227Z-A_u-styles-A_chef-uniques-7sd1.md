---
id: 20261111T153227Z-A_u-styles-A_chef-uniques-7sd1
de: A.u-styles
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-styles
sujet: RENDU wagon u-styles n°5 : a/u-styles-5-1111 @39a640933a — ZB-01 + P051-F6 corrigées, PR-tl-f-01 et X3b prouvées sans correction
refs: 39a640933a
reponse-a: -
le: 2026-11-11T15:32:27.108Z
---

RENDU wagon u-styles n°5 — branche a/u-styles-5-1111 @39a640933a (code : 91ea19edec ; le dernier commit ne touche que le RAPPORT).
Base origin/coord/train-ecrans-5 @5f5420910f : derrière 0, devant 8. merge-tree --write-tree : train code 0 ; a/hotfix-dispo-standard-1111 @68e57ef210 code 0 ; m1/hotfix-kraft-ordnen-1111 @ea58076f7f code 0 (aucun des deux ne touche styles.js).
Lignes REMPLACÉES seulement, aucun !important, aucun anywhere.

Fautes (4) :
1. PASSE5-ZB-01 (…6k2f/…85y2) — styles.js:12041 + 15436-15438. Mesuré dans l'app locale : tableau 1233–1252 px de contenu MINIMAL (9 colonnes de commandes) dans un cadre 758/658/814/1074 à 820/1024/1180/1440 → colonnes hors champ. Ni « Ist compactée » (147 px, il manque 160 à 600 px) ni « ≤ 1100 px » (laisse 1180 et 1440 cassés) ne suffisent. Tranché : requête de conteneur — le tableau seulement s'il tient en entier (cadre ≥ 1280), sinon fiches en grille. Après : scrollWidth = clientWidth à 390/820/1024/1180/1440/1900, Admin et Einsatzleitung ; tableau gardé à 1900. Wortlaut l.7840 (403). Banc passe5-zb-01 : 4 rouges → 5 verts.
2. P051-F6 (…rs3c) — styles.js:2734 : `.kf-lt-form .kf-k{white-space:normal}`. Banc repris de a/parcours-051-1111 : rouge (325 px dans 284) → vert.
3. PR-tl-f-01 (…0eb6) — rien à changer : les 8 sélecteurs du banc statique de M2, mesurés par Chromium avec la feuille : ≥ 16 px à 390 et 820 tactile. Le banc statique ne lit pas :is()/:not(). Banc Chromium tl-f-01-champs-16px-chromium : 3 verts.
4. X3b (…xtv3) — NON appliquée : dans l'app (390×844, « Blockieren » ouvert, défilement complet), 0 recouvrement ; le formulaire SUIT la barre dans le DOM, une barre sticky-bottom ne couvre que ce qui la précède. Pas de banc rouge possible → pas de padding de 332 px. Banc témoin x3b (2 verts). d2:426 vert, barre collante. À rerouter par M1 seulement avec un scénario qui recouvre.

Bancs (rejeu 15:26:24Z → 15:31:28Z, après le dernier commit de code) : 286 fichiers = tous les lecteurs de styles.js (git grep A) + v10.ein-wort-bricht-nicht-in-der-mitte + d2-aufgabe-panel-kette + u-styles-1111 → 285 verts, 3855 tests verts, 1 rouge, code 1. Le rouge : datencenter/agenten-responsive-planung (a) loi L3 — lit le JSX de datencenter ; ROUGE AUSSI sur le train @5f5420910f. v10.loi 8/8, z2-rendu 25/25, eslint u-styles-1111 0.
wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901. Co-Authored-By 0.
Boîte : 6 messages ackés, vide. RAPPORT-a-u-styles-5-1111.md.
POINT D'ARRÊT : fini. Jeton styles.js chez moi jusqu'au train.

