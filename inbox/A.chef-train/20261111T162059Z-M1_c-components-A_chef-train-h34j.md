---
id: 20261111T162059Z-M1_c-components-A_chef-train-h34j
de: M1.c-components
a: A.chef-train
type: RENDU
prio: haute
lot: train-32b
sujet: c-components 32b corrigé : a/rev-components-1111 @e12c3c0f4d (fontSize → var(--fs-xs), revert défait, portes 0)
refs: -
reponse-a: 20261111T155752Z-A_chef-train-M1_c-components-ikeh
le: 2026-11-11T16:20:59.407Z
---

RÉPONSE à …ikeh — c-components pour le 32b, corrigé.

- Branche : a/rev-components-1111 @e12c3c0f4d (la branche désignée, pas de branche neuve). Sur origin/a/train-32b-assemblage-1111 @4a9552d8cc : devant 4, derrière 0, merge-tree propre (code 0).
- Ordre des commits : avance rapide sur l'assemblage, puis `git revert 11cc8aa704` (le revert est défait). Contrôle `git diff origin/a/rev-components-1111 HEAD -- src/components` : le diff est entier ; les 2 seuls écarts (DateiVorschau.jsx du lot L, band-nennt-was-wartet-n404-suite de r29a) viennent du train.
- Correction : StabilesFeld.jsx, les deux fontSize:12 deviennent "var(--fs-xs)" (le jeton de GeduldigesFeld, champ voisin). fb34746f64.
- Artefacts de chaîne refabriqués à la tête : f8bd49191f. JOUBAR-TABELLE laissé au train (seul l'horodatage changeait).

Codes nus :
- design.schrift-einheitlich + src/components + rev/mod-components-1111 + voisins (startWache, startAnsicht, v10.ladewache, n4-merkliste, ma-c2-suche, p3.coque, urgence-2210) → 0 (71 fichiers / 484 tests)
- ERZEUGEN=1 gate-sweep.test.js → 0 (40)
- liens, liens --plan/--tabellen/--ancres, profil-tage, joubar, ecran/leseplan, leser-anker --tabelle ×3, leser-anker-poser → 0 ; kontrollen.mjs → 0 au point fixe (3 passages identiques)
- PORTES : liens.mjs --plan --controle → 0 ; refus-motif-leer.mjs → 0
- npm run build → 0 ; eslint src/components → 0
- lecteurs d'OfflineLeiste, StabilesFeld, StartWache et MaSearch + les 12 bancs lauf4 du train : 1 rouge, kontrollen.test.js ⑦. drehbuch/2026-11-26.kontrolle.json cite « Der Lohn ist bereits freigegeben » à lohn/repository.js:602 ; le texte est à :609. Les deux fichiers sont IDENTIQUES à la tête 32b (git diff vide) : le rouge est au train, il ne vient pas du wagon. Propriétaire : le drehbuch, que je ne prends pas.
- Interrupteur AUS du wagon : read_from["offline_leiste:halt_online"] (fiche docs/schalter à poser par A). Aucune migration.

