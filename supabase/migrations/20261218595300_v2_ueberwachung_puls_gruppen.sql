-- =============================================================================
-- 20261218595300_v2_ueberwachung_puls_gruppen (compte 2, C2-PATCHS-SQL, 19.12.2026) — CORRECTIF F39 B1.
-- Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-L.md B1 (banc PGlite « PREUVE B1 », branche reprise/c2-relecture-c1-pose-l-1219).
-- Bug : 20261218200000:152-164 — zwilling_ueberwachung_stand() part des FAITS (left join vers le pouls) : un groupe mesuré qui n'a
--   encore aucun fait (le pouls est écrit « même sans fait », l.112-116) n'apparaît jamais ; la Geschäftsführung ne voit ni qu'il
--   tourne, ni « Nicht überwacht seit … ».
-- Correctif : CREATE OR REPLACE du corps de 20261218200000 À L'IDENTIQUE (clé 55000, contrôle 42501 « leitung », jobs cron), sauf
--   la source des groupes : l'UNION des groupes des faits non protégés et des groupes du pouls ; compteurs absents = 0. Pour tout
--   groupe qui a des faits, la sortie est la même qu'avant. Aucun droit ne change (mêmes revoke/grant, même contrôle d'accès).
-- Aucune table, aucune colonne, aucune donnée touchée, aucune lecture de paie (les faits « geschuetzt » restent exclus).
-- Inverse : supabase/rollback/20261218595300_v2_ueberwachung_puls_gruppen_inverse.sql (le corps de 20261218200000).
-- =============================================================================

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
  -- B1 (correctif 20261218595300) : les groupes = faits non protégés ∪ pouls ; un groupe mesuré sans fait apparaît (compteurs 0)
  select coalesce(jsonb_agg(jsonb_build_object('quelle', k.quelle, 'herkunft', k.herkunft, 'zuletzt', p.zuletzt,
           'zuletzt_fakt', g.zuletzt_fakt, 'offen', coalesce(g.offen, 0), 'nicht_mehr_gemeldet', coalesce(g.nmg, 0),
           'geschlossen', coalesce(g.zu, 0), 'ohne_grund', coalesce(g.alt, 0))
           order by k.quelle, k.herkunft), '[]'::jsonb)
    into v_quellen
    from (select z.quelle, z.herkunft from public.zwilling_fakten z where not z.geschuetzt
          union
          select mp.quelle, mp.herkunft from public.zwilling_melde_puls mp) k
    left join (select z.quelle, z.herkunft, max(z.letzte_am) as zuletzt_fakt,
                 count(*) filter (where z.offen)::int as offen,
                 count(*) filter (where not z.offen and z.ende = 'nicht_mehr_gemeldet')::int as nmg,
                 count(*) filter (where not z.offen and z.ende = 'geschlossen')::int as zu,
                 count(*) filter (where not z.offen and z.ende is null)::int as alt
            from public.zwilling_fakten z
           where not z.geschuetzt
           group by z.quelle, z.herkunft) g on g.quelle = k.quelle and g.herkunft = k.herkunft
    left join public.zwilling_melde_puls p on p.quelle = k.quelle and p.herkunft = k.herkunft;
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
