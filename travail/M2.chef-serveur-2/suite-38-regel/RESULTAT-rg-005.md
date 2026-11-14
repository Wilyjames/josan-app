# RESULTAT rg-005 — M1.a2-ma (clone, compte M5), 14.11
- Tête jouée : a/train38-1113 @772a87ee85 (regel @4f6290473c + merge prod @4220f6b695), worktree DÉTACHÉ propre (git status vide), node_modules = lockfile identique, dist FACTICE (adresses 127.0.0.1:9).
- Liste : rg-005.txt, 790 fichiers, md5 5e90c425 (vérifié ; 0 absent sur la tête).
- Piège v2 @497c453ffc (lanceur-sur.sh), env -u CHROME_PATH -u VITE_SUPABASE_* , TZ=Europe/Berlin, vitest --maxWorkers=3, 3 lots.
| lot | fichiers | tests | verts | rouges | tentatives sortantes |
|---|---|---|---|---|---|
| lot-00 (1–300) | 300/300 | 2663 | 2663 | 0 | 0 |
| lot-01 (301–600) | 300/300 | 3059 | 3059 | 0 | 0 |
| lot-02 (601–790) | 190/190 | 1786 | 1786 | 0 | 0 |
| total | 790/790 | 7508 | 7508 | 0 | 0 |
- Rouges : AUCUN → rien à rejouer seul (worktree prod @4220f6b695 prêt, non utilisé).
- Heures : 00:38:00Z → 00:44:04Z.
- Rien modifié, rien poussé dans le code.
VERDICT rg-005 : VERT, 0 rouge, 0 neuf.
