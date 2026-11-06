# HYGIÈNE BASE — KIT DE POSE (branche coord/hygiene-pose)

Rien n'est posé avant le verdict de la relecture adverse (coord/preuves-hygiene) sur le RENDU ea41081717 (patch-id 09ebd12c3fd0). Cette branche part de coord/hygiene-base 5b3d92f69 et n'ajoute que le kit, sa notice et son banc : aucune migration, aucun code d'app.

## Les quatre fichiers, dans l'ordre
| # | Version | Fichier | sha256 (12) | Effet en prod |
|---|---|---|---|---|
| 1 | 20260912155000 | t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn | 0fcfe2eb4c0c | aucun (type et table existent déjà) ; inscription au registre seulement |
| 2 | 20261106150300 | hygiene_h6_aufbewahrung_register | 877928348ee7 | schéma archiv, table du registre, fonction, cron `aufbewahrung-inventar` (le 3 du mois, 04:17 UTC) |
| 3 | 20261106150310 | hygiene_h6_eventlog_kv_tage_archivieren | 8c0f029f5dc9 | table de copie vide, fonction (à blanc par défaut) |
| 4 | 20261106150320 | hygiene_h9_speicher_befunde_markieren | 1a823a1c6167 | table de marquage vide, fonction (à blanc par défaut) |

## Pourquoi pas `supabase db push --include-all`
20260912155000 est daté dans le passé, et `db push` le refuserait sans `--include-all`. Or `--include-all` pousse AUSSI toute migration du dépôt absente du registre, dont **20261105030100** (tenue hors prod exprès). Le kit passe donc par le SQL direct (Management API), fichier par fichier, puis inscrit (version, name) au registre, comme les trains 3 et suivants. Si tu préfères malgré tout la CLI : `--include-all` seulement sur un dépôt où 030100 est déjà au registre du monde visé, ce qui n'est pas le cas de la prod.

## Gestes
```
node scripts/v10/hygiene-base/pose/pose-hygiene.mjs staging --trocken      # manifeste et sha256 seulement, aucun appel
SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs staging --zweimal
SUPABASE_ACCESS_TOKEN=… node scripts/v10/hygiene-base/pose/pose-hygiene.mjs produktion
```
- **staging --zweimal** : VORHER (empreintes d'app_state : famille du journal, file:/foto:, total ; nombre d'objets de storage), puis pose et inscription, puis NACHHER (objets, cron, droits, deux appels À BLANC), puis empreintes INCHANGÉES. Ensuite les quatre fichiers sont rejoués une seconde fois et NACHHER refait : l'état doit être identique.
- **produktion** : refusée tant que le registre du STAGING ne porte pas les quatre versions. `--zweimal` y est refusé. Même chaîne que le staging, en un passage.
- Code de sortie nu : 0 = posé et contrôlé ; 1 = « CHAÎNE ARRÊTÉE : … », la raison en clair. Le jeton n'est jamais affiché.

## Ce que NACHHER doit lire (les deux mondes)
schema archiv et trois tables présents ; tankbeleg_zuordnungen présente ; 1 tâche `aufbewahrung-inventar` ; anon et authenticated : aucun usage du schéma archiv, aucun EXECUTE sur les trois fonctions, aucun SELECT ; archiv.eventlog_kv_tage = 0 ligne et archiv.speicher_befunde = 0 ligne (la pose ne copie ni ne marque rien).
Appels à blanc attendus en PROD (d'après les mesures du 06.11) :
- `eventlog_kv_tage_archivieren(false)` : kv_schluessel 121, kv_octets ≈ 40 253 086, neu 121, kopiert 0 ;
- `speicher_befund_markieren(false)` : doublon 12 clés (17 clés en 5 groupes, moins les 5 références), ≈ 16,8 Mo ; file_ohne_index 2 (≈ 884 Ko) ; objekt_ohne_kv 1 (≈ 6,6 Ko) ; file_leer 1 ; kv_auch_im_bucket ≈ 53 à 65 ; read_from_dateien « dual », purge_kv_moeglich false.
Un écart à ces chiffres n'arrête pas la chaîne (ils changent avec la vie de la base), mais il se lit et se signale.

## Après la pose : trois gestes À PART, chacun une décision
1. Premier inventaire (écrit seulement dans archiv) : `select public.aufbewahrung_inventar();` (sinon, le cron le fera le 3).
2. Copie du journal (≈ 40 Mo écrits dans archiv, app_state intact) : `select public.eventlog_kv_tage_archivieren(true);`, attendu `nicht_gesichert = 0`.
3. Marquage du stockage (archiv seulement) : `select public.speicher_befund_markieren(true);`.
Aucune suppression n'est préparée. Retirer les clés du journal d'app_state ou purger les `file:` sera une décision et un fichier à part.

## Rollback (par fichier, du dernier au premier)
- 150320 : `drop function if exists public.speicher_befund_markieren(boolean); drop table if exists archiv.speicher_befunde;`
- 150310 : `drop function if exists public.eventlog_kv_tage_archivieren(boolean); drop table if exists archiv.eventlog_kv_tage;`
- 150300 : `select cron.unschedule('aufbewahrung-inventar'); drop function if exists public.aufbewahrung_inventar(); drop table if exists archiv.aufbewahrung_register;`
- 155000 : rien à défaire (aucun effet sur une base déjà migrée) ; retirer la ligne du registre seulement si on le veut.
Puis `delete from supabase_migrations.schema_migrations where version in (…)` pour les versions retirées. C'est le registre de la plateforme, pas une donnée.

## Banc du kit
`src/__tests__/hygiene-base/pose-hygiene-kit-pglite.test.js` (6 cas) : un monde PGlite migré SANS les quatre fichiers, avec les droits par défaut de la plateforme (SUPABASE_STANDARDRECHTE) et 030100 hors du registre. Il vérifie le staging --zweimal, le rejeu sauté, le refus de la prod sans témoin, le refus d'un fichier retouché (sha256), l'arrêt d'une migration qui toucherait app_state, et que 030100 n'est jamais inscrite. 5 mutants du kit tués (témoin du staging, empreintes, sha256, saut du registre, registre absent).
