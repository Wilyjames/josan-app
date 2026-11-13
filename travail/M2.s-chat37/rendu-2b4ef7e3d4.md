# RENDU M2.s-chat37 — « Quelle fehlt » au réveil d'Android
- Branche m2/s-chat37-1113 @2b4ef7e3d4 (ls-remote vérifié), base ee18deeb2c (prod 36). Auteur M2.s-chat37 <m2@bus>, 0 signature. App.jsx 22520 / styles.js 21440 / roles.js 1901 inchangés. Aucune migration.
- Interrupteur read_from « lesen:fehler_gnade » = "an" ; AUS par défaut = comportement d'aujourd'hui. Fiche docs/schalter/lesen-fehler-gnade.md.
- Banc rouge → vert : src/__tests__/s-chat37-1113/quelle-fehlt-gnade.test.jsx — ee18 : 8 rouges / 3 verts ; tête : 11/11.
- 4 bis : lecteurs-complets.mjs ee18deeb2c..2b4ef7e3d4 → 5972/7577 (78,8 % < 80 %), md5 e59a983e459fe5652cbec53c9529040f.
- Joué : tout.txt = lecteurs ∪ ensemble fixe ∪ 62 de balayage (6034 entrées, dossiers développés) → 6010 fichiers, 55233 tests : 55218 verts, 6 rouges, 9 sautés (skip du banc lui-même). Le seul non joué : un fichier « .rouge » (pas un banc).
- Méthode : worktree propre, piège v2 @497c453ffc, headless-shell en montage privé (méthode nav37), env -u CHROME_PATH -u VITE_SUPABASE_*, node node_modules/vitest/vitest.mjs run, MW=4. « tentatives sortantes : 0 » (piege.log vide).

| rouge (tête) | rouge aussi sur ee18 ? |
|---|---|
| wortlaut-532-stammdaten-fiche-pglite ⑪ | OUI (déclaré 35) |
| audit-knopf-ohne-grund | OUI |
| banc-ohne-prod/build-ohne-variablen « monde produktion » | OUI |
| lauf4/sceaux-morts-aucun-de-plus ② | OUI |
| audit-gesten-und-gardes ③ | OUI (rejoué seul sur worktree ee18, même méthode, 0 tentative) |
| parcours-086-1111/lage-dokument-auffaelligkeit-browser F1 | OUI (rejoué seul sur worktree ee18, même méthode, 0 tentative) |

0 rouge neuf. (banc-vergleich ② et r3638 verts dans ce rejeu.)
