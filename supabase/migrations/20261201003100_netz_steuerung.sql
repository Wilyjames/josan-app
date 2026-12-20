-- =============================================================================
-- 20261201003100 · NETZ — LA CENTRALE DE RÉGLAGES « STEUERUNG » (concept Josan-Netz §8 ; étape 6).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201001000…001200 (moteur, lot B),
-- 20261201003000 (verlauf du jumeau, lot F). AUCUNE fonction de B n'est redéfinie : la Steuerung APPELLE les RPC de B
-- (netz_motor_einstellungen_setzen, netz_motor_stufe_setzen), qui gardent leurs refus (garde-fous §7 : 22023 ; PT409).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:steuerung_1201.
--   AUS = les quatre RPC ci-dessous répondent 55000 sans rien lire d'autre ; rien d'autre ne change : hier à l'octet.
--
-- CE QUE CE FICHIER POSE (tables NEUVES : RLS activée, aucune policy, tout révoqué pour public/anon/authenticated ;
-- aucun DELETE ; aucun droit sur un objet existant) :
--  ① netz_steuerung_versionen — UNE LIGNE PAR VERSION des réglages (le numéro = celui de netz_motor_einstellungen) :
--     les valeurs EFFECTIVES (netz_motor_werte), l'instantané des niveaux (netz_motor_stufen), qui (uuid), quand,
--     POURQUOI (motif OBLIGATOIRE, 3–300 signes), l'art (ausgangslage | anwenden | zurueck), la simulation utilisée et
--     son résumé (nombres). Jamais modifiée, jamais effacée : revenir en arrière AJOUTE une version.
--  ② netz_steuerung_simulationen — chaque simulation annoncée par l'écran : qui, quand, sur quelle version et quel état
--     des niveaux, l'empreinte (md5) du réglage simulé, le résumé du jumeau (nombres) ; utilisée UNE fois.
--  ③ LA RÈGLE « PAS D'APPLICATION SANS SIMULATION » (netz_steuerung_anwenden, sinon 55000) : une simulation
--       · annoncée par LA MÊME personne (netz_steuerung_simulation_melden) ;
--       · du MÊME réglage (md5 des valeurs et des niveaux envoyés, au caractère près) ;
--       · faite sur l'état ACTUEL (même version des réglages, mêmes niveaux qu'à la simulation) ;
--       · âgée de 30 minutes au plus ;
--       · jamais encore utilisée.
--     « Zurücksetzen » (netz_steuerung_zurueck) n'en demande pas : il rétablit une version déjà vécue, en un clic
--     (motif obligatoire), comme une NOUVELLE version.
--  ④ RPC Leitung (netz_motor_leitung : Konto leitung ET netz:motor_1201, sinon 42501 ; puis la clé, sinon 55000) :
--     netz_steuerung_simulation_melden(werte, stufen, version, ergebnis) → { simulation_id, gueltig_bis } ;
--     netz_steuerung_anwenden(werte, stufen, grund, version, simulation) → la version neuve ;
--     netz_steuerung_zurueck(version, grund) → la version neuve ;
--     netz_steuerung_versionen() → l'historique (50 dernières).
--     `stufen` : [{ art, element, aktion, stufe 0–3 }] — chaque ligne passe par netz_motor_stufe_setzen (garde-fou au
--     dessus du plafond : 22023, TOUT est annulé) ; `werte` passe par netz_motor_einstellungen_setzen (validation,
--     schutz_extra ne se retire pas, version + 1).
--  PAS DE CONTOURNEMENT : sous la clé AN, les RPC du moteur (netz_motor_einstellungen_setzen, netz_motor_stufe_setzen)
--  refusent tout appel direct (55000) — 20261201003200 ; anwenden et zurueck posent pour leur transaction le réglage
--  local `josan.netz_steuerung` = 'an' avant de les appeler. Un changement fait AVANT l'allumage (sans instantané) est
--  enregistré comme « ausgangslage » au premier geste.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261201003100_netz_steuerung_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant que
-- la clé est "an" ou qu'il reste une version ou une simulation).
-- Fiche : docs/schalter/netz-steuerung-1201.md
-- Banc : src/lib/zwilling/__tests__/netz-steuerung-1201-pglite.test.js
-- =============================================================================

-- ① ② ---------------------------------------------------------------------------
create table if not exists public.netz_steuerung_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('ausgangslage', 'anwenden', 'zurueck')),
  werte          jsonb not null check (jsonb_typeof(werte) = 'object'),
  stufen         jsonb not null check (jsonb_typeof(stufen) = 'array'),
  zurueck_auf    int,
  simulation_id  uuid,
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text check (grund is null or length(grund) <= 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check (art = 'ausgangslage' or length(btrim(coalesce(grund, ''))) >= 3)
);
alter table public.netz_steuerung_versionen enable row level security;
revoke all on public.netz_steuerung_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_steuerung_versionen to service_role;

create table if not exists public.netz_steuerung_simulationen (
  id               uuid primary key default gen_random_uuid(),
  erstellt_am      timestamptz not null default now(),
  erstellt_von     uuid not null,
  version          int not null,
  stufen_stand     text not null check (stufen_stand ~ '^[0-9a-f]{32}$'),
  vorschlag_hash   text not null check (vorschlag_hash ~ '^[0-9a-f]{32}$'),
  ergebnis         jsonb not null check (jsonb_typeof(ergebnis) = 'object'),
  verwendet_am     timestamptz,
  verwendet_version int
);
alter table public.netz_steuerung_simulationen enable row level security;
revoke all on public.netz_steuerung_simulationen from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_steuerung_simulationen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_steuerung_versionen', 'system', 'Netz-Steuerung (01.12) : Versionen der Einstellungen (wer, wann, warum), nie geändert.', null, 0),
      ('netz_steuerung_simulationen', 'system', 'Netz-Steuerung (01.12) : gemeldete Simulationen des Zwillings, einmal verwendbar.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la clé, la garde --------------------------------------------------------------------
create or replace function public.netz_steuerung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'netz:steuerung_1201' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_steuerung_an() from public, anon, authenticated;
grant execute on function public.netz_steuerung_an() to service_role;

create or replace function public.netz_steuerung_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();   -- 42501 : pas la Leitung, ou le moteur éteint
begin
  if not public.netz_steuerung_an() then
    raise exception 'Die Steuerung des Netzes ist ausgeschaltet' using errcode = '55000';
  end if;
  return v_wer;
end;
$$;
revoke all on function public.netz_steuerung_leitung() from public, anon, authenticated;
grant execute on function public.netz_steuerung_leitung() to service_role;

-- les niveaux : forme canonique, état, empreinte ----------------------------------------
create or replace function public.netz_steuerung_stufen_norm(p_stufen jsonb)
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', coalesce(x ->> 'aktion', 'alle'),
                    'stufe', x -> 'stufe') order by x ->> 'art', x ->> 'element', coalesce(x ->> 'aktion', 'alle')), '[]'::jsonb)
    from jsonb_array_elements(case when jsonb_typeof(p_stufen) = 'array' then p_stufen else '[]'::jsonb end) x;
$$;
revoke all on function public.netz_steuerung_stufen_norm(jsonb) from public, anon, authenticated;
grant execute on function public.netz_steuerung_stufen_norm(jsonb) to service_role;

create or replace function public.netz_steuerung_stufen_jetzt()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.netz_steuerung_stufen_norm(coalesce((select jsonb_agg(jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion,
           'stufe', s.stufe)) from public.netz_motor_stufen s), '[]'::jsonb));
$$;
revoke all on function public.netz_steuerung_stufen_jetzt() from public, anon, authenticated;
grant execute on function public.netz_steuerung_stufen_jetzt() to service_role;

create or replace function public.netz_steuerung_hash(p_werte jsonb, p_stufen jsonb)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select md5(coalesce(p_werte, '{}'::jsonb)::text || '|' || public.netz_steuerung_stufen_norm(p_stufen)::text);
$$;
revoke all on function public.netz_steuerung_hash(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.netz_steuerung_hash(jsonb, jsonb) to service_role;

-- vérifie la forme d'une liste de niveaux (22023)
create or replace function public.netz_steuerung_stufen_pruefen(p_stufen jsonb)
returns void
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(p_stufen) is distinct from 'array' or jsonb_array_length(p_stufen) > 500 or exists (
       select 1 from jsonb_array_elements(p_stufen) x
        where jsonb_typeof(x) <> 'object' or coalesce(x ->> 'art', '') not in ('ablauf', 'schritt', 'signal')
           or coalesce(x ->> 'element', '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
           or coalesce(x ->> 'aktion', 'alle') not in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')
           or jsonb_typeof(x -> 'stufe') is distinct from 'number' or (x ->> 'stufe') not in ('0', '1', '2', '3')) then
    raise exception 'Stufen ungültig (art, element, aktion, stufe 0–3)' using errcode = '22023';
  end if;
end;
$$;
revoke all on function public.netz_steuerung_stufen_pruefen(jsonb) from public, anon, authenticated;
grant execute on function public.netz_steuerung_stufen_pruefen(jsonb) to service_role;

-- le motif (22023 s'il manque)
create or replace function public.netz_steuerung_grund(p_grund text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if length(btrim(coalesce(p_grund, ''))) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen): jede Änderung braucht ein Warum' using errcode = '22023';
  end if;
  return btrim(p_grund);
end;
$$;
revoke all on function public.netz_steuerung_grund(text) from public, anon, authenticated;
grant execute on function public.netz_steuerung_grund(text) to service_role;

-- l'instantané de la version EN VIGUEUR, si elle n'en a pas (premier geste, ou changement fait hors Steuerung)
create or replace function public.netz_steuerung_ausgangslage()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  e public.netz_motor_einstellungen;
begin
  select * into e from public.netz_motor_einstellungen where id = 1;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, grund, geaendert_am, geaendert_von)
  values (e.version, 'ausgangslage', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), e.grund, e.geaendert_am, e.geaendert_von)
  on conflict (version) do nothing;
end;
$$;
revoke all on function public.netz_steuerung_ausgangslage() from public, anon, authenticated;
grant execute on function public.netz_steuerung_ausgangslage() to service_role;

-- ④ RPC ---------------------------------------------------------------------------------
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

-- Zurücksetzen : la version p_version redevient la règle, comme une NOUVELLE version (l'historique ne bouge pas).
--  · valeurs : celles de p_version (clés connues du réglage par défaut), schutz_extra = union (on n'en retire jamais) ;
--  · niveaux : chaque ligne de p_version est réécrite (ramenée sous le plafond d'un garde-fou ajouté depuis : paie 0,
--    autre garde-fou 1) ; une ligne née APRÈS p_version ne peut pas être effacée (aucun DELETE) : elle est mise au
--    niveau SÛR (1 « Vorschlagen », 0 pour la paie) et nommée dans la réponse (`nicht_exakt`).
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
               'werte', v.werte, 'stufen', v.stufen, 'ergebnis', v.ergebnis) order by v.version desc)
             from (select * from public.netz_steuerung_versionen x order by x.version desc limit 50) v), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_steuerung_versionen() from public, anon;
grant execute on function public.netz_steuerung_versionen() to authenticated, service_role;
