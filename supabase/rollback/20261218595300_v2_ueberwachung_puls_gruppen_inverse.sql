-- Inverse de 20261218595300_v2_ueberwachung_puls_gruppen.sql (compte 2, correctif F39 B1) : rend à
-- public.zwilling_ueberwachung_stand() le corps de 20261218200000 à l'identique. Aucune donnée touchée.

create or replace function public.zwilling_ueberwachung_stand()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_quellen jsonb;
  v_jobs jsonb := null;
begin
  if not public.v2_ueberwachung_an() then raise exception 'Überwachung ist aus' using errcode = '55000'; end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Überwachung liest die Geschäftsführung' using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('quelle', g.quelle, 'herkunft', g.herkunft, 'zuletzt', p.zuletzt,
           'zuletzt_fakt', g.zuletzt_fakt, 'offen', g.offen, 'nicht_mehr_gemeldet', g.nmg, 'geschlossen', g.zu, 'ohne_grund', g.alt)
           order by g.quelle, g.herkunft), '[]'::jsonb)
    into v_quellen
    from (select z.quelle, z.herkunft, max(z.letzte_am) as zuletzt_fakt,
                 count(*) filter (where z.offen)::int as offen,
                 count(*) filter (where not z.offen and z.ende = 'nicht_mehr_gemeldet')::int as nmg,
                 count(*) filter (where not z.offen and z.ende = 'geschlossen')::int as zu,
                 count(*) filter (where not z.offen and z.ende is null)::int as alt
            from public.zwilling_fakten z
           where not z.geschuetzt
           group by z.quelle, z.herkunft) g
    left join public.zwilling_melde_puls p on p.quelle = g.quelle and p.herkunft = g.herkunft;
  -- les jobs serveur : lus seulement si le schéma cron existe (pg_cron) ; sinon « nicht gelesen » côté écran
  if to_regclass('cron.job') is not null then
    begin
      execute $q$
        select coalesce(jsonb_agg(jsonb_build_object('name', j.jobname, 'zeitplan', j.schedule, 'aktiv', j.active,
                 'zuletzt', r.start_time, 'status', r.status) order by j.jobname), '[]'::jsonb)
          from cron.job j
          left join lateral (select d.start_time, d.status from cron.job_run_details d where d.jobid = j.jobid order by d.start_time desc limit 1) r on true
      $q$ into v_jobs;
    exception when others then v_jobs := null;
    end;
  end if;
  return jsonb_build_object('quellen', v_quellen, 'jobs', v_jobs, 'stand', now());
end;
$$;
revoke all on function public.zwilling_ueberwachung_stand() from public, anon;
grant execute on function public.zwilling_ueberwachung_stand() to authenticated, service_role;
