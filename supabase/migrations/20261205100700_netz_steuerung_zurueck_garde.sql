-- =============================================================================
-- 20261205100700 · NETZ — LOT 29 : GARDE DE netz_steuerung_zurueck (M40-NZ, 05.12 ; réponse 29 de M3, D63/D64/D65 de M40)
-- POSÉ PAR M3 SEULEMENT, après sa revue renforcée et son GO écrit (ligne en §5 de POSE-DEUX-COMPTES-1204.md).
--
-- LE DÉFAUT (Q29, banc A3 R5) : sous la décision du 02.12 « tous les Abläufe » (20261202000520 : défaut 3, la paie à 1), un
--   Zurücksetzen général vers une version qui n'est PAS celle d'avant la décision met des lignes Lohn à 0 (garde-fou de la boucle :
--   paie → 0) et le défaut global de 3 à 1 (ligne R5). Il défait la décision sans le dire.
--
-- LA GARDE, SOUS UNE CLÉ read_from NEUVE, AUS (absente) : netz:zurueck_garde_1205. Garde canonique :
--   coalesce((select value->>'netz:zurueck_garde_1205' from public.app_config where key='read_from'),'') = 'an'
--   Sous AN, ET la décision en vigueur (netz_echt_alles_tx()), ET une version visée qui n'est pas netz_echt_alles.vorher_version :
--   refus (22023, message allemand) de tout retour dont le PLAN baisse une ligne de classe paie (netz_motor_schutz_element =
--   'paie') ou dont un défaut stufen_standard tombe sous le défaut en vigueur. Rien n'est écrit (le refus précède toute écriture).
--   · Le retour sur vorher_version reste PERMIS, à l'identique : c'est l'interrupteur en un clic prévu par 000520 (« un retour sur
--     une version d'AVANT la décision l'éteint pour de bon ») ; éteindre la décision est un geste humain de la Leitung (D65).
--   · Hors de la décision (non appliquée, ou éteinte), la fonction est celle d'hier.
--   · 22023 et non 55000 : le client (repository.js fehlerAus) montre le message du serveur pour 22023, et remplace tout 55000 par
--     « Nicht gespeichert — bitte erneut versuchen » ; le refus est ainsi lisible sans aucun changement de l'écran.
-- AUS : le corps de 20261202000520 À L'OCTET (seul le bloc « lot 29 » s'ajoute, et il ne joue que sous la clé).
-- Le reste de la fonction ne change pas. Aucun calcul de paie modifié, aucune donnée de paie lue, aucune écriture, aucun DELETE.
-- netz_stufe3_vorschlag_zuruecksetzen (lot T14, int6) n'est pas touchée.
-- Neuve : netz_zurueck_garde_an() (service_role). Redéfinie : netz_steuerung_zurueck (même signature, mêmes droits, réémis).
-- Inverse : supabase/rollback/20261205100700_netz_steuerung_zurueck_garde_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé ;
--   corps de 20261202000520 à l'octet ; retire netz_zurueck_garde_an).
-- Fiche : docs/schalter/netz-zurueck-garde-1205.md · Banc : src/lib/zwilling/__tests__/netz-zurueck-garde-1205-pglite.test.js
-- =============================================================================

-- ① la clé ------------------------------------------------------------------------
create or replace function public.netz_zurueck_garde_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:zurueck_garde_1205' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_zurueck_garde_an() from public, anon, authenticated;
grant execute on function public.netz_zurueck_garde_an() to service_role;

-- ② le retour en un clic (corps de 20261202000520 + le bloc « lot 29 ») --------------------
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
      raise exception 'Zurücksetzen auf Version % verweigert: Es würde Lohn-Stufen oder die Grundeinstellung unter die Entscheidung vom 02.12 senken. Erlaubt bleibt das Zurücksetzen auf die Version vor dieser Entscheidung.', p_version using errcode = '22023';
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
