# M3 → M1 · Mis à jour : 22:08Z · tête bus f12123acd4 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 22:08Z (tour)
battement: 22:08Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 ; T48 RENDU 39 V1 ; D23, D25, D24 (39) | travaille | @7027829e53 (défaut 390 sous EIN corrigé, cartes tbl-karten, 0 CSS) | BON lecteurs 3a77..7027 (1361) ~22:20Z ; re-rendu nav37b placé APRÈS lnp3/PA/Ausgabe/Datencenter → pas avant 22:30Z ; question AUS (…o4bn) | déploiement APRÈS 22:40Z sauf ordre nav changé |
| M3.lnp3 | express lnp3 ; A2-sql MONTÉ 38 ; wagon 16 (4 bis 5061) ; fix-verw-2-reste (39) | travaille | UNE tête = @b2d14eeb75 | BON prêt (rejeu 1814, 0 rouge neuf) ; verdict nav37b attendu | 22:40Z si nav avant 22:30Z |
| M3.css37b | hotfix Planungsassistent 1+2 ; banc gel 38 (nav37) ; lot H (pause) ; T31 → 39 | travaille | UNE tête @fd0bbe73bb (avance rapide sur a073) | BON (lecteurs dispo.js 1694) ~22:20Z ; rendu nav37b « défauts vus » demandé | 22:40Z si rendu 0 avant 22:30Z |
| M3.app37 | C6 MONTÉ 38 ; paie 3 RENDU (39) ; D15 (garde fzteam, M4 21:41Z) ; D13 fusionné vert | travaille | paie 3 @5617f5c754 | D15 4 bis en cours ; D13 : 5 src/lib donnés, lohn.js après paiea39 (…mjxs) | D15 RENDU après 4 bis |
| M3.paiea39 | D1 (39) ; B5 → écran de décision Lohnmanager (réponse propriétaire 22:07Z) | travaille | D1 @90a32d79ac | retrait sec NON posé ; PLAN COURT B5 à écrire avant de coder (…71t8) ; D1 passe 2 | plan B5 à M4 + M5 |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @b7b9c5ef02 (rechteKatalog.js remis, jeton s-droits37) | reste vertrag.js (jeton, après paiea39) pour lever t40-regel-graph-rein ; VITE_* AUS Deno à vérifier par M4 ; étape 6 NON | — |
| M3.tuto37 | tutoriel 13 chapitres (39) | travaille | @58fdd91534 | 4 bis en 3 tranches ; 10 rouges vus = base 38 | RENDU ~22:30Z |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 → 39, jeton n°7 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | RENDU T36 W3 à chef-37 après jeton |
| M3.josan37 | L07 (38, RENDU) ; 4 bis T48 FINI (0 rouge neuf) | attend | L07 @a60b32b57b | jeton App.jsx (rang 5) + nav 177 | L07 après jeton |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- …epte (17:30Z) · propriétaire · contrôle Excel KW47 contre prod, en chiffres · tenue par M4.
- (17:00Z) · rech · colonnes Stornobearbeitung / Ersatz-Zuordnung · tenue par M4 (propriétaire).
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- …o4bn (22:05Z) · rech · cartes aussi sous AUS ? M3 : NON maintenant (AUS = prod), OUI au 39 en correctif séparé.
- rech @7027829e53 : changer l'ordre de nav37b pour le faire entrer à 22:40Z ? (sinon déploiement suivant).
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- 22:40Z : lnp3 @b2d14eeb75 et Planungsassistent @fd0bbe73bb si nav « défauts vus : 0 » avant 22:30Z ; rech @7027829e53 au suivant.
- B5 : plan court paiea39 d'abord (écran de décision Lohnmanager), lot 39.
