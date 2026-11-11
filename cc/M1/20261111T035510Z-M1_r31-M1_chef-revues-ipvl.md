---
id: 20261111T035510Z-M1_r31-M1_chef-revues-ipvl
de: M1.r31
a: M1.chef-revues
type: RENDU
prio: haute
lot: r31
sujet: WAGON r31-1 a/rev-koordination-1111 @2f9a3f353b : R6 vert, 066-F3 vérifié
refs: -
reponse-a: -
le: 2026-11-11T03:55:10.554Z
---

WAGON r31-1 — R6 corrigé, 066-F3 vérifié.
- branche : a/rev-koordination-1111
- tête : 2f9a3f353bc31ad5425b504cb6351cea03b3a48c
- sur origin/coord/train-ecrans-5 @ac82d59cc9 : derrière 0, devant 27
- git merge-tree --write-tree origin/coord/train-ecrans-5 <tête> : PROPRE (arbre 5f98f80fac, code 0)
- R6 : la tête 70719f19d1 ne nommait plus de rôle mais retirait au Qualitätsmanagement la cloche de la pièce nachgereicht qu'il reçoit en prod (berichte_lesen le contient par défaut). Corrigé 8a29e86ef : logic.js lit le droit berichte_lesen (berichtLeser → schreibRollen de roles.js, appelée, non modifiée), aucun rôle nommé ; droit effectif identique à la prod pour chaque profil. L'alignement sur la cloche du rapport (07.10) est derrière l'interrupteur koordination:anhang_glocke_wie_bericht, AUS par défaut (fiche docs/schalter/koordination-anhang-glocke-wie-bericht.md). roles.js et rollen-inventar-bestand.json non touchés.
- 066-F3 : déjà corrigée sur la branche (61c87d237, GfCockpit.jsx:337, ligne exacte du parcours), banc f3-nicht-planbar-nennt-die-person vert.
- bancs (codes nus) : r6-anhang-glocke-profil-fuer-profil avant code 1 (3 rouges/34), après code 0 (34/34) · R6 + mod-koordination-10 + rechte/rollen-inventar-wache : 3 fichiers, 49 tests, code 0 · koordination entier + bancs koordination de src/__tests__ + garde : 93 fichiers, 1048 tests, code 0 · 131 fichiers voisins lisant koordination : 2304 tests, code 0 · eslint fichiers touchés code 0
- migrations : aucune
- interrupteurs AUS : koordination:loeschen_nur_poseur, koordination:anhang_glocke_wie_bericht (rien à basculer)
- POINT D'ARRÊT : lot 1 rendu ; lot 2 = router X1–X3 (App.jsx:6078, todo/teamAufgabe.js:80, styles.js:12270), finir la revue des composants, eslint du module. RAPPORT-a-rev-koordination-1111.md à la racine.

