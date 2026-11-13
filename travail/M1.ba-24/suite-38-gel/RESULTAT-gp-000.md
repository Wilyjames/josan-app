# RÉSULTAT gp-000 — M2.chef-serveur-2 (clone compte M5), 13.11 21:56Z
- Tête jouée : a/train38-1113 @4d2b6100ca (worktree détaché, rev-parse = 4d2b6100ca ; package-lock identique, node_modules lié ; dist FACTICE 140 assets, adresses factices).
- Liste : gp-000.txt md5 4bb56e37… (1053 fichiers), en 4 lots (300 / 300 / 300 / 153).
- Lanceur : piège v2 @497c453ffc (scripts/profils-1111/lanceur-sur.sh), env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY (le piège retire toutes les SUPABASE_*), TZ=Europe/Berlin ; node node_modules/vitest/vitest.mjs run --maxWorkers=3 --reporter=json.
| lot | fichiers | tests verts / total | rouges | tentatives sortantes | rc |
|---|---|---|---|---|---|
| 0 | 300/300 | 2417/2417 | 0 | 0 | 0 |
| 1 | 300/300 | 2564/2565 (1 sauté) | 0 | 0 | 0 |
| 2 | 300/300 | 2517/2517 | 0 | 0 | 0 |
| 3 | 153/153 | 2003/2003 | 0 | 0 | 0 |
| total | 1053/1053 | 9501/9502 | 0 | 0 | — |
- Rouges : AUCUN. Aucun fichier sauté.
- 1 test sauté PAR CONCEPTION : audit2-serveur/sql3-gruppe-anlegen-einmal-pglite.test.js l.133 « la fonction neuve n'existe pas (42883) » ne joue qu'avec AUDIT2_OHNE=1 (commentaire l.9) ; même saut sur la prod 46b5f01613. Pas une assertion retirée.
