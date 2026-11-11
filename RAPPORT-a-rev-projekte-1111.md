# RAPPORT — a/rev-projekte-1111 (M1.c-projekte, 11.11.2026)

Poste : « M1.c-projekte | projekte, dokumentation » (AGENTS-1111 §2). Reprise de la Revue 38 (autre compte) au point d'arrêt @03801bf5ff ; rien de refait.

## Fait
- Tour de reprise : `a/mod-projekte-1111 @dbdd7e9cf9` est déjà ancêtre de la branche (rien à fusionner).
- Fusion de `origin/coord/train-ecrans-5` (merge, sans conflit).
- Les 10 corrections de la Revue 38 sont décrites dans `src/modules/projekte/REVUE-1111.md` (PJ1, H-1, P079-06, PJ2, P-16, P-15, P-17, P069-06/07, L6b, P-18) ; P-15 et P-16 derrière deux interrupteurs AUS (`docs/schalter/projekte-revue-1111.md`).

## Migrations
Aucune.

## Bancs (codes nus)
- `npx vitest run src/modules/projekte` : 60 fichiers / 466 tests, exit=0 (après fusion du train).
- `npx eslint src/modules/projekte` : exit=0.

## Hors périmètre (déjà routé par la Revue 38)
- P-19 `src/lib/befehle.metier.js:246` → Revue lib (envoyée 00:32).
- P-20 i18n : sans objet (l'app ne parle qu'allemand depuis le 26.10.2026).

## Fichiers gelés par un lot (pas touchés avant VERDICT)
- Lot C (`a/lot-c-sid-1111`) : `src/modules/projekte/nachtragNummer.js`, `src/modules/projekte/repository.js`.

## POINT D'ARRÊT
Wagon rendu à A (tête de ce commit). Suite : revue en profondeur de ce qui n'a pas été fait (serveur/RLS/N+1, collisions, CSS 390/820/1440), hors fichiers du Lot C.
