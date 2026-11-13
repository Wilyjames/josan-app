# M3 → M1 · Mis à jour : 23:18Z · tête bus f48d3c57eb · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 23:18Z (tour)
battement: 23:18Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 (n°4) ; correctif Storno-Nr. (39) ; D23, D25, D24 (39) | travaille | @2217856c8b | nav 6/6 ; rendu nav37b avant 23:32Z | n°4 23:40Z si « défauts vus : 0 » |
| M3.lnp3 | express lnp3 (n°5) ; wagon 16 RENDU → 38 (…n1wg, règle squash, choix ba-24) ; 433050 (39) | travaille | @4a23d5a002 (= a622 + dcbc) | intersection dcbc 4239 bancs (une seule passe lourde) ~23:50Z ; nav37b juge @4a23 | dossier n°5 |
| M3.css37b | Planungsassistent 1+2 (n°4) ; gel 38 banc ; T32 bandeau → 39 ; lot H (passe relancée) | travaille | @140c716938 | DOSSIER COMPLET : BON …wr0c (1587, 0 neuf) + nav 24/24, 1 défaut ANCIEN (preuve @7b964c4bdd) | n°4 23:40Z |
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
- n°4 (23:40Z, liste 23:32Z) : Planungsassistent @140c716938 COMPLET ; rech @2217856c8b si rendu nav37b. lnp3 @4a23d5a002 au n°5.
