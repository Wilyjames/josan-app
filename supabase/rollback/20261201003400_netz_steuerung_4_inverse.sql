-- =============================================================================
-- INVERSE de 20261201003400_netz_steuerung_4.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:steuerung_1201"] = "an", OU qu'un jeton de netz_steuerung_freigaben n'est pas
-- consommé (impossible hors d'une transaction en cours : par construction). Rend netz_motor_stufe_setzen et
-- netz_motor_einstellungen_setzen telles que 20261201003200 les pose (garde set_config), netz_steuerung_simulation_melden,
-- netz_steuerung_anwenden et netz_steuerung_zurueck(int, text) telles que 20261201003100 les pose, À L'OCTET, mêmes
-- droits ; les fonctions neuves tombent (zurueck(int, text, uuid), hoeher, simulation_pruefen, freigabe_geben,
-- freigabe_nehmen). La table netz_steuerung_freigaben et les colonnes verlauf_stand / verlauf_tage RESTENT (aucune donnée
-- effacée ; inertes). Jouer AVANT les inverses de 20261201003300, 003200, 003100.
-- M9 (01.12) netz-steuerung-5 : REFUSE aussi (55000) tant que 20261201003700 est posée (son inverse d'abord).
-- M9 (01.12) netz-steuerung-6 : REFUSE aussi (55000) tant que 20261201003900 est posée (son inverse d'abord).
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:steuerung_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261201003400 refusé : netz:steuerung_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.netz_steuerung_freigaben f where f.verbraucht_am is null) then
    raise exception 'Inverse 20261201003400 refusé : eine Freigabe der Steuerung ist nicht verbraucht' using errcode = '55000';
  end if;
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname = 'public' and p.proname = 'netz_steuerung_anwenden' and p.prosrc like '%simuliert_werte%') then   -- M9 (01.12) netz-steuerung-5 : 003700 d'abord (hier : sans)
    raise exception 'Inverse 20261201003400 refusé : 20261201003700 steht noch (zuerst dessen Inverse)' using errcode = '55000';
  end if;
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname = 'public' and p.proname = 'netz_motor_einstellungen_setzen' and p.prosrc like '%netz:echtbetrieb_freigabe%') then   -- M9 (01.12) netz-steuerung-6 : 003900 d'abord (hier : sans)
    raise exception 'Inverse 20261201003400 refusé : 20261201003900 steht noch (zuerst dessen Inverse)' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.netz_motor_stufe_setzen(p_art text, p_element text, p_aktion text, p_stufe int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_schutz text;
  s public.netz_motor_stufen;
begin
  if public.netz_steuerung_an() and current_setting('josan.netz_steuerung', true) is distinct from 'an' then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) lot E : sous netz:steuerung_1201, plus de changement direct (hier : sans)
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal')
     or coalesce(p_element, '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
     or coalesce(p_aktion, 'alle') not in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')
     or p_stufe is null or p_stufe not between 0 and 3
     or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Stufe ungültig (art, element, aktion, stufe 0–3)' using errcode = '22023';
  end if;
  v_schutz := public.netz_motor_schutz_element(p_art, p_element);
  if v_schutz is not null and p_stufe > (case when v_schutz = 'paie' then 0 else 1 end) then   -- M9 (01.12) R4 : paie au-dessus de 0 refusée (hier : > 1)
    raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe %', v_schutz, case when v_schutz = 'paie' then '0 (Aus)' else '1 (Vorschlagen)' end using errcode = '22023';   -- M9 (01.12) R4 (hier : toujours « Stufe 1 »)
  end if;
  insert into public.netz_motor_stufen (art, element, aktion, stufe, geaendert_am, geaendert_von, grund)
  values (p_art, p_element, coalesce(p_aktion, 'alle'), p_stufe, now(), v_wer, nullif(btrim(coalesce(p_grund, '')), ''))
  on conflict (art, element, aktion) do update
    set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von, grund = excluded.grund
  returning * into s;
  return jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz);
end;
$$;
revoke all on function public.netz_motor_stufe_setzen(text, text, text, int, text) from public, anon;
grant execute on function public.netz_motor_stufe_setzen(text, text, text, int, text) to authenticated, service_role;

create or replace function public.netz_motor_einstellungen_setzen(p_werte jsonb, p_grund text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  e public.netz_motor_einstellungen;
  d jsonb := public.netz_motor_standard();
  k text;
  v_alt jsonb;
begin
  if public.netz_steuerung_an() and current_setting('josan.netz_steuerung', true) is distinct from 'an' then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) lot E : sous netz:steuerung_1201, plus de changement direct (hier : sans)
  if jsonb_typeof(p_werte) is distinct from 'object' or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_werte) loop
    if not (d ? k) then raise exception 'Einstellung unbekannt: %', k using errcode = '22023'; end if;
  end loop;
  if (p_werte ? 'testmodus' and jsonb_typeof(p_werte -> 'testmodus') <> 'boolean')
     or (p_werte ? 'einspruch_stunden' and not (jsonb_typeof(p_werte -> 'einspruch_stunden') = 'number' and (p_werte ->> 'einspruch_stunden')::numeric between 1 and 168))
     or (p_werte ? 'stufe_max' and not (jsonb_typeof(p_werte -> 'stufe_max') = 'number' and (p_werte ->> 'stufe_max')::numeric in (0, 1, 2, 3)))
     or (p_werte ? 'max_aktionen_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_aktionen_pro_lauf') = 'number' and (p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 500))
     or (p_werte ? 'max_glocken_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_glocken_pro_lauf') = 'number' and (p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 200))
     or (p_werte ? 'leitung_funktion' and coalesce(p_werte ->> 'leitung_funktion', '') !~ '^[a-z0-9_]{2,40}$')
     or (p_werte ? 'stufen_standard' and (jsonb_typeof(p_werte -> 'stufen_standard') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'stufen_standard') x
            where x.key not in ('schliessen', 'erinnern', 'starten', 'weitergeben') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not in (0, 1))))   -- M9 (01.12) R5 : le défaut global 0 ou 1 seulement ; 2/3 par élément (hier : 0…3)
     or (p_werte ? 'paliers' and (jsonb_typeof(p_werte -> 'paliers') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'paliers') x
            where x.key not in ('erinnerung', 'vertretung', 'leitung', 'gf') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not between 1 and 60)))
     or (p_werte ? 'schritt_ende' and (jsonb_typeof(p_werte -> 'schritt_ende') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'schritt_ende') x
            where x.key !~ '^[a-z0-9_]{2,40}#[1-8]$' or jsonb_typeof(x.value) <> 'object'
               or coalesce(x.value ->> 'quelle', '') !~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' or coalesce(x.value ->> 'wenn', 'da') not in ('da', 'weg'))))
     or (p_werte ? 'schutz_extra' and (jsonb_typeof(p_werte -> 'schutz_extra') <> 'array' or exists (
           select 1 from jsonb_array_elements(p_werte -> 'schutz_extra') x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^[A-Za-z0-9_:#./-]{2,160}$'))) then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  -- les garde-fous ajoutés ne se retirent pas par un réglage
  v_alt := coalesce(e.werte -> 'schutz_extra', '[]'::jsonb);
  if p_werte ? 'schutz_extra' and exists (select 1 from jsonb_array_elements(v_alt) x where not ((p_werte -> 'schutz_extra') @> jsonb_build_array(x))) then
    raise exception 'Schutz: ein Schutz-Element lässt sich nicht per Einstellung entfernen' using errcode = '22023';
  end if;
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || p_werte, version = e.version + 1, geaendert_am = now(), geaendert_von = v_wer,
         grund = nullif(btrim(coalesce(p_grund, '')), '')
   where id = 1;
  return jsonb_build_object('version', e.version + 1, 'werte', public.netz_motor_werte());
end;
$$;
revoke all on function public.netz_motor_einstellungen_setzen(jsonb, text, int) from public, anon;
grant execute on function public.netz_motor_einstellungen_setzen(jsonb, text, int) to authenticated, service_role;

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
begin
  if jsonb_typeof(p_werte) is distinct from 'object' or jsonb_typeof(p_ergebnis) is distinct from 'object'
     or length(p_ergebnis::text) > 20000 or length(p_werte::text) > 20000 then
    raise exception 'Simulation ungültig' using errcode = '22023';
  end if;
  perform public.netz_steuerung_stufen_pruefen(p_stufen);
  if p_version is distinct from v_version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', v_version using errcode = 'PT409';
  end if;
  insert into public.netz_steuerung_simulationen (erstellt_von, version, stufen_stand, vorschlag_hash, ergebnis)
  values (v_wer, v_version, md5(public.netz_steuerung_stufen_jetzt()::text), public.netz_steuerung_hash(p_werte, p_stufen), p_ergebnis)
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
  select * into s from public.netz_steuerung_simulationen x where x.id = p_simulation for update;
  if s.id is null or s.erstellt_von is distinct from v_wer or s.verwendet_am is not null
     or s.erstellt_am < now() - interval '30 minutes' or s.version is distinct from e.version
     or s.stufen_stand is distinct from md5(public.netz_steuerung_stufen_jetzt()::text)
     or s.vorschlag_hash is distinct from public.netz_steuerung_hash(p_werte, p_stufen) then
    raise exception 'Ohne aktuelle Simulation keine Übernahme: bitte zuerst „Simulieren“ (gleiche Änderung, höchstens 30 Minuten alt)'
      using errcode = '55000';
  end if;
  perform public.netz_steuerung_ausgangslage();
  perform set_config('josan.netz_steuerung', 'an', true);   -- le chemin de la Steuerung (20261201003200), pour cette transaction
  for x in select y from jsonb_array_elements(p_stufen) y loop
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', coalesce(x ->> 'aktion', 'alle'), (x ->> 'stufe')::int, v_grund);
  end loop;
  v_neu := (public.netz_motor_einstellungen_setzen(p_werte, v_grund, e.version) ->> 'version')::int;
  perform set_config('josan.netz_steuerung', '', true);
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, simulation_id, ergebnis, grund, geaendert_von)
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), s.id, s.ergebnis, v_grund, v_wer);
  update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  return jsonb_build_object('version', v_neu, 'werte', public.netz_motor_werte(), 'stufen', public.netz_steuerung_stufen_jetzt());
end;
$$;
revoke all on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) from public, anon;
grant execute on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) to authenticated, service_role;

create or replace function public.netz_steuerung_zurueck(p_version int, p_grund text)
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
  v_ziel jsonb;
  v_extra jsonb;
  x jsonb;
  v_schutz text;
  v_st int;
  v_nicht jsonb := '[]'::jsonb;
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
  perform public.netz_steuerung_ausgangslage();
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
  perform set_config('josan.netz_steuerung', 'an', true);   -- le chemin de la Steuerung (20261201003200), pour cette transaction
  -- les niveaux de la version visée
  for x in select y from jsonb_array_elements(t.stufen) y loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 when v_schutz is not null then 1 else 3 end);
    if not exists (select 1 from public.netz_motor_stufen s where s.art = x ->> 'art' and s.element = x ->> 'element'
                    and s.aktion = x ->> 'aktion' and s.stufe = v_st) then
      perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', x ->> 'aktion', v_st, v_grund);
    end if;
  end loop;
  -- les lignes nées après : au niveau sûr
  for x in select jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe) from public.netz_motor_stufen s
            where not (t.stufen @> jsonb_build_array(jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion))) loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := case when v_schutz = 'paie' then 0 else 1 end;
    if (x ->> 'stufe')::int is distinct from v_st then
      perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', x ->> 'aktion', v_st, v_grund);
    end if;
    v_nicht := v_nicht || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
  end loop;
  v_neu := (public.netz_motor_einstellungen_setzen(v_ziel, v_grund, e.version) ->> 'version')::int;
  perform set_config('josan.netz_steuerung', '', true);
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, grund, geaendert_von)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), p_version, v_grund, v_wer);
  return jsonb_build_object('version', v_neu, 'zurueck_auf', p_version, 'nicht_exakt', v_nicht);
end;
$$;
revoke all on function public.netz_steuerung_zurueck(int, text) from public, anon;
grant execute on function public.netz_steuerung_zurueck(int, text) to authenticated, service_role;

drop function if exists public.netz_steuerung_zurueck(int, text, uuid);
drop function if exists public.netz_steuerung_simulation_pruefen(uuid, uuid, int, text);
drop function if exists public.netz_steuerung_hoeher(jsonb, jsonb);
drop function if exists public.netz_steuerung_freigabe_nehmen(text);
drop function if exists public.netz_steuerung_freigabe_geben(text);
