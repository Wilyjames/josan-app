-- =============================================================================
-- 20261205101100 · NETZ — LOT 29-BIS : CORRECTIF DE LA GARDE DE netz_steuerung_zurueck (M40-NZ, 05.12 ; D73 de M40, décision 134 de M10)
-- POSÉ PAR M3 SEULEMENT (correctif de prod), après revue et GO écrit. Le lot 29 (20261205100700) est en prod, clé netz:zurueck_garde_1205 AN.
--
-- LE DÉFAUT (constat de M40-RC, D73) : sur l'écran Steuerung, un refus de la garde affichait « Bitte einen Grund angeben (3–300 Zeichen). » :
--   netzSteuerung.js#steuerungFehler teste `code === "22023" && /Grund/.test(f)` AVANT le 22023 générique, et le message de la garde
--   contenait « Grundeinstellung ». Le refus était juste (rien d'écrit) ; le texte trompait la Leitung.
-- LE CORRECTIF (point 7) : SEUL LE MESSAGE CHANGE, côté serveur (aucun changement de front) — sans « Grund » ni « Schutz » :
--   « Zurücksetzen auf Version N abgelehnt: Dieser Stand würde Lohn-Abläufe oder die Standardstufen unter die Entscheidung vom 02.12
--   senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung. » Toujours 22023 (D68).
-- netz_steuerung_zurueck : le corps de 20261205100700 (= le corps de 20261202000520 plus le bloc « lot 29 », inerte sous la clé AUS),
--   à la seule ligne du message près (+ un commentaire « lot 29-bis »). Même signature, mêmes droits (réémis). La marque
--   « -- lot 29 (netz-zurueck-garde » reste : l'inverse de 20261202000520 la lit (point 6).
-- Clé : netz:zurueck_garde_1205 (celle du lot 29). AUS : le corps de 000520 plus un bloc inerte, comme le lot 29.
-- Précondition (point 1) : netz:pause_fragt_1204 = an. Sinon l'ancien ⏸ du Cockpit (netz_steuerung_zurueck vers la dernière version de
--   TEST) est refusé sous la décision (il baisserait la paie ou les défauts) et l'écran du Cockpit dit « Nicht gespeichert ».
-- Aucun calcul de paie, aucune donnée de paie lue, aucune écriture, aucun DELETE. 20261205100700 n'est pas réécrite.
-- Inverse : supabase/rollback/20261205101100_netz_steuerung_zurueck_garde_bis_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé ;
--   le corps de 20261205100700 à l'octet).
-- Fiche : docs/schalter/netz-zurueck-garde-1205.md · Banc : src/lib/zwilling/__tests__/netz-zurueck-garde-bis-1205-pglite.test.js
-- =============================================================================

create or replace function public.netz_steuerung_zurueck(p_version int, p_grund text, p_simulation uuid)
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
  t public.netz_steuerung_versionen;
  s public.netz_steuerung_simulationen;
  v_ziel jsonb;
  v_extra jsonb;
  x jsonb;
  v_schutz text;
  v_st int;
  v_ist int;
  v_plan jsonb := '[]'::jsonb;
  v_nicht jsonb := '[]'::jsonb;
  v_hoch boolean;
  v_neu int;
begin
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  select * into t from public.netz_steuerung_versionen v where v.version = p_version;
  if t.version is null then
    raise exception 'Version % hat keine Momentaufnahme der Steuerung', p_version using errcode = '22023';
  end if;
  if p_version = e.version then
    raise exception 'Version % gilt schon', p_version using errcode = '22023';
  end if;
  v_extra := coalesce((select jsonb_agg(distinct y) from (
               select jsonb_array_elements(case when jsonb_typeof(t.werte -> 'schutz_extra') = 'array' then t.werte -> 'schutz_extra' else '[]'::jsonb end) y
               union select jsonb_array_elements(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'
                                                     then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end)) z), '[]'::jsonb);
  select coalesce(jsonb_object_agg(k.key, k.value), '{}'::jsonb) into v_ziel
    from jsonb_each(t.werte) k where public.netz_motor_standard() ? k.key;
  v_ziel := v_ziel || jsonb_build_object('schutz_extra', v_extra);
  if jsonb_typeof(v_ziel -> 'stufen_standard') = 'object' and public.netz_echt_alles_tx() and p_version is not distinct from (select a.vorher_version from public.netz_echt_alles a where a.id = 1)
     and (v_ziel -> 'stufen_standard') = (public.netz_motor_werte() -> 'stufen_standard') then   -- M9 (02.12) netz-echt-alles : le retour sur la version d'AVANT la décision « tous les Abläufe » garde le défaut en vigueur s'il est celui de cette version (la décision du 02.12 telle quelle : une descente) ; sinon R5 ci-dessous (hier : —)
    v_ziel := v_ziel - 'stufen_standard';
  elsif jsonb_typeof(v_ziel -> 'stufen_standard') = 'object' then   -- R5 (netz-motor-2) : le défaut global ne dépasse pas 1
    v_ziel := v_ziel || jsonb_build_object('stufen_standard', (select coalesce(jsonb_object_agg(k.key, case when jsonb_typeof(k.value) = 'number'
                then to_jsonb(least((k.value #>> '{}')::numeric, 1)) else k.value end), '{}'::jsonb) from jsonb_each(v_ziel -> 'stufen_standard') k));
  end if;
  -- le PLAN : chaque ligne à écrire, et si quelque chose remonte
  v_hoch := public.netz_steuerung_hoeher(e.werte, e.werte || v_ziel);
  for x in select y from jsonb_array_elements(t.stufen) y loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 when v_schutz is not null then 1 else 3 end);
    v_ist := (select ms.stufe from public.netz_motor_stufen ms where ms.art = x ->> 'art' and ms.element = x ->> 'element' and ms.aktion = x ->> 'aktion');
    if v_ist is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
      if v_ist is null or v_st > v_ist then v_hoch := true; end if;
    end if;
  end loop;
  for x in select jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion, 'stufe', ms.stufe) from public.netz_motor_stufen ms
            where not (t.stufen @> jsonb_build_array(jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion))) loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 else 1 end);   -- jamais remontée (hier : posée à 1 même depuis 0)
    if (x ->> 'stufe')::int is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
    end if;
    v_nicht := v_nicht || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
  end loop;
  -- lot 29 (netz-zurueck-garde, M40-NZ 05.12, réponse 29 de M3, D65) : sous la clé netz:zurueck_garde_1205 ET la décision du 02.12 en vigueur, un retour
  -- vers une version qui n'est PAS celle d'avant la décision (l'interrupteur en un clic de 000520 reste permis) ne baisse ni une ligne Lohn ni le défaut
  if public.netz_zurueck_garde_an() and public.netz_echt_alles_tx()
     and p_version is distinct from (select a.vorher_version from public.netz_echt_alles a where a.id = 1) then
    if exists (select 1 from jsonb_array_elements(v_plan) y
                 join public.netz_motor_stufen ms on ms.art = y ->> 'art' and ms.element = y ->> 'element' and ms.aktion = y ->> 'aktion'
                where public.netz_motor_schutz_element(y ->> 'art', y ->> 'element') = 'paie' and (y ->> 'stufe')::int < ms.stufe)
       or exists (select 1 from jsonb_each(case when jsonb_typeof(v_ziel -> 'stufen_standard') = 'object' then v_ziel -> 'stufen_standard' else '{}'::jsonb end) k
                   where jsonb_typeof(k.value) = 'number'
                     and jsonb_typeof(public.netz_motor_werte() -> 'stufen_standard' -> k.key) = 'number'
                     and (k.value #>> '{}')::numeric < (public.netz_motor_werte() -> 'stufen_standard' ->> k.key)::numeric) then
      -- lot 29-bis (20261205101100, D73) : le message ne contient ni « Grund » ni « Schutz » — l'écran (netzSteuerung.js#steuerungFehler) les attrape avant le 22023 générique
      raise exception 'Zurücksetzen auf Version % abgelehnt: Dieser Stand würde Lohn-Abläufe oder die Standardstufen unter die Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung.', p_version using errcode = '22023';
    end if;
  end if;
  if v_hoch or p_simulation is not null then
    if p_simulation is null then
      raise exception 'Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation (zuerst „Zurücksetzen simulieren“)' using errcode = '55000';
    end if;
    s := public.netz_steuerung_simulation_pruefen(p_simulation, v_wer, e.version, public.netz_steuerung_hash(t.werte, t.stufen));
  end if;
  perform public.netz_steuerung_ausgangslage();
  for x in select y from jsonb_array_elements(v_plan) y loop
    perform public.netz_steuerung_freigabe_geben('stufe');
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', x ->> 'aktion', (x ->> 'stufe')::int, v_grund);
  end loop;
  perform public.netz_steuerung_freigabe_geben('einstellungen');
  v_neu := (public.netz_motor_einstellungen_setzen(v_ziel, v_grund, e.version) ->> 'version')::int;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, simulation_id, ergebnis, grund, geaendert_von,
                                               verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen)   -- M9 (01.12) netz-steuerung-5 (a) : idem pour un retour simulé ; une descente sans simulation : rien (hier : ergebnis seul)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), p_version, s.id, s.ergebnis, v_grund, v_wer,
          s.verlauf_stand, s.verlauf_tage, case when s.id is not null then coalesce(s.simuliert_werte, t.werte) end,
          case when s.id is not null then coalesce(s.simuliert_stufen, t.stufen) end);   -- (une simulation annoncée avant 003700 : l'instantané visé, de même md5)
  if s.id is not null then
    update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  end if;
  return jsonb_build_object('version', v_neu, 'zurueck_auf', p_version, 'nicht_exakt', v_nicht, 'mit_simulation', s.id is not null);
end;
$$;
revoke all on function public.netz_steuerung_zurueck(int, text, uuid) from public, anon;
grant execute on function public.netz_steuerung_zurueck(int, text, uuid) to authenticated, service_role;
