with vw as (select a.value::jsonb v from public.app_state a where a.key='state:verwaltung'),
f as (select z.*, split_part(z.id, ':person-', 2) rest from public.zwilling_fakten z where z.offen and z.quelle='kompass' and (z.regel='pflicht_vor_einsatz' or z.regel='nachweis_laeuft_ab' and z.daten->>'stand'='fehlt')),
g as (select f.*, split_part(rest, ':', 1) ma, substr(rest, length(split_part(rest, ':', 1)) + 2) typ from f),
d as (select lower(e->>'mitarbeiterId') ma, lower(e->>'typId') typ, e->'pruefung'->>'status' st, e->>'ablaufAm' ab, (e->'deletedAt') is not null and e->>'deletedAt' <> '' weg from vw, jsonb_array_elements(v->'maDokumente') e),
t as (select lower(e->>'id') typ, coalesce(nullif(e->>'kategorie',''),'ohne') kat from vw, jsonb_array_elements(v->'dokumentTypen') e)
select g.regel, coalesce(t.kat,'?') kategorie, count(*) n, count(*) filter (where exists (select 1 from d where d.ma=g.ma and d.typ=g.typ and not d.weg)) mit_dokument,
 count(*) filter (where exists (select 1 from d where d.ma=g.ma and d.typ=g.typ and not d.weg and d.st='geprueft')) davon_geprueft,
 count(*) filter (where exists (select 1 from unnest(g.melder) m where public.hat_recht_fuer(m,'dokumente.medizinisch.select'))) melder_mit_recht,
 count(distinct g.ma) personen, min(g.erstmals_am)::date seit
from g left join t on t.typ=g.typ group by 1,2 order by 3 desc
