-- n°167 · recompte 2 « anwesen hors position » (ANWESEN-1 / DURCH-1) — LECTURE SEULE, un seul nombre, aucun nom.
-- Compte les présences (state:anwesen, durchfuehrung_kv_eintraege, clé de position semaine_bi_d_pi) des semaines
-- qui touchent novembre 2026 (semaines finissant entre le 01.11 et le 06.12) rangées sous une case qui, AUJOURD'HUI,
-- est vide OU porte une autre personne que celle de l'entrée (comparaison par app_state_ma_namensschluessel).
-- Même logique que la mesure de M8 (mesure-anwesen.sql : colonnes « case vide » + « autre personne à la place »), réduite à un nombre.
with wochen as (
  select substr(w.key, 11) as woche, w.value::jsonb as wk from public.app_state w
  where w.key like 'plan:week:%'
    and to_date(split_part(substr(w.key, 11), '-', 2), 'DD.MM.YY') between date '2026-11-01' and date '2026-12-06'),
e as (
  select regexp_match(k.eintrag_id, '^(.*)_(\d+)_(\d+)_(\d+)$') as m, k.daten
  from public.durchfuehrung_kv_eintraege k where k.quelle = 'state:anwesen'),
j as (
  select e.daten, jsonb_typeof(e.daten) as form,
    w.wk -> 'blocks' -> (e.m[2]::int) -> 'p' -> (e.m[4]::int) -> (e.m[3]::int) as c
  from e join wochen w on w.woche = e.m[1] where e.m is not null),
q as (
  select btrim(coalesce(nullif(btrim(coalesce(c ->> 2, '')), ''), c ->> 1, '')) as zname,
    case when form = 'object' and coalesce(daten ->> 'von', '') = '' then btrim(coalesce(daten ->> 'name', '')) else '' end as selbst
  from j)
select count(*) as anwesen_hors_position
from q
where zname = ''
   or (selbst <> '' and public.app_state_ma_namensschluessel(selbst) is distinct from public.app_state_ma_namensschluessel(zname));
