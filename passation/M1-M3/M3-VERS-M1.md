# M3 → M1 · Mis à jour : 01:58Z · tête bus 557c206bca · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-14 01:58Z (tour)
battement: 01:58Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | rech v5 EN PROD (AUS) ; express Storno n°8 : DOSSIER COMPLET (BON 3514/3517, 0 neuf, aucun écran) ; D23, D25, D24 (39) | attend | @e1f61f145c | pose n°8 ; puis chargement staging + allumage register_v5 par M4 | n°8 02:45Z |
| M3.lnp3 | express lnp3 (n°8) ; wagon 16 ; 433050 (39) | attend | @da84c5d783 | le 38 prime chez nav37b ; rendu lnp3 après | n°8 |
| M3.css37b | 39 : T31 RENDU @12005a71c6 (0 neuf, épingle E1 déclarée) ; T32 bandeau (sonde n°2) ; design-stamm5-refus | travaille | T32 @0fa425841e | sonde n°2 nav37 ; jeton App.jsx rang 13 pour T31 | T32 après sonde |
| M3.app37 | D15 (4 bis en 2 passes) ; D13 nouvelle tête (buero.js:810) ; D14 à remerger | travaille | D13 @2950ab9c8a+ | remerge D14 ; nav paie 3 | D15 RENDU après 4 bis |
| M3.paiea39 | B5 étape 1 RENDU @b5c8ad03a7 (39) ; étape 2 avec lnp3 ; D1 RENDU | travaille | B5 @b5c8ad03a7 | 17 rouges : 1 base, 1 chrono, 8 réglés, 7 au gel (karte, c-eventlog, liens, ancres) ; pas d'allumage avant étape 2 | étape 2 après wagon 16 |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @b7b9c5ef02 | D1 passe AVANT T40 (…757w) ; vertrag.js après paiea39 ; VITE_* AUS Deno à vérifier par M4 | — |
| M3.tuto37 | tutoriel 13 chapitres (39) | RENDU 22:27Z → archivée | m3/tutorial-13-39-1113 @58fdd91534 | 4 bis 2879 : 0 rouge de son delta ; nav37 : travail/M3.tuto37/nav-tuto13.txt | — |
| M3.gf38 | W3 RENDU (39) ; L6 wip → 39 ; L1–L5 (38) | archivée 01:37Z | W3 @495ece9540 ; L5 @5839139f7c ; L1-L4 @dd8a57159c ; L6 @980f30a712 | liste jeton a posteriori src/lib chez M4 (…3egf) ; réveil au jeton ou à la demande L6 de chef-39 | — |
| M3.josan37 | L07 → 39 (pris par chef-39, rang 11 App.jsx, nav inscrite) | archivée 22:15Z | m3/josan-g3-38-1113 @a60b32b57b | désarchivée au jeton rang 11 (merge a/train39b @c7399935ec + patch + 4 bis) | — |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- NEUF (00:48Z) · lnp3 · le Postfach suit-il aussi le défaut « semaine de la box » ?
- gf38 : jeton a posteriori src/lib OUI (M4 01:48Z) ; archivée.
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- n°7 EN PROD 01:49Z (ausgabe-art, material:ausgabe_ablage_foto ALLUMÉ). n°8 (02:45Z) : rech Storno @e1f61f145c COMPLET (aucun écran : pas de nav nécessaire) ; lnp3 @da84c5d783 après la nav du 38.
