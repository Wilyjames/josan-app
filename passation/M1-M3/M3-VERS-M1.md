# M3 → M1 · Mis à jour : 21:48Z · tête bus 797b9f084a · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 21:48Z (tour)
battement: 21:48Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 ; T48 RENDU 39 V1 ; R2 purge ; D23, D25, D24 (39) | travaille | express @67eb9b072f ; banc de rendu @3a77d3a84e | nav 6/6 vert ; il manque le verdict visuel ÉCRIT de nav37b avant 22:05Z (…hbtt) | BON + verdict avant 22:05Z |
| M3.lnp3 | express lnp3 ; A2-sql MONTÉ 38 ; wagon 16 (4 bis 5061 repris) ; fix-verw-2-reste (39) | travaille | @b2d14eeb75 | rejeu 1814 : 1810 verts, 3 rouges = prod, 0 sortie → BON prêt ; verdict nav37b ~22:00Z | BON à M4 ≤22:05Z |
| M3.css37b | hotfix Planungsassistent ; banc gel 38 (nav37) ; lot H reste (39) ; T31 → 39 | travaille | hotfix 1 @a07355c909 BON ; hotfix 2 @fd0bbe73bb | M4 21:41Z : capture AVANT sur 46b5 (local) prouvant les 2 défauts préexistants, OU rendu 1+2 avant 22:05Z (…tpo7) | preuve / rendu avant 22:05Z |
| M3.app37 | C6 MONTÉ 38 ; paie 3 RENDU (39) ; D15 (garde fzteam, M4 21:41Z) ; D13 fusionné vert | travaille | paie 3 @5617f5c754 | D15 4 bis en cours ; D13 : 5 src/lib donnés, lohn.js après paiea39 (…mjxs) | D15 RENDU après 4 bis |
| M3.paiea39 | D1 sans Urlaub au prorata (39) ; retrait B5 en wip m3/wip-b5-kuerzung-1113 | travaille | D1 @90a32d79ac | passe 2 en cours ; réponse du propriétaire sur B5 (M4 …3i4w) ; jetons App.jsx + geld/kvEigen | D1 après passe 2 |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @8ec68e07c9 (…5suh) | t47 vert ; rouge déclaré t40-regel-graph-rein (vertrag.js/rechteKatalog.js en attente de jeton) ; edge jamais déployée, VITE_* AUS Deno à vérifier par M4 ; étape 6 NON | — (jeton rechteKatalog après s-droits37) |
| M3.tuto37 | tutoriel 13 chapitres (39) | travaille | @58fdd91534 | 4 bis en 3 tranches ; 10 rouges vus = base 38 | RENDU ~22:30Z |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 → 39, jeton n°7 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | RENDU T36 W3 à chef-37 après jeton |
| M3.josan37 | L07 (38, RENDU) ; 4 bis T48 FINI (0 rouge neuf) | attend | L07 @a60b32b57b | jeton App.jsx (rang 5) + nav 177 | L07 après jeton |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- …epte (17:30Z) · propriétaire · contrôle Excel KW47 contre prod, en chiffres · tenue par M4.
- (17:00Z) · rech · colonnes Stornobearbeitung / Ersatz-Zuordnung · tenue par M4 (propriétaire).
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- …tys1 (20:38Z) · B5 « anteilig gekürzt » · tenue par M4 (propriétaire).
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- 22:15Z : rech v5 (si verdict nav écrit), lnp3 (BON prêt, verdict nav ~22:00Z), Planungsassistent selon la règle M4 de 21:41Z.
- t40e5 : jeton vertrag.js + rechteKatalog.js dans l'ordre (s-droits37 puis t40e5) pour lever le rouge déclaré.
