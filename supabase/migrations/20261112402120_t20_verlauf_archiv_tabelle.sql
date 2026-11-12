-- =============================================================================
-- T20 · JOURNAL VERLAUF — LES ARCHIVES DE JOUR SORTENT DU STOCKAGE GÉNÉRAL.
-- ON ARCHIVE. AUCUN DELETE, AUCUNE FONCTION QUI EN PERMETTE UN.
-- =============================================================================
-- CONSTAT (20261106150310 l.5-10, 23) : 121 clés state:eventlog_archiv_tag_*
--  ≈ 40 Mo dans app_state ; leur copie à l'octet (archiv.eventlog_kv_tage)
--  existe mais aucun cron ne la tient à jour, et rien ne permet au Verlauf de
--  la lire. src/lib/verlauf.js:98 mesure le coût de ces tranches.
--
-- WAS :
--  ① archiv.eventlog_kv_tage devient une ARCHIVE : un DELETE y est refusé
--     (déclencheur), et une copie ne remplace jamais une valeur par un RENVOI
--     (voir ③) — la donnée archivée ne peut donc plus être perdue.
--  ② public.verlauf_archiv_tage_lesen(p_von, p_bis, p_jetons) : les tranches de jour
--     COMME app_state les rendrait (mêmes clés, même ordre, même valeur) ;
--     une tranche remplacée par un renvoi est lue dans l'archive. Seules les
--     clés présentes dans app_state sont rendues (une tranche effacée par la
--     sortie d'usine ne reparaît pas). Même droit que le KV : app_state_lesbar.
--  ③ public.eventlog_kv_tage_auslagern(p_anwenden default false) : LE GESTE
--     PROPOSÉ À A. À blanc par défaut (rend clés, octets avant/après). Appliqué,
--     il REMPLACE (UPDATE, jamais DELETE) la valeur d'une tranche dont
--     l'archive porte le même md5 par un renvoi de quelques dizaines d'octets.
--     Refusé tant que read_from["verlauf:archiv_tabelle"] <> "an", et tant que
--     des postes écrivent encore le journal KV (verlauf ni 'tables' ni
--     verlauf:kv = "aus"). Réservé à service_role/postgres.
--  ④ cron 'verlauf-archiv-tage' (04:23 UTC chaque jour) : la COPIE seule,
--     eventlog_kv_tage_archivieren(true). Jamais l'éviction : c'est A qui pose.
--
-- AUS (interrupteur absent) : l'app lit app_state comme aujourd'hui ; ② n'est
--  appelée par personne ; ③ refuse. Rien ne change à l'écran.
-- NICHT GEÄNDERT : app_state (hors geste ③), event_log, le schéma de l'archive.
-- REJOUABLE : create or replace, drop trigger if exists, cron.schedule remplace.
-- ROLLBACK (sans perte) :
--   1. remettre les valeurs : update public.app_state a set value = e.value
--        from archiv.eventlog_kv_tage e where e.key = a.key
--        and a.value like '{"t20_ausgelagert"%';
--   2. select cron.unschedule('verlauf-archiv-tage');
--   3. drop function public.eventlog_kv_tage_auslagern(boolean);
--      drop function public.verlauf_archiv_tage_lesen(text, text, text[]);
--      drop trigger t20_archiv_schutz on archiv.eventlog_kv_tage;
--      drop function archiv.t20_archiv_schutz();
-- Bancs : src/__tests__/t20/*.test.js
-- =============================================================================

create schema if not exists archiv;

-- ① ---------------------------------------------------------------------------
create or replace function archiv.t20_archiv_schutz()
returns trigger
language plpgsql
set search_path = archiv, public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'T20 : archiv.eventlog_kv_tage est une archive — aucun DELETE (%).', old.key
      using errcode = '42501';
  end if;
  -- une copie prise APRÈS l'éviction lirait le renvoi : on garde la donnée.
  if new.value like '{"t20_ausgelagert"%' then
    return null;
  end if;
  return new;
end;
$$;
drop trigger if exists t20_archiv_schutz on archiv.eventlog_kv_tage;
create trigger t20_archiv_schutz
  before update or delete on archiv.eventlog_kv_tage
  for each row execute function archiv.t20_archiv_schutz();

-- ② ---------------------------------------------------------------------------
create or replace function public.verlauf_archiv_tage_lesen(p_von text default null, p_bis text default null,
                                                         p_jetons text[] default null)
returns table (key text, value text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.key, t.value from (
  select a.key,
         case when a.value like '{"t20_ausgelagert"%' then e.value else a.value end as value
    from public.app_state a
    left join archiv.eventlog_kv_tage e on e.key = a.key
   where a.key like 'state:eventlog\_archiv\_tag\_%'
     and (p_von is null or substr(a.key, 27) >= p_von)
     and (p_bis is null or substr(a.key, 27) <= p_bis)
     and public.app_state_lesbar(a.key)) t
   -- jetons : un SUR-ENSEMBLE, comme getPraefixMit ; l'appelant trie au jeton près
   where p_jetons is null
      or exists (select 1 from unnest(p_jetons) j where strpos(t.value, j) > 0)
   order by t.key;
$$;
revoke all on function public.verlauf_archiv_tage_lesen(text, text, text[]) from public;
do $do$ begin
  execute 'revoke all on function public.verlauf_archiv_tage_lesen(text, text, text[]) from anon';
  execute 'grant execute on function public.verlauf_archiv_tage_lesen(text, text, text[]) to authenticated, service_role';
exception when undefined_object then null; end $do$;

-- ③ ---------------------------------------------------------------------------
create or replace function public.eventlog_kv_tage_auslagern(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_rf jsonb := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  v_schalter boolean; v_kv_still boolean;
  v_n int; v_vor bigint; v_nach bigint; v_ausgelagert int := 0; v_ungesichert int;
begin
  v_schalter := coalesce(v_rf ->> 'verlauf:archiv_tabelle', '') = 'an';
  v_kv_still := coalesce(v_rf ->> 'verlauf', '') = 'tables'
             or coalesce(v_rf ->> 'verlauf:kv', '') = 'aus';

  select count(*), coalesce(sum(octet_length(coalesce(a.value, ''))), 0),
         coalesce(sum(octet_length(
           format('{"t20_ausgelagert":"archiv.eventlog_kv_tage","md5":"%s"}', e.md5))), 0)
    into v_n, v_vor, v_nach
    from public.app_state a
    join archiv.eventlog_kv_tage e on e.key = a.key and e.md5 = md5(coalesce(a.value, ''))
   where a.key like 'state:eventlog\_archiv\_tag\_%'
     and a.value not like '{"t20_ausgelagert"%';

  select count(*) into v_ungesichert
    from public.app_state a
   where a.key like 'state:eventlog\_archiv\_tag\_%'
     and a.value not like '{"t20_ausgelagert"%'
     and not exists (select 1 from archiv.eventlog_kv_tage e
                      where e.key = a.key and e.md5 = md5(coalesce(a.value, '')));

  if p_anwenden then
    if not v_schalter then
      raise exception 'T20 : read_from["verlauf:archiv_tabelle"] n''est pas "an" — le geste est refusé (AUS = l''app d''aujourd''hui).'
        using errcode = '55000';
    end if;
    if not v_kv_still then
      raise exception 'T20 : des postes écrivent encore le journal KV (verlauf <> tables et verlauf:kv <> aus) — refusé.'
        using errcode = '55000';
    end if;
    update public.app_state a
       set value = format('{"t20_ausgelagert":"archiv.eventlog_kv_tage","md5":"%s"}', e.md5)
      from archiv.eventlog_kv_tage e
     where e.key = a.key
       and e.md5 = md5(coalesce(a.value, ''))
       and a.key like 'state:eventlog\_archiv\_tag\_%'
       and a.value not like '{"t20_ausgelagert"%';
    get diagnostics v_ausgelagert = row_count;
  end if;

  return jsonb_build_object(
    'angewendet', p_anwenden, 'schalter_an', v_schalter, 'kv_journal_still', v_kv_still,
    'auslagerbar', v_n, 'octets_vorher', v_vor, 'octets_nachher', v_nach,
    'ausgelagert', v_ausgelagert, 'nicht_gesichert', v_ungesichert);
end;
$$;
revoke all on function public.eventlog_kv_tage_auslagern(boolean) from public;
do $do$ begin
  execute 'revoke all on function public.eventlog_kv_tage_auslagern(boolean) from anon, authenticated';
  execute 'grant execute on function public.eventlog_kv_tage_auslagern(boolean) to service_role';
exception when undefined_object then null; end $do$;

-- ④ ---------------------------------------------------------------------------
do $do$ begin
  if to_regnamespace('cron') is not null then
    perform cron.schedule('verlauf-archiv-tage', '23 4 * * *',
      'select public.eventlog_kv_tage_archivieren(true)');
  end if;
end $do$;
