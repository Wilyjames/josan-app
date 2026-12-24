-- Inverse de 20261224010800 (Z1, 24.12.2026) : rend les deux passages d'avant, au caractère. Les verdicts gardés se recalculent une fois.
do $z1$
declare
  r     record;
  v_oid oid;
  v_def text;
begin
  for r in select * from (values
    ('public.netz_schutz_abdruck_1223()', $z1a$coalesce((select string_agg(e.key || '=' || e.value::text, ',' order by e.key collate "C") from public.app_config c cross join lateral jsonb_each(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) e
       where c.key = 'read_from' and (e.key like 'netz:%' or e.key = any (array['zwilling:alle_sinne_1213', 'perf:netz_schutz_wort_1222', 'perf:netz_wort_memo_1221', 'perf:schluessel_einmal_1222']))), '-') /* 20261224010800 */, 'c',$z1a$, $z1b$(select x.xmin::text || x.ctid::text from public.app_config x where x.key = 'read_from'), 'c',$z1b$),
    ('public.netz_schutz_karte_1223(text)', $z1a$coalesce((select string_agg(e.key || '=' || e.value::text, ',' order by e.key collate "C") from public.app_config c cross join lateral jsonb_each(case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) e
       where c.key = 'read_from' and (e.key like 'netz:%' or e.key = any (array['zwilling:alle_sinne_1213', 'perf:netz_schutz_wort_1222', 'perf:netz_wort_memo_1221', 'perf:schluessel_einmal_1222']))), '-') /* 20261224010800 */,$z1a$, $z1b$(select c.xmin::text || c.ctid::text from public.app_config c where c.key = 'read_from'),$z1b$)
  ) w(f, alt, neu) loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then raise warning 'Z1 20261224010800 inverse : % fehlt', r.f; continue; end if;
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    if position('20261224010800' in v_def) = 0 then continue; end if;
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then
      raise warning 'Z1 20261224010800 inverse : % n''est pas le corps attendu, laissée telle quelle', r.f; continue;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$z1$;
