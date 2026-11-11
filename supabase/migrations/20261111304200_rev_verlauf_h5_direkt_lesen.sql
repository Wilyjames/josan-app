-- ============================================================================
--  20261111304200 · rev-verlauf-1111 · H5 (trouvé par la revue ; le H4 du coordinateur — current_date sante-prod, n° 32 — est au lot H) : la lecture directe d'event_log (policy event_log_select) ne contourne plus les masques
--  Décision n° 26 du coordinateur (11.11.2026, sur ordre de Wilfrid) — numéros donnés par le
--  coordinateur (304000 H1, 304100 H2, 304200, 304300 verlauf_seite). NON POSÉE : staging d'abord,
--  interrupteur read_from["verlauf:lohnsatz_maske"] = "an" ensuite (runbook :
--  docs/schalter/verlauf-lohnsatz-maske.md). Interrupteur ABSENT = AUS = comportement d'aujourd'hui,
--  octet pour octet (banc src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js ①).
--  Idempotente ; aucune donnée touchée ; fonctions redéfinies depuis leur DERNIÈRE définition.
-- ============================================================================

-- 5 · H5 : la lecture directe d'event_log -----------------------------------------------------
create or replace function public.verlauf_direkt_verdeckt(p_aktion text, p_payload jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.verlauf_lohnsatz_zeile(p_aktion, p_payload)
     and public.verlauf_lohnsatz_maske_an()
     and not public.app_state_lese_recht('lohn.betraege_lesen')
$$;
revoke all on function public.verlauf_direkt_verdeckt(text, jsonb) from public, anon;
grant execute on function public.verlauf_direkt_verdeckt(text, jsonb) to authenticated, service_role;

do $do$
declare
  r      record;
  v_def  text;
  v_alt  constant text := 'and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle))';
  v_neu  constant text := 'and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle) and not public.verlauf_direkt_verdeckt(aktion, payload))';
begin
  -- parent et partitions existantes (dernière forme : 20261106120500 ⑪)
  for r in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
            where s.nspname = 'public' and (c.relname = 'event_log' or c.oid in (
                    select i.inhrelid from pg_inherits i where i.inhparent = 'public.event_log'::regclass))
              and exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname and p.policyname = 'event_log_select') loop
    execute format('drop policy event_log_select on public.%I', r.relname);
    execute format('create policy event_log_select on public.%I for select to authenticated using '
                || '((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle)'
                || ' and not public.verlauf_direkt_verdeckt(aktion, payload))', r.relname);
  end loop;
  -- partitions à venir
  if to_regprocedure('public.event_log_partition_anlegen(date)') is null then
    raise exception 'rev-verlauf n° 26 : event_log_partition_anlegen introuvable' using errcode = 'P0001';
  end if;
  v_def := pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure);
  if position('verlauf_direkt_verdeckt' in v_def) = 0 then
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception 'rev-verlauf n° 26 : event_log_partition_anlegen — policy introuvable ou multiple' using errcode = 'P0001';
    end if;
    execute replace(v_def, v_alt, v_neu);
  end if;
end
$do$;
