-- =============================================================================
-- INVERSE de 20261204100000_netz_signal_schwelle.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:signal_schwelle_1204"] = "an".
-- ① netz_motor_aktion_anlegen reprend le corps de 20261202000400 À L'OCTET (copie exacte ci-dessous, sans le bloc du lot S) ;
--    netz_zwilling_verlauf celui de 20261202000310 À L'OCTET (lot S-2 : sans la clé schwellen) ;
-- ② les fonctions neuves tombent ; les TABLES RESTENT (état et historique « qui, quand, pourquoi » gardés) et se relisent au
--    re-aller (create table if not exists). Sans le bloc, aucune ligne de netz_signal_schwellen n'a plus d'effet. 0 DELETE.
-- =============================================================================
-- M10-A16c (04.12, intégration 6, décision M10 108) : REFUSE (55000) tant que netz_motor_aktion_anlegen porte une marque de l'intégration 6
-- (« -- lot T17 », « -- lot T1-greffe », « -- lot T14 ») : une migration de l'int6 l'a reposée APRÈS celle-ci ; jouer d'abord
-- les inverses de l'int6 (ordre inverse strict), sinon ses lignes seraient effacées sans bruit. Sans ces marques : comme hier.
do $g108$
begin
  if exists (select 1 from pg_catalog.pg_proc p
              where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_motor_aktion_anlegen')
                and (strpos(p.prosrc, '-- lot T17') > 0 or strpos(p.prosrc, '-- lot T1-greffe') > 0 or strpos(p.prosrc, '-- lot T14') > 0)) then
    raise exception 'Inverse 20261204100000 refusé : netz_motor_aktion_anlegen porte encore des lignes de l''intégration 6 (jouer d''abord ses inverses)' using errcode = '55000';
  end if;
end
$g108$;

do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:signal_schwelle_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204100000 refusé : zwilling:signal_schwelle_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

-- ① la porte du moteur, telle que 20261202000400 la pose
create or replace function public.netz_motor_aktion_anlegen(p_schluessel text, p_aktion text, p_vorgang uuid, p_vorschlag uuid,
  p_ablauf text, p_nr int, p_anlass text, p_signal text, p_palier int, p_grund text, p_test boolean)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  st jsonb := public.netz_motor_stufe(p_aktion, p_ablauf, p_nr, p_signal, p_test);
  v_stufe int := (st ->> 'stufe')::int;
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  v_id uuid;
begin
  if v_stufe = 0 then return null; end if;
  insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, vorschlag_id, ablauf_id, nr, anlass, signal, palier, grund,
                                          stufe, gewollt, schutz, simuliert, zustand, faellig_ab, erstellt_am)   -- M9 (02.12) netz-perf : erstellt_am écrit (hier : le défaut now())
  values (case when p_test then 'sim:' else '' end || p_schluessel, p_aktion, p_vorgang, p_vorschlag, p_ablauf, p_nr, p_anlass, p_signal,
          p_palier, p_grund, v_stufe, case when (st ->> 'gewollt')::int <> v_stufe then (st ->> 'gewollt')::int end, st ->> 'schutz',
          p_test,
          case when p_test then 'simuliert' when v_stufe = 1 then 'vorgeschlagen' else 'wartet' end,
          case when p_test or v_stufe = 1 then null when v_stufe = 2 then public.netz_perf_jetzt() + make_interval(hours => v_h) else public.netz_perf_jetzt() end,
          public.netz_perf_jetzt())   -- M9 (02.12) netz-perf : l'heure du PASSAGE (= now() hors d'un passage en tranches) (hier : now())
  on conflict (schluessel) do nothing
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_aktion_anlegen(text, text, uuid, uuid, text, int, text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_aktion_anlegen(text, text, uuid, uuid, text, int, text, text, int, text, boolean) to service_role;

-- ①bis M10 (04.12) lot S-2 : le verlauf du jumeau, tel que 20261202000310 le pose (sans la clé schwellen) — AVANT que
--      netz_signal_schwelle_an ne tombe
create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_roh jsonb;   -- M9 (02.12) netz-perf
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  -- M9 (01.12) netz-steuerung-4 (1)/(2) : pseudonymes (un sel par lecture) et empreinte de l'état d'entrée (hier : le corps de lecture ici, uuid tels quels, sans empreinte)
  -- M9 (02.12) netz-perf : roh lu UNE fois (sans sel) ; la réponse pseudonymisée en est tirée par netz_perf_salzen (les mêmes champs, le même
  -- jeton) ; l'empreinte est celle du même document (hier : roh(p_tage, sel) || { stand: md5(roh(p_tage, null)) } — deux lectures)
  v_roh := public.netz_zwilling_verlauf_roh(p_tage, null);
  return public.netz_perf_salzen(v_roh, gen_random_uuid()::text) || jsonb_build_object('stand', md5(v_roh::text));
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;

-- ② les fonctions neuves
drop function if exists public.netz_signal_schwellen_lesen();
drop function if exists public.netz_signal_schwelle_zurueck(int, text);
drop function if exists public.netz_signal_schwelle_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_signal_schwelle_von(text);
drop function if exists public.netz_signal_schwelle_leitung();
drop function if exists public.netz_signal_schwelle_an();
