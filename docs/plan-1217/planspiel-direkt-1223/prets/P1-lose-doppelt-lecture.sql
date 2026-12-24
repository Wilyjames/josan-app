-- P1-PROJEKTE (compte 4), 24.12.2026, pour COORD.
-- LECTURE SEULE : une seule instruction, aucune écriture. Seulement des nombres : ni nom, ni numéro, ni montant.
-- LA QUESTION : avant 764b9752a1f, un LV importé avec deux feuilles à la même Projekt-Nr. rangeait deux Lose au même « id »
-- dans un projet. Combien de Projekte sont touchés ?
-- lose_ueberzaehlig = les Lose en trop ; lose_der_gruppen_mit_abrufen = parmi tous les Lose de ces groupes, ceux qui portent des Abrufe.
-- positionen_doppelt = les Projekte où un Los porte deux fois le même numéro de position (nommé aussi par ce lot).
with
kv as (select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end as v from public.app_state where key = 'state:projekte'),
projekt as (
  select e.nr as p, e.x from kv
  cross join lateral jsonb_array_elements(case when jsonb_typeof(kv.v) = 'array' then kv.v when jsonb_typeof(kv.v -> 'eintraege') = 'array' then kv.v -> 'eintraege' else '[]'::jsonb end) with ordinality as e(x, nr)
  where jsonb_typeof(e.x) = 'object'
),
los as (
  select projekt.p, l.nr as l, l.x from projekt
  cross join lateral jsonb_array_elements(case when jsonb_typeof(projekt.x -> 'lose') = 'array' then projekt.x -> 'lose' else '[]'::jsonb end) with ordinality as l(x, nr)
  where jsonb_typeof(l.x) = 'object'
),
gruppe as (
  select p, count(*) as n,
    count(*) filter (where jsonb_typeof(x -> 'abrufe') = 'array' and jsonb_array_length(case when jsonb_typeof(x -> 'abrufe') = 'array' then x -> 'abrufe' else '[]'::jsonb end) > 0) as mit_abrufen
  from los where btrim(coalesce(x ->> 'id', '')) <> '' group by p, btrim(x ->> 'id') having count(*) > 1
),
pos as (
  select los.p from los
  cross join lateral jsonb_array_elements(case when jsonb_typeof(los.x -> 'positionen') = 'array' then los.x -> 'positionen' else '[]'::jsonb end) as q(x)
  where jsonb_typeof(q.x) = 'object' and btrim(coalesce(q.x ->> 'nr', '')) <> '' group by los.p, los.l, btrim(q.x ->> 'nr') having count(*) > 1
)
select
  (select count(*) from projekt) as projekte,
  (select count(*) from los) as lose,
  (select count(distinct p) from gruppe) as projekte_mit_doppeltem_los,
  (select coalesce(sum(n - 1), 0) from gruppe) as lose_ueberzaehlig,
  (select coalesce(sum(mit_abrufen), 0) from gruppe) as lose_der_gruppen_mit_abrufen,
  (select count(distinct p) from pos) as projekte_mit_doppelter_position;
