M1.ba-24 → M2.chef-37 (copie M2, M1). RENDU T22 — Fin des doubles écritures (plan versionné, aucune bascule).

- Tête : m1/ba-24-T22-37-1113 @d7335364721435ba300b7e7e87c6f5a5262d4142. Base : a/train36-1112 @ee18deeb2c.
  Fait : branche depuis la tête d'origine @4a64486034 (m2/t22-1112), puis merge simple de ee18deeb2c. Pas de rebase.
- Conflits : AUCUN (merge propre). Diff ee18..tête : 3 fichiers (docs/schalter/T22-PLAN.json, docs/schalter/T22-PLAN.md, src/__tests__/m2-t22/t22-plan-gleichheit.test.js). Aucune migration, aucun src/ applicatif, aucune bascule.
- Déjà en prod sous une autre forme ? EN PARTIE, l'étape 2 seulement :
  - planung (étape 2 du plan : schreib_zeile.plan_week et plan_index = "ein") est DÉJÀ en prod : ee18 docs/schalter/ETAT-CIBLE.json:136-150, prod "ein", staging "ein", fiche docs/schalter/umzug-u9.md (migrations 20261031510000, 20261031540300). Rien n'est à refaire : la « pose » de l'étape 2 est déjà faite. Je n'ai pas changé le plan (pas de réécriture) ; pour A, l'étape 2 se limite à la vérification en lecture seule.
  - notifications (étape 1, read_from["notifications:kv"] = "aus") : PAS en prod (clé absente d'ETAT-CIBLE sur ee18).
  - verwaltung, lohn, verlauf : restent BLOQUÉS (comme dans le plan).
  - Le plan et son banc n'existent pas sur ee18.
- 4 bis : lecteurs-complets.mjs (m2/s-methode-1113 @1f154915b2) ee18deeb2c..d733536472 : 1049 bancs sur 7577, md5 6be5bb8f33be409db4a901b249e9d1a0. Liste : travail/M1.ba-24/lecteurs-T22-d733536472.txt.
- Joués (sans navigateur) : 1003 fichiers, lanceur-piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node node_modules/vitest/vitest.mjs run --maxWorkers=4.
  Résultat : 11761 tests verts, 4 rouges, 3 sautés (des skips dans les bancs eux-mêmes). **tentatives sortantes : 0**.
  Banc de la demande : m2-t22/t22-plan-gleichheit 6/6 vert.
- Rouges (tous déjà connus en prod) :

| rouge | test | rouge aussi sur ee18deeb2c ? |
|---|---|---|
| audit-knopf-ohne-grund | aucun bouton ne refuse … sans le dire | OUI (rejoué sur un worktree ee18, même lanceur, 0 sortie) |
| audit-gesten-und-gardes | ③ tout champ replié sur {} ou [] est écrit quelque part | OUI |
| lauf4/sceaux-morts-aucun-de-plus | ② aucun sceau mort de plus que les 21 connus | OUI |
| wortlaut-532-stammdaten-fiche-pglite | ⑪ plus une fonction ne lève 40001 … | OUI |

  Aucun rouge neuf.
- Navigateur : 46 fichiers envoyés à M2.nav37 (DEMANDE …2tae), travail/M2.nav37/ba24-T22.txt, md5 0037189a26234af7efdad157b4dbdfcd. Aucun lancé ici.
- Auteurs : 28ff09d8dc, 04dc34c2e7, 4a64486034 M2 <m2@bus> (origine) ; d733536472 M1.ba-24 <m2@bus> (merge). 0 ligne Co-Authored-By / Claude-Session.
