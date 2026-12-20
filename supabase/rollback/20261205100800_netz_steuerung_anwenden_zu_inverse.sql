-- =============================================================================
-- INVERSE de 20261205100800_netz_steuerung_anwenden_zu.sql (M40-NZ, lot 32) — JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que read_from["zwilling:schritt_steuerung_1204"] = "an" (la clé de T8 que ce lot lit) : l'éteindre d'abord.
-- Sinon : rend à netz_steuerung_anwenden le corps de 20261201003700 À L'OCTET (droits réémis à l'identique). Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:schritt_steuerung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261205100800 : la clé zwilling:schritt_steuerung_1204 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
-- le corps de 20261201003700, à l'octet
create or replace function public.netz_steuerung_anwenden(p_werte jsonb, p_stufen jsonb, p_grund text, p_version int, p_simulation uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  v_grund text := public.netz_steuerung_grund(p_grund);
  e public.netz_motor_einstellungen;
  s public.netz_steuerung_simulationen;
  x jsonb;
  v_neu int;
begin
  if jsonb_typeof(p_werte) is distinct from 'object' then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  perform public.netz_steuerung_stufen_pruefen(p_stufen);
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  -- ③ LA RÈGLE : pas d'application sans une simulation récente, de la même personne, du même réglage, sur l'état actuel
  s := public.netz_steuerung_simulation_pruefen(p_simulation, v_wer, e.version, public.netz_steuerung_hash(p_werte, p_stufen));   -- M9 (01.12) netz-steuerung-4 (2) : + verlauf « an » et empreinte recalculée (hier : la même règle sans l'empreinte, écrite ici)
  perform public.netz_steuerung_ausgangslage();
  for x in select y from jsonb_array_elements(p_stufen) y loop
    perform public.netz_steuerung_freigabe_geben('stufe');   -- M9 (01.12) netz-steuerung-4 (6) : un jeton par appel (hier : set_config('josan.netz_steuerung', 'an', true) pour la transaction)
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', coalesce(x ->> 'aktion', 'alle'), (x ->> 'stufe')::int, v_grund);
  end loop;
  perform public.netz_steuerung_freigabe_geben('einstellungen');   -- M9 (01.12) netz-steuerung-4 (6)
  v_neu := (public.netz_motor_einstellungen_setzen(p_werte, v_grund, e.version) ->> 'version')::int;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, simulation_id, ergebnis, grund, geaendert_von,
                                               verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen)   -- M9 (01.12) netz-steuerung-5 (a) : empreinte + nombres + réglage simulé, ENSEMBLE, tels que reçus (hier : ergebnis seul)
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), s.id, s.ergebnis, v_grund, v_wer,
          s.verlauf_stand, s.verlauf_tage, coalesce(s.simuliert_werte, p_werte), coalesce(s.simuliert_stufen, p_stufen));   -- (une simulation annoncée avant 003700 : le réglage envoyé, de même md5)
  update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  return jsonb_build_object('version', v_neu, 'werte', public.netz_motor_werte(), 'stufen', public.netz_steuerung_stufen_jetzt());
end;
$$;
revoke all on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) from public, anon;
grant execute on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) to authenticated, service_role;
