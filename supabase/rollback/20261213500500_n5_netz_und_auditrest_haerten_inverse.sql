-- INVERSE de 20261213500500_n5_netz_und_auditrest_haerten (Z1, lot N5, 13.12.2026). N'efface rien.
-- Rend les droits d'avant (réglage par défaut de Supabase relevé en prod le 13.12) : USAGE sur net, SELECT sur ses
-- tables, EXECUTE sur net.http_* pour anon et authenticated ; le reste d'audit de staging repasse sans RLS (il
-- n'avait aucun grant : il n'en reçoit pas).
do $n5$
declare r record;
begin
  if to_regnamespace('net') is not null then
    execute 'grant usage on schema net to anon, authenticated';
    for r in select p.oid::regprocedure::text as sig from pg_proc p where p.pronamespace = 'net'::regnamespace and p.proname like 'http\_%' loop
      execute format('grant execute on function %s to anon, authenticated', r.sig);
    end loop;
    for r in select format('%I.%I', n.nspname, c.relname) as t from pg_class c join pg_namespace n on n.oid = c.relnamespace
              where n.nspname = 'net' and c.relname in ('http_request_queue', '_http_response') loop
      execute format('grant select on %s to anon, authenticated', r.t);
    end loop;
  end if;
  if to_regclass('public.audit_gs_glocke_gelesen') is not null then
    execute 'alter table public.audit_gs_glocke_gelesen disable row level security';
  end if;
end
$n5$;
