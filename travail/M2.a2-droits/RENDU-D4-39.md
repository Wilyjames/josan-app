# RENDU D4 rueckzahlung-garde — train 39 (M2.a2-droits, 13.11 22:40Z)
- Branche m2/a2-droits-d4-39-1113 @c7f7bbaece, base a/train38-1113 @08b744651f. 0 signature ; App.jsx/styles.js/roles.js/src/lib NON touchés (22520/21440/1901). Aucun jeton tenu.
- Contenu :
  - client src/modules/kraftstoff/repository.js : 5 lignes REMPLACÉES, 0 insérée, sous read_from["kraftstoff:rueckzahlung_nur_genehmigt"]="an" ; AUS = comportement d'avant.
  - migration 20261113432930_kraftstoff_rueckzahlung_nur_genehmigt.sql (md5 926f4842) : OUI A.mig …rx9j + complément …xsxo ; sondes a/mig-1111 @68da573548 docs/a-mig-34/sondes-432930.sql. trg_12_fuelreq_rueckzahlung_genehmigt (BEFORE, when state:fuelreq, rang 10/64), sortie immédiate sous AUS, 23514 en allemand, revoke public/anon/authenticated, jumeau probe_* (dokumente_probe_wachen_angleichen).
  - manifeste ausstehend["20261113432930"] (4 objets) : db-manifest vergleich 0 écart. Fiche docs/schalter/kraftstoff-rueckzahlung-nur-genehmigt.md (pas d'entrée ETAT-CIBLE : garde lue par app_state_schalter_an).
- Bancs du lot : src/__tests__/rueckzahlung-garde/ client 20/20 (8 rouges sur 08b7), pglite 26/26 (14 rouges sans la migration ; AUS = tout passe ; anon 42501).
- 4 bis : lecteurs-complets 08b744651f..c7f7bbaece = 4612/7839 (md5 9d534f703b901483972a67124ebe0d44) < 80 % → la liste. blanche.mjs : 4318 propres (md5 021d1fbd) joués ici ; 294 nav → M2.nav37 (…nm60, en file).
  - Piège v2 @497c453ffc, env -u CHROME_PATH/VITE_SUPABASE_URL/ANON_KEY, json, 15 lots : tentatives sortantes 0 sur les 15.
  - Prévus 4318, joués 4318 (par nom, 0 manquant) ; 4311 verts, 7 rouges ; tests 41850/41880 (18 ignorés). Lots m-000..m-003 rejoués sur la tête finale (le 1er passage a trouvé 3 rouges D4 + 1, corrigés).

| rouge | seul sur D4 | seul sur 08b744651f | verdict |
|---|---|---|---|
| lauf4/kontrollen ①⑦ | rouge | rouge, même message | préexistant |
| lauf4/leser-anker-poser ⑬ | rouge | rouge, même message | préexistant |
| lauf4/liens ④⑦⑧⑨⑩ | rouge | rouge, même message | préexistant |
| lauf4/sceaux-morts ② | rouge | rouge, même message | préexistant (déclaré) |
| w2-datenschicht | rouge | rouge, message identique (md5 3c87e49c) | préexistant |
| lot-f-lesen-1111/dokumente-seit-pglite | vert 7/7 | vert 7/7 | charge |
| hygiene-base/c-eventlog-stand-ohne-transition ⑤ | n 102 | n 101 (déjà ≠ 99) | ACTE DE REGISTRE du chef au gel (+ trg_12_fuelreq_rueckzahlung_genehmigt), VERDICT chef-37 …1z5y |

Aucun rouge NEUF. Reste : les 294 nav chez nav37. Allumage de la clé : après la pose de 432930 (staging puis prod), geste M4.
