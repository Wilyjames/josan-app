with recursive t(key, path, v) as (
 select key, ''::text, value::jsonb from app_state where key in ('state:unterkunft','state:unterkunft_vertraege','state:fuhrpark','state:todos','state:koordination','state:projekte','state:material','state:antraege','state:sonstige_antraege','state:verwaltung','state:rechnungen','state:qualis','state:ln','state:auditmappen','state:nichtkonformitaeten','state:mietmaterial')
 union all
 select t.key, t.path || case when jsonb_typeof(t.v)='array' then '[]' else '.'||e.k end, e.x from t cross join lateral (
   select '*' k, x from jsonb_array_elements(case when jsonb_typeof(t.v)='array' then t.v else '[]' end) x
   union all select k, x from jsonb_each(case when jsonb_typeof(t.v)='object' then t.v else '{}' end) e(k,x)) e
 where length(t.path)<70)
select key, regexp_replace(path,'\.[^.\[]*[0-9][^.\[]*','.<id>','g') p, count(*) n from t
where jsonb_typeof(v)='string' and (v#>>'{}') ~ '^20\d\d-\d\d-\d\d' and left(v#>>'{}',10) between '2026-12-27' and '2027-03-31'
group by 1,2 order by 1,3 desc
