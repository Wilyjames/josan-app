# HYGIÈNE BASE — KIT DE POSE (branche coord/hygiene-pose), 2e version

Relectures : e4c70b93d (migrations : ACCEPTÉ, 1 Majeur et 4 Mineurs, corrigés en place) et 33fc49d93 (kit 164a6224f : accepté pour le staging, rejeté pour la prod à cause de l'empreinte sous trafic ; corrigé ici). Rien n'est posé avant le verdict de la seconde relecture.

## Les cinq fichiers, dans l'ordre (manifeste du kit)
| # | Version | Fichier | sha256 (12) | Effet en prod |
|---|---|---|---|---|
| 1 | 20260912155000 | t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn | 0fcfe2eb4c0c | aucun (type et table existent) ; inscription au registre |
| 2 | 20261106150300 | hygiene_h6_aufbewahrung_register | a7195e2e35e5 | schéma archiv, registre, fonction, cron `aufbewahrung-inventar` (le 3 du mois, 04:17 UTC) : **11 tâches cron actives au lieu de 10** |
| 3 | 20261106150310 | hygiene_h6_eventlog_kv_tage_archivieren | 8c0f029f5dc9 | table de copie vide, fonction à blanc par défaut |
| 4 | 20261106150320 | hygiene_h9_speicher_befunde_markieren | bdd71c845202 | table de marquage vide, fonction à blanc par défaut (taille comparée, R3) |
| 5 | 20261106150330 | hygiene_c_eventlog_stand_ohne_transition | b83661600370 | les 3 trg_39_eventlog_stand_* passent au niveau ligne avec WHEN, + trg_39z_eventlog_stand_nach ; 53 déclencheurs sur app_state, 0 table de transition |
Empreinte du manifeste (marque `--zweimal`) : `manifestHash()` du kit, affichée par `--trocken`.

## Pourquoi pas `supabase db push --include-all`
`--include-all` pousse TOUTE migration locale absente du registre distant, dont **20261105030100** (tenue hors prod). Le kit joue fichier par fichier (Management API) : chaque fichier part avec son inscription au registre, dans UNE seule requête. Si la CLI est malgré tout utilisée : `--dry-run` d'abord, et la liste doit être exactement les cinq versions ci-dessus.

## Gestes
```
node scripts/v10/hygiene-base/pose/pose-hygiene.mjs staging --trocken      # manifeste et sha256, aucun appel
SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs staging --zweimal
# puis la mesure C sur le staging : scripts/v10/hygiene-base/c-mesure-staging.sql (avant ET après)
SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs produktion
```
- **staging --zweimal** : VORHER, puis pose et inscription (une requête par fichier), puis NACHHER. Ensuite les cinq fichiers sont rejoués une fois, NACHHER est refait et doit donner un état identique. Après succès, la marque `hygiene-pose zweimal ok <manifeste> <heure>` est posée en commentaire du schéma `archiv` du staging (une métadonnée).
- **produktion** : refusée sans les cinq versions au registre du staging, ET sans la marque `--zweimal` de CE manifeste sur le staging. `--zweimal` y est refusé.
- Code de sortie : 0 = posé et contrôlé. 1 = « CHAÎNE ARRÊTÉE : … ». Si l'arrêt survient APRÈS la pose, le message commence par **« VERSIONS POSÉES : … — registre relu — ÉCARTS : … »** : les versions sont posées, le registre a été relu, et seuls les écarts nommés sont à examiner. Ne pas rejouer à l'aveugle ni défaire.

## Ce qui est un écart, et ce qui ne l'est pas (sous trafic)
- **Écart** (strict) : la famille `state:eventlog_archiv_tag_*` (figée depuis le 02.11) a bougé ; une clé `file:`/`foto:` présente AVANT a disparu ou changé ; un objet, un droit, un déclencheur ou le cron ne sont pas comme attendu ; un appel à blanc a écrit ; le second passage diffère ; une version manque au registre ; 20261105030100 y apparaît.
- **Pas un écart** (journalisé « info ») : le nombre total de clés, les clés et objets NEUFS. La vie continue pendant la pose.

## Ce que NACHHER doit lire (les deux mondes)
Schéma archiv et trois tables présents ; tankbeleg_zuordnungen présente ; 1 tâche `aufbewahrung-inventar` ; anon et authenticated sans usage d'archiv, sans EXECUTE sur les 3 fonctions, sans SELECT ; sur app_state, 0 table de transition et trg_39z présent.
`archiv_journal_n` et `archiv_speicher_n` ne sont exigés à 0 que par le passage qui pose 150310 ou 150320 (tables neuves). **Après les gestes 2 et 3 ci-dessous, un passage de contrôle du kit les lit sans les exiger** : il saute tout et reste vert.
Appels à blanc attendus en PROD (mesures du 06.11) :
- `eventlog_kv_tage_archivieren(false)` : kv_schluessel 121, kv_octets ≈ 40 253 086, kopiert 0 ;
- `speicher_befund_markieren(false)` : doublon 12 (≈ 16,8 Mo), file_ohne_index 2, objekt_ohne_kv 1, file_leer 1, kv_auch_im_bucket = seulement les clés de même nom ET de même taille ; read_from_dateien « dual », purge_kv_moeglich false.
Ce sont des chiffres à LIRE, pas des écarts : ils changent avec la vie de la base.

## Après la pose : trois gestes À PART, chacun une décision
1. `select public.aufbewahrung_inventar();` (sinon, le cron le fera le 3).
2. `select public.eventlog_kv_tage_archivieren(true);`, attendu `nicht_gesichert = 0` (≈ 40 Mo écrits dans archiv ; app_state intact).
3. `select public.speicher_befund_markieren(true);` (archiv seulement).
Aucune suppression n'est préparée.

## Rollback (du dernier au premier)
- 150330 : les 4 `drop trigger` et les 3 `create trigger` de l'en-tête de 20261106150330 (les anciens déclencheurs d'instruction avec transition) ;
- 150320, 150310 et 150300 : comme dans leurs en-têtes (drop des fonctions, des tables d'archiv et de la tâche cron) ;
- 155000 : rien à défaire.
Puis `delete from supabase_migrations.schema_migrations where version in (…)` pour les versions retirées (le registre de la plateforme, pas une donnée), et `comment on schema archiv is null` si le schéma reste.

## Banc du kit
`src/__tests__/hygiene-base/pose-hygiene-kit-pglite.test.js`, 17 cas, sur un monde PGlite migré SANS les cinq fichiers, avec les droits par défaut de la plateforme et 030100 hors registre :
- refus d'un fichier retouché et d'un nom interdit (k11) ;
- prod refusée sans registre, sans version ou sans marque `--zweimal` ;
- **staging `--zweimal` sous trafic (K1)** : chaque fichier part avec son inscription en une requête, et il est rejoué exactement une fois (k7) ;
- passage de contrôle après les gestes 2 et 3 ;
- prod après le staging ;
- K4, k5, k8, k4, k10, k12 ;
- 3e passe (06.11) : L1 (chaque requête de fichier, pose et ×2, commence par `set local lock_timeout = '5s';`), L2 (erreur pendant la pose du 2e fichier : « VERSIONS POSÉES : <1er> — registre relu : … — ÉCHEC pendant la pose de … »), L3 (exception au second passage : même sortie, pas de marque), v10 (sans `--zweimal`, la marque reste intacte), v9, v11, v14.

K1 était ROUGE sur l'ancien kit 164a6224f (« a BOUGÉ » sous trafic), mesuré. **13 mutants du kit tués sur 13.**

3e passe : ① L1, L2 et L3 ROUGES sur le kit d3b78d05b, mesuré. **18 mutants du kit tués sur 18** (L1 ×3, L2 ×2, L3, v9 ×3, v10, v11, v14, k10, k4, k12, ③, K4, k5).
Si le verrou n'est pas obtenu en 5 s, la requête du fichier échoue entière (transaction implicite) : rien de ce fichier n'est posé ni inscrit, et la chaîne s'arrête avec « VERSIONS POSÉES : … ». On relance hors des pointes.
