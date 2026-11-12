-- =============================================================================
-- 12.11.2026 · M2 (lot verlauf-lohn-verdeckt) — DÉCISION DU PROPRIÉTAIRE (16:5xZ) :
-- dans le Verlauf (event_log), les entrées de PAIE ne sont lisibles QUE par qui a
-- `lohn.betraege_lesen` (administrator, geschaeftsfuehrung, lohn). Les autres gardent
-- tout le reste de l'historique.
--
-- MESURÉ (prod, lecture seule, M2) : 3874 lignes « lohn » dans event_log, dont 187 avec un
-- payload de paie, lisibles par Teamleiter et QM (policy event_log_select, verlauf.select).
-- MESURÉ (PGlite, droits de prod, M2.smart-f4) : l'app lit le Verlauf par des RPC SECURITY
-- DEFINER (verlauf_seite, verlauf_zu_refs, verlauf_richtigstellungen, verlauf_nutzung) qui
-- ne passent pas par la RLS ; `verlauf.alle_lesen` y ouvre toutes les lignes aux 15 rôles
-- dispo (les montants y sont déjà retirés sans lohn.betraege_lesen, pas la ligne).
--
-- CE QUE FAIT CETTE MIGRATION (dans la logique de verlauf_med_verdeckt / verlauf_direkt_verdeckt) :
--   ① l'interrupteur `verlauf:lohn_verdeckt` (app_config.read_from) — AUS par défaut ;
--   ② `verlauf_lohn_zeile(domaene, aktion, tabelle, payload)` : une ligne est « de paie » si
--      · c'est une entrée du Verlauf d'un domaine de paie (domaene ou payload.domaene_roh dans
--        lohn, lohnsaetze, abschluss, monatsabschluss, bueroabschluss), ou
--      · c'est l'audit d'une table de paie (tabelle lohn_*, buero_*, monatsabschluesse,
--        kraftstoff_lohnabzuege), ou
--      · c'est déjà une ligne de taux du masque n° 26 (verlauf_lohnsatz_zeile) ;
--   ③ `verlauf_lohn_verdeckt(…)` = interrupteur AN et ligne de paie et PAS lohn.betraege_lesen ;
--   ④ la policy event_log_select (parent et chaque partition) reçoit « and not
--      verlauf_lohn_verdeckt(domaene, aktion, tabelle, payload) », et event_log_partition_anlegen
--      la pose sur les partitions à venir ;
--   ⑤ les 4 RPC de lecture reçoivent le même filtre sur chaque lecture de event_log
--      (remplacement EXACT du texte, nombre d'occurrences vérifié, rien d'autre ne change).
-- AUS (clé absente) : verlauf_lohn_verdeckt rend false partout → chaque lecture est identique.
-- Aucun droit retiré (role_permissions intact), aucune donnée écrite, aucune migration réécrite.
--
-- RETOUR (sans toucher à la migration) :
--   update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from';
-- RETRAIT COMPLET (si un jour demandé) : recréer event_log_select sans la clause, retirer la
--   clause de event_log_partition_anlegen et des 4 RPC par le remplacement inverse, puis
--   drop function public.verlauf_lohn_verdeckt(text, text, text, jsonb), verlauf_lohn_zeile(…),
--   verlauf_lohn_maske_an().
-- Fiche : docs/schalter/verlauf-lohn-verdeckt.md. Banc : src/__tests__/m2-verlauf-lohn-1112/.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.verlauf_lohn_maske_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf:lohn_verdeckt' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.verlauf_lohn_maske_an() from public, anon;
grant execute on function public.verlauf_lohn_maske_an() to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.verlauf_lohn_zeile(p_domaene text, p_aktion text, p_tabelle text, p_payload jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_domaene, '') in ('lohn', 'lohnsaetze', 'abschluss', 'monatsabschluss', 'bueroabschluss')
      or coalesce(case when jsonb_typeof(p_payload) = 'object' then p_payload ->> 'domaene_roh' end, '')
           in ('lohn', 'lohnsaetze', 'abschluss', 'monatsabschluss', 'bueroabschluss')
      or coalesce(p_tabelle, '') like 'lohn\_%'
      or coalesce(p_tabelle, '') like 'buero\_%'
      or coalesce(p_tabelle, '') in ('monatsabschluesse', 'kraftstoff_lohnabzuege')
      or public.verlauf_lohnsatz_zeile(p_aktion, p_payload)
$$;
revoke all on function public.verlauf_lohn_zeile(text, text, text, jsonb) from public, anon;
grant execute on function public.verlauf_lohn_zeile(text, text, text, jsonb) to authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.verlauf_lohn_verdeckt(p_domaene text, p_aktion text, p_tabelle text, p_payload jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.verlauf_lohn_maske_an()
     and public.verlauf_lohn_zeile(p_domaene, p_aktion, p_tabelle, p_payload)
     and not public.app_state_lese_recht('lohn.betraege_lesen')
$$;
revoke all on function public.verlauf_lohn_verdeckt(text, text, text, jsonb) from public, anon;
grant execute on function public.verlauf_lohn_verdeckt(text, text, text, jsonb) to authenticated, service_role;

-- ④ ⑤ -------------------------------------------------------------------------
do $do$
declare
  r       record;
  v_def   text;
  v_n     int;
  v_alt   constant text := 'and not public.verlauf_direkt_verdeckt(aktion, payload))';
  v_neu   constant text := 'and not public.verlauf_direkt_verdeckt(aktion, payload) and not public.verlauf_lohn_verdeckt(domaene, aktion, tabelle, payload))';
  v_fn    text;
  v_alias text;
begin
  -- ④ la policy, sur le parent et chaque partition qui la porte.
  for r in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace
            where s.nspname = 'public' and (c.relname = 'event_log' or c.oid in (
                    select i.inhrelid from pg_inherits i where i.inhparent = 'public.event_log'::regclass))
              and exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname and p.policyname = 'event_log_select') loop
    execute format('drop policy event_log_select on public.%I', r.relname);
    execute format('create policy event_log_select on public.%I for select to authenticated using '
                || '((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle)'
                || ' and not public.verlauf_direkt_verdeckt(aktion, payload)'
                || ' and not public.verlauf_lohn_verdeckt(domaene, aktion, tabelle, payload))', r.relname);
  end loop;

  -- ④ bis : les partitions à venir.
  if to_regprocedure('public.event_log_partition_anlegen(date)') is null then
    raise exception 'verlauf-lohn : event_log_partition_anlegen introuvable' using errcode = 'P0001';
  end if;
  v_def := pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure);
  if position('verlauf_lohn_verdeckt' in v_def) = 0 then
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception 'verlauf-lohn : event_log_partition_anlegen — policy introuvable ou multiple' using errcode = 'P0001';
    end if;
    execute replace(v_def, v_alt, v_neu);
  end if;

  -- ⑤ les RPC de lecture (SECURITY DEFINER : la RLS ne les couvre pas).
  for r in select p.oid, p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace
            where s.nspname = 'public'
              and p.proname in ('verlauf_seite', 'verlauf_zu_refs', 'verlauf_richtigstellungen', 'verlauf_nutzung') loop
    v_def := pg_get_functiondef(r.oid);
    if position('verlauf_lohn_verdeckt' in v_def) > 0 then continue; end if;
    v_n := 0;
    foreach v_alias in array array['l', 'r'] loop
      v_fn := v_alias || '.quelle_key = ''verlauf''';
      v_n := v_n + (length(v_def) - length(replace(v_def, v_fn, ''))) / length(v_fn);
      v_def := replace(v_def, v_fn, v_fn || ' and not public.verlauf_lohn_verdeckt('
                 || v_alias || '.domaene, ' || v_alias || '.aktion, ' || v_alias || '.tabelle, ' || v_alias || '.payload)');
    end loop;
    if v_n = 0 then
      raise exception 'verlauf-lohn : % — aucune lecture du Verlauf trouvée', r.proname using errcode = 'P0001';
    end if;
    execute v_def;
  end loop;
end
$do$;
