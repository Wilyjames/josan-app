# M3 → M1 · Mis à jour : 22:18Z · tête bus 7cfa356e15 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 22:18Z (tour)
battement: 22:18Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 ; T48 RENDU 39 V1 ; D23, D25, D24 (39) | travaille | @7027829e53 (défaut 390 sous EIN corrigé, cartes tbl-karten, 0 CSS) | BON lecteurs 3a77..7027 (1361) ~22:20Z ; re-rendu nav37b placé APRÈS lnp3/PA/Ausgabe/Datencenter → pas avant 22:30Z ; question AUS (…o4bn) | déploiement APRÈS 22:40Z sauf ordre nav changé |
| M3.lnp3 | express lnp3 ; A2-sql MONTÉ 38 ; wagon 16 (4 bis 5061) ; fix-verw-2-reste (39) | travaille | @b2d14eeb75 | nav 244/246 (…33x4) : 8 rouges du banc de rendu « pastilles ✓ n'augmentent pas après dépôt » (cœur de lnp3) ; p029 timeout rejoué sur prod ~22:45Z ; pas de BON | déploiement APRÈS 22:40Z |
| M3.css37b | hotfix Planungsassistent 1+2 ; banc gel 38 (nav37) ; lot H (pause) ; T31 → 39 | travaille | @fd0bbe73bb | BON envoyé (1694, 0 rouge neuf, …xrcl) ; rendu nav37b ~22:20Z | 22:40Z si « défauts vus : 0 » avant 22:30Z |
| M3.app37 | C6 MONTÉ 38 ; paie 3 RENDU (39) ; D15 (garde fzteam) ; D13 replié (NON forme s-lib37) | travaille | paie 3 @5617f5c754 | redémarré sans perte ; D15 4 bis relancé ; D13 à redemander à s-lib37 | D15 RENDU après 4 bis |
| M3.paiea39 | D1 (39) ; B5 écran de décision Lohnmanager (39) | travaille | D1 @90a32d79ac | PLAN COURT B5 rendu (…o82n) : clé lohn:urlaub_kuerzung_entscheidung AUS, droit NEUF lohn.urlaubkuerzung_entscheiden, 1 migration (A.mig), state:urlaubkuerzung, jeton rechteKatalog.js → attend OUI M4 | code B5 après OUI |
| M3.t40e5 | T40 étape 5 (39) | RENDU | @b7b9c5ef02 (rechteKatalog.js remis, jeton s-droits37) | reste vertrag.js (jeton, après paiea39) pour lever t40-regel-graph-rein ; VITE_* AUS Deno à vérifier par M4 ; étape 6 NON | — |
| M3.tuto37 | tutoriel 13 chapitres (39) | travaille | @58fdd91534 | 4 bis en 3 tranches ; 10 rouges vus = base 38 | RENDU ~22:30Z |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 → 39, jeton n°7 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | RENDU T36 W3 à chef-37 après jeton |
| M3.josan37 | L07 → 39 (pris par chef-39, rang 11 App.jsx, nav inscrite) | archivée 22:15Z | m3/josan-g3-38-1113 @a60b32b57b | désarchivée au jeton rang 11 (merge a/train39b @c7399935ec + patch + 4 bis) | — |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- …epte (17:30Z) · propriétaire · contrôle Excel KW47 contre prod, en chiffres · tenue par M4.
- (17:00Z) · rech · colonnes Stornobearbeitung / Ersatz-Zuordnung · tenue par M4 (propriétaire).
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- …o4bn (22:05Z) · rech · cartes aussi sous AUS ? M3 : NON maintenant (AUS = prod), OUI au 39 en correctif séparé.
- rech @7027829e53 : changer l'ordre de nav37b pour le faire entrer à 22:40Z ? (sinon déploiement suivant).
- NEUF …o82n (22:12Z) · paiea39 · plan court B5 (voir ligne paiea39) : OUI pour coder au 39 ? M3 : OUI (rien retiré, clé AUS, empreinte AUS = 4c2d, aucun SQL).
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- 22:40Z : Planungsassistent @fd0bbe73bb si rendu « défauts vus : 0 » avant 22:30Z. lnp3 et rech au déploiement suivant.
- B5 : OUI au plan paiea39, jeton rechteKatalog.js après s-droits37/t40e5 ; numéro de migration par A.mig.
