-- =============================================================================
-- 20261201003700 · NETZ — STEUERUNG, CONDITION (a) DE M3 (lot « netz-steuerung-5 ») : la voie par empreinte est
-- ACCEPTÉE ; l'empreinte, les NOMBRES annoncés et le RÉGLAGE simulé sont journalisés ENSEMBLE, tels que reçus, dans la
-- ligne de version (netz_steuerung_versionen).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201003100, 003300, 003400 (plus jamais modifiés).
--
-- AUCUNE CLÉ NEUVE. netz:steuerung_1201 (003100) : AUS = les RPC répondent 55000 sans rien lire d'autre, comme hier.
--
-- CE QUI ÉTAIT DÉJÀ GARDÉ (003100 + 003400) :
--   · netz_steuerung_simulationen : qui, quand, version, md5 des niveaux, md5 du réglage (vorschlag_hash), le résultat
--     annoncé COMPLET (ergebnis, tel que reçu), l'empreinte vérifiée (verlauf_stand, verlauf_tage) ;
--   · netz_steuerung_versionen : simulation_id + ergebnis (copie du résultat annoncé, où l'empreinte figure aussi, puisque
--     l'écran l'y met), werte / stufen = l'état EFFECTIF après coup (valeurs fusionnées, TOUS les niveaux).
-- CE QUI MANQUAIT : le réglage simulé TEL QU'ENVOYÉ (seul son md5 était gardé), et l'empreinte VÉRIFIÉE par le serveur
-- dans la ligne de version elle-même.
-- CE FICHIER (colonnes ajoutées par `add column if not exists`, rien effacé, aucun droit nouveau) :
--   · netz_steuerung_simulationen + simuliert_werte, simuliert_stufen : p_werte, p_stufen tels que reçus ;
--   · netz_steuerung_versionen + verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen : copiés de la simulation
--     CONSOMMÉE par anwenden et par un zurueck simulé (une descente sans simulation : null) ;
--   · netz_steuerung_simulation_melden, netz_steuerung_anwenden, netz_steuerung_zurueck(int, text, uuid) : corps de 003400,
--     MÊME signature, MÊMES droits, seule la ligne d'écriture change ; netz_steuerung_versionen() : corps de 003100, rend en
--     plus ces quatre champs et `zahlen_von` = 'zwilling_browser' (les nombres viennent du jumeau dans le navigateur, le
--     serveur ne les recalcule pas). Aucun uuid de personne de plus (von_ich / von_rolle comme avant).
-- Le nombre de fonctions netz_steuerung_% ne change pas (17).
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel n'est lue. Aucun DELETE, aucun DROP.
-- Inverse : supabase/rollback/20261201003700_netz_steuerung_5_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant que
-- netz:steuerung_1201 est "an" ; rend les corps de 003400 / 003100 à l'octet ; les colonnes et leurs données restent).
-- Fiche : docs/schalter/netz-steuerung-1201.md (« Nachbesserung 5 »)
-- Banc : src/lib/zwilling/__tests__/netz-steuerung-5-1201-pglite.test.js
-- =============================================================================

-- (a) les colonnes ---------------------------------------------------------------------
alter table public.netz_steuerung_simulationen add column if not exists simuliert_werte jsonb check (simuliert_werte is null or jsonb_typeof(simuliert_werte) = 'object');   -- M9 (01.12) netz-steuerung-5 (a)
alter table public.netz_steuerung_simulationen add column if not exists simuliert_stufen jsonb check (simuliert_stufen is null or jsonb_typeof(simuliert_stufen) = 'array');   -- M9 (01.12) netz-steuerung-5 (a)
alter table public.netz_steuerung_versionen add column if not exists verlauf_stand text check (verlauf_stand is null or verlauf_stand ~ '^[0-9a-f]{32}$');   -- M9 (01.12) netz-steuerung-5 (a)
alter table public.netz_steuerung_versionen add column if not exists verlauf_tage int;   -- M9 (01.12) netz-steuerung-5 (a)
alter table public.netz_steuerung_versionen add column if not exists simuliert_werte jsonb check (simuliert_werte is null or jsonb_typeof(simuliert_werte) = 'object');   -- M9 (01.12) netz-steuerung-5 (a)
alter table public.netz_steuerung_versionen add column if not exists simuliert_stufen jsonb check (simuliert_stufen is null or jsonb_typeof(simuliert_stufen) = 'array');   -- M9 (01.12) netz-steuerung-5 (a)

-- (a) les RPC, redéfinies (MÊME signature, MÊMES droits) -----------------------------------
create or replace function public.netz_steuerung_simulation_melden(p_werte jsonb, p_stufen jsonb, p_version int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  v_version int := (select e.version from public.netz_motor_einstellungen e where e.id = 1);
  v_id uuid;
  v_am timestamptz;
  v_tage int;   -- M9 (01.12) netz-steuerung-4 (2)
begin
  if jsonb_typeof(p_werte) is distinct from 'object' or jsonb_typeof(p_ergebnis) is distinct from 'object'
     or length(p_ergebnis::text) > 20000 or length(p_werte::text) > 20000 then
    raise exception 'Simulation ungültig' using errcode = '22023';
  end if;
  perform public.netz_steuerung_stufen_pruefen(p_stufen);
  if p_version is distinct from v_version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', v_version using errcode = 'PT409';
  end if;
  -- M9 (01.12) netz-steuerung-4 (2) : la simulation porte sur l'état EXACT du serveur — l'empreinte rendue par netz_zwilling_verlauf,
  -- recalculée ici ; le verlauf du jumeau doit être « an » (hier : simulation déclarée par le client, sans lien avec l'état)
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Ohne Verlauf des Zwillings keine Simulation' using errcode = '55000';
  end if;
  v_tage := case when p_ergebnis ? 'verlauf_tage' then case when jsonb_typeof(p_ergebnis -> 'verlauf_tage') = 'number' and (p_ergebnis ->> 'verlauf_tage') ~ '^[0-9]{1,2}$'
                                                                then (p_ergebnis ->> 'verlauf_tage')::int end else 28 end;
  if coalesce(p_ergebnis ->> 'verlauf_stand', '') !~ '^[0-9a-f]{32}$' or v_tage is null or v_tage not between 1 and 56 then
    raise exception 'Simulation ohne Stand des Verlaufs (verlauf_stand, verlauf_tage)' using errcode = '22023';
  end if;
  if p_ergebnis ->> 'verlauf_stand' is distinct from md5(public.netz_zwilling_verlauf_roh(v_tage, null)::text) then
    raise exception 'Stand des Netzes inzwischen geändert: bitte neu laden und erneut simulieren' using errcode = 'PT409';
  end if;
  insert into public.netz_steuerung_simulationen (erstellt_von, version, stufen_stand, vorschlag_hash, ergebnis, verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen)   -- M9 (01.12) netz-steuerung-5 (a) : + le réglage simulé TEL QUE REÇU (hier : son md5 seul)
  values (v_wer, v_version, md5(public.netz_steuerung_stufen_jetzt()::text), public.netz_steuerung_hash(p_werte, p_stufen), p_ergebnis,
          p_ergebnis ->> 'verlauf_stand', v_tage, p_werte, p_stufen)
  returning id, erstellt_am into v_id, v_am;
  return jsonb_build_object('simulation_id', v_id, 'version', v_version, 'gueltig_bis', v_am + interval '30 minutes');
end;
$$;
revoke all on function public.netz_steuerung_simulation_melden(jsonb, jsonb, int, jsonb) from public, anon;
grant execute on function public.netz_steuerung_simulation_melden(jsonb, jsonb, int, jsonb) to authenticated, service_role;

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
  if jsonb_typeof(v_ziel -> 'stufen_standard') = 'object' then   -- R5 (netz-motor-2) : le défaut global ne dépasse pas 1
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

create or replace function public.netz_steuerung_versionen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  e public.netz_motor_einstellungen;
begin
  select * into e from public.netz_motor_einstellungen where id = 1;
  return jsonb_build_object(
    'version', e.version,
    'mit_momentaufnahme', exists (select 1 from public.netz_steuerung_versionen v where v.version = e.version),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', v.version, 'art', v.art, 'zurueck_auf', v.zurueck_auf, 'grund', v.grund,
               'geaendert_am', v.geaendert_am, 'von_ich', v.geaendert_von is not distinct from v_wer,
               'von_rolle', (select p.drole from public.profiles p where p.id = v.geaendert_von),
               'werte', v.werte, 'stufen', v.stufen, 'ergebnis', v.ergebnis,
               'verlauf_stand', v.verlauf_stand, 'verlauf_tage', v.verlauf_tage, 'simuliert_werte', v.simuliert_werte,   -- M9 (01.12) netz-steuerung-5 (a) : rendus avec les nombres ; aucun uuid de plus (hier : sans)
               'simuliert_stufen', v.simuliert_stufen, 'zahlen_von', case when v.ergebnis is not null then 'zwilling_browser' end) order by v.version desc)
             from (select * from public.netz_steuerung_versionen x order by x.version desc limit 50) v), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_steuerung_versionen() from public, anon;
grant execute on function public.netz_steuerung_versionen() to authenticated, service_role;
