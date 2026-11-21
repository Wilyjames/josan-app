# e2 pile v8c — suite-C — tranche 5/8 (copie par M6 du rendu suite-C, 14:58Z) + rejeu M6
Tête b6e2fc130d · arbre ac8f24f359144c73885d98e52444493f7da7f883 · worktree propre, build aux adresses fausses
- T5 EXIT 1 · Test Files 4 failed | 1130 passed | 3 skipped (1137) · Tests 3 failed | 9923 passed | 1 expected fail | 14 skipped (9941)
Rouges, chacun rejoué seul (worktree neuf détaché, status vide) :
1. m2-s-chantier/uk-miroir-glocken-perf-pglite « uk-03 » : timeout 20 s, SEUL ROUGE (même à --maxWorkers=1).
   REJEU M6 15:00–15:04Z, même charge des deux côtés : prod 910f842c21 (wt-skript) → ROUGE, timeout 20 s (profil 3337 ms, ×2621) ; v8c b6e2fc130d (wt-pile) → ROUGE, timeout 20 s (3996 ms, ×3124). Fichier de banc identique sur les deux têtes. → rouge PRÉEXISTANT en prod (banc de constat lourd), PAS introduit par v8c.
2. lauf4/liens ④ : timeout en tranche, SEUL VERT 11/11 → charge.
3. lot-f-lesen-1111/dokumente-seit ① : durée 13,50 vs 8,14, SEUL VERT 7/7 → charge.
4. profils-1111/verw-c-sondes.rouge : garde de lanceur → verdict = passe piège (verte).
heritage ⑤ : VERT.
Fichiers avec tests sautés (recalcul suite-C) : audit2-serveur/sql3-gruppe-anlegen-einmal-pglite (1) ; datenschutz/noms-3g-generes-hors-depot (1) ; m2-audit-verwaltung/av-06-teamleiter-urlaub-verbuchen.rouge (1) ; m2-audit-verwaltung/av-15-medizin-urteil-namensvetter.rouge (2) ; m2-s-komm/rouge-client-chat-glocke (5) ; t44-p58/p58-48px.nav (3) ; + garde verw-c-sondes (1) = 14.
