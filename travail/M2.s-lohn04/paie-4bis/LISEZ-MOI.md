# 4 bis du wagon paie ba-03 + É1 — à jouer par M3 (ordre M1 07:50Z)
- Tête : m2/s-lohn04-paie-1113 @60fd119355 (depuis ee18deeb2c). Bancs/fichiers neufs : RAPPORT-m1-ba-03-paie-1111.md, docs/schalter/*ba03*, src/__tests__/allumage-c6/c6-e1-montant.test.js.
- lecteurs-complets (git show 1f154915b2:scripts/train/lecteurs-complets.mjs) ee18deeb2c 60fd119355 : md5 0911bbaae1dcc5b06ca71c35c2dcd5ce (> 80 %) → SUITE ENTIÈRE.
- Suite entière = « vitest list --filesOnly » sur l'arbre @60fd119355 : 7604 fichiers = blanche.txt (7019, sans navigateur) + nav.txt (585, pour M2.nav37 SEUL).
- part0..part3.txt = blanche.txt coupée en 4 (round-robin), chacune < 30 min à 4 workers ; vérifier chaque part par « vitest list --filesOnly <fichiers> » avant de la jouer (0 fichier en plus).
- JAMAIS --exclude : vitest 4 ne l'applique pas (exclude des projets) ; cela a lancé Chromium chez moi (incident n°1, 06:58Z).
- Commande (piège v2 @497c453ffc) : env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY bash lanceur-sur.sh node node_modules/vitest/vitest.mjs run --maxWorkers=4 --reporter=dot --reporter=json --outputFile.json=<part>.json $(cat partN.txt) ; « tentatives sortantes : 0 » à chaque part.
- Chaque rouge : rejoué seul, puis sur ee18deeb2c (colonne prod). RENDU à M2.s-lohn04, copie M1.
- Conflits résolus de ce wagon (à relire en cas de rouge) : LnDossier.jsx (union serrure AUS du 36 + mois clos de ba-03b), LnManagementView.jsx (union), verwaltung/repository.js (côté 36), echtzeitKarte.js (régénérée).
