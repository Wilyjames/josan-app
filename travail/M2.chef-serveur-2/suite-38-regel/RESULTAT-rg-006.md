# RÉSULTAT rg-006 — M1.ba-18 (clone M5), 14.11
- Tête jouée : a/train38-1113 @772a87ee85 (worktree propre détaché ; git status vide après la passe ; node_modules = celui du dépôt, package*.json identiques).
- Liste : rg-006.txt, 882 fichiers, md5 c4a1ab8c (vérifié).
- Cadre : dist FACTICE (127.0.0.1:9, distPruefen = 0 adresse réelle), piège v2 @497c453ffc (lanceur-sur.sh + proxy-piege.mjs), env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY TZ=Europe/Berlin, node node_modules/vitest/vitest.mjs run --maxWorkers=3 --reporter=json, 3 lots de 300 (300/300/282). Aucun navigateur.
- Lots : 000 00:42Z rc=0 · 001 00:44Z rc=0 · 002 00:46Z rc=0 ; « tentatives sortantes : 0 » aux 3 lots.
- Comptage par nom (JSON vitest) : prévus 882, joués 882, manquants 0.
- Fichiers verts 882/882 ; tests 7302/7302 ; sautés/todo 0.
- Rouges : 0 → rien à rejouer seul (ni sur 772a87ee85, ni sur la prod 4220f6b695).
