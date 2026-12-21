-- =============================================================================
-- 20261204200700 · NETZ / ZWILLING — LOT T6a (M10-A7, 04.12.2026) : LES RÉGLAGES D'UN SIGNAL EN JOURS, ET SA PRIORITÉ.
-- Concept §8 (Steuerung, ligne « Signal ») : « seuils (TÜV 60/30/7, Beleg 3/7/14, retour de matériel 7 j…), priorité ».
-- Chaque réglage : simulé par le jumeau avant d'être appliqué, versionné, annulable en un clic par la Leitung.
-- Clé SERVEUR ET CLIENT read_from["zwilling:signal_regler_1204"] — ABSENTE = AUS.
--
-- CE QUE POSE CE FICHIER (rien d'autre ; AUCUNE fonction existante n'est redéfinie — le lot S, 20261204100000, reste intact) :
--  ① netz_signal_regler            l'état en vigueur : signal → tage[] (les paliers, en jours), prioritaet, version ;
--    netz_signal_regler_versionen  l'historique (qui, quand, pourquoi, avant, après, résumé du rejeu) — jamais modifié,
--                                  jamais effacé : « Zurücksetzen » AJOUTE une version. RLS, aucune policy, service_role seul.
--  ② netz_signal_regler_katalog()  LA LISTE BLANCHE (fermée, dans le code de la migration — pas dans app_config) : les seuls
--                                  signaux réglables, leur sens (« vor » : jours AVANT l'échéance ; « nach » : jours DEPUIS le
--                                  fait), leurs paliers standard (= les constantes d'aujourd'hui des gardiens), leurs bornes,
--                                  leur priorité standard par palier, et `einstellbar` — false : le signal est NOMMÉ mais
--                                  verrouillé (22023), avec son motif.
--  ③ netz_signal_regler_an() / _leitung()   la clé (55000, AVANT toute lecture) puis la Leitung (42501).
--  ④ netz_signal_regler_tage(signal) / netz_signal_regler_prio(signal, palier)   LES LECTEURS pour les gardiens : sous la clé
--    AUS, sans ligne, ou pour un signal verrouillé → le standard du catalogue (= aujourd'hui, à l'identique). AUCUN gardien
--    ne les appelle dans ce lot (voir la fiche, « Wirkung ») : ils sont le contrat d'adoption.
--  ⑤ netz_signal_regler_lesen()    catalogue + état + 50 dernières versions (Leitung).
--  ⑥ netz_signal_regler_lage()     LES FAITS POUR LE JUMEAU, lecture seule, Leitung : par signal réglable, la liste TRIÉE des
--                                  « jours jusqu'à l'échéance » des objets vivants — DES ENTIERS SEULEMENT (ni id, ni
--                                  Kennzeichen, ni nom, ni date). TÜV : state:fuhrpark, fahrzeuge[].tuevBis, la règle de
--                                  lecture de _fz_tuev_soll (20261130020000). Führerschein : le juge existant _fz_fs_karte
--                                  (20261130160000), auquel n'entrent QUE les branches `fuehrerscheine` et `maDokumente`.
--                                  Source illisible → { gelesen: false } (« nicht gelesen », jamais zéro).
--  ⑦ netz_signal_regler_anwenden(entwurf, grund, stand, ergebnis)   « Übernehmen » — le SEUL geste qui écrit.
--  ⑧ netz_signal_regler_zurueck(version, grund)                     « Zurücksetzen » en un clic : une version NEUVE.
--
-- JAMAIS LU : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel ; aucun montant ; le magasin
-- Kraftstoff n'est pas lu (« Beleg fehlt » est verrouillé : module Kraftstoff, argent) ; de state:verwaltung, seule la branche
-- maDokumente est extraite, et seul le juge existant la lit.
-- AUCUN niveau d'automatisation ne monte : ce lot ne lit ni n'écrit netz_motor_stufen ni aucun réglage du moteur.
-- DROITS : tout SECURITY DEFINER, search_path '' ; ⑤⑥⑦⑧ authenticated + service_role (jamais anon) ; ②③④ service_role.
-- 0 DELETE, 0 DROP de données. Rejouable (create table if not exists, create or replace).
-- Inverse : supabase/rollback/20261204200700_netz_signal_regler_inverse.sql (jamais joué d'office ; 55000 sous la clé).
-- Fiche : docs/schalter/zwilling-signal-regler-1204.md · Banc : src/modules/tagesbericht/__tests__/netz-signal-regler-1204-pglite.test.js
-- =============================================================================

create table if not exists public.netz_signal_regler (
  signal        text primary key check (signal ~ '^[a-z0-9_]{2,60}$'),
  tage          int[] not null check (array_ndims(tage) = 1 and cardinality(tage) between 1 and 5),
  prioritaet    text not null default 'normal' check (prioritaet in ('niedrig', 'normal', 'hoch')),
  version       int not null check (version >= 1),
  geaendert_am  timestamptz not null default now()
);
alter table public.netz_signal_regler enable row level security;
revoke all on public.netz_signal_regler from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_signal_regler to service_role;

create table if not exists public.netz_signal_regler_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  signal         text not null check (signal ~ '^[a-z0-9_]{2,60}$'),
  alt            jsonb not null check (jsonb_typeof(alt) = 'object'),
  neu            jsonb not null check (jsonb_typeof(neu) = 'object'),
  zurueck_auf    int,
  quelle         text not null default 'hand' check (quelle in ('lernen', 'entlastung', 'hand')),
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
create index if not exists netz_signal_regler_versionen_signal on public.netz_signal_regler_versionen (signal, version desc);
alter table public.netz_signal_regler_versionen enable row level security;
revoke all on public.netz_signal_regler_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_signal_regler_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_signal_regler', 'system', 'Zwilling (04.12, Los T6a) : geltende Schwellen in Tagen und Priorität je Signal, nur über Übernehmen / Zurücksetzen.', null, 0),
      ('netz_signal_regler_versionen', 'system', 'Zwilling (04.12, Los T6a) : Versionen der Signal-Regler (wer, wann, warum, Simulation), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- ② LA LISTE BLANCHE --------------------------------------------------------------------------
-- tage / prio : un élément par palier, dans l'ordre où les paliers sonnent. « vor » : strictement décroissant (60 > 30 > 7) ;
-- « nach » : strictement croissant (3 < 7 < 14). Les standards sont les constantes des gardiens d'aujourd'hui :
-- fuhrpark/logic.js TUEV_STUFEN [60, 30, 7] (TÜV et Führerschein), kraftstoff/logic.js MAHN_STUFEN 3 / 7 / 14,
-- material/logic.js RADAR_TAGE 7. `prio` : les mots de l'enum public.notification_prioritaet (info < wichtig < kritisch),
-- tels que les gardiens SERVEUR les écrivent (20261130020000 / 160100 : ≤ 7 kritisch, sinon wichtig ; 20261130161000 :
-- info / wichtig / kritisch) ; le palier 60 n'a de gardien que dans le navigateur (« normal », lu « info »).
create or replace function public.netz_signal_regler_katalog()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select jsonb_build_array(
    jsonb_build_object('signal', 'fahrzeug_tuev_laeuft_ab', 'richtung', 'vor', 'tage', jsonb_build_array(60, 30, 7), 'min', 1, 'max', 180,
      'prio', jsonb_build_array('info', 'wichtig', 'kritisch'), 'einstellbar', true, 'gesperrt_grund', null),
    jsonb_build_object('signal', 'fuehrerschein_laeuft_ab', 'richtung', 'vor', 'tage', jsonb_build_array(60, 30, 7), 'min', 1, 'max', 180,
      'prio', jsonb_build_array('info', 'wichtig', 'kritisch'), 'einstellbar', true, 'gesperrt_grund', null),
    jsonb_build_object('signal', 'beleg_fehlt', 'richtung', 'nach', 'tage', jsonb_build_array(3, 7, 14), 'min', 1, 'max', 60,
      'prio', jsonb_build_array('info', 'wichtig', 'kritisch'), 'einstellbar', false, 'gesperrt_grund', 'kraftstoff_geld'),
    jsonb_build_object('signal', 'material_rueckgabe_ueberfaellig', 'richtung', 'nach', 'tage', jsonb_build_array(7), 'min', 1, 'max', 60,
      'prio', jsonb_build_array('wichtig'), 'einstellbar', false, 'gesperrt_grund', 'faelle_nicht_gelesen')
  );
$$;
revoke all on function public.netz_signal_regler_katalog() from public, anon, authenticated;
grant execute on function public.netz_signal_regler_katalog() to service_role;

-- ③ la clé, la garde ----------------------------------------------------------------------------
create or replace function public.netz_signal_regler_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'zwilling:signal_regler_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_signal_regler_an() from public, anon, authenticated;
grant execute on function public.netz_signal_regler_an() to service_role;

create or replace function public.netz_signal_regler_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_signal_regler_an() then
    raise exception 'Schwellen in Tagen und Priorität sind ausgeschaltet (zwilling:signal_regler_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — Schwellen und Priorität ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_signal_regler_leitung() from public, anon, authenticated;
grant execute on function public.netz_signal_regler_leitung() to service_role;

-- ④ LES LECTEURS pour les gardiens (contrat d'adoption ; personne ne les appelle dans ce lot) -----
-- Les paliers en vigueur d'un signal : la ligne réglée SEULEMENT sous la clé AN et pour un signal « einstellbar » ; sinon le
-- standard du catalogue ; signal hors catalogue : null (le gardien garde alors sa constante).
create or replace function public.netz_signal_regler_tage(p_signal text)
returns int[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select r.tage from public.netz_signal_regler r
      where r.signal = p_signal and public.netz_signal_regler_an()
        and exists (select 1 from jsonb_array_elements(public.netz_signal_regler_katalog()) k
                     where k ->> 'signal' = p_signal and (k ->> 'einstellbar')::boolean)),
    (select array(select (t #>> '{}')::int from jsonb_array_elements(k -> 'tage') with ordinality z(t, n) order by n)
       from jsonb_array_elements(public.netz_signal_regler_katalog()) k where k ->> 'signal' = p_signal));
$$;
revoke all on function public.netz_signal_regler_tage(text) from public, anon, authenticated;
grant execute on function public.netz_signal_regler_tage(text) to service_role;

-- La priorité de la cloche d'un palier (1 = le premier qui sonne). L'échelle : info < wichtig < kritisch (l'enum des cloches).
-- « hoch » monte d'un cran, « niedrig » descend d'un cran, « normal » = le standard du gardien. Ce lecteur ne juge que les paliers
-- d'AVERTISSEMENT : l'échéance dépassée (« abgelaufen ») et le jour J restent « kritisch » chez le gardien, quel que soit le réglage.
create or replace function public.netz_signal_regler_prio(p_signal text, p_stufe int)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_k jsonb;
  v_std text;
  v_wahl text := 'normal';
  v_skala text[] := array['info', 'wichtig', 'kritisch'];
  v_i int;
begin
  select k into v_k from jsonb_array_elements(public.netz_signal_regler_katalog()) k where k ->> 'signal' = p_signal;
  if v_k is null or p_stufe is null or p_stufe < 1 or p_stufe > jsonb_array_length(v_k -> 'prio') then return null; end if;
  v_std := v_k -> 'prio' ->> (p_stufe - 1);
  if (v_k ->> 'einstellbar')::boolean and public.netz_signal_regler_an() then
    select r.prioritaet into v_wahl from public.netz_signal_regler r where r.signal = p_signal;
  end if;
  v_i := array_position(v_skala, v_std) + case coalesce(v_wahl, 'normal') when 'hoch' then 1 when 'niedrig' then -1 else 0 end;
  return v_skala[greatest(1, least(3, v_i))];
end;
$$;
revoke all on function public.netz_signal_regler_prio(text, int) from public, anon, authenticated;
grant execute on function public.netz_signal_regler_prio(text, int) to service_role;

-- ⑤ lire : le catalogue, l'état en vigueur, l'historique ------------------------------------------
create or replace function public.netz_signal_regler_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_regler_leitung();   -- 55000 (clé AUS) puis 42501
begin
  return jsonb_build_object(
    'katalog', public.netz_signal_regler_katalog(),
    'regler', coalesce((select jsonb_agg(jsonb_build_object('signal', r.signal, 'tage', to_jsonb(r.tage), 'prioritaet', r.prioritaet, 'version', r.version) order by r.signal)
                 from public.netz_signal_regler r), '[]'::jsonb),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'signal', x.signal, 'alt', x.alt, 'neu', x.neu,
                         'zurueck_auf', x.zurueck_auf, 'quelle', x.quelle, 'ergebnis', x.ergebnis, 'grund', x.grund,
                         'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         'gilt', r.version is not distinct from x.version)
                         order by x.version desc)
                 from (select * from public.netz_signal_regler_versionen order by version desc limit 50) x
                 left join public.netz_signal_regler r on r.signal = x.signal), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_signal_regler_lesen() from public, anon;
grant execute on function public.netz_signal_regler_lesen() to authenticated, service_role;

-- ⑥ LES FAITS POUR LE JUMEAU : des entiers, rien d'autre -------------------------------------------
create or replace function public.netz_signal_regler_lage()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_regler_leitung();
  v_heute date := public.tagesbericht_heute();
  v_roh text;
  v_fp jsonb;
  v_doks jsonb;
  v_fz jsonb;
  f jsonb;
  k record;
  v_t text;
  v_bis date;
  v_tuev int[] := '{}';
  v_fs int[] := '{}';
  v_tuev_ok boolean := false;
  v_fs_ok boolean := false;
  v_tuev_aus int := 0;
  v_fs_aus int := 0;
  c_weit constant int := 400;     -- au-delà de ±400 jours : compté, pas listé (le plus grand palier vaut 180)
  c_max constant int := 2000;     -- plafond de la liste
begin
  -- state:fuhrpark : une seule lecture ; illisible → rien n'est « gelesen »
  begin
    select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
    v_fp := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
  exception when others then v_fp := null;
  end;
  if v_fp is not null then
    -- TÜV : la lecture de _fz_tuev_soll (un tableau nu = la liste des véhicules ; stillgelegt exclu ; date nue ou horodatage → jour de Berlin)
    v_fz := case when jsonb_typeof(v_fp) = 'array' then v_fp
                 when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' end;
    if v_fz is not null then
      v_tuev_ok := true;
      for f in select x from jsonb_array_elements(v_fz) x where jsonb_typeof(x) = 'object' loop
        if jsonb_typeof(f -> 'status') = 'string' and f ->> 'status' = 'stillgelegt' then continue; end if;
        if coalesce(case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end, '') = '' then continue; end if;
        v_t := case when jsonb_typeof(f -> 'tuevBis') = 'string' then f ->> 'tuevBis' end;
        if coalesce(v_t, '') = '' then continue; end if;
        v_bis := null;
        begin
          if v_t ~ '^\d{4}-\d{2}-\d{2}$' then
            v_bis := v_t::date;
          elsif v_t ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
            v_bis := (v_t::timestamptz at time zone 'Europe/Berlin')::date;
          end if;
        exception when others then v_bis := null;
        end;
        if v_bis is null then continue; end if;
        if abs(v_bis - v_heute) > c_weit or cardinality(v_tuev) >= c_max then v_tuev_aus := v_tuev_aus + 1; else v_tuev := v_tuev || (v_bis - v_heute); end if;
      end loop;
    end if;
    -- Führerschein : le juge existant (_fz_fs_karte) ; de state:verwaltung, SEULE la branche maDokumente est extraite
    if jsonb_typeof(v_fp) = 'object' then
      begin   -- app_state.value est du texte : lu comme fuhrpark_fuehrerschein_ticken (20261130160100) ; une seule branche est gardée,
              -- et sans state:verwaltung lisible avec maDokumente en tableau, RIEN n'est jugé (son « ohne_verwaltung »)
        select s.value::text into v_roh from public.app_state s where s.key = 'state:verwaltung';
        v_doks := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb -> 'maDokumente' end;
        if jsonb_typeof(v_doks) is distinct from 'array' then v_doks := null; end if;
      exception when others then v_doks := null;
      end;
      v_roh := null;
      if v_doks is not null then
        v_fs_ok := true;
        for k in select * from public._fz_fs_karte(jsonb_build_object('fuehrerscheine', v_fp -> 'fuehrerscheine'), jsonb_build_object('maDokumente', v_doks)) loop
          continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
          begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
          continue when v_bis is null;
          if abs(v_bis - v_heute) > c_weit or cardinality(v_fs) >= c_max then v_fs_aus := v_fs_aus + 1; else v_fs := v_fs || (v_bis - v_heute); end if;
        end loop;
      end if;
    end if;
  end if;
  return jsonb_build_object(
    'stichtag', to_char(v_heute, 'YYYY-MM-DD'),
    'signale', jsonb_build_object(
      'fahrzeug_tuev_laeuft_ab', case when v_tuev_ok
        then jsonb_build_object('gelesen', true, 'tage', coalesce((select jsonb_agg(x order by x) from unnest(v_tuev) x), '[]'::jsonb), 'ausserhalb', v_tuev_aus)
        else jsonb_build_object('gelesen', false) end,
      'fuehrerschein_laeuft_ab', case when v_fs_ok
        then jsonb_build_object('gelesen', true, 'tage', coalesce((select jsonb_agg(x order by x) from unnest(v_fs) x), '[]'::jsonb), 'ausserhalb', v_fs_aus)
        else jsonb_build_object('gelesen', false) end,
      'beleg_fehlt', jsonb_build_object('gelesen', false),
      'material_rueckgabe_ueberfaellig', jsonb_build_object('gelesen', false)));
end;
$$;
revoke all on function public.netz_signal_regler_lage() from public, anon;
grant execute on function public.netz_signal_regler_lage() to authenticated, service_role;

-- ⑦ Übernehmen ------------------------------------------------------------------------------------
create or replace function public.netz_signal_regler_anwenden(p_entwurf jsonb, p_grund text, p_stand int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_regler_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text;
  v_signal text;
  v_quelle text;
  v_k jsonb;
  v_tage int[] := '{}';
  v_prio text;
  v_alt_tage int[];
  v_alt_prio text;
  v_stand int;
  v_version int;
  v_min int;
  v_max int;
  v_n int;
  t jsonb;
  k text;
  i int;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  if p_entwurf is null or jsonb_typeof(p_entwurf) <> 'object' then
    raise exception 'Entwurf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_entwurf) loop
    if k not in ('art', 'signal', 'tage', 'prioritaet', 'quelle') then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  if p_entwurf ->> 'art' is distinct from 'signal_regler' then
    raise exception 'Entwurf ungültig: nur Schwellen in Tagen und Priorität eines Signals' using errcode = '22023';
  end if;
  v_quelle := coalesce(p_entwurf ->> 'quelle', 'hand');
  if v_quelle not in ('lernen', 'entlastung', 'hand') then
    raise exception 'Entwurf ungültig: Quelle' using errcode = '22023';
  end if;
  -- LA LISTE BLANCHE fait foi : le signal doit y être, et y être « einstellbar »
  v_signal := case when jsonb_typeof(p_entwurf -> 'signal') = 'string' then p_entwurf ->> 'signal' end;
  select x into v_k from jsonb_array_elements(public.netz_signal_regler_katalog()) x where x ->> 'signal' = v_signal;
  if v_k is null then
    raise exception 'Entwurf ungültig: dieses Signal steht nicht auf der Liste der einstellbaren Signale' using errcode = '22023';
  end if;
  if not (v_k ->> 'einstellbar')::boolean then
    raise exception 'Dieses Signal ist noch nicht einstellbar (%)', v_k ->> 'gesperrt_grund' using errcode = '22023';
  end if;
  -- PAS D'APPLICATION SANS SIMULATION : le résumé du rejeu, du même signal (même garde que netz_signal_schwelle_anwenden)
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from 'signal_regler' or p_ergebnis ->> 'signal' is distinct from v_signal
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  -- les paliers : autant que le catalogue, entiers, dans les bornes, strictement ordonnés dans le sens du signal
  v_min := (v_k ->> 'min')::int; v_max := (v_k ->> 'max')::int; v_n := jsonb_array_length(v_k -> 'tage');
  if jsonb_typeof(p_entwurf -> 'tage') is distinct from 'array' or jsonb_array_length(p_entwurf -> 'tage') <> v_n then
    raise exception 'Entwurf ungültig: % Schwellen erwartet', v_n using errcode = '22023';
  end if;
  for t in select x from jsonb_array_elements(p_entwurf -> 'tage') with ordinality z(x, n) order by n loop
    if jsonb_typeof(t) <> 'number' or length(t #>> '{}') > 6 or (t #>> '{}') !~ '^[0-9]+$' or (t #>> '{}')::int not between v_min and v_max then
      raise exception 'Entwurf ungültig: Schwellen in ganzen Tagen (%–%)', v_min, v_max using errcode = '22023';
    end if;
    v_tage := v_tage || (t #>> '{}')::int;
  end loop;
  for i in 2 .. v_n loop
    if (v_k ->> 'richtung' = 'vor' and v_tage[i] >= v_tage[i - 1]) or (v_k ->> 'richtung' = 'nach' and v_tage[i] <= v_tage[i - 1]) then
      raise exception 'Entwurf ungültig: die Schwellen müssen der Reihe nach % werden', case when v_k ->> 'richtung' = 'vor' then 'kleiner' else 'größer' end using errcode = '22023';
    end if;
  end loop;
  v_prio := case when p_entwurf ? 'prioritaet' and jsonb_typeof(p_entwurf -> 'prioritaet') = 'string' then p_entwurf ->> 'prioritaet'
                 when p_entwurf ? 'prioritaet' then '?' else 'normal' end;
  if v_prio not in ('niedrig', 'normal', 'hoch') then
    raise exception 'Entwurf ungültig: Priorität (niedrig, normal, hoch)' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_signal_regler_versionen'));
  select r.tage, r.prioritaet, r.version into v_alt_tage, v_alt_prio, v_stand from public.netz_signal_regler r where r.signal = v_signal for update;
  v_stand := coalesce(v_stand, 0);
  if v_alt_tage is null then   -- jamais réglé : l'avant = le standard du catalogue
    v_alt_tage := array(select (x #>> '{}')::int from jsonb_array_elements(v_k -> 'tage') with ordinality z(x, n) order by n);
    v_alt_prio := 'normal';
  end if;
  if p_stand is distinct from v_stand then
    raise exception 'Die Einstellung wurde inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
  end if;
  if v_tage = v_alt_tage and v_prio = v_alt_prio then
    raise exception 'Keine Änderung: das ist schon die geltende Einstellung' using errcode = '22023';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_signal_regler_versionen;
  insert into public.netz_signal_regler_versionen (version, art, signal, alt, neu, quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', v_signal, jsonb_build_object('tage', to_jsonb(v_alt_tage), 'prioritaet', v_alt_prio),
          jsonb_build_object('tage', to_jsonb(v_tage), 'prioritaet', v_prio), v_quelle, p_ergebnis, v_grund, v_wer);
  insert into public.netz_signal_regler (signal, tage, prioritaet, version, geaendert_am) values (v_signal, v_tage, v_prio, v_version, now())
  on conflict (signal) do update set tage = excluded.tage, prioritaet = excluded.prioritaet, version = excluded.version, geaendert_am = excluded.geaendert_am;
  return jsonb_build_object('version', v_version, 'signal', v_signal, 'tage', to_jsonb(v_tage), 'prioritaet', v_prio);
end;
$$;
revoke all on function public.netz_signal_regler_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_signal_regler_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- ⑧ Zurücksetzen : un clic, une version NEUVE qui rétablit l'avant ---------------------------------
create or replace function public.netz_signal_regler_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_regler_leitung();
  v_grund text;
  v public.netz_signal_regler_versionen;
  v_jetzt public.netz_signal_regler;
  v_version int;
  v_tage int[];
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  select * into v from public.netz_signal_regler_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_signal_regler_versionen'));
  select * into v_jetzt from public.netz_signal_regler r where r.signal = v.signal for update;
  if not found or v_jetzt.version <> v.version then
    raise exception 'Die Einstellung wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  v_tage := array(select (x #>> '{}')::int from jsonb_array_elements(v.alt -> 'tage') with ordinality z(x, n) order by n);
  select coalesce(max(version), 0) + 1 into v_version from public.netz_signal_regler_versionen;
  insert into public.netz_signal_regler_versionen (version, art, signal, alt, neu, zurueck_auf, quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.signal, jsonb_build_object('tage', to_jsonb(v_jetzt.tage), 'prioritaet', v_jetzt.prioritaet), v.alt, v.version, 'hand', null, v_grund, v_wer);
  update public.netz_signal_regler r set tage = v_tage, prioritaet = v.alt ->> 'prioritaet', version = v_version, geaendert_am = now() where r.signal = v.signal;
  return jsonb_build_object('version', v_version, 'signal', v.signal, 'tage', v.alt -> 'tage', 'prioritaet', v.alt ->> 'prioritaet');
end;
$$;
revoke all on function public.netz_signal_regler_zurueck(int, text) from public, anon;
grant execute on function public.netz_signal_regler_zurueck(int, text) to authenticated, service_role;
