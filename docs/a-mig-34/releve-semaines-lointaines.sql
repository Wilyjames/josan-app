-- =============================================================================
--  A.mig · 12.11.2026 · TRAIN 34 (décision d'A, 01:34Z) — RELEVÉ des semaines lointaines.
--  LECTURE SEULE : un SELECT, qui ne refuse rien et n'écrit rien. Aucune migration.
--  Il complète la garde CLIENT (addWeek, App.jsx:2597-2602, derrière plan:woche_jahr_garde, AUS).
--  Côté serveur, A a décidé : RIEN qui refuse, seulement un relevé. Ce fichier est ce relevé.
--  La semaine 2056 qui existe reste où elle est. Son archivage est une question d'A au propriétaire.
--  Commande (A) : node scripts/v10/balayage/sql-mondes.mjs production "$(cat docs/a-mig-34/releve-semaines-lointaines.sql)"
--  Sources : plan_wochen (monday) et les clés app_state plan:week:<tag> (tag « jj.mm-jj.mm.aa »,
--   année = 20aa, la seule que deux chiffres désignent : 2000-2099).
--  « Lointaine » = plus de 12 mois APRÈS aujourd'hui (Berlin), ou un tag illisible. Le passé, lui, est
--   l'historique normal : il n'est pas relevé (pour l'avoir, ajouter « or x.monday < h.d - interval '12 months' »).
-- =============================================================================
with heute as (select (now() at time zone 'Europe/Berlin')::date as d),
tabelle as (
  select 'plan_wochen' as quelle, w.tag, w.monday, w.deleted_at is not null as geloescht, w.updated_at
    from public.plan_wochen w
), kv as (
  select 'app_state' as quelle, substr(a.key, length('plan:week:') + 1) as tag,
         case when substr(a.key, length('plan:week:') + 1) ~ '^\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$'
              then to_date(split_part(substr(a.key, length('plan:week:') + 1), '-', 1) || '.20'
                           || right(substr(a.key, length('plan:week:') + 1), 2), 'DD.MM.YYYY') end as monday,
         false as geloescht, a.updated_at
    from public.app_state a
   where a.key like 'plan:week:%'
)
select x.quelle, x.tag, x.monday, x.geloescht, x.updated_at,
       case when x.monday is null then 'tag illisible'
            else 'futur > 12 mois' end as befund
  from (select * from tabelle union all select * from kv) x, heute h
 where x.monday is null
    or x.monday > h.d + interval '12 months'
 order by x.monday nulls first, x.quelle;
