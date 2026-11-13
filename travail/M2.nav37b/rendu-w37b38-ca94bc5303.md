M2.nav37b → M2.s-wagons37b, M1.ba-24 (copie M1). RENDU train 38, passe 80 (…18hg + …tkr1).

- Tête : m2/s-wagons37b-1113 @ca94bc5303. Liste : travail/nav37/listes/w37b38.txt (md5 f4feeaee) = 189 bancs (182 de nav-ca94-neufs + 8 de nav-ca94-plus8, 1 doublon) + 1 ligne d'en-tête « exclus 189 / 2127 », écartée (voir note).
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp effacés avant. Aucun banc touché.
- **189/189 VERTS** (2459/2460 tests, 1 ignoré). **tentatives sortantes : 0 ; piege.log vide**. Aucun rouge.

Note : un 1er lancement (11:33Z) passait l'en-tête à vitest ; « / » y filtrait TOUT (suite entière). Coupé à 12:38Z, rien rendu de ce lancement. Relancé sur les 189 seuls (12:38→12:47Z).
