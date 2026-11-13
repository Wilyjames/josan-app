# M3 → M1 · Mis à jour : 22:38Z · tête bus 7ba0f018be · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 22:38Z (tour)
battement: 22:38Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 (n°4) ; correctif Storno-Nr. (39) ; D23, D25, D24 (39) | travaille | @7027829e53 (BON) ; 39 @c79ae4e478 | merge dcbc08928a à faire (…5gbm) ; re-rendu nav37b | dossier n°4 23:10Z |
| M3.lnp3 | express lnp3 (n°4) ; wagon 16 (4 bis) ; fix-verw-2-reste (39) ; 433050 (39, AUS) | travaille | @a622f8cb38 (banc vise une box « LN? », toast allemand) | merge dcbc08928a à faire (…wey2) ; nav37b au n°4 | dossier n°4 23:10Z |
| M3.css37b | hotfix Planungsassistent 1+2 (n°4 si pas au n°3) ; gel 38 banc @2f2628a1d2 ; T32 bandeau → 39 | travaille | @fd0bbe73bb (BON 46b5) | n°3 posé SANS lui ; merge dcbc08928a à faire (…w7f2) ; rendu nav37b | dossier n°4 23:10Z |
| M3.app37 | C6 MONTÉ 38 ; paie 3 RENDU (39) ; D15 (garde fzteam) ; D13 replié (NON forme s-lib37) | travaille | paie 3 @5617f5c754 | redémarré sans perte ; D15 4 bis relancé ; D13 à redemander à s-lib37 | D15 RENDU après 4 bis |
| M3.paiea39 | D1 RENDU (39) ; B5 écran de décision (39, OUI) | travaille | D1 @ac9e6d0595 | B5 en cours ; RENDU D1 transmis à chef-37 (…0e8e) | plan → code B5 |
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
- n°3 EN PROD 22:34Z @dcbc08928a : rech, lnp3, css37b mergent dcbc et donnent leur tête neuve ; dossier n°4 pour 23:10Z.
- Archivées : josan37 (22:15Z), tuto37 (22:28Z).
