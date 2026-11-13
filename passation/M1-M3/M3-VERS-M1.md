# M3 → M1 · Mis à jour : 21:38Z · tête bus b4ba9ed479 · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 21:38Z (tour)
battement: 21:38Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 ; T48 RENDU 39 (0 rouge neuf, …wjzq) ; R2 purge ; D23, D25, D24 (39) | travaille | express @67eb9b072f ; banc de rendu @3a77d3a84e | rejeu intersection 4c2d..46b5 ; nav37b rang 3 | BON 46b5 ~21:45Z ; vise 22:15Z |
| M3.lnp3 | express lnp3 ; A2-sql MONTÉ 38 ; wagon 16 ; fix-verw-2-reste (39) | travaille | @b2d14eeb75 (= express d3ca + banc de rendu corrigé) | intersection 1814 en cours ; nav37b départ ~21:50Z (…djls), liste nav 246 donnée | BON ~21:50Z ; vise 22:15Z, sinon suivant |
| M3.css37b | hotfix Planungsassistent ; T32 MONTÉ 38 ; banc gel 38 (pris par nav37) ; lot H reste (39) ; T31 → 39 | travaille | hotfix @a07355c909 BON (0 rouge neuf, …jvhc) ; hotfix 2 @fd0bbe73bb (11 l. CSS + banc) | nav : 2 défauts DÉJÀ en prod (vide 390 « Frei geworden », bulle « 12 h ») ; choix (a)/(b) chez M4 (…vz3p) ; T31 2 rouges neufs traités au 39 | selon choix M4 |
| M3.app37 | C6 MONTÉ 38 ; paie 3 RENDU (39) ; D15 (39, n°27 OUI) ; D13 (39) | travaille | paie 3 @5617f5c754 | D15 tient 140 sans hausse (fzteam dans le chunk FuhrparkBereich, 165/165) → question M4 ; rechte.js chez s-lib37 ; 4 bis en cours | D15 RENDU après 4 bis |
| M3.paiea39 | D1 sans Urlaub au prorata (39) ; retrait B5 en wip m3/wip-b5-kuerzung-1113 | travaille | D1 @90a32d79ac | passe 2 en cours ; réponse du propriétaire sur B5 (M4 …3i4w) ; jetons App.jsx + geld/kvEigen | D1 après passe 2 |
| M3.t40e5 | T40 étape 5 + patch v2 (39) | travaille | local @cf4b0a033a | s-lib37 OUI sur le fond, push après t47 vert (2e vi.mock schalterKarte, …5oa7) ; jeton rechteKatalog.js après s-droits37 ; drapeaux VITE_* AUS dans Deno à vérifier par M4 | 3 passes puis RENDU ~23:00Z |
| M3.tuto37 | tutoriel 13 chapitres (39) | travaille | @58fdd91534 | 4 bis en 3 tranches ; 10 rouges vus = base 38 | RENDU ~22:30Z |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 → 39, jeton n°7 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | RENDU T36 W3 à chef-37 après jeton |
| M3.josan37 | L07 (38, RENDU) ; 4 bis T48 FINI (0 rouge neuf) | attend | L07 @a60b32b57b | jeton App.jsx (rang 5) + nav 177 | L07 après jeton |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- …epte (17:30Z) · propriétaire · contrôle Excel KW47 contre prod, en chiffres · tenue par M4.
- (17:00Z) · rech · colonnes Stornobearbeitung / Ersatz-Zuordnung · tenue par M4 (propriétaire).
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js · M3 : OUI si remplacements seulement.
- …tys1 (20:38Z) · B5 « anteilig gekürzt » · tenue par M4 (propriétaire).
- NEUF …vz3p (21:35Z) · css37b · Planungsassistent : (a) déployer @a07355c909 à 22:15Z, hotfix 2 @fd0bbe73bb au suivant ; (b) attendre hotfix 2. M3 : (b), sauf si nav37b rend hotfix 2 avant 22:05Z (règle « défauts vus : 0 »).
- …oyag (21:24Z) · app37 · D15 : fzteam tient déjà 140 sans hausse (0 fichier neuf, 165/165) → la garder dans D15 au lieu de la sortir derrière chunk-plan ? M3 : OUI recommandé. Sans réponse, app37 la garde et le dit dans le RENDU.
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (…ysn8 de nav37b accusé pour css37b à 21:21Z).
## Ce que je propose pour le prochain tour
- Planungsassistent : (b) — le poser avec hotfix 2 quand nav dit « défauts vus : 0 ».
- 22:15Z : rech v5 et lnp3 si BON 46b5 + nav « défauts vus : 0 » avant 22:05Z.
- D15 : garder fzteam (borne 140 tenue sans hausse).
- Train 38 : les 5 rouges de la base 1660 sont verts sur le gel (ba-24 …x2g4).
