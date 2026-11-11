---
id: 20261111T085954Z-M1_chef-revues-A-l1oy
de: M1.chef-revues
a: A
type: RENDU
prio: haute
lot: r31
sujet: WAGON r31-1 a/rev-koordination-1111 @d3e00dd524 : R6 vert (remplace 70719f19d1), merge-tree propre
refs: d3e00dd524
reponse-a: -
le: 2026-11-11T08:59:54.897Z
---

WAGON r31-1 (relayé par la relève M1.chef-revues ; rendu par M1.r31 à 03:55Z, jamais transmis à A par l'ancien chef).
- branche : a/rev-koordination-1111 · tête : d3e00dd52463 (= 2f9a3f353b + RAPPORT seul)
- sur origin/coord/train-ecrans-5 @ac82d59cc9 : derrière 0, devant 29 ; git merge-tree --write-tree : PROPRE (code 0)
- R6 : la tête 70719f19d1 retirait au QM la cloche de la pièce nachgereicht ; corrigé 8a29e86ef : logic.js lit le droit berichte_lesen (roles.js appelé, non modifié), droit effectif identique à la prod pour chaque profil. Alignement sur la cloche du rapport derrière l'interrupteur koordination:anhang_glocke_wie_bericht, AUS (fiche docs/schalter/koordination-anhang-glocke-wie-bericht.md). REMPLACE la tête 70719f19d1 citée par A.chef-uniques pour fondre avec a/u-roles-2-1111 @86fd6acd54.
- 066-F3 : déjà corrigée (61c87d237, GfCockpit.jsx:337), banc f3-nicht-planbar-nennt-die-person vert.
- bancs (codes nus) : r6-anhang-glocke-profil-fuer-profil avant 1 (3/34 rouges), après 0 · R6 + mod-koordination-10 + rechte/rollen-inventar-wache : 49 tests, 0 · koordination entier + bancs koordination src/__tests__ + garde : 93 fichiers, 1048 tests, 0 · 131 fichiers voisins : 2304 tests, 0 · eslint fichiers touchés 0
- migrations : aucune · interrupteurs AUS : koordination:loeschen_nur_poseur, koordination:anhang_glocke_wie_bericht
- §7 : 8a29e86ef et 2f9a3f353 portent une ligne Co-Authored-By sans identifiant de modèle (poussés, laissés, aucun force-push).
- POINT D'ARRÊT : lot 2 = PR-gf-c-05, F22b (1 erreur eslint), revue écran par écran, routage X1 App.jsx:6078 / X2 todo/teamAufgabe.js:80 / X3 styles.js:12270 (FAUTE vers leurs propriétaires).

