-- Z2 · 25.12.2026 : à jouer AVANT la pose de 20261224018400. Un seul SELECT, il n'écrit rien. Deux lignes : auto et bus.
-- « nach_der_migration » = la valeur que la pose laissera. Comparé à la vraie pose sur quatre mondes inventés : toujours égal.
with s as (select max(case when key = 'app:stammdaten' then value::text end)::jsonb sd, max(case when key = 'state:fuhrpark' then value::text end)::jsonb fp, max(case when key = 'state:fuelreq' then value::text end)::jsonb k from public.app_state where key in ('app:stammdaten', 'state:fuhrpark', 'state:fuelreq')),
a as (select x ->> 'id' id, case when x ->> 'fahrzeugTyp' = 'bus' then 'bus' else 'auto' end typ, coalesce(nullif(x ->> 'fahrzeugId', ''), x ->> 'maId') fz, case when replace(x ->> 'kmBerechnet', ',', '.') ~ '^\d+(\.\d+)?$' then replace(x ->> 'kmBerechnet', ',', '.')::numeric end km
  from s, jsonb_array_elements(case when jsonb_typeof(k -> 'anfragen') = 'array' then k -> 'anfragen' else '[]'::jsonb end) x where coalesce(x ->> 'deletedAt', '') = ''),
t as (select x ->> 'id' id, x ->> 'anfrageId' anfrage from s, jsonb_array_elements(case when jsonb_typeof(k -> 'transaktionen') = 'array' then k -> 'transaktionen' else '[]'::jsonb end) x),
b0 as (select x ->> 'transaktionId' tx, case when replace(x ->> 'belegBetrag', ',', '.') ~ '^\d+(\.\d+)?$' then replace(x ->> 'belegBetrag', ',', '.')::numeric end eur from s, jsonb_array_elements(case when jsonb_typeof(k -> 'belege') = 'array' then k -> 'belege' else '[]'::jsonb end) x),
b as (select tx, sum(eur) eur from b0 where eur between 1 and 2000 group by 1),
z as (select a.id, a.typ, a.fz, a.km, sum(b.eur) eur from a join t on t.anfrage = a.id join b on b.tx = t.id where a.km between 1 and 5000 and a.fz is not null group by 1, 2, 3, 4),
f as (select typ, fz, count(*) n, sum(eur) / sum(km) * 100 je from z where eur > 0 group by 1, 2 having count(*) >= 3 and sum(km) >= 300),
m as (select typ, sum(n)::int n, count(*)::int fz, percentile_cont(0.5) within group (order by je)::numeric je from f group by 1)
select w.typ, w.stamm as heute_stammdaten, w.eigen as heute_fuhrpark, m.n as belege, m.fz as fahrzeuge, round(m.je, 2) as euro_100km, w.preis,
       case when m.fz >= 5 and m.n >= 30 then round(m.je / w.preis * 2) / 2 end as gemessen,
       coalesce(case when m.fz >= 5 and m.n >= 30 then round(m.je / w.preis * 2) / 2 end, nullif(replace(w.eigen, ',', '.'), '')::numeric, nullif(replace(w.stamm, ',', '.'), '')::numeric) as nach_der_migration
  from (select 'auto' typ, sd ->> 'verbrauch' stamm, fp #>> '{einstellungen,verbrauchAuto}' eigen, replace(sd ->> 'preis', ',', '.')::numeric preis from s
        union all select 'bus', sd ->> 'verbrauchBus', fp #>> '{einstellungen,verbrauchBus}', replace(sd ->> 'preis', ',', '.')::numeric from s) w left join m on m.typ = w.typ order by 1;
