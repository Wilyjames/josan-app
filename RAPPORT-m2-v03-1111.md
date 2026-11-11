# RAPPORT m2/v03-1111 — M2.v03, vérificateur des parcours 011–015 (postes n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Joué le 11.11.2026, 03:51Z–04:06Z.

## Fait
- Liste des fautes des 5 parcours (rapports `docs/PARCOURS-1111/NNN.md` des branches a/parcours-NNN-1111, relevé `CHEFS-1111/groupe-5.md`) : 30 fautes, toutes « dites CORRIGÉES ».
- Pour chaque correctif : `git merge-base --is-ancestor <hash> 2a8b95bc09`. 9 fautes ont tout leur correctif dans le train 30 ; 21 ont leur correctif (ou une part) sur une branche PAS fondue : a/lot-c-sid-1111, a/corr-g3-divers-1111, a/rev-smart-1111, a/rev-ln-1111, a/rev-components-1111, a/lot-h-banc-rapide-1111.
- Chaque banc joué SEUL sur l'arbre fondu, puis, pour les fautes hors train, sur la tête de la branche du correctif (arbre détaché).
- Aucune faute ROUVERTE : aucun correctif fondu ne laisse son banc rouge. Rien n'a donc été routé sur le bus.
- Aucun fichier de l'app touché. Écrit : ce rapport, `docs/PREUVES-1111/011…015.md`, `src/__tests__/preuves-1111/`.

## Compte par parcours (train 30)
| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 011 | 5 | 5 | 0 | 0 | 5 (4 Lot C, 1 rev-smart) | 0 | 0 | 0 |
| 012 | 4 | 4 | 3 | 0 | 1 (rev-ln) | 0 | 0 | 0 |
| 013 | 6 | 6 | 0 | 0 | 6 (5 corr-g3, 1 lot H) | 0 | 0 | 0 |
| 014 | 5 | 5 | 0 | 0 | 5 (4 corr-g3, 1 rev-components) | 0 | 0 | 0 |
| 015 | 10 | 10 | 6 | 0 | 4 (Lot C : F1 bouton, F2, F3, F9 boîte) | 1 (F9 part App.jsx) | 0 | 0 |
| **total** | **30** | **30** | **9** | **0** | **21** | **1** | **0** | **0** |

Lecture : « PROUVÉE » = banc vert (code 0) sur l'arbre fondu ET correctif ancêtre de 2a8b95bc09. Les 21 « PAS DANS CE TRAIN » sont TOUTES vertes sur la tête de leur branche (codes dans docs/PREUVES-1111) et encore rouges sur l'arbre fondu : la faute est toujours dans la candidate du train 30. P015-F1 et P015-F9 sont en deux parts : la part module (logic.js, Zeiterfassung) est prouvée, la part App.jsx attend le Lot C. P015-F4 est corrigée selon la DÉCISION n° 7 (posé « eingereicht »).

## Ce que j'ai tranché, et pourquoi
- Fautes en deux parts (P015-F1, F3, F9) : verdict de la faute = celui de sa part la plus en retard (« PAS DANS CE TRAIN »), parce que l'utilisateur voit encore la faute à l'écran tant que la part App.jsx manque (PROTOCOLE §5 : trancher au plus près ; consigne §4 : PROUVÉE exige le banc vert sur l'arbre fondu).
- Banc d'écran 015 d'origine aveugle sur le Lot C (tuile renommée « Offene Anträge » par 0299e59672 → délai dépassé) : je ne change pas un banc existant ; j'ai écrit un banc NEUF qui garde ses assertions et accepte le nouveau nom, montré rouge sur l'arbre fondu et vert sur le Lot C.
- P015-F9, boîte « Antrag genehmigen? » (App.jsx) : SANS BANC dans le parcours → cas F9b neuf (profil chefin), rouge fondu / vert Lot C.
- Aides de banc copiées avec les bancs (`p011-app-im-browser.mjs`, `p013-welt.js`) : sans elles les bancs d'origine ne tournent pas ; seul leur nom et le chemin d'import changent.

## Bancs (joués seuls, `TZ=Europe/Berlin npx vitest run <fichier>`) — codes nus
Sur l'arbre fondu @2a8b95bc09 :
- src/__tests__/mod-zeitbefund-1111/p012-2-ist-null-dauer.test.js → 0
- src/__tests__/mod-zeitbefund-1111/p012-4-korrektur-kategorie-code.test.js → 0
- src/__tests__/parcours-012-1111/p012-3-ist-offline-meldung.test.js → 0
- src/__tests__/mod-zeitbefund-1111/p015-tl-zeiterfassung-urlaub-ohne-konto.test.js → 0
- src/__tests__/mod-zeitbefund-1111/p015-zeiterfassung-quelle-etikett.test.js → 0
- src/__tests__/parcours-015-1111/zeiterfassung-quelle-etikett.test.js → 0
- src/__tests__/parcours-015-1111/tl-gespraech-entscheiden.test.js → 0
- src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js (navigateur) → 0
- src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js (navigateur) → 0
- src/modules/antraege/__tests__/corr1111-p015-f5-status-nur-mit-planrecht.test.js → 0
- src/modules/antraege/__tests__/corr1111-p015-f6-suche-sagt-was-sie-sucht.test.jsx → 0
- src/__tests__/preuves-1111/p015-zeiterfassung-quelle-etikett.rouge.test.js → 0
- src/__tests__/preuves-1111/p015-tl-antraege-schirm.rouge.test.js (navigateur) → 1 (F3, F2, F1 rouges ; F5–F9 verts)
- src/__tests__/preuves-1111/p015-f1-f2-f3-f9-ecran-apres-lot-c.rouge.test.js (navigateur, NEUF) → 1 (4 rouges voulus)
- src/__tests__/preuves-1111/p011-teamleiter-wochenplan-cockpit.rouge.test.js (navigateur) → 1 (①②③④ rouges)
- src/__tests__/preuves-1111/p011-lage-satz-eine-person.rouge.test.jsx → 1
- src/__tests__/preuves-1111/p012-1-re-knoepfe-ohne-ln-recht.rouge.test.jsx → 1
- src/__tests__/preuves-1111/p013-f1…f6 (six fichiers) → 1 chacun
- src/__tests__/preuves-1111/p014-offline-bereich-sagt-nicht-neue-version.rouge.test.jsx → 1
- src/__tests__/preuves-1111/p014-teamleiter-qr-zentrale-schreibgesten.rouge.test.jsx → 1
Sur les branches non fondues (arbre détaché à la tête) :
- a/lot-c-sid-1111 @37ceba7d0e : p011-teamleiter-wochenplan-cockpit → 0 (4/4) ; p015-f1-f2-f3-f9-ecran-apres-lot-c → 0 (4/4)
- a/rev-smart-1111 @3c27200dc3 : p011-lage-satz-eine-person → 0 ; rev-smart-1111/r4-p015-f3-antraege-entscheidbar.test.js → 0
- a/rev-ln-1111 @26d9fa1e88 : p012-1-re-knoepfe-ohne-ln-recht → 0
- a/corr-g3-divers-1111 @ab3622c046 : p013-f1, f2, f3, f4, f5 → 0 chacun ; p014-teamleiter-qr-zentrale-schreibgesten → 0 (7/7)
- a/lot-h-banc-rapide-1111 @249aed4270 : p013-f6-banc-welt-lundi-pglite → 0
- a/rev-components-1111 @7ac855778d : p014-offline-bereich-sagt-nicht-neue-version → 0

Notes de harnais (pas des fautes de l'app) : (1) Chromium refuse de démarrer si `TMPDIR` est long (« Socket path too long ») → jouer les bancs navigateur avec un `TMPDIR` court ; (2) le banc 011 construit l'app DANS vitest et casse sur la garde MAX_ASSETS (273 > 140) → lui donner `PARCOURS_DIST=<build fait par npx vite build avec l'adresse factice et VITE_MA_SCHLANK=aus>` ; (3) un banc navigateur garde son build dans `TMPDIR` : un `TMPDIR` par arbre, sinon on juge le build d'un autre arbre.

## AVENANT 1 (lu à 04:09Z) — wagons des 21 « PAS DANS CE TRAIN »
Vérifié par `git merge-base --is-ancestor <correctif> <hash vert du wagon>` (REPRISE-PAR-A §4) : code 0 pour TOUS. Aucune correction n'est sur une branche sans wagon ni seulement dans une tête WIP « +n » → rien à signaler à un propriétaire.
| wagon (hash vert, REPRISE §4) | fautes portées |
|---|---|
| lot-c 13ea8ecf1a (TÊTE dite, se fond en dernier, train 32) | P011-1, -2, -3, -4 ; P015-F1 (bouton), F2, F3 (part App.jsx), F9 (boîte « genehmigen ») |
| corr-g3-divers 17aab2113b (+5 WIP, tête ab3622c046 : ne pas fondre la tête) | P013-F1…F5 ; P014-1…4 — tous DANS 17aab2113b |
| rev-smart 8d2b17a694 (+4) | P011-5 ; P015-F3 (part startTag.js) |
| rev-ln 26d9fa1e88 (TÊTE) | P012-1 |
| rev-components c1b1312db7 (+7) | P014-5 |
| lot-h e6b35ddcbc (TÊTE, inachevé) | P013-F6 |
Mes bancs « branche » ont été joués à la TÊTE de chaque branche ; pour corr-g3, rev-smart et rev-components la tête dépasse le hash vert : verdict final au train, sur l'arbre fondu.
Commits : à partir d'ici, plus de ligne Co-Authored-By ni de nom de modèle ; les deux commits déjà poussés ne sont pas réécrits.

## POINT D'ARRÊT
Passage train 30 fini (tête jugée 2a8b95bc09), attend le train suivant.
Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), puis rejouer SEULEMENT les 21 « PAS DANS CE TRAIN » dès que leur branche est fondue (`git merge-base --is-ancestor <hash> <tête>`) — bancs `src/__tests__/preuves-1111/p011-*`, `p012-1-*`, `p013-*`, `p014-*`, `p015-f1-f2-f3-f9-ecran-apres-lot-c` — et les fautes prouvées dont les fichiers ont changé (`git diff --name-only 2a8b95bc09 <tête>`). Un banc resté rouge alors que son correctif est fondu = ROUVERTE → RENDU « FAUTE … » au propriétaire (App.jsx → A.u-app2 ; kraftstoff → M1.c-kraft ; material → M1.c-material ; ln → M1.r26 ; smart → M1.c-divers1 ; components → M1.c-components ; welt.mjs → M1.lot-h).
