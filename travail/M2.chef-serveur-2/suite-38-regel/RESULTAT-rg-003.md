# RÉSULTAT rg-003 — M2.a2-droits (14.11, 00:38Z → 01:00Z)
- Tête jouée : a/train38-1113 @772a87ee85 (worktree détaché propre, rev-parse = 772a87ee85 ; package-lock identique, node_modules lié ; dist FACTICE 140 assets, adresses factices, build sous le piège : 0 sortante).
- Liste : rg-003.txt md5 cc0f509b (1002 fichiers), 4 lots (300 / 300 / 300 / 102) ; 0 absent de l'arbre.
- Lanceur : piège v2 @497c453ffc (lanceur-sur.sh + proxy-piege.mjs), env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, TZ=Europe/Berlin, vitest json, --maxWorkers=3. Aucun navigateur.

| lot | fichiers prévus / joués | tests verts / total | rouges | tentatives sortantes | rc |
|---|---|---|---|---|---|
| lot-0 | 300 / 300 | 3497 / 3497 | 0 | 0 | 0 |
| lot-1 | 300 / 300 | 3941 / 3945 (4 skip) | 0 | 0 | 0 |
| lot-2 | 300 / 300 | 2756 / 2756 | 0 | 0 | 0 |
| lot-3 | 102 / 102 | 1169 / 1169 | 0 | 0 | 0 |
| **total** | **1002 / 1002** (comptés par nom, 0 manquant) | **11363 / 11367** | **0** | **0** | — |

- Les 4 « skip » sont des it.skip écrits dans la source (générateurs d'oracle, jamais joués) : vt10f/welt/_orakel-ableiten (2), vt2609/welt/_orakel-ableiten (2). Ils ne viennent pas d'un échec.
- Rouges : AUCUN, donc rien à rejouer seul ni sur la prod @4220f6b695.
- Rien n'est modifié ni poussé dans le dépôt.
