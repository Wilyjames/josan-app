do $x$ begin perform set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true); end $x$;
with a as materialized (select array(select aktion from (select l.aktion, count(*) n from public.event_log l where l.am between timestamptz '2026-12-21 00:00+01' and timestamptz '2026-12-24 02:00+01' and l.aktion is not null group by 1 order by 2 desc limit 6) x) as akt),
     t0 as materialized (select clock_timestamp() as t, akt from a),
     r as materialized (select public.verlauf_gezielt(t0.akt, null::text[], timestamptz '2026-11-24 00:00+01', timestamptz '2026-12-24 02:00+01', 5000) as j, t0.t from t0),
     t1 as materialized (select clock_timestamp() as t, r.t as t00, md5(r.j::text) as h, jsonb_array_length(r.j -> 'zeilen') as n, r.j ->> 'abgeschnitten' as ab from r)
select round(extract(epoch from (t1.t - t1.t00)) * 1000) as ms, t1.n, t1.ab, t1.h from t1;
