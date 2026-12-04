# CONSTAT M13 · 04.12.2026 — écart de manifeste `policy:event_log_2027_07.event_log_select` (F-S5)
Lecture SEULE du dépôt. Aucune lecture de prod faite par M13 : PROTOCOLE §1 (seul A lit la prod) et ma mission (aucune clé). La requête pour A est en bas.

## Ce que dit le dépôt
1. `20260717000003_event_log.sql` :
   - partitions en dur 2026-07 → 2027-06 (l.237) ;
   - **partition `event_log_default`** (l.240) : aucun événement ne se perd au 01.07.2027, même sans cron. F-S5 (« le journal casse au 01.07.2027 ») est donc FAUX sur ce point ;
   - cron **`event-log-partitionen`** (`0 3 1 * *`, `event_log_partitionen_vorbereiten(3)`), posé SEULEMENT si `pg_cron` existait au moment de la migration (l.251-261). Il est donc bien dans git ; F-S5 disait le contraire.
2. `20261104030600_audit_g6_warnlisten_und_pflege.sql` (posée en prod d'après manifest-produktion.json) :
   - cron **`g6-event-log-pflege`** (`37 4 * * *`), posé SANS condition (l.242) : pg_cron existe donc en prod, sinon la migration aurait échoué ;
   - `audit_g6_event_log_pflege(7)` crée chaque jour le mois courant **à Berlin** + 7 mois d'avance (l.213-239) ;
   - un appel immédiat à la pose (l.243).
3. `node scripts/db-manifest.mjs vergleich` (PGlite contre le fichier, local) : **1 seul écart**, `policy:event_log_2027_07.event_log_select`, présent côté PGlite. PGlite joue l'appel immédiat de la l.243 aujourd'hui (04.12.2026), soit déc. 2026 + 7 = **2027-07**.
4. `supabase/baseline/manifest-produktion.json` : `gelesen_am` = **2026-11-25T01:16Z**. Ce jour-là, la fenêtre g6 = nov. 2026 + 7 = **2027-06** : le manifeste s'arrête à 2027_06 + default. Cohérent.

## Conclusion (à confirmer par A)
Ce n'est pas une faute de schéma : c'est un **objet qui dépend de la date** (fenêtre glissante de g6) comparé à une photo statique. Si g6 tourne en prod, `event_log_2027_07` y existe depuis le 01.12.2026 04:37 Berlin, et **le manifeste est en retard sur la base**. L'écart reviendra chaque 1er du mois (2027_08 au 01.01.2027, etc.) tant que la comparaison ne connaît pas la fenêtre.

## Requête en LECTURE SEULE pour A (prod)
```sql
begin transaction read only;
select jobid, jobname, schedule, command, active from cron.job
 where jobname in ('event-log-partitionen', 'g6-event-log-pflege') order by jobname;
select j.jobname, d.status, d.start_time, left(d.return_message, 120) msg
  from cron.job_run_details d join cron.job j using (jobid)
 where j.jobname in ('event-log-partitionen', 'g6-event-log-pflege')
 order by d.start_time desc limit 10;
select c.relname from pg_inherits i join pg_class c on c.oid = i.inhrelid
 where i.inhparent = 'public.event_log'::regclass and c.relname >= 'event_log_2027' order by 1;
select tablename, policyname from pg_policies where schemaname = 'public' and tablename like 'event_log_2027%' order by 1, 2;
select count(*) n_default from public.event_log_default;   -- 0 attendu : aucune ligne tombée faute de partition
rollback;
```
Attendus : g6 `active = true`, des passages `succeeded` quotidiens ; `event_log_2027_07` présente avec ses 2 policies (`event_log_select`, `konto_gueltig_sperre`) ; `event_log_default` vide. `event-log-partitionen` : présent ou absent selon pg_cron au 17.07 ; sans effet s'il manque (g6 couvre plus loin).

## Correctif minimal proposé (rien de posé)
- **A. Recaler la photo** (A, après la lecture) : `node scripts/db-manifest.mjs produktion --schreiben`. Cela suffit pour aujourd'hui, mais l'écart revient le 01.01.2027.
- **B. Durable, outil seulement, aucune migration** : dans `scripts/db-manifest.mjs#vergleichen`, traiter les objets `event_log_YYYY_MM` (table et ses policies) **au-delà de la dernière partition en dur (2027_06) et jusqu'à mois courant Berlin + 7** comme la fenêtre glissante attendue de g6. Ils ne sont alors ni « manquants » ni « en trop » des deux côtés, à condition que leurs policies soient IDENTIQUES à celles de `event_log_2027_06` (sinon : écart). Banc : un mois de plus d'un seul côté = vert ; une policy différente sur 2027_07 = rouge ; un mois hors fenêtre = rouge.
- **C. Fermer F-S5** au registre : default + g6 + event-log-partitionen sont dans git. Ce qui reste invérifiable sans A, c'est seulement l'état ACTIF des jobs en prod (requête ci-dessus).
