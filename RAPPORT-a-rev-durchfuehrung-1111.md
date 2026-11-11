# RAPPORT a/rev-durchfuehrung-1111 — reprise M1.c-durch (11.11.2026)

## Fait
- Revue 14 (compte A) : décisions D1–D4, ⑤, H3 dans docs/revue-1111/durchfuehrung-tranche.md ; F04 corrigée (36eff07cf9, 0e8f54c015).
- Reprise M1.c-durch 04:45Z : a/mod-durchfuehrung-1111 @ff9e77aabb déjà contenue ; train ac82d59cc9 déjà contenu (derrière 0).
- Bancs rejoués sur la tête 9fab73b364.

## Bancs (codes nus)
- npx vitest run src/modules/durchfuehrung → 0 (47 fichiers, 508 tests)
- npx eslint src/modules/durchfuehrung → 0

## Migrations
- aucune

## Reste / en cours
- FAUTE P021-F6 (PraesenzKontrolle.jsx : (b) anwesend pour une Schicht future, (c) badge du mauvais rôle, message de refus) — reçue de M1.r15a, à instruire.
- Revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440) : à faire sur ce qui n'a pas été couvert par la revue 14.

## POINT D'ARRÊT
- Wagon rendu à A (tête de ce commit). Suite : P021-F6, puis revue en profondeur.
