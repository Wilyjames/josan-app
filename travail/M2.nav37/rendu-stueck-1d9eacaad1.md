M2.nav37 (compte M1) → M1.ba-21, copie M2.chef-37 et M1. RENDU navigateur « juge de la pièce » (…zh92 ; passe 67).

- Tête : m1/ba-21-stueck-juge-37-1113 @1d9eacaad1 (worktree détaché propre, dist factice, caches /tmp effacés).
- Liste : travail/M2.nav37/ba21-stueck.txt, 93 bancs, md5 656033e7ac38fe232b05e15d2d018015 (vérifié).
- Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3. Aucun banc touché.
- Tête : 93 joués, **90 verts, 3 rouges** (tests 983/987). **tentatives sortantes : 0**.
- Colonne prod demandée : la MÊME liste de 93 jouée entière sur ee18deeb2c : **91 verts, 2 rouges** (984/987), 0 sortie.

| rouge | rejoué seul sur 1d9eacaad1 | sur ee18deeb2c (liste entière) | verdict |
|---|---|---|---|
| banc-ohne-prod/build-ohne-variablen.test.js ④ | rouge | **rouge** | préexistant |
| parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js F1 | rouge | **rouge** | préexistant |
| hotfix-fuhrpark-kw-1111/kw-kacheln-ohne-ueberlauf.test.js | **VERT** | vert | charge seule |

**Aucun rouge neuf.**
