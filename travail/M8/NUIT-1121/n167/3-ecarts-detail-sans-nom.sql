-- n°167 · LECTURE des 6 écarts « empreinte différente » (M3 t3iy point 3, constat pour le bilan) — LECTURE SEULE, AUCUN NOM.
-- Même périmètre et même logique que 1-empreinte-differente.sql ; une ligne par écart, sans nom de personne ni de Baustelle :
-- le jour du plan, le jour de la semaine, quel champ diffère (jour / Baustelle / titre d'horaire), et les DEUX titres d'horaire
-- (ce sont des horaires, pas des noms), plus l'heure de la confirmation. À lancer dans « begin transaction read only; … ; rollback; ».
with wochen as (
  select substr(w.key, 11) as woche, w.value::jsonb as wk,
         to_date(split_part(substr(w.key, 11), '-', 2), 'DD.MM.YY') - 6 as montag
  from public.app_state w
  where w.key like 'plan:week:%'
    and to_date(split_part(substr(w.key, 11), '-', 2), 'DD.MM.YY') between date '2026-11-01' and date '2026-12-06'),
e as (
  select split_part(k.eintrag_id, '_', 1) as woche,
         public.app_state_ma_namensschluessel(substr(k.eintrag_id, strpos(k.eintrag_id, '_') + 1)) as nk,
         s.value -> 'snap' as snap, s.value ->> 'ts' as cts,
         regexp_match(s.key, '^b(\d+):t(\d+):p(\d+)$') as m
  from public.bestaetigung_kv_eintraege k,
       jsonb_each(case when jsonb_typeof(k.daten -> 'schichten') = 'object' then k.daten -> 'schichten' else '{}'::jsonb end) s
  where k.quelle = 'state:conf2' and strpos(k.eintrag_id, '_') > 1),
z as (
  select e.nk, e.snap, e.cts, w.montag, e.m[2]::int as d,
         w.wk -> 'blocks' -> (e.m[1]::int) as blk,
         w.wk -> 'blocks' -> (e.m[1]::int) -> 'p' -> (e.m[3]::int) -> (e.m[2]::int) as c
  from e join wochen w using (woche) where e.m is not null),
j as (
  select z.*,
    public.app_state_ma_namensschluessel(coalesce(nullif(btrim(coalesce(c ->> 2, '')), ''), c ->> 1, '')) as zk,
    to_char(montag + d, 'YYYY-MM-DD') as plan_d,
    public.app_state_ma_namensschluessel(coalesce(nullif(blk -> 't' ->> d, ''),
      (select x from jsonb_array_elements_text(case when jsonb_typeof(blk -> 't') = 'array' then blk -> 't' else '[]'::jsonb end) x where x <> '' limit 1), '—')) as plan_b,
    public.app_state_ma_namensschluessel(blk -> 'd' -> d ->> 8) as plan_t
  from z)
select plan_d,
       extract(isodow from plan_d::date)::int as jour_iso,
       (snap ->> 'd') is distinct from plan_d as jour_differe,
       public.app_state_ma_namensschluessel(snap ->> 'b') is distinct from plan_b as baustelle_differe,
       public.app_state_ma_namensschluessel(snap ->> 't') is distinct from plan_t as titre_differe,
       snap ->> 't' as titre_confirme,
       blk -> 'd' -> d ->> 8 as titre_plan_actuel,
       cts as confirme_le
from j
where zk is not distinct from nk and jsonb_typeof(snap) = 'object' and (
      (snap ->> 'd') is distinct from plan_d
   or public.app_state_ma_namensschluessel(snap ->> 'b') is distinct from plan_b
   or public.app_state_ma_namensschluessel(snap ->> 't') is distinct from plan_t)
order by plan_d;
