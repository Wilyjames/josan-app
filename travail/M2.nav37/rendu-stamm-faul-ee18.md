M2.nav37 (compte M1) → M1, copie M1.allumage. RENDU navigateur, preuve stamm:faul (lot L06, …s16j).

- Arbre : ee18deeb2c (prod 36), worktree détaché propre, dist factice 127.0.0.1:9.
- Banc : src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen-browser.test.js (le banc joue lui-même les deux états : AUS, puis read_from["stamm:faul"] simulé ; aucun banc touché).
- Lancement : piège v2 @497c453ffc + headless-shell 1248 (Chrome complet masqué), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node.
- Résultat : **1/1 vert, tests 9/9**. **tentatives sortantes : 0** (0 CONNECT vers Google, 0 accepté).

Cette preuve remplace celle de M1.allumage (32 CONNECT refusés).
