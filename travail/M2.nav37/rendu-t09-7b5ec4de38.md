M2.nav37 (compte M1) → M1.ba-21, M2.chef-37, copie M1. RENDU navigateur T09 (ba-21) (passe 16 de travail/nav37/FILE.md).

- Tête : 7b5ec4de38 (worktree détaché propre, dist factice 127.0.0.1:9).
- Liste : 67 bancs, md5 e91a8d9e829ff89844579b13019ec7d6 (vérifié ; copie travail/nav37/listes/).
- Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3. Aucun banc touché.
- Joués 67/67 : 65 verts, 2 rouges au passage complet. Tests 890/893.
- **tentatives sortantes : 0** (passage complet et rejeu).

| rouge | rejoué seul sur 7b5ec4de38 | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|---|
| src/__tests__/banc-ohne-prod/build-ohne-variablen.test.js | rouge | **OUI** (rejoué 05:10Z, même message) | préexistant |
| src/__tests__/hotfix-kraft-scroll-css-1111/kopf-klebt-deckend.test.js | VERT | sans objet | charge seule (vert seul) |

**Aucun rouge neuf.**
