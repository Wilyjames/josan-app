# Audit des migrations, Wortlaut 477

« tu doisaussi untersuchen le systeme de notification...et les migration si tout es ok sinon tu les verbessern et les optimise » (08.10.2026, le propriétaire, CEO, à 4 h 34, dans la fenêtre de coordination)

Lot de cet audit : les migrations. Les notifications sont tenues par un autre agent.

Mesuré le 08.10.2026 entre 4 h 40 et 5 h 20, en lecture seule sur les deux mondes, par la porte SQL de la maison (`scripts/v10/balayage/sql-mondes.mjs`). Outils : la garde `scripts/v10/balayage/migrations-wache.mjs` (`--ziel staging`, `--ziel production`, `--register-vergleich`), `scripts/v10/balayage/schema-vergleich.mjs`, et l'outil né pour cet audit, `scripts/v10/balayage/migrationen-477-audit.mjs`, qui refuse toute requête qui n'est pas un `select` ou un `with` sans mot d'écriture, et ne garde ni contenu de `app_state.value`, ni corps de fonction, ni commande cron (seulement des noms, des tailles et des empreintes md5, retours chariot retirés). La comparaison des deux mondes est dans `vergleich.json` à côté de ce fichier.

Aucune écriture n'a été faite en production. Le staging a été corrigé par l'outil de la maison (`scripts/v10/balayage/migration-anwenden.mjs`), qui inscrit au registre après une application réussie et relit.

## 1. Le verdict

Tout n'est pas bon. Quatre écarts réels, et deux constats sans correction parce qu'aucune preuve ne justifie d'y toucher.

Écart A, staging seulement. Cinq fonctions de reprise (`reprise_material_aus_kv`, `reprise_durchfuehrung_aus_kv`, `reprise_lohn_buero_aus_kv`, `reprise_lohn_buero_pruefen`, `uebernahme_chat_notif_dateien`) portaient au staging une version antérieure du fichier, alors que le registre du staging inscrivait 20260912150000, 170000 et 200000 comme posées. Le corps du staging parcourait le magasin par `coalesce(..., '[]'::jsonb)`, celui du dépôt et de la production par `public.als_array` et `public.als_objekt`. La production est identique au dépôt octet pour octet (retours chariot retirés), le staging ne l'était pas. Une migration enregistrée, pas appliquée telle qu'écrite.

Écart B, les deux mondes. 44 fonctions du schéma `public` portent de nouveau EXECUTE pour PUBLIC, donc pour `anon`, dont 24 `security definer` et 17 fonctions trigger. Le n°367 (migration 20260827140000, 27.08) avait fermé cette porte. Lu dans les corps : rien qui écrive sans `authorize`, mais `divergenz_offen()`, `bestaetigung_stufe(tag, nom)` et `sieht_anschlag(uuid)` répondent à un anonyme muni de la seule clé publiable.

Écart C, staging seulement. Six droits que seul le staging portait : `planung_lesequelle` (security definer, réécrit `app_config.read_from`), `reprise_material_aus_kv`, `reprise_durchfuehrung_aus_kv`, `kv_tag`, `kv_datum`, `kv_ts` étaient exécutables par `authenticated`. Le dépôt et la production les réservent à `service_role`.

Écart D, les deux mondes. Le registre ment par omission : il connaît 77 versions en production et 103 au staging, le dépôt en porte 117. Mesurées par leur effet, les 117 sont posées dans les deux mondes (0 jamais posée, 0 partielle, et les 3 migrations de lignes vérifiées par leur postcondition).

Constat E, sans correction. Aucun index ne manque sur une lecture fréquente mesurée (section 4). En ajouter serait une optimisation sans preuve.

Constat F, sans correction. `state:eventlog_archiv` grossit sans borne par décision de le propriétaire (clause 245, 02.09 : « rien n'est jeté en douce »). Le purger irait contre ses mots ; les chiffres sont donnés en section 5 pour qu'il décide.

## 2. Les deux mondes, objet par objet (avant correction)

| Genre d'objet | staging | production | seulement staging | seulement production | différents |
| --- | --- | --- | --- | --- | --- |
| tables (tous schémas utilisateur) | 444 | 237 | 207 | 0 | 0 |
| colonnes | 6 078 | 3 310 | 2 768 | 0 | 0 |
| index | 863 | 860 | 3 | 0 | 0 |
| politiques RLS | 504 | 504 | 0 | 0 | 0 |
| fonctions | 256 | 247 | 9 | 0 | 68 |
| triggers | 355 | 358 | 0 | 3 | 0 |
| grants de table (anon, authenticated, PUBLIC) | 1 039 | 1 039 | 0 | 0 | 0 |
| rôles | 17 | 17 | 0 | 0 | 0 |
| extensions | 7 | 7 | 0 | 0 | 1 |
| vues | 6 | 6 | 0 | 0 | 0 |
| types et enums | 103 | 103 | 0 | 0 | 0 |
| tâches cron | 2 | 2 | 0 | 0 | 0 |
| publication realtime | 29 | 30 | 0 | 1 | 0 |
| matrice role_permissions | 531 | 531 | 0 | 0 | 0 |
| registre des migrations | 103 | 77 | 26 | 0 | 11 |

Ce que chaque différence veut dire, lu une par une.

Les 207 tables, 2 768 colonnes, 3 index et 9 fonctions du staging seul sont les schémas `be_schluss_photo` et `be_schluss_photo_kopie`, posés par `supabase/nur-staging/`, qui ne doivent jamais aller en production. Voulu.

Les 68 fonctions différentes : 62 ne diffèrent que par des retours chariot (le staging porte des corps écrits depuis une copie Windows, la production des fins de ligne Unix), aucune différence de texte ni de droit ; 5 sont l'écart A ; 1 (`planung_lesequelle`) est l'écart C. Les autres droits de l'écart C (`kv_*`, reprises) se lisent dans la comparaison des listes de droits : 23 fonctions ont une liste de droits différente, dont 17 seulement par une entrée `authenticated` redondante avec PUBLIC, et 6 effectives.

Les 3 triggers de la production seule sont `storage.buckets.protect_bucket_control_*`, la publication de plus est une partition journalière `realtime.messages`, l'extension différente est `pg_net` (0.20.3 en production, 0.20.4 au staging) : la plateforme Supabase, pas nos migrations.

Les 11 lignes de registre « différentes » portent le même numéro, avec le nom sans `.sql` au staging et avec `.sql` en production. Cosmétique ; non touché.

Objets des bases sans trace dans le dépôt : aucune fonction, aucune vue, aucun type, aucune tâche cron. Les 11 tables sans trace sont les partitions `event_log_2026_08` à `event_log_2027_06`, créées par `event_log_partitionen_vorbereiten()`. Les index sans trace (463 en production) sont des noms générés par les contraintes (`_pkey`, `_key`) ; les 103 politiques sans trace sont nommées par les boucles `execute format(...)` des migrations du 12.09. Aucune migration appliquée à la main hors dépôt n'a été trouvée.

## 3. Sécurité : RLS, security definer et la matrice des droits

| Mesure | staging | production |
| --- | --- | --- |
| tables de `public` | 237 | 237 |
| tables de `public` sans RLS | 0 | 0 |
| tables sous RLS sans politique (fermées à tous) | 8 | 8 |
| fonctions de `public` | 247 | 247 |
| dont security definer | 204 | 204 |
| security definer sans `search_path` fixé | 0 | 0 |
| security definer exécutables par anon (avant) | 24 | 24 |
| security definer exécutables par authenticated (avant) | 161 | 158 |
| fonctions exécutables par PUBLIC (avant) | 44 | 44 |
| grants de table à anon ou à PUBLIC | 0 | 0 |
| politiques `using(true)` ou `check(true)` | 15 | 15 |

Les 8 tables sans politique sont `agg_kosten_baustelle`, `agg_kraftstoff`, `agg_ma_stunden`, `dokumentation_nummernkreise`, `event_idempotenz`, `geo_cache`, `push_uhr`, `sicherung_tabellen` : fermées à tout client, lues par les fonctions définisseuses. Voulu (20260912250000).

Les 15 politiques ouvertes sont des catalogues lus par tout compte connecté (`app_config`, `role_permissions`, `dokument_typen`, `fahrzeuge`, `tabellen_klassen`, les règles et barèmes), la lecture des profils par le crochet d'authentification, et l'insertion dans `steuerfall_antworten`, voulue et écrite dans 20260912220000 (« tout compte connecté peut répondre, sous son nom »).

La matrice : `role_permissions` porte les mêmes 531 couples dans les deux mondes, et les politiques appellent `public.authorize` (616 appels dans les migrations). Les 44 fonctions ouvertes à PUBLIC ne contournent pas la matrice pour un compte connecté : celles qui écrivent (`kosten_zuordnung_manuell`, `kosten_zuordnung_zuruecksetzen`) demandent `authorize('kosten.zuordnen')` en première ligne ; les autres sont des prédicats de politique (`ist_eigene_*`, `eigene_meldungs_kanaele`, `sieht_anschlag`) ou des triggers. Le défaut est l'anonyme (écart B).

## 4. Index et lectures fréquentes

`app_state` n'a qu'un index, sa clé primaire sur `key`. L'app ne lit `app_state` que par égalité sur la clé (`src/supabase.js`, `.eq("key", key)`), et la fonction `backfill` aussi.

| Mesure sur app_state | staging | production |
| --- | --- | --- |
| lectures par la clé (pg_stat_statements, select PostgREST) | 155 688 appels, 8,94 ms en moyenne | 297 697 appels, 0,99 ms en moyenne |
| écritures (update PostgREST) | 3 753 appels, 81,96 ms | 4 417 appels, 13,91 ms |
| parcours séquentiels contre parcours d'index | 44 contre 166 416 | 15 contre 311 260 |

Les quelques parcours séquentiels sont du même ordre que les lectures d'outils par préfixe que pg_stat_statements montre (une à deux par outil) ; l'app, elle, ne lit que par la clé. Un index par préfixe (`text_pattern_ops`) ne servirait que ces lectures-là, sur 120 lignes et 96 ko de table en production. Pas de preuve, pas d'index.

Clés étrangères sans index : 298 dans les deux mondes. Les tables de `public` en production portent 234 lignes estimées en tout pour 19,6 Mo (dont 8,7 Mo pour `app_state`) ; aucune table de plus de 200 lignes n'a plus de 1 000 parcours séquentiels. Index jamais utilisés : 833 sur 853 en production (7,5 Mo), sur des tables presque vides : « jamais utilisé » n'y prouve rien. Ni ajout ni retrait.

## 5. app_state : tailles, âge, croissance, sauvegardes

| Mesure | staging | production |
| --- | --- | --- |
| clés | 1 005 | 120 |
| taille totale de la table (avec TOAST) | 35,5 Mo | 8,7 Mo |
| taille des valeurs (compressées) | 23,6 Mo | 2,6 Mo |
| clés `backup:*` | 286, 15,3 Mo | 10, 1,24 Mo |
| clés `file:*` | 182, 6,9 Mo | 3, 0,88 Mo |
| clés `state:*` | 97, 1,29 Mo | 67, 0,41 Mo |
| clés `plan:week:*` | 8, 21 ko | 18, 15 ko |
| écrites depuis moins d'un jour | 873 | 33 |
| écrites il y a 1 à 7 jours | 38 | 80 |
| écrites il y a 7 à 30 jours | 94 | 7 |
| plus vieilles que 30 jours | 0 | 0 |

Le staging porte des `updated_at` jusqu'au 26.11.2026 : l'horloge simulée du monde de démonstration, pas une dérive.

Les clés qui grossissent. `state:eventlog` est bornée par l'app à 500 entrées (500 dans les deux mondes). `state:notifv2` est bornée par l'app (2 000 souple, 8 000 dure, `src/modules/notifications/repository.js`) : 236 entrées en production, 2 197 au staging ; elle appartient au lot des notifications. `state:eventlog_archiv` n'a pas de borne, par décision de le propriétaire : en production 3 800 entrées, 271 ko compressés, 1,36 million de caractères, de la première entrée le 02.10 à 13 h 26 à la dernière le 07.10 à 12 h 21, soit environ 770 entrées par jour sur cette période d'essais. Le seuil d'alerte de l'app (4 000, `ARCHIV_MAX` de `src/lib/verlauf.js`) sera franchi au prochain jour de même rythme. Chaque débordement réécrit la valeur entière. À ce rythme, un an ferait environ 280 000 entrées et 100 millions de caractères : il faudra un jour une archive en table (les partitions `event_log_*` existent), mais c'est une décision de le propriétaire, pas une optimisation à glisser dans une migration.

Les sauvegardes. En production, 10 clés : `backup:admin_reset:latest` (988 ko, écrasée à chaque fois), une `verlauf-reset` du 11.09, et 8 clés horodatées laissées par des outils d'agents (`kw41-42-ersetzen`, `excel-import-rueckbau`, `kw42-name-korrigieren`, `kaskade-journal`), 75 ko en tout. Au staging, 265 des 286 sont `backup:vor_wiederherstellung:t:<clé>`, une par clé, écrasée à chaque restauration : bornée par le nombre de clés. Aucune sauvegarde n'a plus de 30 jours. Rien à purger avec preuve ; les données de test du staging ne s'effacent pas.

## 6. Ce qui a été corrigé, au staging

Trois migrations, rejouables, chacune avec son retour dans `retour/` :

`20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql` repose les cinq définitions exactes du dépôt (copiées des fichiers d'origine, lignes citées, le banc vérifie que la copie ne dérive pas) et leurs droits. Écarts A et une part de C.

`20261008110000_w477_anon_fuehrt_keine_funktion_mehr_aus.sql` retire EXECUTE à PUBLIC et à anon sur les 44, l'accorde explicitement à `authenticated` et `service_role` (un droit venu de PUBLIC ne se retire pas à un rôle nommé), ramène les six droits du staging à `service_role`, et se relit : elle lève si une fonction de `public` reste exécutable par anon. Écarts B et C.

`20261008120000_w477_register_luegt_nicht_mehr.sql` inscrit au registre les versions du dépôt antérieures au 08.10 qui y manquent, avec la marque `-- W477 nachgetragen am 08.10.2026` dans `statements`, après avoir vérifié que les objets des migrations les plus récentes répondent. Écart D.

La décision 7 du 01.10 refusait d'inscrire ces lignes à la main pour ne pas confondre la chaîne et la main. Tranché selon la clause 456 : la ligne rattrapée porte sa marque, la distinction reste lisible par une requête, et le registre ne tait plus rien. Le retour supprime exactement les lignes marquées.

État du staging après les trois poses, puis après une seconde pose des trois (preuve de rejouabilité) :

| Mesure | avant | après |
| --- | --- | --- |
| registre | 103 | 120 (117 + les 3 de W477), dont 14 marquées ; la seconde pose n'a rien ajouté |
| garde des migrations `--ziel staging` | vert, 11 dettes et 3 inconnues | vert, 120 migrations, aucune dette, aucune inconnue |
| corps des cinq reprises égaux à la production | 0 sur 5 | 5 sur 5 |
| fonctions exécutables par anon | 44 | 0 |
| fonctions portant PUBLIC | 44 | 0 |
| security definer exécutables par authenticated | 161 | 158, comme la production |
| fonctions différentes entre les mondes (retours chariot retirés) | 6 | 44, exactement les 44 qui attendent la pose en production |

Preuve de fonctionnement sous les deux rôles, au staging, dans une transaction en lecture seule : sous `authenticated` avec les claims d'un profil réel, `notifications` (dont les politiques appellent `eigene_meldungs_kanaele`) rend 30 lignes, `app_state` rend 84 clés `state:*`, `divergenz_offen()` répond ; sous `anon`, `divergenz_offen()` rend `42501 permission denied`.

## 7. Pour la production, à le propriétaire

Depuis le dossier qui porte la branche `w477-migrationen` (après fusion dans `josan-app`, ou depuis `C:\Users\wilfr\AppData\Local\Temp\josan-mig477`), dans cet ordre. Chaque ligne sans `--anwenden` montre ce qu'elle ferait et n'écrit rien.

```
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261008100000_w477_fuenf_reprisen_folgen_dem_depot.sql --anwenden
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261008110000_w477_anon_fuehrt_keine_funktion_mehr_aus.sql --anwenden
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261008120000_w477_register_luegt_nicht_mehr.sql --anwenden
```

Ce que chacune change en production. La première ne change aucun octet (corps et droits déjà ceux du dépôt) ; elle s'inscrit au registre. La deuxième retire à PUBLIC et à anon l'exécution des 44 fonctions et la donne nommément à `authenticated` et `service_role` ; les six droits du staging n'existent pas en production, ces lignes n'y font rien. La troisième inscrit 40 lignes marquées au registre.

Relire après :

```
node scripts/v10/balayage/migrations-wache.mjs --ziel production
node scripts/v10/balayage/migrations-wache.mjs --register-vergleich
node scripts/v10/balayage/migrationen-477-audit.mjs
```

Attendu : garde verte, 120 migrations, aucune dette ; les deux registres portent la même liste ; la comparaison ne garde plus que des différences de la plateforme (`storage`, `pg_net`, partitions realtime) et les schémas `be_schluss_photo*` du staging ; « fonctions différents 0 ».

Revenir en arrière, en production :

première migration : rien à revenir ;
deuxième : jouer le bloc 1 de `docs/AUTOPILOT/MIGRATION-477/retour/20261008110000-retour.sql` (rend EXECUTE à PUBLIC sur les 44, donc rouvre anon) ;
troisième : jouer `docs/AUTOPILOT/MIGRATION-477/retour/20261008120000-retour.sql` (supprime les seules lignes marquées).

Après la pose, la garde des migrations relue sans `--ziel` (production par `.env`) re-posera sa référence avec le motif d'évolution légitime : l'empreinte des droits bouge parce que trois migrations nouvelles l'expliquent.
