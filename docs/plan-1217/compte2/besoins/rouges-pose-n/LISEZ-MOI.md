# Rouges préexistants de la pose n (C2-PATCHS-EN-CHAINE-N, lot I48, 19.12.2026)

Il s'agit des 2 rouges vus par C2-PATCHS-SQL sur `reprise/pose-1218-n-essai`, sans aucun patch. Tous deux sont reproduits sur
d740a110be nu (UTC et Berlin), avec le même test en échec.
**Le compte 1 (DOSSIER) les a corrigés de son côté** : `reprise/dossier-rouges-n-1218` @ c4631e4c39. Le patch du compte 2 pour
concept-reste, fait en parallèle, est donc **retiré, sans objet** (doublon). Les causes trouvées des deux côtés concordent.

## concept-reste-1213 ① (cause : compte 2)

- Le test : `src/modules/zwillingRegler/__tests__/concept-reste-1213-pglite.test.js:73`.
- La cause : `20261219503600_v2_chat_ereignis.sql` (F16, `reprise/c2-chat-ereignis-1219` @ cc0e8ad3db, fusionnée dans n par 51c5c4ff48)
  redéfinit `zwilling_ereignis_profile` et `_titel` après 170000. Elle garde chaque ligne des deux corps de 170000 : 0 ligne manquante,
  sur 35 et sur 16.
- Correctif retenu : celui de DOSSIER (`SPAETER = [503600]`, sur-ensemble vérifié ligne à ligne).
  - Vert sur la chaîne complète, en UTC et en Berlin.
  - Notre version, équivalente, avait sa contre-épreuve : une ligne retirée de 503600 → rouge.

## 7-ereignis-start ⑥ (cause : compte 1)

- L'erreur : `Inverse 20261213730000 refusé : un corps posé par 20261213730000 a été redéfini par une migration plus récente`.
- La cause : `20261218200000_v2_ueberwachung.sql` (REPRISE, 43b0533382, V2-TERRAIN R8-1) redéfinit `zwilling_fakten_melden`, posée par 730000.
  La garde md5 de l'inverse de 730000 refuse donc (lignes 16-20 du fichier rollback).
- Ce n'est pas 503600.
- Correctif DOSSIER c4631e4c39 : 200000 ajoutée à `NACH_661000`, `toHaveLength(3)`.

### ⚠ Conflit à la fusion avec SQL 07 (F44)

- Le SQL 07 (506206 chez nous, **595600** chez DOSSIER dans `reprise/dossier-c2-patchs-n-1218` @ 00702d4079) ajoute LUI AUSSI un 3e
  élément à `NACH_661000`, avec lui aussi `toHaveLength(3)`.
- Les deux branches du compte 1 entrent donc en conflit sur ces 2 lignes.
- Résolution prouvée sur la chaîne complète (vert en UTC et en Berlin) :
  ```js
  const NACH_661000 = ["20261213730000_n4_zwilling_objekt_material", "20261213730700_n4_zwilling_ereignis_n3_material",
    "20261218200000_v2_ueberwachung",                     // DOSSIER
    "20261219506206_zwilling_ereignis_frist_vorwaerts"]   // ou 20261218595600_… chez DOSSIER
  // …
  expect(NACH_661000).toHaveLength(4);   // [1] reste 730700
  ```
- L'ordre est l'ordre de pose, et la boucle le défait à rebours (F44, puis 200000, 730700, 730000).
- Chez DOSSIER, 595600 trie avant 20261219…, mais après 200000. L'ordre `[730000, 730700, 200000, 595600]` reste donc chronologique.
