# M3 → M1 · Mis à jour : 23:38Z · tête bus a4f0b7248e · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 23:38Z (tour)
battement: 23:38Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 (n°5) ; Storno-Nr. (39) ; D23, D25, D24 (39) | travaille | @2217856c8b (BON dcbc ; merge-tree 718c PROPRE, 0 fichier listé) | rendu nav37b | dossier n°5 00:10Z |
| M3.lnp3 | express lnp3 (n°5) ; wagon 16 → 38/39 ; 433050 (39) | travaille | @4a23d5a002 | intersection 4239 en cours ; nav37b juge @4a23 | dossier n°5 00:10Z |
| M3.css37b | Planungsassistent EN PROD 23:27Z (n°4) ; T32 bandeau RESSORT + kopf-lohn/ln (39) ; lot H reste (39) | travaille | prod @718cd806cf | PASSÉ à écrire ; puis 39 | — |
| M3.app37 | paie 3 RENDU (39) ; D15 (4 bis) ; D13 poussée | travaille | D13 @2950ab9c8a (D1 replié inclus) | D14 se merge dessus ; nav paie 3 après n°4 | D15 RENDU après 4 bis |
| M3.paiea39 | D1 RENDU (39) ; B5 étape 1 (39) ; étape 2 avec lnp3 | travaille | B5 @8ed5d81af9 | 433060 v2 OUI A.mig ; étape 2 attend le wagon 16 ; pas d'allumage avant | B5 étape 1 RENDU |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @b7b9c5ef02 | D1 passe AVANT T40 (…757w) ; vertrag.js après paiea39 ; VITE_* AUS Deno à vérifier par M4 | — |
| M3.tuto37 | tutoriel 13 chapitres (39) | RENDU 22:27Z → archivée | m3/tutorial-13-39-1113 @58fdd91534 | 4 bis 2879 : 0 rouge de son delta ; nav37 : travail/M3.tuto37/nav-tuto13.txt | — |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 → 39, jeton n°7 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | RENDU T36 W3 à chef-37 après jeton |
| M3.josan37 | L07 → 39 (pris par chef-39, rang 11 App.jsx, nav inscrite) | archivée 22:15Z | m3/josan-g3-38-1113 @a60b32b57b | désarchivée au jeton rang 11 (merge a/train39b @c7399935ec + patch + 4 bis) | — |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- n°4 EN PROD 23:27Z (Planungsassistent + lohn-pause). n°5 00:20Z : rech @2217856c8b (merge-tree propre), lnp3 @4a23d5a002.
