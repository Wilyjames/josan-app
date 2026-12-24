-- JUMEAU-3 · 24.12.2026 · LECTURE SEULE, que des nombres, aucun nom.
-- Combien d'Aufgaben de plus aujourd'hui avec « 2 jours » au lieu de « 3 » (lot f4205675b77), et pour combien de Teamleiter.
-- heute_faellig_mit_2_statt_3 : sortes de problèmes déjà vues 2 jours (dont aujourd'hui) : elles entrent dans l'Aufgabe au prochain passage du Morgen-Digest.
-- faellig_wenn_heute_noch_gesehen : sortes vues 1 seul jour (pas aujourd'hui) : elles entrent seulement si elles sont revues aujourd'hui.
-- aufgaben_mehr_heute : 0 ou 1 (K7 : une seule Aufgabe pour toutes les sortes ; 0 si une est déjà ouverte : les sortes s'y ajoutent).
with k as (
  select value::jsonb as v from public.app_state where key = 'state:koordination'
), z as (
  select to_char((now() at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') as heute,
         to_char((now() at time zone 'Europe/Berlin')::date - 28, 'YYYY-MM-DD') as ab
), arten as (
  select e.value ->> 'faktId' as fakt,
         (select count(distinct t) from jsonb_array_elements_text(coalesce(e.value -> 'tage', '[]'::jsonb)) t, z where t >= z.ab) as tage,
         (select count(*) from jsonb_array_elements_text(coalesce(e.value -> 'tage', '[]'::jsonb)) t, z where t = z.heute) > 0 as heute_gesehen,
         (e.value ->> 'aufgabe') is not null as in_aufgabe
  from k, jsonb_array_elements(coalesce(k.v -> 'faktenVerlauf', '[]'::jsonb)) e
), sammel as (
  select t.value as t from k, jsonb_array_elements(coalesce(k.v -> 'todos', '[]'::jsonb)) t
  where t.value ->> 'refTabelle' = 'koordination_wiederkehr' and (t.value ->> 'refId') like 'sammel:%' and t.value ->> 'besitzerRolle' = 'teamleiter'
), s as (
  select count(*) filter (where coalesce(t ->> 'status', 'offen') not in ('erledigt', 'geprueft', 'storniert', 'verworfen')) as offen,
         count(*) filter (where t ->> 'refId' = 'sammel:' || z.heute or left(coalesce(t ->> 'createdAt', ''), 10) = z.heute) as heute_schon
  from sammel, z group by z.heute
), a as (
  select count(*) as arten_im_journal,
         count(*) filter (where tage = 1) as arten_mit_1_tag,
         count(*) filter (where tage = 2) as arten_mit_2_tagen,
         count(*) filter (where tage = 2 and heute_gesehen) as heute_faellig_mit_2_statt_3,
         count(*) filter (where tage = 1 and not heute_gesehen) as faellig_wenn_heute_noch_gesehen
  from arten
)
select (select heute from z) as heute, (select ab from z) as fenster_ab, a.*,
       coalesce((select offen from s), 0) as sammel_aufgabe_offen,
       coalesce((select heute_schon from s), 0) as sammel_aufgabe_heute_schon,
       case when a.heute_faellig_mit_2_statt_3 = 0 then 0
            when coalesce((select offen from s), 0) > 0 then 0
            when coalesce((select heute_schon from s), 0) > 0 then 0
            else 1 end as aufgaben_mehr_heute,
       (select count(*) from public.profiles p where p.aktiv and ('teamleiter' = p.drole or 'teamleiter' = any(p.droles))) as teamleiter
from a;
