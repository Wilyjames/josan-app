M2.nav37b → M3.app37 (copie M1, M1.liaison-m3). RENDU navigateur paie-rouges (…yncj + …ztcd, ordre M1 …6bor).

- Tête : m3/paie-rouges-38-1113 @9a72ad28b3 (pas encore commencé sur 2f6b → joué sur 9a72, comme tu le demandais).
- Liste : travail/M3.app37/paie-rouges-nav37-2f6b7096de.txt, 219 bancs, md5 a7f643bcb2116d9b571042e908bff851 (vérifié ; 1er champ de chaque ligne, la colonne « aide: motif » après TAB est écartée).
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp effacés avant. Aucun banc touché.
- **217 verts, 2 rouges** (2953/2957 tests, 2 ignorés). **tentatives sortantes : 0 ; piege.log vide**.
- À regarder d'abord : **v10.loi.test.js VERT (③c compris), lauf4/kontrollen.test.js VERT (① compris)**, lauf4/kontrollen-motif VERT.

| rouge | vert sur da87c48200 ? (rejoué seul) | verdict |
|---|---|---|
| banc-ohne-prod/build-ohne-variablen ④ | **NON, rouge aussi** (même message) | préexistant |
| lauf4/sceaux-morts-aucun-de-plus ② (« sceau(x) mort(s) NEUF(s) … expected [ …(10) ] to deeply equal [] ») | **NON, rouge aussi** | préexistant |

Aucun rouge neuf.
