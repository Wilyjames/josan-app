# Kit de pose — `20261106150350_rappels_push_abdeckung.sql` (rappels-push P4)

Pose par le coordinateur seulement. **Staging d'abord**, contrôles, **puis production**. Rien n'écrit de données à la pose : la fonction ne crée des cloches que lorsqu'elle est appelée par pg_cron, le lundi.
Outils du dépôt :
- pose : `scripts/v10/balayage/migration-anwenden.mjs` (sans `--anwenden`, il ne fait que montrer) ;
- lecture : `scripts/v10/balayage/sql-mondes.mjs <monde> "<sql>"`.

Pré-requis, déjà en prod depuis longtemps : `e6_glocke_setzen` (20261105040000), `glocke_empfaenger`, `app_config`, `push_subscriptions.user_agent`, pg_cron. **Aucune dépendance** à 140000, 140200, 120600 ni 150200 : la règle des comptes test est recopiée dans le fichier. 150350 peut donc partir seul, ou après les autres.

## 0. Relecture à froid (aucun monde)
```
node scripts/v10/balayage/migration-anwenden.mjs staging supabase/migrations/20261106150350_rappels_push_abdeckung.sql
npx vitest run src/__tests__/rappels-push/push-abdeckung-pglite.test.js   # EXIT=0, 14/14 (dont « la migration deux fois : même état »)
```

## 1. AVANT : à jouer sur chaque monde juste avant sa pose (lecture seule)
```sql
select (select count(*) from cron.job) as cron_jobs,
       (select count(*) from cron.job where jobname = 'push-abo-erinnerung') as job_p4,
       to_regprocedure('public.push_abdeckung()') is not null as f_abdeckung,
       to_regprocedure('public.push_abo_erinnern(timestamptz)') is not null as f_erinnern,
       to_regprocedure('public.e6_glocke_setzen(text,text,text,text,text,text,jsonb,jsonb)') is not null as pre_e6,
       to_regprocedure('public.glocke_empfaenger(text)') is not null as pre_empfaenger,
       (select count(*) from information_schema.columns where table_schema='public' and table_name='push_subscriptions' and column_name='user_agent') as pre_ua,
       (select count(*) from public.notifications where typ = 'push_fehlt') as glocken_p4,
       (select count(*) from supabase_migrations.schema_migrations where version = '20261106150350') as registre;
```
Attendu : `job_p4=0, f_abdeckung=false, f_erinnern=false, pre_e6=true, pre_empfaenger=true, pre_ua=1, glocken_p4=0, registre=0`. **Noter `cron_jobs` = N** (prod 18:07 : 10).
Si un pré-requis est faux : **STOP**, rien n'est posé.

## 2. Pose
```
node scripts/v10/balayage/migration-anwenden.mjs staging    supabase/migrations/20261106150350_rappels_push_abdeckung.sql --anwenden
# contrôles §3 sur le staging, puis seulement :
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261106150350_rappels_push_abdeckung.sql --anwenden
```

## 3. APRÈS (lecture seule, sur le monde qui vient d'être posé)
```sql
select (select count(*) from cron.job) as cron_jobs,
       (select schedule || ' | ' || command || ' | ' || active::text from cron.job where jobname = 'push-abo-erinnerung') as job_p4,
       to_regprocedure('public.push_abdeckung()') is not null as f_abdeckung,
       to_regprocedure('public.push_abo_erinnern(timestamptz)') is not null as f_erinnern,
       has_function_privilege('authenticated', 'public.push_abdeckung()', 'execute') as auth_abdeckung,
       has_function_privilege('authenticated', 'public.push_abo_erinnern(timestamptz)', 'execute') as auth_erinnern,
       has_function_privilege('anon', 'public.push_abdeckung()', 'execute') as anon_abdeckung,
       (select count(*) from public.notifications where typ = 'push_fehlt') as glocken_p4,
       (select count(*) from supabase_migrations.schema_migrations where version = '20261106150350') as registre;
```
Attendu :
- `cron_jobs = N + 1` exactement ;
- `job_p4 = '37 7 * * * | select public.push_abo_erinnern() | true'` ;
- `f_abdeckung = true`, `f_erinnern = true` ;
- `auth_abdeckung = true`, `auth_erinnern = false`, `anon_abdeckung = false` ;
- `glocken_p4 = 0` : la pose n'écrit aucune cloche ;
- `registre = 1`.

Les chiffres que l'admin verra, sans appeler la fonction (elle exige une session), en lecture seule, comptes seulement :
```sql
select count(*) as konten,
       count(*) filter (where exists (select 1 from public.push_subscriptions s where s.profile_id = p.id)) as mit_abo
  from public.profiles p where coalesce(p.aktiv, true) and lower(coalesce(p.email,'')) not like '%@josan-test.invalid';
```

## 4. Premier passage réel
- Le job tourne chaque jour à 07:37 UTC (08:37 Berlin). Avant le lundi 09.11 : il ne fait que retirer, et il n'y a rien à retirer.
- **Lundi 09.11, après 08:40 Berlin** :
```sql
select quelle_id, push_ergebnis, count(*) as n, count(*) filter (where zurueckgezogen_am is not null) as zurueck
  from public.notifications where typ = 'push_fehlt' group by 1, 2 order by 1;
```
Attendu : une seule ligne, `push-fehlt:2026-W46 | nur_glocke | n`, avec n ≤ le nombre de comptes actifs sans appareil connectés depuis 30 jours (Q1 : 14+81 actifs, 7 abonnés). **Aucune** valeur `ohne_abo`, `gesendet` ni `NULL` pour ce type.
- Journal de pg_cron :
```sql
select status, return_message, end_time from cron.job_run_details
 where jobid = (select jobid from cron.job where jobname = 'push-abo-erinnerung') order by end_time desc limit 3;
```

## 5. Interrupteur et retour en arrière
- Couper sans DDL : `read_from["push:abo_erinnerung"] = "aus"` dans `app_config` (même voie que `bestaetigung:erinnerung_server`). Plus rien n'est écrit ni retiré.
- Retirer les cloches déjà posées : elles se retirent seules dès qu'un appareil arrive, ou la semaine suivante. Pas de DELETE.
- Retour en arrière complet (décision du coordinateur), tel qu'il est écrit dans l'en-tête de la migration :
```sql
select cron.unschedule('push-abo-erinnerung');
drop function if exists public.push_abo_erinnern(timestamptz);
drop function if exists public.push_abdeckung();
drop function if exists public.push_abo_ist_handy(text);
```
Le client reste muet sans la fonction : la RPC échoue et il n'affiche ni carte ni chiffre (banc push-aufs-handy ②).

## 6. 150351 (Relecture m3), à poser APRÈS 150350
```
node scripts/v10/balayage/migration-anwenden.mjs staging    supabase/migrations/20261106150351_rappels_push_aktivitaet.sql --anwenden
# contrôle ci-dessous sur le staging, puis :
node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/20261106150351_rappels_push_aktivitaet.sql --anwenden
```
Contrôle après la pose (lecture seule) :
```sql
select (select count(*) from cron.job) as cron_jobs,
       to_regprocedure('public.push_letzte_aktivitaet(uuid)') is not null as f_aktivitaet,
       has_function_privilege('authenticated', 'public.push_letzte_aktivitaet(uuid)', 'execute') as auth_aktivitaet,
       position('push_letzte_aktivitaet' in pg_get_functiondef('public.push_abo_erinnern(timestamptz)'::regprocedure)) > 0 as erinnern_neu,
       position('push_letzte_aktivitaet' in pg_get_functiondef('public.push_abdeckung()'::regprocedure)) > 0 as abdeckung_neu,
       (select count(*) from supabase_migrations.schema_migrations where version = '20261106150351') as registre;
```
Attendu :
- `cron_jobs` inchangé (N + 1 depuis 150350) ;
- `f_aktivitaet = true`, `auth_aktivitaet = false` ;
- `erinnern_neu = true`, `abdeckung_neu = true` ;
- `registre = 1`.

Ensuite, pour mesurer l'effet : `lecture-m3-aktivitaet.sql`.

## 7. Retour en arrière complet (Relecture m4), remplace le §5 pour les fonctions
`RAPPELS-PUSH/rollback-150350.sql` (une transaction, rejouable) :
1. retire les cloches `push_fehlt` encore ouvertes (archivées, jamais supprimées) ;
2. supprime le job `push-abo-erinnerung` ;
3. supprime les fonctions `push_abo_erinnern`, `push_abdeckung`, `push_letzte_aktivitaet` et `push_abo_ist_handy`.
