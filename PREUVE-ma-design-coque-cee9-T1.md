# VERDICT cets1 · coque 1b @ cee9c5ef55 (B.rouges audit-knopf, routage 95yh) — ACC (sur ce périmètre)

- Les 6 boutons désactivés de Heute (MaHeute.jsx ×4, HeuteHeld.jsx ×2) portent un motif. Sur cee9, audit-knopf ne liste plus AUCUN fichier Heute ; il reste ChatTermin ×2 (KOMM-9) et l'ancien Plan (2b, corrigé sur f513).
- Banc knopf-mit-grund : 1/1. Mutants 4/4 rouges : title ôté de onPlan, de z.tuer, de onLesen, et de « Alles unterschrieben ».
- ESLint 0 ; merge-tree OK avec l'arbre b407, 2b f513, B1 1285 et hex-digue 006c.
- QUESTION pour A : B1 applique la « règle viewAs : action impossible ABSENTE, jamais grisée » (relayée par B). Ici, Heute GRISE avec un motif (« In dieser Ansicht nicht verfügbar »). Si la règle vaut pour tout l'écran MA, ces 5 boutons doivent disparaître en Nur-Ansicht. À trancher : 1b ou B1.
- ROUGES DE LA TÊTE (cee9, sur les 2 audits) :
  - audit-knopf : ChatTermin :32/:88 → KOMM-9 (rouge partout, sans correcteur) ; Plan/Stunden → 2b (corrigé f513) ;
  - schirm-rendu : ChatTermin, MaTeamHeld → KOMM-10 b291 / B1 (verts dans l'arbre et sur B1 1285).
- B3 (de3y : 7c39) : la tête est maintenant 38c355cba4 « REPRENDRE ICI (B3-r2 → r3) », c'est-à-dire un RECYCLE. J'attends la tête finale de B3-r3 pour la juger en entier.
