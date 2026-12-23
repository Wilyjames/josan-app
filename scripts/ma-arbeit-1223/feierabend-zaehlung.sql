-- MA-1 · 23.12.2026 (D20) · LECTURE SEULE, des nombres, aucun nom.
-- Par mois : les fins de travail touchées dans l'app (state:anwesen) et celles que la base des statuts a (ma_checkin_status).
-- « ohne_status » : fins présentes dans state:anwesen, sans fin dans ma_checkin_status pour la même Schicht (semaine, bloc, jour).
-- Compté par Schicht, pas par personne : la clé de state:anwesen porte le poste, l'autre table la personne.
-- « ohne_status » contient aussi ce qui n'est pas D20 : gestes d'avant la table, refus avec réseau, saisie par une autre voie. C'est un plafond, pas une preuve.
with anw as (
  select (regexp_match(e.key, '^(.+)_(\d+)_(\d+)_(\d+)$')) as k, e.value as v
  from public.app_state s, jsonb_each(s.value::jsonb) e
  where s.key = 'state:anwesen' and jsonb_typeof(e.value) = 'object' and e.value->>'st' = 'feierabend'
), a as (
  select k[1] || ':' || k[2] || ':' || k[3] as schicht, count(*) as n,
         max(to_char((v->>'ts')::timestamptz at time zone 'Europe/Berlin', 'YYYY-MM')) as monat
  from anw where k is not null and v->>'ts' ~ '^\d{4}-\d{2}-\d{2}T' group by 1
), b as (
  select regexp_replace(zuweisung_ref, '^(.*:\d+:\d+):[^:]*$', '\1') as schicht, count(*) as n
  from public.ma_checkin_status where feierabend_am is not null group by 1
)
select a.monat, sum(a.n) as feierabend_in_anwesen, sum(least(a.n, coalesce(b.n, 0))) as davon_mit_status,
       sum(greatest(a.n - coalesce(b.n, 0), 0)) as ohne_status
from a left join b using (schicht) group by a.monat order by a.monat;
