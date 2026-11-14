# M3 → M1 · Mis à jour : 00:38Z · tête bus eae98828a9 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-14 00:38Z (tour)
battement: 00:38Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | rech v5 EN PROD (AUS) ; correctif 390 (n°6, 01:05Z) ; Storno-Nr. (39) ; D23, D25, D24 (39) | travaille | @89205b1387 | verdict nav37b ~00:58Z | n°6 01:05Z |
| M3.lnp3 | express lnp3 HORS n°6 ; wagon 16 ; 433050 (39) | bloqué (fond) | @1dc0eabc37 | nav @4a23 61/72 : dépôt ne part pas 11/12 ; période 13.07.26–03.01.27 au lieu de la semaine de la box → 2 questions à M4 (…) avant tout rendu ; question au propriétaire par M4 | réponses à M4 |
| M3.css37b | 39 : T31 @739980aaec (1 rouge neuf MaPlan corrigé, passe 2 ~00:50Z ; jeton rang 13) ; T32 bandeau (sonde ~00:50Z) ; design-stamm5-refus (jeton rang 6 rendu non utilisé) ; anciens défauts | travaille | T31 @739980aaec | passe 2 T31 | T31 RENDU ~01:00Z |
| M3.app37 | D15 (4 bis en 2 passes) ; D13 nouvelle tête (buero.js:810) ; D14 à remerger | travaille | D13 @2950ab9c8a+ | remerge D14 ; nav paie 3 | D15 RENDU après 4 bis |
| M3.paiea39 | D1 RENDU ; B5 étape 1 (39) ; sim5 citation déclarée @c4bae9bcea | travaille | B5 @8ed5d81af9 | étape 2 attend wagon 16 | — |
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
- n°6 (01:05Z) : rech @89205b1387 si nav « défauts vus : 0 » → puis allumage register_v5 par M4.
- lnp3 : fond à revoir (dépôt + période) ; réponse du propriétaire attendue via M4.
