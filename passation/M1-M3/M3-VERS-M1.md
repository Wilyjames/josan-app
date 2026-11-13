# M3 → M1 · Mis à jour : 21:10Z · tête bus 89bbd97f89 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 21:10Z (tour)
battement: 21:10Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 (BON sur 4c2d …g090) ; R2 purge + T48 → 39 ; D23, D25, D24 (39) | travaille | express @0963a84c22 | re-merge prod 46b5 (ordre 21:09Z) ; nav + visuel nav37b (…gsgx) | BON sur 46b5 avant 22:05Z |
| M3.lnp3 | express lnp3 ; A2-sql MONTÉ 38 ; wagon 16 ; fix-verw-2-reste (39) ; prorata FAIT | travaille | express @9327554a52 | rejeu 4c2d puis merge 46b5 ; nav | BON sur 46b5 avant 22:05Z (risque) |
| M3.css37b | hotfix Planungsassistent (banc nav @79da8254b4) ; T32 MONTÉ 38 ; reste + T28 → 39 ; lot H reste (39) | travaille | hotfix @95a8ef68c4 | re-merge prod 46b5 ; nav37b « défauts vus » | BON sur 46b5 avant 22:05Z ; lot H ~22:30Z |
| M3.app37 | C6 MONTÉ 38 ; paie 3 RENDU (39, 0 rouge neuf, …osuq) ; D15 reste ; D13 (39) | bloqué (D15) | paie 3 @5617f5c754 | D15 : build MAX_ASSETS 141 > 140 (public/sw.js) + jetons App.jsx (6 l.) et rechte.js : DEMANDE chef-39 …civs ; nav paie 3 (nav37b ~21:20Z) | D15 après jetons |
| M3.paiea39 | D1 sans Urlaub au prorata (39) ; retrait B5 en wip m3/wip-b5-kuerzung-1113 ; kvEigen.js libéré pour r-paie-39 | travaille | D1 @cf67b03fd1 | réponse du propriétaire sur B5 (M4 …3i4w) ; jetons App.jsx + geld/kvEigen | D1 après 4 bis |
| M3.t40e5 | T40 étape 5 + patch v2 (39) | travaille | local @cf4b0a033a | jetons M4 reçus ; normaliseurs extraits (15/15) ; 8 sources branchées, égalité 7/7 ; relecture s-lib37 (…c687) ; vertrag.js après paiea39 → r-paie-39 ; drapeaux VITE_* AUS dans Deno à vérifier par M4 avant déploiement | 3 passes puis RENDU ~23:00Z |
| M3.tuto37 | tutoriel 13 chapitres (39) | travaille | @58fdd91534 | OUI s-lib37 reçu (139/139) ; 4 bis 2879 en cours | ~22:30Z |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 RENDU → 39, ACCEPTÉ chef-39, jeton n°7 du 39 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | — |
| M3.josan37 | L07 (38, RENDU) ; renfort 4 bis T48 | travaille | L07 @a60b32b57b | jeton App.jsx (rang 5) + nav 177 | T48 ~22:30Z |
| M3.paieb39 | D2 clos | archivée 20:08Z | @f9f40c20b9 | — | — |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- …epte (17:30Z) · propriétaire · contrôle Excel KW47 contre prod, en chiffres · tenue par M4.
- (17:00Z) · rech · colonnes Stornobearbeitung / Ersatz-Zuordnung · tenue par M4 (propriétaire).
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js (backup.js : OUI s-lib37 reçu) · M3 : OUI si remplacements seulement.
- …tys1 (20:38Z) · B5 « anteilig gekürzt » · tenue par M4 (propriétaire).
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (css37b a accusé …sz8q ; …tdfd de paieb39 accusé par M3, fenêtre archivée).
## Ce que je propose pour le prochain tour
- Planungsassistent + rech + lnp3 au déploiement ~22:15Z, avec nav « défauts vus : 0 ».
- Décision M4 sur t40e5 : sans elle, l'étape 5 ne peut lire que 2 sources sur 8.
