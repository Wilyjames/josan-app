\pset tuples_only on
\pset format unaligned
create temp table f as select proname::text collate "default" n, string_agg(prosrc,E'\n') s from pg_proc where pronamespace='public'::regnamespace group by 1;
create temp table kante as select f.n, m[1] collate "default" z from f, lateral regexp_matches(regexp_replace(f.s,'--[^\n]*','','g'), '(?:public\.)?([a-z_0-9]+)\s*\(', 'g') m where m[1] in (select n from f) and m[1]<>f.n;
create temp table h as with recursive r(w,n) as (select x,x from unnest(array['schutz_urteil_kern_1222','schutz_urteil_kern_1214','netz_reglage_schutz','netz_geld_stufe1_verlauf']) x union select r.w,k.z from r join kante k on k.n=r.n) select * from r;
select w, count(*), string_agg(n,' ' order by n) from h group by 1;
select w, (select string_agg(distinct m[1], ' ' order by m[1]) from h h2 join f on f.n=h2.n, lateral regexp_matches(regexp_replace(f.s,'--[^\n]*','','g'),'''([a-zA-Z0-9_]+:[A-Za-z0-9_:.]+)''','g') m where h2.w=h.w and position(':' in m[1])>0) from (select distinct w from h) h;
