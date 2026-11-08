# PREUVE ma-c2 T3 — C.rel-css — contre-relecture de T1 et feuille Suche @ d466fed75c (contient 3e6055e070 ; i5jp et 749y)

Verdict : **ACCEPTÉ**. B1, M1 et M2 de T1 sont levés, et la feuille Suche est conforme.

- Invariants 22520 / 1901 / 21440. Portes : liens --controle « Rien à relancer », refus-motif-vide 0. ESLint 0 (ma-suche, ma-einreichen). Bancs 14/14. merge-tree propre contre la prod 1e070f0f67.
- **B1 levé** : `wf-von` est vide à l'ouverture (von=[]) aux 14 tailles × 2 ; plus aucun defaultValue daté dans MaC2Einreichen.jsx.
- **M1 levé** : « Senden », « Antrag senden » et « Gespräch anfragen » sont visibles et touchés sans défiler, pour les 3 formulaires aux 14 tailles × 2, dont 320, le paysage, 1024 et 1280 (RESPONSIVE-14x2-T3-einreichen.log).
- **M2 levé** : clavier simulé (hauteur à 55 %, tap réel sur chaque champ), le champ actif reste visible dans 30 cas sur 30 (de 320 à 768, paysage compris).
- Feuille Einreichen : fixe, fenêtre de 520 px centrée ≥ 1024 avec .mx-side, ✕ atteignable partout, Josan et le FAB jamais au-dessus, 0 erreur sur 170 lignes.
- **Suche** (L20059 `MaC2SucheTor ersatz={MaSearch}`, MQ_SUCHE avec repli) — 14 × 2 (RESPONSIVE-14x2-T3-suche.log) :
  - feuille fixe, 520 px centrée ≥ 1024, champ visible et focalisé, ✕ touché ;
  - aucun défilement horizontal, Josan et le FAB jamais au-dessus, Escape ferme ;
  - clavier : champ visible dans 20 cas sur 20 ;
  - avec la requête « Bf » (9 résultats) à 320, 390, 568, 844, 1024 et 1440, dans les deux thèmes : toutes les lignes sont touchées, aucune n'est rognée, et le tap sur la 1re ligne ferme la feuille et mène au résultat.
- m : « Mitarbeitergespräch » (titre, à 320) et « Leistungsnachweis » (tuile, dans la fenêtre de 520 px) se coupent avec trait d'union (hyphens:auto). Ce n'est pas bloquant.
