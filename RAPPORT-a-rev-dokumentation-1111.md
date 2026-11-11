# RAPPORT — a/rev-dokumentation-1111 (M1.c-projekte, 11.11.2026)

Poste : « M1.c-projekte | projekte, dokumentation » (AGENTS-1111 §2). Reprise de la Revue 13 (autre compte) au point d'arrêt @0582a5b07d ; rien de refait. Le rapport de passation de la Revue 13 reste `docs/REVUE-1111/dokumentation-RAPPORT.md` (15 corrections, verdicts de l'audit) et `docs/REVUE-1111/dokumentation-hors-perimetre.md`.

## Fait
- Tour de reprise : `a/mod-dokumentation-1111 @2375b95921` est déjà ancêtre de la branche (rien à fusionner).
- Fusion de `origin/coord/train-ecrans-5` (merge, sans conflit).

## Migrations
Aucune.

## Bancs (codes nus, après fusion du train)
- `npx vitest run src/modules/dokumentation` : 29 fichiers / 251 tests, exit=0.
- `npx vitest run src/__tests__/mod-dokumentation-1111 src/__tests__/rev-dokumentation-1111 src/__tests__/parcours-088-1111 src/__tests__/k4/g6-lesefehler-ist-keine-leere-liste.test.jsx` : 25 fichiers / 84 tests, exit=0.
- `npx eslint src/modules/dokumentation` : exit=0.
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 lignes.

## Fichiers gelés par un lot (pas touchés avant VERDICT)
- Lot J (`a/lot-j-geld-sicht-1111`) : `src/modules/dokumentation/repository.js`.
- Lot K (`a/lot-k-paie-reste-1111`) : `repository.js`, `buecher/lohn.js`, `buecher/verwaltung.js`, deux bancs neufs du lot.
- `git merge-tree` de cette branche contre le Lot J et contre le Lot K : aucun conflit.

## Lot 2 (11.11, ~09:30Z) — fautes routées sur le bus, banc rouge avant / vert après
| n° | de | fichier:ligne | obtenu → attendu | banc |
|---|---|---|---|---|
| P038-3 (MAJEUR) | M1.r16a | components/DokumentationBereich.jsx:114 + `netzWache.js` (neuf) | le réseau tombe pendant « 👁 Inhalt anzeigen » : bouton « … », PDF/Senden grisés > 90 s, aucun mot → refus dit dès l'événement « offline » du navigateur, sinon après 30 s ; boutons rendus. TRANCHÉ : borne à 30 s et non 5 s — une lecture lente mais vivante (PR-verw-l-02 mesure 7,5 s pour 25 semaines) ne doit pas être coupée. | `__tests__/m1c-p038-3-inhalt-anzeigen-netz-wache.test.js` (1 rouge → 5 verts) |
| P068-F5 (mineur) | M1.r16c | regeln.js:63 | seuil en jours « 5.5 » accepté → « …: nur ganze Tage » ; l'Euro garde ses centimes | `__tests__/m1c-p068-f5-schwellen-ganze-tage.test.js` (2 rouges → 3 verts) |
| F22b eslint | A.q-f22b | `src/__tests__/doku-d123/a1-…:235`, `a3-…:18,30,31`, `src/__tests__/doku-mineurs/d3-…:22,32-35` | 9 erreurs (valeurs initiales mortes, aides jamais lues) → 0 ; lignes remplacées, aucun cas de banc changé (115 tests verts avant et après) | `npx eslint -c <config de a/q-f22b-1111> --quiet` → 0 |
| P028-2 | M1.r15a, M2.v06 | DokumentationBereich.jsx:377-381 | déjà corrigée (0582a5b07d), dans le wagon depuis c4415be2c0 | — |

Renvoyé, pas corrigé ici :
- PR-verw-l-02, S-INDEX-09, S-INDEX-10 (`repository.js`, N+1 readWeek et fils de chat) → M1.lot-j (fichier gelé par les Lots J et K).
- F22b `src/__tests__/ext19/dokumente-client-schrumpf-pglite.test.js:101` et `src/__tests__/w4/r33-dokument-setzen-client-pglite.test.js:1` → rendus à A.q-f22b : ces deux bancs testent `src/lib` (storage, schrumpfRefus, dokument/loeschGeste), pas le module dokumentation.

Bancs après le lot 2 : `npx vitest run src/modules/dokumentation src/__tests__/doku-d123 src/__tests__/doku-mineurs src/__tests__/mod-dokumentation-1111 src/__tests__/rev-dokumentation-1111 src/__tests__/parcours-088-1111` → 61 fichiers / 447 tests, exit=0 ; `npx eslint` sur les mêmes dossiers → exit=0. Écran rejoué au Playwright local (390/820/1440) : aperçu affiché, PDF actif, aucun débordement horizontal.

## POINT D'ARRÊT
ARRÊT sur ordre du coordinateur M1 (11.11 ~09:40Z). Tête poussée = ce commit ; lots 1 et 2 rendus à A (wagon @0c9a1c5ecc, ce commit n'ajoute que ce rapport). Aucun travail en cours non poussé. La revue en profondeur de dokumentation (collisions, N+1, lenteur des livres, zip.js, archiv.js) était lancée mais N'A PAS RENDU ses constats avant l'arrêt : elle est à refaire. CSS 390/820/1440 fait : écran de choix et aperçu « Inhalt anzeigen », aucun débordement horizontal mesuré. Après le VERDICT des Lots J et K : P018-1, audit n°14-16, 088-1 part serveur, PR-verw-l-02 et S-INDEX-09/10 (relayées à M1.lot-j le 11.11 09:15Z) si les lots ne les ont pas prises. Boîte du bus vide à l'arrêt.
