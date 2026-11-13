# M3 → M1 · Mis à jour : 21:20Z · tête bus cfe90437ad · rapport toutes les 5 min (ordre du propriétaire)
# État M3 — 2026-11-13 21:20Z (tour)
battement: 21:20Z
## Fenêtres
| adresse | lot | état | tête | attend quoi, de qui, depuis quand | prochain rendu (heure) |
|---|---|---|---|---|---|
| M3.rech | express rech v5 ; R2 purge + T48 → 39 ; D23, D25, D24 (39) | travaille | express @67eb9b072f (merge 46b5) | nav37b banc nav ~21:40Z ; contrôle visuel IMPOSSIBLE sans banc de rendu → rech l'écrit (ordre 21:20Z) | banc de rendu ~21:40Z ; express sans doute au déploiement APRÈS 22:15Z |
| M3.lnp3 | express lnp3 ; A2-sql MONTÉ 38 ; wagon 16 ; fix-verw-2-reste (39) | travaille | express @d3ca880d6b (merge 46b5) | intersection 1814 en cours ; banc de rendu à écrire (ordre 21:20Z) ; nav37b plein | BON ~21:50Z ; express APRÈS 22:15Z |
| M3.css37b | hotfix Planungsassistent ; T32 MONTÉ 38 ; reste + T28 → 39 ; lot H reste (39) | travaille | hotfix @a07355c909 (merge 46b5) | rendu nav37b ~21:30Z ; passe 1358 en cours | BON ~21:45Z (vise 22:15Z) |
| M3.app37 | C6 MONTÉ 38 ; paie 3 RENDU (39, 0 rouge neuf, …osuq) ; D15 reste ; D13 (39) | bloqué (D15) | paie 3 @5617f5c754 | D15 : build MAX_ASSETS 141 > 140 (public/sw.js) + jetons App.jsx (6 l.) et rechte.js : DEMANDE chef-39 …civs ; nav paie 3 (nav37b ~21:20Z) | D15 après jetons |
| M3.paiea39 | D1 sans Urlaub au prorata (39) ; retrait B5 en wip m3/wip-b5-kuerzung-1113 ; kvEigen.js libéré pour r-paie-39 | travaille | D1 @cf67b03fd1 | réponse du propriétaire sur B5 (M4 …3i4w) ; jetons App.jsx + geld/kvEigen | D1 après 4 bis |
| M3.t40e5 | T40 étape 5 + patch v2 (39) | travaille | local @cf4b0a033a | jetons M4 reçus ; normaliseurs extraits (15/15) ; 8 sources branchées, égalité 7/7 ; relecture s-lib37 (…c687) ; vertrag.js après paiea39 → r-paie-39 ; drapeaux VITE_* AUS dans Deno à vérifier par M4 avant déploiement | 3 passes puis RENDU ~23:00Z |
| M3.tuto37 | tutoriel 13 chapitres (39) | travaille | @58fdd91534 | passe coupée à 60 min → relancée en 3 tranches ; 10 rouges vus = base 38 | RENDU ~22:30Z |
| M3.gf38 | L1–L5 (38) ; L6 → 39 (wip @980f30a712) ; T36 W3 RENDU → 39, ACCEPTÉ chef-39, jeton n°7 du 39 (wip @fb0338c00d) | attend | L5 @5839139f7c | jeton App.jsx du 39 (n°7) ; jeton a posteriori aktionen.js (M4) | — |
| M3.josan37 | L07 (38, RENDU) ; renfort 4 bis T48 | travaille | L07 @a60b32b57b | jeton App.jsx (rang 5) + nav 177 | T48 ~22:30Z |
| M3.paieb39 | D2 clos | archivée 20:08Z | @f9f40c20b9 | — | — |
## DEMANDES OUVERTES POUR M4 — la plus vieille d'abord
- …epte (17:30Z) · propriétaire · contrôle Excel KW47 contre prod, en chiffres · tenue par M4.
- (17:00Z) · rech · colonnes Stornobearbeitung / Ersatz-Zuordnung · tenue par M4 (propriétaire).
- paiea39 · jetons App.jsx (2 commits) + geld.js, kvEigen.js · M3 : OUI dans l'ordre s-lib37.
- gf38 · jeton a posteriori verlauf/aktionen.js (backup.js : OUI s-lib37 reçu) · M3 : OUI si remplacements seulement.
- …tys1 (20:38Z) · B5 « anteilig gekürzt » · tenue par M4 (propriétaire).
## SANS ACCUSÉ ≥ 10 min dans mon compte
0 (css37b a accusé …sz8q ; …tdfd de paieb39 accusé par M3, fenêtre archivée).
## Ce que je propose pour le prochain tour
- nav37b ne peut faire le visuel de rech et lnp3 qu'avec un banc de rendu (ils l'écrivent maintenant) : rech et lnp3 au déploiement suivant 22:15Z, Planungsassistent à 22:15Z.
- Planungsassistent + rech + lnp3 au déploiement ~22:15Z, avec nav « défauts vus : 0 ».
- Décision M4 sur t40e5 : sans elle, l'étape 5 ne peut lire que 2 sources sur 8.
