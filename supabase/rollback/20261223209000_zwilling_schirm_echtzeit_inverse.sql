-- Inverse de 20261223209000_zwilling_schirm_echtzeit.sql
do $z5$
declare
  r record;
begin
  for r in select t.tgname, c.relname from pg_catalog.pg_trigger t join pg_catalog.pg_class c on c.oid = t.tgrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and t.tgname in ('trg_97_zwilling_schirm_ein', 'trg_97_zwilling_schirm_neu', 'trg_97_zwilling_schirm_weg') loop
    execute format('drop trigger %I on public.%I', r.tgname, r.relname);
  end loop;
end
$z5$;
drop function if exists public.zwilling_schirm_echtzeit();
