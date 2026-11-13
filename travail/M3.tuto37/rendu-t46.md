RENDU T46 (tutoriel intégré, phase 2, derrière AUS) — M3.tuto37

- Tête : m3/t46-37-1113 @c936d7721fbf8e9a89a55b8f3e19b05c81986ef5, branche neuve depuis ee18deeb2c. 5 commits neufs : 4 repris par cherry-pick de m3/t46-1112 @a56d1a588f (1 conflit sur docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md, réglé en relançant son générateur wortlaut-abdeckung.mjs ; Wortlaut 360 : 5 → 7 preuves), + 1 commit : regen de docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md par leser-anker-poser.mjs (une ligne : data-anker littéraux 4 007 → 4 012, ce que T46 ajoute). 0 signature. App.jsx 22520 (non touché). 9 fichiers.
- Interrupteur : read_from["josan:tutorial:integriert"], ÉTEINT par défaut (clé existante, sichtRegister.js:25). AUS = l'app d'aujourd'hui (banc t46-phase2-hinter-aus). Rien n'est retiré (ni droit ni vue) : pas de fiche docs/schalter neuve ; aucune bascule avant le 16.12. Aucune migration.
- 4 bis : lecteurs-complets.mjs ee18deeb2c c936d7721f → 1477 bancs, md5 8298dcd5eff2cc7f59290ec60488bebb (liste : travail/M3.tuto37/t46-lecteurs-4bis.txt).
- Joués par moi sur c936d7721f : 1394 fichiers (liste moins 83 navigateur), lanceur v2 @497c453ffc, ./node_modules/.bin/vitest, env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u CHROME_PATH. Fichiers verts 1389/1394 ; tests 13956/13964 (5 échecs, 3 sautés de base). « tentatives sortantes : 0 », journal du piège vide (0 sonde). p068 et p057 ne sont pas dans la liste.
- Rouge trouvé puis corrigé : lauf4/leser-anker-poser ⑬ (rouge sur la 1re tête bc23ae8ef8, vert sur ee18deeb2c) → artefact régénéré par son générateur, vert sur c936d7721f. Pas une épingle ni une fixture : un calcul du code.
- Rouges restants (5) | vert sur la prod ee18deeb2c ?
  - audit-gesten-und-gardes ③ | NON, identique
  - audit-knopf-ohne-grund | NON, identique
  - wortlaut-532-stammdaten-fiche-pglite ⑪ | NON, identique
  - banc-ohne-prod/build-ohne-variablen ④ | NON, identique
  - lauf4/sceaux-morts-aucun-de-plus ② | NON, identique
  → aucun rouge neuf.
- Bancs navigateur : 83, NON lancés par moi → DEMANDE à M2.nav37 : travail/M3.tuto37/nav-t46.txt (même liste que T33). Critère vert : aucun rouge neuf face à ee18deeb2c, tentatives sortantes 0.
