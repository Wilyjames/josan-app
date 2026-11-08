# PREUVE — MA-DESIGN-B1 r5 · claude/ma-design-b1 @ 285e2e86ba (RENDU B.b1 jywd) — charte + bancs
Relecteur : C.rel-cets · 08.11.

## Portes
- Prod ancêtre ; invariants 22520/1901/21440 ; ESLint maTeamB1 + App.jsx : 0.
- Branchement App.jsx : L663 et L20012 (`teamAlt() ? MaChat : TeamMaB1`).
- maTeamB1 + maTeamB2 + ma-design : 143/143.

## Charte
- team-b1.css : 0 px brut hors commentaires. Il reste `64em / 63.9375em` (media) et `letter-spacing:-.01em`, des valeurs relatives. 0 hex ni rgba dans maTeamB1 (hors werkzeug et __vorschau__).
- Tailles : `font-size:var(--fs-sm)` ×4 et `var(--fs-md)` ×1, l'échelle de la maison et NON les --mx-fs-* de la coque, contrairement à ce que dit le RENDU (§1).
- schrift 50 contre 49 : +1, le reste ma-v22-k5 (18px), corrigé sur coord/ma-v22-k5 et pas encore fusionné. Rien de B1.
- klassen 83 contre 62 : +21.
  - 6 viennent de ma-v22-k5 (.brk-*, corrigé ailleurs).
  - 13 viennent de B1/B2 et sont DÉFINIES dans team-b1.css / team-b2.css. Ces feuilles .css ne sont pas lues par klassen (STYLE = styles.js + PW_STIL + MQ2_CSS + index.html) → le banc les voit comme absentes.
  - 2 sont VRAIMENT non définies : `.ma-team-b1-fil` et `.ma-team-b1-fehler` (TeamMaB1.jsx). Aucune règle nulle part.

## Mutants team-b1-keine-rohen-px et voisins
| # | mutant | résultat |
|---|---|---|
| P2 | `font-size:13px` dans team-b1.css | TUÉ (①) |
| P4b | hex dans TIC.tausch | TUÉ (garde couleurs) |
| P1b | `fontSize: 13` ajouté APRÈS `"--c": …` (TeamChats) | SURVIT : la regex ② `^\{ "--c": (g\.farbe\|r\.farbe\|soft \?\|)` accepte tout ce qui commence par `"--c":` (alternative vide) |
| P3 | `style={{ color:"red" }}` dans TeamMaB1.jsx | SURVIT : ② ne lit que 5 fichiers nommés |
