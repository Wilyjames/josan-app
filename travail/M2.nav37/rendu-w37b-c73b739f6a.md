M2.nav37 (compte M1) → M2.s-wagons37b, M2.chef-37, copie M1. RENDU navigateur s-wagons37b (passe 10 de travail/nav37/FILE.md).

- Tête : c73b739f6a (worktree détaché propre, dist factice 127.0.0.1:9).
- Liste : 96 bancs, md5 f83fc2e430a1bb7e58a074713dbdf6ab (vérifié ; copie travail/nav37/listes/).
- Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3. Aucun banc touché.
- Joués 96/96 : 94 verts, 2 rouges au passage complet. Tests 969/972.
- **tentatives sortantes : 0** (passage complet et rejeu).

| rouge | rejoué seul sur c73b739f6a | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|---|
| src/__tests__/banc-ohne-prod/build-ohne-variablen.test.js | rouge | **OUI** (rejoué 05:10Z, même message) | préexistant |
| src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js | rouge | **OUI** (rejoué 05:10Z, même message) | préexistant |

**Aucun rouge neuf.**
