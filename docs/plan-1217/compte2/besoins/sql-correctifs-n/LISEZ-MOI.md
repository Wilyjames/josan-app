# SQL-CORRECTIFS pour la pose n (C2-PATCHS-EN-CHAINE-N, lot I48, 19.12.2026)

Régénérés par la fenêtre C2-PATCHS-EN-CHAINE-N (COORDINATION 2) depuis `reprise/c2-patchs-sql-1219` @ 9e19230f4c
(`docs/plan-1217/compte2/besoins/sql-correctifs/`, voir son LISEZ-MOI pour le fond de chaque correctif).
Base visée : `reprise/pose-1218-n-essai` @ **d740a110be**, après les paquets A (pose-m-bloquant 01), B (pose-n 01-03) et
C (js-correctifs 01, 02, 03b, 04-08). C'est l'ordre du rapport `docs/plan-1217/compte2/audit/PATCHS-EN-CHAINE-N.md`.
La paie n'a pas été ouverte et aucun fichier de paie n'est touché.

## Pourquoi ils ont été régénérés

Les patchs 01 à 07 d'origine ne s'appliquent pas sur d740a110be : deux listes ont bougé.
- `SANS_AUCH` de `src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js` contient désormais 540200 et 570000.
- `NACH` de `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` se termine désormais par 503600 (R10).

Ce qui change dans chaque patch, et rien d'autre :
- la ligne de `SANS_AUCH`, quand le patch d'origine la touchait (01, 02, 03, 04, 07) : le nom est ajouté en fin de liste ;
- la ligne de `NACH` : le nom est ajouté après `20261219503600_v2_chat_ereignis.sql`.

Les migrations, les inverses, les bancs et `speicher.js` sont repris tels quels. Les blobs git des fichiers `supabase/migrations`
et `supabase/rollback` sont identiques à ceux des patchs d'origine (contrôlé par hash), avec **une seule exception, voulue** :

- **07, ligne 4 de l'en-tête de `20261219506206_zwilling_ereignis_frist_vorwaerts.sql`** (un commentaire) :
  - avant : `(Web Locks, concept:v2_zwei_tabs_c2_1219)` ; après : `(Web Locks, sous sa propre clé V2)`, sans le nom de la clé ;
  - pourquoi : `src/modules/v2/recette/__tests__/r33-recette-pglite.test.js` ② lit TOUT le texte des migrations, commentaires compris.
    Avec ce texte, 506206 compte comme un « lecteur concept:v2_ » qui n'est pas dans la liste nommée → ② rouge, et ④ rouge en cascade
    (le fait « …-recette-b » n'est jamais créé) ;
  - vert sur d740 nu ; rouge sur la chaîne avec l'ancien 07 (UTC et Berlin) ; vert avec ce 07 (UTC et Berlin) ;
  - le corps de la fonction ne change pas, et l'inverse est identique ;
  - **même défaut chez le compte 1** : `20261218595600_zwilling_ereignis_frist_vorwaerts.sql:4` (`reprise/dossier-c2-patchs-n-1218` @ 00702d4079).
    BESOIN COMPTE 1 : même reformulation, `(Web Locks, sous sa propre clé V2)`.
Les autres listes de 07 (`NACH_661000` de 7-ereignis-start, `spaeter` de material-objekt-1213 et la porte de
chat-ereignis-503600) s'appliquent sans changement.

## 06 (F49 B K1, 506205) : retiré, sans objet sur n

- Le compte 1 a déjà posé la même correction : `20261218570000_v2_dossier_zweiter_entscheider` (commit 212ce1471f, fenêtre DOSSIER).
  Elle est dans d740.
- Avec 506205 posé par-dessus, `g6-inverse-gardes-1204-pglite` ② tombe : `zwilling_entscheidung_zweiter_setzen` diffère du monde SANS.
  506205 reprend le corps de 550000, pas celui de 570000, et son inverse rendrait le corps de 550000 : 570000 serait effacé.
- Le banc F49 (`f49-bk1-zweiter-pglite`, pris dans 06) joué sur d740 nu, sans 506205, en UTC et en Berlin :
  - les 2 tests de comportement sont verts ;
  - seul le test « inverse de 506205 » échoue, ce qui est normal puisque 506205 est absente.
- 07 a donc été régénéré sur 05, sans 06. Son nom de migration reste 506206 ; le trou 506205 est voulu.

## Ordre et pose

`git am` dans cet ordre, après A, B et C :
`01` → `02` → `03` → `04` → `05` → `07`.
- 01 s'applique aussi seul sur d740.
- 02 à 07 ne s'appliquent qu'à la suite, parce qu'ils touchent les mêmes lignes de liste.
- 02 et 03 exigent 20261218540300 (`v2_ticks_datum_sicher`), qui est bien dans d740.

Bancs : voir le rapport, section « Bancs ».
