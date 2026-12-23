-- A6-LEITUNG, 23.12.2026, pour COORD2. LECTURE SEULE : des nombres, aucun nom, aucun numéro.
-- LN (LNW) rangés sous l'Akte « [object Object] » : combien, quand, et combien de chaînes mélangent deux Baustellen.
-- Les trois rangements sont lus : la liste vivante, les versions sorties de la liste (texte entier gardé) et la table des documents. Un document compte une fois.
with liste as (select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end w from public.app_state where key = 'state:dokumente'),
roh as (select 1 rang, d from liste, jsonb_array_elements(case when jsonb_typeof(w) = 'array' then w else '[]' end) d
        union all select 2, coalesce(daten, '{}'::jsonb) || jsonb_build_object('id', id, 'wurzel', wurzel, 'version', version, 'vorlage', vorlage, 'akte', akte, 'baustelle', baustelle, 'zustand', zustand, 'erstelltAm', erstellt_am, 'sids', to_jsonb(sids)) from public.ausgangsdokumente
        union all select 3, daten_text::jsonb from public.dokumente_versionen where daten_text like '{%'),
dok as (select distinct on (d ->> 'id') d ->> 'id' id, coalesce(nullif(d ->> 'wurzel', ''), d ->> 'id') kette, d ->> 'akte' akte, d ->> 'baustelle' kasten, d -> 'felder' -> 'baustelle' ->> 'wert' ort, rang,
               lower(coalesce(d ->> 'zustand', '')) zustand, left(d ->> 'erstelltAm', 7) monat, case when jsonb_typeof(d -> 'unterschriften') = 'array' then jsonb_array_length(d -> 'unterschriften') else 0 end unterschriften
          from roh where coalesce(d ->> 'vorlage', '') ilike 'LNW%' order by d ->> 'id', rang),
krank as (select * from dok where akte = '[object Object]'),
ketten as (select kette, count(*) versionen, count(distinct ort) orte, bool_or(rang < 3) lebt from dok where kette in (select kette from krank) group by 1)
select coalesce(monat, 'ohne Datum') monat, count(*) dokumente, count(*) filter (where rang = 3) davon_nur_im_archiv, count(distinct kette) ketten,
       count(distinct kette) filter (where kette in (select kette from ketten where versionen > 1)) ketten_mit_mehreren_versionen,
       count(distinct kette) filter (where kette in (select kette from ketten where orte > 1)) ketten_mit_mehreren_baustellen,
       count(*) filter (where zustand not in ('entwurf', 'zu ergänzen', '')) schon_weiter_als_entwurf, count(*) filter (where unterschriften > 0) mit_unterschrift
  from krank group by 1
union all select 'ZUSAMMEN', count(*), count(*) filter (where rang = 3), count(distinct kette), (select count(*) from ketten where versionen > 1), (select count(*) from ketten where orte > 1),
       count(*) filter (where zustand not in ('entwurf', 'zu ergänzen', '')), count(*) filter (where unterschriften > 0) from krank order by 1;
