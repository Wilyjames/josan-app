-- =============================================================================
-- INVERSE de 20261204100000_netz_signal_schwelle.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:signal_schwelle_1204"] = "an".
-- ① netz_motor_aktion_anlegen reprend le corps de 20261202000400 À L'OCTET (copie exacte ci-dessous, sans le bloc du lot S) ;
-- ② les fonctions neuves tombent ; les TABLES RESTENT (état et historique « qui, quand, pourquoi » gardés) et se relisent au
--    re-aller (create table if not exists). Sans le bloc, aucune ligne de netz_signal_schwellen n'a plus d'effet. 0 DELETE.
-- =============================================================================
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

-- ② les fonctions neuves
drop function if exists public.netz_signal_schwellen_lesen();
drop function if exists public.netz_signal_schwelle_zurueck(int, text);
drop function if exists public.netz_signal_schwelle_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_signal_schwelle_von(text);
drop function if exists public.netz_signal_schwelle_leitung();
drop function if exists public.netz_signal_schwelle_an();
