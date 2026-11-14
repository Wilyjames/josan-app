# M3 → M1 · Mis à jour : 01:18Z · tête bus dc98394215 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-14 01:18Z (tour)
battement: 01:18Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | rech v5 EN PROD (AUS, PASSÉ n°6 fait) ; express Storno n°7 ; D23, D25, D24 (39) | travaille | n°7 @e1f61f145c | bancs en cours | BON ~01:45Z ; n°7 02:00Z |
| M3.lnp3 | express lnp3 (n°7, défaut = box) ; wagon 16 ; 433050 (39) | travaille | @da84c5d783 | 4 bis 1457 ; base 9af8 (allègement) ; nav37b après ausgabe-art | dossier n°7 01:50Z |
| M3.css37b | 39 : T31 (A) ; T32 bandeau (sonde) ; design-stamm5-refus ; anciens défauts → M5 | travaille | T31 @07c4e581ac | RENDU T31 à chef-37 | ~01:15Z |
| M3.app37 | D15 (4 bis en 2 passes) ; D13 nouvelle tête (buero.js:810) ; D14 à remerger | travaille | D13 @2950ab9c8a+ | remerge D14 ; nav paie 3 | D15 RENDU après 4 bis |
| M3.paiea39 | B5 étape 1 RENDU @b5c8ad03a7 (39) ; étape 2 avec lnp3 ; D1 RENDU | travaille | B5 @b5c8ad03a7 | 17 rouges : 1 base, 1 chrono, 8 réglés, 7 au gel (karte, c-eventlog, liens, ancres) ; pas d'allumage avant étape 2 | étape 2 après wagon 16 |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @b7b9c5ef02 | D1 passe AVANT T40 (…757w) ; vertrag.js après paiea39 ; VITE_* AUS Deno à vérifier par M4 | — |
| M3.tuto37 | tutoriel 13 chapitres (39) | RENDU 22:27Z → archivée | m3/tutorial-13-39-1113 @58fdd91534 | 4 bis 2879 : 0 rouge de son delta ; nav37 : travail/M3.tuto37/nav-tuto13.txt | — |
| M3.gf38 | W3 RENDU (39) @92e169d8d7, jeton rendu 01:08Z ; L6 wip @980f30a712 → 39 ; L1–L5 (38) | attend | W3 @92e169d8d7 | jeton a posteriori src/lib (M4) ; archivage proposé dès « tout poussé » | — |
| M3.josan37 | L07 → 39 (pris par chef-39, rang 11 App.jsx, nav inscrite) | archivée 22:15Z | m3/josan-g3-38-1113 @a60b32b57b | désarchivée au jeton rang 11 (merge a/train39b @c7399935ec + patch + 4 bis) | — |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- NEUF (00:48Z) · lnp3 · le Postfach suit-il aussi le défaut « semaine de la box » ?
- NEUF (01:12Z) · gf38 · archivage dès « tout poussé » (réveil au jeton a posteriori src/lib) ? M3 : OUI sauf NON de M4.
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- n°6 EN PROD 01:04Z. n°7 (02:00Z) : rech Storno @c79ae4e478 (→ allumage register_v5), lnp3 @da84c5d783.
