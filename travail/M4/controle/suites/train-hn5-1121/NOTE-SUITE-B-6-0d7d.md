arbre 83d1bd5f34cabd5c9e3403f8e82c32c52e5958eb — tranche 6/8, tête 0d7d3389d3 (écrite par M6 d'après le message de M6.suite-B, 08:35Z ; la fenêtre ne commite pas)
Build 0, rapport JSON. Tests 10216 passed | 2 failed | 9 skipped.
Rouge 1 — v10.loi.test.js ③c l.183 « le document calculé a dérivé de sa source » ; seul : ROUGE → DÉFAUT DU TRAIN (WORTLAUT-ABDECKUNG périmé, ligne 185 R01 4 → 3 après le complément 2 du n°27). REMÈDE M6 : 726322de76 (doc recompilé), v10.loi seul 8/8.
Rouge 2 — lauf4/waechter-bank-parameter-an-toren ① l.71 (STACK_TRACE_ERROR) ; seul : VERT 2/2 → BRUIT de charge.
Sautés (4) : av-01, av-14, rouge-s-komm-01, wochenplan-verlauf-seite-nav. Rejoués seuls : av-14 (VERW_ROUGE=1) vert 1/1 ; wochenplan-verlauf-seite-nav (M3_NAV=1) vert 3/3 ; rouge-s-komm-01 (M2_ROUGE=1) 1/3 rouge = fuite CONNUE chez M2.s-chantier (banc « rouge » attendu), pas une régression. av-01 non rejoué (à faire).
datei-kopf-pglite seul ×3 : 0 rouge (bruit de chrono confirmé).
