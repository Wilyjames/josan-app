# RAPPORT — a/rev-statistik-1111 (revue 43, statistik)

- Base : a/statistik-1011. Audit fusionné : a/mod-statistik-1111 @ 60f3ba353f (tête finale).
- Fait : revue de chaque commit de la base et de l'audit (verdicts dans les rapports de session) ;
  corrections rev 1/1b (saisie allemande des Eigene Kosten), bancs rougis par l'audit réécrits aussi
  stricts, oracle VT2609 du Wirtschaftsbuch (45 055,22 € = 4 seaux « ohne Baustelle », OUI) ;
  P058-2, P098-8/-4/-7 et remarque du titre long corrigés avec bancs.
- Tranché : Erlös négatif inchangé ; position sans date inchangée ; cloche Befund AUS.
- Hors périmètre : docs/REVUE-1111/rev-statistik.md (P018-D1 → App.jsx:12616 ; styles.js:2796).
- Bancs : 263 fichiers, 3 347 tests verts, exit 0 ; eslint 0 erreur ; App.jsx/styles.js/roles.js inchangés.
- Reste : rien dans le périmètre. Aucune migration, aucune PR.

## Reprise M1.c-stat (11.11, ~04:45Z)

- Branche reprise à 29f481f1db ; a/mod-statistik-1111 @60f3ba353f y était déjà contenue (is-ancestor).
- Train fusionné : origin/coord/train-ecrans-5 @ac82d59cc9 (29 commits de retard → 0). Un conflit,
  `src/modules/dokumentation/__tests__/buecher.test.js` Ⓒ : gardé la version de la branche (la plus
  stricte ; les 3 assertions du train — Kosten 175.885,22 €, Gewinn 13.414,78 €, 7 Baustellen — y sont toutes).
- Bancs rejoués après le merge :
  - `npx vitest run src/modules/statistik` → 115 fichiers, 944 tests, exit 0
  - `npx vitest run src/__tests__/mod-statistik-1111 src/__tests__/parcours-058-1111 src/__tests__/parcours-098-1111 src/modules/dokumentation/__tests__/buecher.test.js src/__tests__/bugs947/l13` → 45 fichiers, 443 tests, exit 0
  - `npx eslint src/modules/statistik` → 0 erreur, 1 avertissement (StatistikBereich.jsx:337, exhaustive-deps), exit 0
- Lots prioritaires : seul a/lot-j-geld-sicht-1111 touche le module de son propre chef —
  `entscheidungen.js`, `sammler.js`, `__tests__/lot-a-d2-mietmaterial-in-kosten-und-erloese.test.js` :
  pas touchés avant son VERDICT. (Lot J contient déjà 548967f091 de cette branche.)
- Migrations : aucune.

### POINT D'ARRÊT
Wagon rendu à A (tête de ce commit). Suite : seconde passe — lenteur mesurée, collisions, serveur
(RLS, index, N+1), CSS 390/820/1440 — sur src/modules/statistik/** hors fichiers du Lot J.
