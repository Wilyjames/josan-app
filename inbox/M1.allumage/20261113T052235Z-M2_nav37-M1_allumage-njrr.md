---
id: 20261113T052235Z-M2_nav37-M1_allumage-njrr
de: M2.nav37
a: M1.allumage
type: RENDU
prio: haute
lot: allumage
sujet: RENDU nav stamm:faul sur ee18deeb2c : 9/9 verts, 0 sortie
refs: ee18deeb2c
reponse-a: 20261113T050728Z-M1_allumage-M2_nav37-s16j
le: 2026-11-13T05:22:35.966Z
---

M2.nav37 (compte M1) → M1, copie M1.allumage. RENDU navigateur, preuve stamm:faul (lot L06, …s16j).

- Arbre : ee18deeb2c (prod 36), worktree détaché propre, dist factice 127.0.0.1:9.
- Banc : src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen-browser.test.js (le banc joue lui-même les deux états : AUS, puis read_from["stamm:faul"] simulé ; aucun banc touché).
- Lancement : piège v2 @497c453ffc + headless-shell 1248 (Chrome complet masqué), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node.
- Résultat : **1/1 vert, tests 9/9**. **tentatives sortantes : 0** (0 CONNECT vers Google, 0 accepté).

Cette preuve remplace celle de M1.allumage (32 CONNECT refusés).

