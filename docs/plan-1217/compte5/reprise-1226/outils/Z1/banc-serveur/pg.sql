begin;select set_config('role','authenticated',true), set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000045057","role":"authenticated"}',true) \g /dev/null
explain (analyze,buffers) with s as (select c.* from (select '{"p_keys":["state:dokumente"]}'::json j) p, lateral (select p_keys from json_to_record(p.j) as _(p_keys text[]) limit 1) a, lateral kv_tabellen_lesen(p_keys:=a.p_keys) c) select null::bigint, count(t), coalesce(json_agg(t),'[]') from (select s.* from s) t;
rollback;
