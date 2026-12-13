# Pose serveur du 13.12.2026 — procédure pas à pas (préparée par N5, posée par Z1)

Répétée en entier sur PGlite : `src/__tests__/n5-serveur-1213/pose-generalprobe-pglite.test.js`, 10/10 en UTC et
en Europe/Berlin (branche `z1/n5-serveur-1213`). **Rien n'a été posé nulle part par N5.**

## 0. Ce que la répétition prouve

Le monde de départ reproduit la prod : toutes les migrations du dépôt, sauf celles que la prod n'a pas, d'après
le registre de l'audit (`docs/z1-audits/serveur-1213.md` §4 : 1 411 fichiers − 4 absents + 034200 = 1 408 lignes).
Les six migrations Zwilling 030000 à 100000 sont donc supposées posées en prod. **Variante B** : la prod n'en
aurait aucune. On les pose alors en tête, et le résultat est le même.

| contrôle | résultat |
|---|---|
| (a) chaque migration se pose sans erreur, sans AVERTISSEMENT (aucune garde md5 n'a laissé un corps d'avant) | oui |
| (a) l'état final est identique à un rejeu complet du dépôt : corps de fonction, SECURITY DEFINER, `search_path`, droits d'exécution, tables, RLS, policies, déclencheurs, classes de tables, jobs cron | identique |
| (a) fonctions redéfinies deux fois | `zwilling_ereignis_profile` (110000 puis 110500) finit avec le corps de 110500. `zwilling_szenario_rechnen` : 090000 est déjà en prod, 153000 la redéfinit une fois → corps de 153000. Variante B : corps identiques au rejeu complet |
| registre : rejouer 433820 et 433830 sur la prod | **0 corps changé** (rejeu sans effet) |
| (b) les inverses joués dans l'ordre inverse | aucune erreur ; aucune table, fonction ou ligne effacée ; chaque fonction d'avant retrouve son corps, son SECURITY DEFINER et son `search_path` ; 32 fonctions neuves restent (les inverses n'effacent pas, ils rendent les corps d'avant et retirent des droits) |
| (c) fonctions neuves SECURITY DEFINER | 34. Toutes celles qu'un client peut exécuter vérifient l'appelant, directement ou par une garde (`zwilling_eine_hand_garde`, `zwilling_leitstand_garde` : `auth.uid()` + profil de bureau, sinon 42501) |
| (c) tables neuves | `zwilling_eine_hand_spur`, `zwilling_kette_woche`, `zwilling_autonomie_beleg`, `zwilling_josan_ja` : RLS armée, aucun accès direct |
| (d) clés interdites | aucune utilisée. Seule mention : 110700 nomme `planung:arbzg_streng` pour en **interdire** l'allumage (55000 « von der Inhaberin gesperrt ») |
| paie | aucun corps de fonction de paie changé, aucune ligne d'une table de paie changée (pose et inverses) |

## 1. Avant de commencer

1. Geler les autres poses (aucun lot en même temps) et noter l'heure de début.
2. **Vérifier la prod** (en lecture seule) :
   ```
   node scripts/v10/balayage/sql-mondes.mjs production "select version from supabase_migrations.schema_migrations where version >= '20261213000000' or version in ('20261113433820','20261113433830','20261105030100','20261116100000','20261208034200') order by 1"
   ```
   Résultats attendus :
   - 030000, 050000, 060000, 080000, 090000, 100000 et 034200 présentes ;
   - aucune des migrations de la liste du §3 ;
   - 433820, 433830, 030100 et 116100000 absentes.

   Si les six migrations Zwilling manquent, les poser d'abord, dans l'ordre (c'est la variante B, répétée).
   **Toute autre différence : arrêt.**
3. **Photo de contrôle de la paie (avant).** Garder les deux sorties :
   ```
   node scripts/v10/balayage/sql-mondes.mjs production "select p.proname, md5(replace(p.prosrc, E'\r', '')) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname ~ 'lohn' order by 1, 2"
   node scripts/v10/balayage/sql-mondes.mjs production "select c.relname, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I', c.relname), false, true, '')))[1]::text from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relname ~ 'lohn' order by 1"
   ```
4. **Photo de sécurité** : une sauvegarde manuelle depuis l'app (Büro → Sicherung), relue dans la liste des
   sauvegardes avant de continuer.

## 2. Registre (étape A)

Note : la décision 7 du 01.10 (en tête de `scripts/v10/balayage/migration-anwenden.mjs`) interdit d'écrire une ligne
de registre à la main. On ne le fait donc pas : on **re-pose** les deux fichiers avec l'outil, qui applique,
inscrit, puis relit. La répétition prouve que le rejeu ne change aucun corps.

```
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261113433820_sicherung_tabellen_in_teilen.sql
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261113433820_sicherung_tabellen_in_teilen.sql --anwenden
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261113433830_sicherung_aufbewahrung_7_12.sql --anwenden
```
(Chaque `--anwenden` est précédé du même appel sans `--anwenden`, qui montre et n'écrit rien. Je ne le répète pas
plus bas.)

**E4 (030100)** : à poser en prod. Contrôle avant : `select position('10 minutes' in prosrc) > 0 from pg_proc where proname = 'verlauf_anhaengen'` → `true`.
```
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261105030100_audit_e4_verlauf_am_begrenzt.sql --anwenden
```
Contrôle après : `'5 minutes'` présent dans `verlauf_anhaengen`, `eventlog_kv_eintrag` et `verlauf_uebernahme_aus_kv`
(3 corps changés, rien d'autre).

En staging, E4 est inscrite au registre mais sans effet : la re-poser avec la même commande (`staging`) ; mêmes
contrôles. **116100000 (Projektierung)** : pas maintenant, avec l'ouverture du module (rejouable, droits seulement).
**034200** : déjà en prod ; Z1 fusionne `z1/serveur-rot-1213`.

**Point d'arrêt A** : les 4 lignes de registre se relisent (433820, 433830, 030100, et 034200 déjà présente).

## 3. Les migrations neuves, dans cet ordre (étape B)

Une commande par fichier : `node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/<fichier> --anwenden`.
Après chacune : la sortie relit la fonction et ses droits. Il faut « appliquée » **et** « inscrite ». Sinon, arrêt.
Si l'outil dit « LA MIGRATION EST APPLIQUÉE — NE LA REJOUE PAS » : arrêt, et on regarde.

Les migrations 110500, 110700, 500100, 500200, 500300, 500400, 500500, 500700 et 600100 agissent dès la pose. Les
autres attendent leur clé : rien ne change tant qu'elle n'est pas allumée.

| # | fichier | effet dès la pose | corps changés (répétition) |
|---|---|---|---|
| 1 | `20261213110000_zwilling_katalog_ueberall.sql` | aucun (clé `zwilling:katalog_ueberall_1213`) ; contrôle d'`ancre` élargi, lignes ajoutées par `on conflict do nothing` | 7 |
| 2 | `20261213110500_zwilling_ausfall.sql` | **oui** : `zwilling_ereignis_melden` remplacée sous des clés déjà allumées (Ausfall sans motif, titres bâtis par le serveur) | 5 (dont `zwilling_ereignis_profile`, 2e fois) |
| 3 | `20261213110700_audit_fix_arbzg_gesperrt.sql` | **oui** : `arbzg_regelung_setzen(true)` → 55000 ; l'arrêt reste permis ; l'état n'est pas touché | 1 |
| 4 | `20261213114400_zwilling_klassen_nachtrag.sql` | 14 classes de tables (t4) | 0 |
| 5 | `20261213120000_zwilling_alle_sinne.sql` | aucun (clé `zwilling:alle_sinne_1213`) ; 1 table neuve | 9 (dont `netz_motor_stufe`, identique clé AUS) |
| 6 | `20261213140000_zwilling_leitstand_voll.sql` | aucun (clés `zwilling:leitstand_voll_1213`, `zwilling:fristen_wirken_1213`) ; 2 tables neuves | 12 |
| 7 | `20261213153000_josan_voll_messung_baustelle.sql` | aucun (clé `josan:voll_handeln_1213`) ; 1 table neuve | 6 (dont `zwilling_szenario_rechnen`, 2e fois) |
| 8 | `20261213200000_n3_lv_verbrauch_server.sql` | aucun (clé `business:lv_alarm_server_1213`) | 4 |
| 9 | `20261213200100_netz_n3_rechnung_eine_quelle.sql` | aucun (clés AUS = mêmes faits qu'hier) | 1 |
| 10 | `20261213200200_n3_bg_frist.sql` | aucun (clé `business:bg_unfallanzeige_frist_1213`) | 1 |
| 11 | `20261213200300_n3_au_prioritaet.sql` | aucun (clé `fix:glocke_prioritaet_zusage_au_1213`) | 1 |
| 12 | `20261213500100_n5_sicherung_schlank.sql` | **oui** : sauvegarde quotidienne sans `event_log`, rotation, job `sicherung-taeglich` **rallumé** (01:17 UTC) | 4 |
| 13 | `20261213500200_n5_sperrregel_einmal.sql` | **oui** : même résultat, plus rapide | 1 |
| 14 | `20261213500300_n5_waisen_vorfilter.sql` | **oui** : même résultat, plus rapide | 2 |
| 15 | `20261213500400_n5_kv_zeilen_lesen_ordnung.sql` | **oui** : même texte, plus rapide | 1 |
| 16 | `20261213500500_n5_netz_und_auditrest_haerten.sql` | droits retirés à anon/authenticated sur `net` (PUBLIC intouché ; lire le NOTICE) | 0 |
| 17 | `20261213500610_n5_zwilling_klassen_rest.sql` | 3 classes de tables | 0 |
| 18 | `20261213500700_n5_werksreset_geaendert_von_uuid.sql` | **oui** : la sortie d'usine redevient possible (elle vide les tables de saisie) | 1 |
| 19 | `20261213600100_n1_netz_eingaben_klar.sql` | **oui** : messages clairs au lieu d'erreurs SQL brutes sur entrées limites | 4 |

**Points d'arrêt** :
- **B1, après 3 (110700)** : `select public.arbzg_regelung_setzen(true)` en tant que Büro → 55000 ; la carte n'a pas changé.
- **B2, après 12 (500100)** : `select jobname, schedule, active from cron.job where jobname = 'sicherung-taeglich'` → `active = true`. Puis, à la main, une fois :
  ```
  select public.sicherung_taeglich(current_date)
  ```
  Contrôle : la ligne `sicherungen` du jour a `ausgelassen = {event_log}`, et `gewicht_bytes` est très inférieur à 256 Mo.
- **B3, après 18 (500700)** : ne PAS lancer de sortie d'usine. Contrôle : `select position('N5 20261213500700' in prosrc) > 0 from pg_proc where proname = 'werksreset_tabellen'` → `true` (la marque de la greffe ; `false` = garde md5 non passée, arrêt).
- **B4, à la fin** : `select count(*) from public.tabellen_klassen where tabelle like 'zwilling_%'` → 17 ; aucune table de `public` sans classe :
  ```
  select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace left join public.tabellen_klassen k on k.tabelle = c.relname where n.nspname = 'public' and c.relkind = 'r' and k.tabelle is null
  ```
  → 0 ligne.

## 4. Après la pose

1. **Contrôle de la paie (après)** : les deux requêtes du §1.3, sorties identiques **à l'octet**. Une différence :
   arrêt, et on rend le corps avec l'inverse de la dernière migration posée.
2. `scripts/audit-rls.mjs` (ou la garde des migrations, `migrations-wache.mjs`) : 0 table sans RLS, 0 SECURITY
   DEFINER sans `search_path`, aucune migration du dépôt manquante dans le registre.
3. Le lendemain : `select status, start_time from cron.job_run_details where jobid = (select jobid from cron.job where jobname = 'sicherung-taeglich') order by start_time desc limit 3` → `succeeded`.
4. Staging : même procédure, même ordre, avant ou après la prod au choix de Z1.

## 5. Retour arrière

L'inverse d'une migration est `supabase/rollback/<même nom>_inverse.sql`. On le pose à la main (outil SQL, pas de
registre) **dans l'ordre inverse** du §3. Répété : aucune erreur, aucune ligne effacée, corps d'avant rendus.

- Les inverses de 114400 et 500610 sont vides exprès : retirer une classe ferait de nouveau refuser le Werksreset.
- L'inverse de 500100 éteint le job `sicherung-taeglich`.
- L'inverse de 500500 rend les droits à anon/authenticated.
- E4 et le registre ne se défont pas : rien à défaire, ils ne touchent pas aux données.
