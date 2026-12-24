-- C4-ABNAHME-3 · 24.12.2026. NUR LESEN. Wie viele Ketten in state:ketten tragen den Namen eines medizinischen Papiers neben einer Person ? Gibt nur Zahlen, keinen Namen.
with v as materialized (select value::jsonb j from public.app_state where key = 'state:verwaltung'),
typen as materialized (select t ->> 'id' id, t ->> 'name' name from v, jsonb_array_elements(v.j -> 'dokumentTypen') t where coalesce(btrim(t ->> 'kategorie'), '') in ('', 'medizinisch')),
k as materialized (select value::jsonb j from public.app_state where key = 'state:ketten'),
o as materialized (select x from k, jsonb_path_query(k.j, '$.** ? (@.quelle == "nachweisLaeuftAb")') x)
select (select count(*) from o) as nachweis_ketten_kontexte,
       (select count(*) from o where exists (select 1 from typen t where t.name = o.x ->> 'name')) as mit_medizinischem_namen,
       (select count(*) from o where exists (select 1 from typen t where o.x ->> 'objektId' like '%:' || lower(t.id) or o.x ->> 'objektId' like '%:' || t.id)) as mit_medizinischer_typ_kennung;
