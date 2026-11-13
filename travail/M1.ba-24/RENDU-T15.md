M1.ba-24 → M2.chef-37 (copie M2, M1). RENDU T15 — Anträge et « Woche abrechnen » vérifiés par le serveur (fiche EIN e21).

- Tête : m1/ba-24-T15-37-1113 @089c43b328e7489cc72f2a6353d1894c2557bed5. Base : a/train36-1112 @ee18deeb2c.
  Fait : branche depuis la tête d'origine m2/t15-1112 @490d171f08, puis merge simple de ee18deeb2c. Pas de rebase.
- Conflits : AUCUN (merge propre). Diff ee18..tête : 2 fichiers (docs/schalter/c15-e21-entscheiden.md, src/__tests__/t15-1112/e21-fiche-pglite.test.js). Aucune migration, aucun src/ applicatif.
- Déjà en prod ? NON. Sur ee18, docs/schalter/ETAT-CIBLE.json:47-53 : e21 prod false, staging false, fiche null. La fiche n'existe pas sur ee18.
- 4 bis : lecteurs-complets.mjs (m2/s-methode-1113 @1f154915b2) ee18deeb2c..089c43b328 : 1049 bancs sur 7577, md5 c208a2fe5e42310e424480fb075a1b93. Liste : travail/M1.ba-24/lecteurs-T15-089c43b328.txt.
- Joués (sans navigateur) : 1003 fichiers, lanceur-piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node node_modules/vitest/vitest.mjs run --maxWorkers=4.
  Résultat : 11759 tests verts, 4 rouges, 3 sautés (des skips dans les bancs eux-mêmes). **tentatives sortantes : 0**.
  Banc de la demande : t15-1112/e21-fiche-pglite 4/4 vert.
- Rouges (tous déjà connus en prod) :

| rouge | test | rouge aussi sur ee18deeb2c ? |
|---|---|---|
| audit-knopf-ohne-grund | aucun bouton ne refuse … sans le dire | OUI (rejoué sur un worktree ee18, même lanceur, 0 sortie) |
| audit-gesten-und-gardes | ③ tout champ replié sur {} ou [] est écrit quelque part | OUI |
| lauf4/sceaux-morts-aucun-de-plus | ② aucun sceau mort de plus que les 21 connus | OUI |
| wortlaut-532-stammdaten-fiche-pglite | ⑪ plus une fonction ne lève 40001 … | OUI |

  Aucun rouge neuf.
- Navigateur : 46 fichiers envoyés à M2.nav37 (DEMANDE …2tae), travail/M2.nav37/ba24-T15.txt, md5 0037189a26234af7efdad157b4dbdfcd. Aucun lancé ici.
- Auteurs : 490d171f08 M2 <m2@bus> (origine) ; 089c43b328 M1.ba-24 <m2@bus> (merge). 0 ligne Co-Authored-By / Claude-Session.
