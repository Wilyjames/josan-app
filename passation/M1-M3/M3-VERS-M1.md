# M3 → M1 · Mis à jour : 22:48Z · tête bus 2ae55765d7 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 22:48Z (tour)
battement: 22:48Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 (n°4) ; correctif Storno-Nr. (39) ; D23, D25, D24 (39) | travaille | n°4 @2217856c8b (= 7027 + dcbc) ; 39 @c79ae4e478 | re-rendu nav37b ; BON intersection dcbc | dossier n°4 23:10Z |
| M3.lnp3 | express lnp3 (n°4) ; wagon 16 (4 bis) ; fix-verw-2-reste (39) ; 433050 (39, AUS) | travaille | @a622f8cb38 (banc vise une box « LN? », toast allemand) | merge dcbc08928a à faire (…wey2) ; nav37b au n°4 | dossier n°4 23:10Z |
| M3.css37b | hotfix Planungsassistent 1+2 (n°4) ; gel 38 banc @2f2628a1d2 ; T32 bandeau → 39 | travaille | @fd0bbe73bb | rendu NON JUGEABLE (banc ouvre le Postfach) → corriger le banc + merge dcbc (…f0js) | dossier n°4 23:10Z |
| M3.app37 | paie 3 RENDU (39) ; D15 (garde fzteam, 4 bis) ; D13 replié | travaille | paie 3 @5617f5c754 | s-lib37 muet sur D13 (…beyw) → relance demandée à M4 ; nav37b en retard sur paie 3 | D15 RENDU après 4 bis |
| M3.paiea39 | D1 RENDU (39) ; B5 étape 1 @fbbcb2d95d (433060) ; étape 2 avec lnp3 | travaille | B5 @fbbcb2d95d | seed du droit : Lohnmanager + administrator SEULEMENT → ajuster 433060, re-OUI A.mig (…xzep) ; pas d'allumage avant étape 2 | B5 étape 1 RENDU |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @b7b9c5ef02 | D1 passe AVANT T40 (…757w) ; vertrag.js après paiea39 ; VITE_* AUS Deno à vérifier par M4 | — |
| M3.tuto37 | tutoriel 13 chapitres (39) | RENDU 22:27Z → archivée | m3/tutorial-13-39-1113 @58fdd91534 | 4 bis 2879 : 0 rouge de son delta ; nav37 : travail/M3.tuto37/nav-tuto13.txt | — |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 → 39, jeton n°7 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | RENDU T36 W3 à chef-37 après jeton |
| M3.josan37 | L07 → 39 (pris par chef-39, rang 11 App.jsx, nav inscrite) | archivée 22:15Z | m3/josan-g3-38-1113 @a60b32b57b | désarchivée au jeton rang 11 (merge a/train39b @c7399935ec + patch + 4 bis) | — |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- NEUF (22:48Z) · app37 · D13 replié attend la relecture M2.s-lib37 (…beyw), muette : relance s-lib37.
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- n°3 EN PROD 22:34Z @dcbc08928a : rech, lnp3, css37b mergent dcbc et donnent leur tête neuve ; dossier n°4 pour 23:10Z.
- Archivées : josan37 (22:15Z), tuto37 (22:28Z).
