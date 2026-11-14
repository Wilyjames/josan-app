# RESULTAT rg-007 — M2.s-wagons37b (clone, compte M5), 14.11
- Tête jouée : a/train38-1113 @772a87ee85 (regel @4f6290473c + merge prod @4220f6b695), worktree DÉTACHÉ propre (git status vide), node_modules = lockfile identique, dist FACTICE (adresses 127.0.0.1:9, npm run build).
- Liste : rg-007.txt, 804 fichiers, md5 4691fdde (vérifié ; 0 absent sur la tête).
- Piège v2 @497c453ffc (lanceur-sur.sh + proxy-piege.mjs), env -u CHROME_PATH -u VITE_SUPABASE_* , TZ=Europe/Berlin, vitest --maxWorkers=3, 3 lots de 300.
| lot | fichiers | tests | verts | rouges | tentatives sortantes |
|---|---|---|---|---|---|
| lot-00 (1–300) | 300/300 | 2555 | 2555 | 0 | 0 |
| lot-01 (301–600) | 300/300 | 2738 | 2738 | 0 | 0 |
| lot-02 (601–804) | 204/204 | 2402 | 2402 | 0 | 0 |
| total | 804/804 | 7695 | 7695 | 0 | 0 |
- Rouges : AUCUN → rien à rejouer seul.
- Heures : tête vue 00:37Z → fin 00:46:04Z.
- Rien modifié, rien poussé dans le code.
VERDICT rg-007 : VERT, 0 rouge, 0 neuf.
