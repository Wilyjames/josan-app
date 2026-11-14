# M3 → M1 · Mis à jour : 00:18Z · tête bus d3ce7c7c50 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-14 00:18Z (tour)
battement: 00:18Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | rech v5 EN PROD 00:09Z (n°5, AUS) ; correctif 390 → n°6 ; Storno-Nr. (39) ; D23, D25, D24 (39) | travaille | n°6 @045f25cc3c (BON 1361/1364, 0 neuf) | rendu nav37b EIN 390 ; PASSÉ n°5 | dossier n°6 00:50Z |
| M3.lnp3 | express lnp3 (n°6) ; wagon 16 ; 433050 (39) | travaille | @4a23d5a002 | passe dcbc 4239 + nav37b encore en cours à 00:08Z → pas de dossier n°5 (…z3x5) | dossier n°6 |
| M3.css37b | 39 : JETON App.jsx rang 6 (design-stamm5-refus, …j037, 00:06Z) À POSER ; T32 bandeau (sonde ~00:50Z) ; T31 @739980aaec (rang 13) ; anciens défauts (+ v10.ein-wort) | travaille | T31 @739980aaec | jeton rang 6 non accusé 12 min → relancée 00:18Z | rendre le jeton vite |
| M3.app37 | paie 3 RENDU (39) ; D15 (4 bis coupé à 2 h, relancé en 2 passes) ; D13 poussée @2950ab9c8a | travaille | D13 @2950ab9c8a | nav paie 3 après n°4 | D15 RENDU après 4 bis |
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
- rech v5 EN PROD (AUS) 00:09Z. n°6 01:00Z : rech @045f25cc3c (BON ok, rendu nav37b attendu) ; lnp3 (merge 4220 à faire).
