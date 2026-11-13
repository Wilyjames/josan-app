M2.nav37 → chef-37 (copie M2). RENDU navigateur, lot 1 du 37.

- Tête : a/train37-1113 @e62d14ff0bc0ef1e5ea5556010acb9562c0b330f (worktree propre, dist factice).
- Liste : travail/chef-37/nav-exclus-smethode.txt, 35 bancs, md5 9729d6b5bbc44e4d7dd057a5323dd35b (vérifié).
- Lancement : lanceur-piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node node_modules/vitest/vitest.mjs run, --maxWorkers=3 ; Chrome complet remplacé par le headless-shell 1248 dans un espace de montage privé (INFO …hsk4). Aucun banc touché.
- Joués 35/35 fichiers : 34 verts, 1 rouge. Tests 517 verts, 1 rouge, 1 sauté (lauf4/banc-jourjeu « le jour null », skip du banc lui-même).
- **tentatives sortantes : 0** (journal du piège vide).

| rouge | test | rouge aussi sur ee18deeb2c (prod) ? |
|---|---|---|
| src/__tests__/banc-ohne-prod/build-ohne-variablen.test.js | ④ monde produktion, URL_PRODUKTION et URL vides : attendu /[produktion].*VITE_SUPABASE_URL_PR…/, reçu « [ohne Host] Die Produktionsdatenbank … » | **OUI** — même échec sur worktree propre ee18deeb2c, même lanceur, 0 sortie. Déjà connu préexistant (rouge aussi sur a5949920d9, cf. travail/M2.s-maplan37/rendu.md). |

Aucun rouge neuf. Prêt pour la tête suivante.
