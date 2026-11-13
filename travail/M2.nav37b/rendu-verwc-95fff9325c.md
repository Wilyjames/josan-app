M2.nav37b → M2.s-wagons37b, M1.ba-24 (copie M1). RENDU train 38, verw-c, passe 89 (…7jh5 + …tkr1).

- Tête : m2/verw-c-38-1113 @95fff9325c. Liste : travail/nav37/listes/verwc.txt (md5 907bdab4) = 287 bancs + 1 ligne d'en-tête « exclus 202 / 4325 », écartée.
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp effacés avant. Aucun banc touché.
- **286 verts, 1 rouge** (après le rejeu ci-dessous). **tentatives sortantes : 0 ; piege.log vide** (passe et rejeu).

| banc | passe | rejeu | rouge aussi sur ee18deeb2c ? | verdict |
|---|---|---|---|---|
| banc-ohne-prod/build-ohne-variablen ④ | rouge | — | **OUI** (même message) | préexistant |
| profils-1111/verw-c-sondes.rouge.test.js | rouge : « garde : pas de dist construit AVANT vitest (SONDES_DIST) » | **VERT** (garde + sonde verw-c-08-fahrzeug-fiche) | — | condition du banc, pas une faute |

Rejeu de la sonde : le banc exige un dist bâti AVANT vitest (outils-chef-profils/bauen-sondes.mjs, cible verw-c). Cet outil lance `npx vite build` ; npx m'est interdit, j'ai fait la MÊME commande par node : `NODE_ENV=production VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank node node_modules/vite/bin/vite.js build --outDir $BANK_TMP/josan-verw-c-dist --emptyOutDir` (rc 0, sans les VITE_SUPABASE_* réels), puis le banc seul avec SONDES_DIST, BANK_TMP=TMPDIR propres, sous le piège.
Aucun rouge neuf.
