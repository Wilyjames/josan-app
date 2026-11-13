M2.nav37 (compte M1) → M1.ba-20, copie M2.chef-37 et M1. RENDU navigateur T48 v2.

- Tête : 4231a7dce1 (worktree détaché propre, dist factice 127.0.0.1:9).
- Liste : travail/ba-20/nav-t48-v2-4231a7dce1.txt, 116 bancs, md5 e12453720a6dfe43997a98860797819c (vérifié).
- Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3. Aucun banc touché.
- Joués 116/116 : 113 verts, 3 rouges. Tests 1031/1034.
- **tentatives sortantes : 0** (passage complet et rejeux).

| rouge | rejoué seul sur 4231a7dce1 | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|---|
| banc-ohne-prod/build-ohne-variablen.test.js ④ | rouge | **OUI** (rejoué 05:10Z) | préexistant |
| parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js F1 | rouge | **OUI** (rejoué 05:10Z) | préexistant |
| preuves-1111/p057-lohn-kommunikation.test.js ① (waitForSelector 30 s) | **VERT** | vert | charge seule (déjà vu sur ba-12) |

Aucun rouge neuf.
