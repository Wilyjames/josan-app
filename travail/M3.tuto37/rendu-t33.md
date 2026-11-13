RENDU T33 (tutoriel des profils bureau) — M3.tuto37

- Tête : m3/t33-37-1113 @e8248a5b8e9a2984e1787b8b9ae9b21e53365b04, branche neuve depuis ee18deeb2c (3 commits neufs repris par cherry-pick de m3/t33-1112 @96f8797043, sans conflit). 0 signature. App.jsx 22520 (non touché). 9 fichiers, src/modules/tutorial seulement + RAPPORT. Aucun interrupteur (aucun droit ni vue retiré), aucune migration.
- 4 bis : lecteurs-complets.mjs ee18deeb2c e8248a5b8e → 1476 bancs, md5 4de3cefc101e0dcd764a3666140608ae (liste : travail/M3.tuto37/t33-lecteurs-4bis.txt).
- Joués par moi : 1393 fichiers (liste moins 83 bancs navigateur), lanceur v2 @497c453ffc, ./node_modules/.bin/vitest, env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u CHROME_PATH. Fichiers verts 1388/1393 ; tests 13933/13941 (5 échecs + 3 sautés de base). « tentatives sortantes : 0 ».
- Rouges (5) | vert sur la prod ee18deeb2c ?
  - src/__tests__/audit-gesten-und-gardes.test.js ③ | NON, rouge identique (message complet identique)
  - src/__tests__/audit-knopf-ohne-grund.test.js | NON, rouge identique (préexistant connu → 37)
  - src/__tests__/wortlaut-532-stammdaten-fiche-pglite.test.js ⑪ | NON, rouge identique (rouge déclaré du 35)
  - src/__tests__/banc-ohne-prod/build-ohne-variablen.test.js ④ | NON, rouge identique
  - src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js ② | NON, rouge identique
  → aucun rouge neuf.
- Bancs navigateur : 83 (fermeture d'imports qui atteint playwright/chromium), NON lancés par moi, envoyés en DEMANDE à M2.nav37 : travail/M3.tuto37/nav-t33.txt, critère vert = aucun rouge neuf face à ee18deeb2c, tentatives sortantes 0.
