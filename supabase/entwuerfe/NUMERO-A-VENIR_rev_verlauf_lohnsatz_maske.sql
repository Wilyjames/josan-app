-- ============================================================================
--  NUMÉRO À VENIR — BROUILLON, NE PAS POSER TEL QUEL.
--  rev-verlauf-1111 · n° 26 (décision du coordinateur, 11.11.2026, sur ordre de Wilfrid).
--  À renommer en supabase/migrations/<numéro réservé>_rev_verlauf_lohnsatz_maske.sql quand le
--  coordinateur donne le numéro ; inscrire alors sous `ausstehend` dans
--  supabase/baseline/manifest-abweichungen.json. Staging d'abord.
--
--  CE QUE ÇA FERME (seulement quand l'interrupteur est posé) :
--   ① n° 26 — les taux horaires PAR PERSONNE (grundlohn_geaendert, fester_stundensatz_geaendert,
--     funktions_zusatz_geaendert, verwaister_stundenlohn_entfernt, lohn_kondition_gesetzt /
--     _zurueckgenommen, formes à espace comprises) : vorher / nachher → « — », details sans
--     wert / std / feste / zusaetze, pour qui n'a pas lohn.betraege_lesen ;
--   ② H1 — la Richtigstellung d'une ligne de Fixgehalt ou de taux : son « avant » passe par la
--     même règle que la ligne d'origine, son « après » et details.richtig → « — » ;
--   ③ H2 — la Richtigstellung d'une ligne `dokument_*` / `medizinisch*` suit la visibilité de la
--     ligne qu'elle dément (verlauf_med_verdeckt) ;
--   ④ H5 (trouvé par la revue) — la LECTURE DIRECTE d'event_log (policy event_log_select,
--     verlauf.select : Teamleiter, QM) rendait vorher/nachher BRUTS : les masques des RPC y
--     étaient contournables. Sous l'interrupteur, les lignes ①/② (et buero_kondition*) n'y
--     sont plus lisibles sans lohn.betraege_lesen ; les RPC (SECURITY DEFINER) les rendent masquées.
--
--  INTERRUPTEUR : app_config.read_from["verlauf:lohnsatz_maske"] = "an". ABSENT = AUS : chaque
--  fonction rend alors, octet pour octet, ce qu'elle rendait (preuve : banc pglite ①).
--  Runbook : docs/schalter/verlauf-lohnsatz-maske.md.
--
--  RÈGLES : idempotente (create or replace, greffes gardées), aucune donnée touchée, aucune
--  suppression ; les fonctions redéfinies partent de leur DERNIÈRE définition lue au serveur
--  (pg_get_functiondef) — signature, SECURITY, search_path et grants inchangés ; les greffes
--  lèvent P0001 au lieu de passer en silence si le texte attendu n'est pas trouvé.
-- ============================================================================

-- 0 · l'interrupteur ---------------------------------------------------------------
create or replace function public.verlauf_lohnsatz_maske_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf:lohnsatz_maske' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.verlauf_lohnsatz_maske_an() from public, anon;
grant execute on function public.verlauf_lohnsatz_maske_an() to authenticated, service_role;

-- 1 · les listes ----------------------------------------------------------------------
create or replace function public.verlauf_stundensatz_aktion(p_aktion text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_aktion, '') in (
    'grundlohn_geaendert', 'grundlohn geaendert',
    'fester_stundensatz_geaendert', 'fester stundensatz geaendert',
    'funktions_zusatz_geaendert', 'funktions-zusatz geaendert',
    'verwaister_stundenlohn_entfernt', 'verwaister stundenlohn entfernt',
    'lohn_kondition_gesetzt', 'lohn_kondition_zurueckgenommen')
$$;
revoke all on function public.verlauf_stundensatz_aktion(text) from public, anon;
grant execute on function public.verlauf_stundensatz_aktion(text) to authenticated, service_role;

-- L'action que démente une Richtigstellung (konsequenzen.js#korrekturEintrag : details.vorher.aktion).
create or replace function public.verlauf_korrigierte_aktion(p_aktion text, p_payload jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p_aktion = 'eintrag_richtiggestellt' and jsonb_typeof(p_payload -> 'details') = 'object'
              then coalesce(case when jsonb_typeof(p_payload #> '{details,vorher}') = 'object'
                                 then p_payload #>> '{details,vorher,aktion}' end,
                            p_payload #>> '{details,korrigierteAktion}') end
$$;
revoke all on function public.verlauf_korrigierte_aktion(text, jsonb) from public, anon;
grant execute on function public.verlauf_korrigierte_aktion(text, jsonb) to authenticated, service_role;

-- Une ligne que l'interrupteur concerne : Fixgehalt, taux par personne, ou leur correction.
create or replace function public.verlauf_lohnsatz_zeile(p_aktion text, p_payload jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_aktion, '') in ('buero_kondition', 'buero_kondition_entfernt')
      or public.verlauf_stundensatz_aktion(p_aktion)
      or coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), '') in ('buero_kondition', 'buero_kondition_entfernt')
      or public.verlauf_stundensatz_aktion(public.verlauf_korrigierte_aktion(p_aktion, p_payload))
$$;
revoke all on function public.verlauf_lohnsatz_zeile(text, jsonb) from public, anon;
grant execute on function public.verlauf_lohnsatz_zeile(text, jsonb) to authenticated, service_role;

-- 2 · les deux masques des RPC ----------------------------------------------------------
-- AUS : exactement « case when euro or aktion not in (buero_kondition…) then wert
--        else verlauf_ohne_fixgehalt(wert) end » (20261101563800 / 177500 / 177600).
create or replace function public.verlauf_wert_maske(p_aktion text, p_wert text, p_payload jsonb, p_euro boolean, p_seite text)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_euro then p_wert
    when coalesce(p_aktion, '') in ('buero_kondition', 'buero_kondition_entfernt') then public.verlauf_ohne_fixgehalt(p_wert)
    when p_wert is null then p_wert
    when not public.verlauf_lohnsatz_zeile(p_aktion, p_payload) then p_wert
    when not public.verlauf_lohnsatz_maske_an() then p_wert
    when p_seite = 'vorher'
         and coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), '') in ('buero_kondition', 'buero_kondition_entfernt')
      then public.verlauf_ohne_fixgehalt(p_wert)
    else '—'
  end
$$;
revoke all on function public.verlauf_wert_maske(text, text, jsonb, boolean, text) from public, anon, authenticated;
grant execute on function public.verlauf_wert_maske(text, text, jsonb, boolean, text) to service_role;

-- AUS : exactement « case when euro or typeof(details) not in (object, array) then details
--        else verlauf_ohne_betraege(details) end ».
create or replace function public.verlauf_details_maske(p_aktion text, p_payload jsonb, p_euro boolean)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_euro then p_payload -> 'details'
    when jsonb_typeof(p_payload -> 'details') = 'object'
         and public.verlauf_lohnsatz_zeile(p_aktion, p_payload)
         and public.verlauf_lohnsatz_maske_an()
      then public.verlauf_ohne_betraege(
             (select coalesce(jsonb_object_agg(k, case when k in ('wert', 'std', 'feste', 'zusaetze', 'richtig')
                                                           and jsonb_typeof(v) <> 'null'
                                                       then to_jsonb('—'::text) else v end), '{}'::jsonb)
                from jsonb_each(p_payload -> 'details') e(k, v)))
    when coalesce(jsonb_typeof(p_payload -> 'details'), 'null') not in ('object', 'array') then p_payload -> 'details'
    else public.verlauf_ohne_betraege(p_payload -> 'details')
  end
$$;
revoke all on function public.verlauf_details_maske(text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.verlauf_details_maske(text, jsonb, boolean) to service_role;

-- 3 · la greffe dans chaque RPC du journal ------------------------------------------------
-- Toute fonction de `public` qui porte le masque d'aujourd'hui (verlauf_seite, verlauf_richtigstellungen,
-- verlauf_zu_refs, …) le reçoit à la place, dans les DEUX branches (v_euro / $n de l'EXECUTE).
do $do$
declare
  r      record;
  v_def  text;
  v_neu  text;
  v_wert constant text := $re$case when (\S+) or coalesce\(l\.aktion, ''\) not in \('buero_kondition', 'buero_kondition_entfernt'\) then l\.(vorher|nachher)\s+else public\.verlauf_ohne_fixgehalt\(l\.\2\) end$re$;
  v_det  constant text := $re$case when (\S+) or coalesce\(jsonb_typeof\(l\.payload -> 'details'\), 'null'\) not in \('object', 'array'\) then l\.payload -> 'details'\s+else public\.verlauf_ohne_betraege\(l\.payload -> 'details'\) end$re$;
  v_n    int := 0;
begin
  for r in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.prosrc like '%verlauf_ohne_fixgehalt(l.%' loop
    v_def := pg_get_functiondef(r.oid);
    v_neu := regexp_replace(v_def, v_wert, $r$public.verlauf_wert_maske(l.aktion, l.\2, l.payload, \1, '\2')$r$, 'g');
    v_neu := regexp_replace(v_neu, v_det, $r$public.verlauf_details_maske(l.aktion, l.payload, \1)$r$, 'g');
    if position('verlauf_ohne_fixgehalt(l.' in v_neu) > 0 or position('verlauf_ohne_betraege(l.' in v_neu) > 0 then
      raise exception 'rev-verlauf n° 26 : % — masque d''aujourd''hui reconnu en partie seulement', r.oid::regprocedure using errcode = 'P0001';
    end if;
    execute v_neu;
    v_n := v_n + 1;
  end loop;
  if v_n = 0 and not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                              where n.nspname = 'public' and p.prosrc like '%verlauf_wert_maske(l.%') then
    raise exception 'rev-verlauf n° 26 : aucune RPC du journal trouvée' using errcode = 'P0001';
  end if;
end
$do$;

-- 4 · H2 : la Richtigstellung d'une pièce suit la ligne qu'elle dément ------------------------
-- La ligne d'origine se cherche HORS RLS (security definer) : sous la policy event_log_select, c'est
-- justement la ligne médicale que le lecteur ne voit pas. Le jugement, lui, reste celui du lecteur
-- (verlauf_med_verdeckt_pruefen lit sa session). Ligne introuvable : false, comme aujourd'hui.
create or replace function public.verlauf_korrektur_med_verdeckt(p_aktion text, p_payload jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select public.verlauf_med_verdeckt(o.aktion, o.ref_text, o.payload)
                     from public.event_log o
                    where o.quelle_key = 'verlauf'
                      and o.aktion = public.verlauf_korrigierte_aktion(p_aktion, p_payload)   -- event_log_aktion_idx
                      and o.payload ->> 'id' = p_payload #>> '{details,korrigiert}'
                    limit 1), false)
$$;
revoke all on function public.verlauf_korrektur_med_verdeckt(text, jsonb) from public, anon;
grant execute on function public.verlauf_korrektur_med_verdeckt(text, jsonb) to authenticated, service_role;

-- Dernière définition : 20261106120500 (B2), même signature, language sql, stable, invoker, mêmes grants.
create or replace function public.verlauf_med_verdeckt(p_aktion text, p_ref text, p_payload jsonb)
returns boolean
language sql
stable
as $$
  select case when left(coalesce(p_aktion, ''), 9) = 'dokument_' or left(coalesce(p_aktion, ''), 11) = 'medizinisch'
                   or coalesce(p_payload -> 'details' ->> 'medizinisch', '') = 'true'
                   or coalesce(p_payload -> 'details' ->> 'kategorie', '') = 'medizinisch'
              then public.verlauf_med_verdeckt_pruefen(p_ref, p_payload -> 'details')
              when p_aktion = 'eintrag_richtiggestellt'
                   and (left(coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), ''), 9) = 'dokument_'
                        or left(coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), ''), 11) = 'medizinisch')
                   and public.verlauf_lohnsatz_maske_an()
              then public.verlauf_korrektur_med_verdeckt(p_aktion, p_payload)
              else false end
$$;
revoke all on function public.verlauf_med_verdeckt(text, text, jsonb) from public, anon;
grant execute on function public.verlauf_med_verdeckt(text, text, jsonb) to authenticated, service_role;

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
