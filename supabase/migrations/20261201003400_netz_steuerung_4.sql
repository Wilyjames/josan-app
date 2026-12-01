-- =============================================================================
-- 20261201003400 · NETZ — STEUERUNG, RÉSERVES M3 (lot « netz-steuerung-4 ») : (2) simulation SERVEUR, (3) Zurücksetzen
-- ne remonte rien sans simulation, (6) garde des setters par JETON à usage unique.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201003100, 003200 (posés tels quels, plus jamais
-- modifiés), 20261201003300 (l'empreinte du verlauf).
--
-- AUCUNE CLÉ NEUVE. netz:steuerung_1201 (003100) : AUS = les RPC répondent 55000 sans rien lire d'autre, comme hier ; les
-- setters du moteur ne lisent que cette clé (AUS = corps de netz-motor-2). La clé netz:zwilling_verlauf_1201 (003000) est
-- désormais EXIGÉE par simulation_melden, anwenden et un zurueck qui remonte (55000 sinon).
--
-- (2) VOIE CHOISIE — EMPREINTE SERVEUR DE L'ÉTAT D'ENTRÉE (plus faible qu'un recalcul ; raison : le simulateur est le JS de
--     reglerSimulation.js, ~700 lignes, rejoué passage par passage ; un double en plpgsql serait lourd et divergerait —
--     le banc gleichlauf montre ce que coûte l'alignement de DEUX moteurs). Ce qui est prouvé côté serveur :
--       · le client a simulé sur l'état EXACT du serveur : netz_steuerung_simulation_melden reçoit l'empreinte `stand` que
--         netz_zwilling_verlauf a rendue (p_ergebnis.verlauf_stand, .verlauf_tage) et la RECALCULE
--         (md5(netz_zwilling_verlauf_roh(tage, null))) — différente : PT409 ;
--       · anwenden (et un zurueck qui remonte) la recalcule ENCORE : l'état d'entrée n'a pas bougé depuis (historique,
--         réglages, niveaux, dossiers) — sinon PT409 ; netz:zwilling_verlauf_1201 doit être « an » — sinon 55000 ;
--       · comme hier : même personne, même réglage (md5), même version et mêmes niveaux, 30 minutes, usage unique.
--     Ce qui NE l'est PAS : que les NOMBRES annoncés (p_ergebnis) soient ceux du jumeau — le serveur ne rejoue pas. Un
--     client de la Leitung qui contourne l'écran peut annoncer un résultat inventé, mais seulement sur l'état exact.
-- (3) netz_steuerung_zurueck(version, grund) délègue à netz_steuerung_zurueck(version, grund, simulation) (NEUVE) : une
--     DESCENTE (chaque niveau écrit ≤ le niveau actuel de sa ligne ; réglages pas moins sûrs : netz_steuerung_hoeher) reste
--     libre en un clic ; tout ce qui REMONTE exige une simulation du réglage visé (même règle qu'anwenden ; hash =
--     netz_steuerung_hash(werte, stufen) de la version visée), sinon 55000. Une ligne née après la version visée n'est plus
--     jamais remontée (hier : posée à 1 même depuis 0) : least(niveau actuel, niveau sûr).
-- (6) PLUS DE set_config : la table netz_steuerung_freigaben (RLS sans policy, rien pour public/anon/authenticated/
--     service_role) porte un JETON par appel de setter, écrit par anwenden / zurueck (netz_steuerung_freigabe_geben)
--     dans LEUR transaction (xid) juste avant l'appel, CONSOMMÉ par le setter (netz_steuerung_freigabe_nehmen : la ligne
--     est marquée verbraucht_am, jamais effacée). Un appelant n'écrit pas la table et n'exécute pas ces deux fonctions ;
--     un jeton d'une autre transaction ne vaut rien. Les deux setters (netz_motor_stufe_setzen,
--     netz_motor_einstellungen_setzen) sont redéfinis depuis leur corps de 003200 : seule la ligne de garde change.
--     service_role RESTE ADMIN (clé de service : écrit les tables du moteur en direct, hors de toute RPC) — la garde vise
--     les comptes de l'application (authenticated) ; elle n'a jamais visé la clé de service.
-- Le nombre de fonctions netz_motor_% ne change pas (28). Fonctions netz_steuerung_% : 12 → 17.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel n'est lue. Aucun DELETE, aucun DROP.
-- Inverse : supabase/rollback/20261201003400_netz_steuerung_4_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant que
-- netz:steuerung_1201 est "an" ou qu'un jeton n'est pas consommé ; rend les corps de 003100 / 003200 à l'octet ; la table
-- et les colonnes restent).
-- Fiche : docs/schalter/netz-steuerung-1201.md (« Nachbesserung 4 »)
-- Banc : src/lib/zwilling/__tests__/netz-steuerung-4-1201-pglite.test.js, netz-steuerung-1201-pglite.test.js
-- =============================================================================

-- (6) le jeton ---------------------------------------------------------------------
create table if not exists public.netz_steuerung_freigaben (
  id            uuid primary key default gen_random_uuid(),
  xid           bigint not null,
  fuer          text not null check (fuer in ('stufe', 'einstellungen')),
  erstellt_am   timestamptz not null default clock_timestamp(),
  verbraucht_am timestamptz
);
create index if not exists netz_steuerung_freigaben_offen on public.netz_steuerung_freigaben (xid, fuer) where verbraucht_am is null;
alter table public.netz_steuerung_freigaben enable row level security;
revoke all on public.netz_steuerung_freigaben from public, anon, authenticated, service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_steuerung_freigaben', 'system', 'Netz-Steuerung (01.12) : Einmal-Freigaben der Steuerung für die Einstellungs-RPC des Motors (verbraucht, nie gelöscht).', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- (2) l'empreinte de l'état d'entrée, gardée avec la simulation
alter table public.netz_steuerung_simulationen add column if not exists verlauf_stand text;   -- M9 (01.12) netz-steuerung-4 (2)
alter table public.netz_steuerung_simulationen add column if not exists verlauf_tage int;   -- M9 (01.12) netz-steuerung-4 (2)

create or replace function public.netz_steuerung_freigabe_geben(p_fuer text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  insert into public.netz_steuerung_freigaben (xid, fuer) values (txid_current(), p_fuer);
end;
$$;
revoke all on function public.netz_steuerung_freigabe_geben(text) from public, anon, authenticated, service_role;

create or replace function public.netz_steuerung_freigabe_nehmen(p_fuer text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  update public.netz_steuerung_freigaben f set verbraucht_am = clock_timestamp()
   where f.id = (select x.id from public.netz_steuerung_freigaben x
                  where x.xid = txid_current() and x.fuer = p_fuer and x.verbraucht_am is null
                  order by x.erstellt_am, x.id limit 1 for update)
  returning f.id into v_id;
  return v_id is not null;
end;
$$;
revoke all on function public.netz_steuerung_freigabe_nehmen(text) from public, anon, authenticated, service_role;

-- (3) un réglage est-il MOINS SÛR qu'un autre ? (valeurs effectives : défaut, recouvert, paliers et stufen_standard
-- fusionnés comme netz_motor_werte). true = au moins une valeur remonte : testmodus vrai → faux ; stufe_max,
-- max_aktionen_pro_lauf, max_glocken_pro_lauf, max_glocken_pro_empfaenger_tag, stufen_standard.* plus hauts ;
-- einspruch_stunden, paliers.* plus bas ; un schutz_extra retiré ; toute autre valeur changée (leitung_funktion,
-- schritt_ende, clé inconnue, valeur non numérique).
create or replace function public.netz_steuerung_hoeher(p_alt jsonb, p_neu jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  d jsonb := public.netz_motor_standard();
  a jsonb;
  n jsonb;
  k text;
  x record;
begin
  a := d || coalesce(case when jsonb_typeof(p_alt) = 'object' then p_alt end, '{}'::jsonb);
  n := d || coalesce(case when jsonb_typeof(p_neu) = 'object' then p_neu end, '{}'::jsonb);
  a := a || jsonb_build_object('stufen_standard', (d -> 'stufen_standard') || coalesce(case when jsonb_typeof(p_alt -> 'stufen_standard') = 'object' then p_alt -> 'stufen_standard' end, '{}'::jsonb),
                               'paliers', (d -> 'paliers') || coalesce(case when jsonb_typeof(p_alt -> 'paliers') = 'object' then p_alt -> 'paliers' end, '{}'::jsonb));
  n := n || jsonb_build_object('stufen_standard', (d -> 'stufen_standard') || coalesce(case when jsonb_typeof(p_neu -> 'stufen_standard') = 'object' then p_neu -> 'stufen_standard' end, '{}'::jsonb),
                               'paliers', (d -> 'paliers') || coalesce(case when jsonb_typeof(p_neu -> 'paliers') = 'object' then p_neu -> 'paliers' end, '{}'::jsonb));
  if (a -> 'testmodus') is distinct from 'false'::jsonb and (n -> 'testmodus') = 'false'::jsonb then return true; end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(a -> 'schutz_extra') = 'array' then a -> 'schutz_extra' else '[]'::jsonb end) y
              where not (case when jsonb_typeof(n -> 'schutz_extra') = 'array' then n -> 'schutz_extra' else '[]'::jsonb end) @> jsonb_build_array(y)) then
    return true;
  end if;
  -- les nombres : (objet, clé, sens) — sens +1 = plus haut est moins sûr, −1 = plus bas est moins sûr
  for x in select null::text o, s.key::text k, s.sens::int sens from (values ('stufe_max', 1), ('max_aktionen_pro_lauf', 1), ('max_glocken_pro_lauf', 1),
                  ('max_glocken_pro_empfaenger_tag', 1), ('einspruch_stunden', -1)) s(key, sens)
           union all select 'stufen_standard'::text, k2, 1 from jsonb_object_keys((a -> 'stufen_standard') || (n -> 'stufen_standard')) k2
           union all select 'paliers'::text, k3, -1 from jsonb_object_keys((a -> 'paliers') || (n -> 'paliers')) k3 loop
    declare
      va jsonb := case when x.o is null then a -> x.k else a -> x.o -> x.k end;
      vn jsonb := case when x.o is null then n -> x.k else n -> x.o -> x.k end;
    begin
      if va is not distinct from vn then continue; end if;
      if jsonb_typeof(va) is distinct from 'number' or jsonb_typeof(vn) is distinct from 'number' then return true; end if;
      if x.sens * sign((vn #>> '{}')::numeric - (va #>> '{}')::numeric) > 0 then return true; end if;
    end;
  end loop;
  for k in select jsonb_object_keys(a || n) loop
    if k in ('testmodus', 'schutz_extra', 'stufe_max', 'max_aktionen_pro_lauf', 'max_glocken_pro_lauf', 'max_glocken_pro_empfaenger_tag',
             'einspruch_stunden', 'stufen_standard', 'paliers') then continue; end if;
    if (a -> k) is distinct from (n -> k) then return true; end if;
  end loop;
  return false;
end;
$$;
revoke all on function public.netz_steuerung_hoeher(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.netz_steuerung_hoeher(jsonb, jsonb) to service_role;

-- (2) la règle commune à anwenden et zurueck : une simulation de la même personne, du même réglage, sur l'état ACTUEL
-- (version, niveaux, ET empreinte du verlauf recalculée), ≤ 30 min, jamais utilisée ; le verlauf du jumeau « an ».
create or replace function public.netz_steuerung_simulation_pruefen(p_simulation uuid, p_wer uuid, p_version int, p_hash text)
returns public.netz_steuerung_simulationen
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  s public.netz_steuerung_simulationen;
begin
  select * into s from public.netz_steuerung_simulationen x where x.id = p_simulation for update;
  if s.id is null or s.erstellt_von is distinct from p_wer or s.verwendet_am is not null
     or s.erstellt_am < now() - interval '30 minutes' or s.version is distinct from p_version
     or s.stufen_stand is distinct from md5(public.netz_steuerung_stufen_jetzt()::text)
     or s.vorschlag_hash is distinct from p_hash then
    raise exception 'Ohne aktuelle Simulation keine Übernahme: bitte zuerst „Simulieren“ (gleiche Änderung, höchstens 30 Minuten alt)'
      using errcode = '55000';
  end if;
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Ohne Verlauf des Zwillings keine Simulation: keine Übernahme' using errcode = '55000';
  end if;
  if s.verlauf_stand is null or s.verlauf_tage is null
     or s.verlauf_stand is distinct from md5(public.netz_zwilling_verlauf_roh(s.verlauf_tage, null)::text) then
    raise exception 'Stand des Netzes seit der Simulation geändert: bitte neu laden und erneut simulieren' using errcode = 'PT409';
  end if;
  return s;
end;
$$;
revoke all on function public.netz_steuerung_simulation_pruefen(uuid, uuid, int, text) from public, anon, authenticated;
grant execute on function public.netz_steuerung_simulation_pruefen(uuid, uuid, int, text) to service_role;

-- (6) les deux setters du moteur : corps de 20261201003200, la ligne de garde seule change ------------------------------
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
  if (case when public.netz_steuerung_an() then not public.netz_steuerung_freigabe_nehmen('stufe') else false end) then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) netz-steuerung-4 (6) : un jeton à usage unique écrit par la Steuerung dans la même transaction, consommé ici (hier : current_setting('josan.netz_steuerung'), réglable par l'appelant en SQL brut)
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
  if (case when public.netz_steuerung_an() then not public.netz_steuerung_freigabe_nehmen('einstellungen') else false end) then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) netz-steuerung-4 (6) : un jeton à usage unique écrit par la Steuerung dans la même transaction, consommé ici (hier : current_setting('josan.netz_steuerung'), réglable par l'appelant en SQL brut)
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


-- (2) les RPC de la Steuerung, redéfinies (MÊME signature, MÊMES droits) ----------------------------------------------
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
  insert into public.netz_steuerung_simulationen (erstellt_von, version, stufen_stand, vorschlag_hash, ergebnis, verlauf_stand, verlauf_tage)   -- M9 (01.12) netz-steuerung-4 (2) (hier : sans verlauf_stand, verlauf_tage)
  values (v_wer, v_version, md5(public.netz_steuerung_stufen_jetzt()::text), public.netz_steuerung_hash(p_werte, p_stufen), p_ergebnis,
          p_ergebnis ->> 'verlauf_stand', v_tage)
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
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, simulation_id, ergebnis, grund, geaendert_von)
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), s.id, s.ergebnis, v_grund, v_wer);
  update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  return jsonb_build_object('version', v_neu, 'werte', public.netz_motor_werte(), 'stufen', public.netz_steuerung_stufen_jetzt());
end;
$$;
revoke all on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) from public, anon;
grant execute on function public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid) to authenticated, service_role;

-- (3) Zurücksetzen : la version p_version redevient la règle, comme une NOUVELLE version (l'historique ne bouge pas).
--  · valeurs : celles de p_version (clés connues du réglage par défaut), schutz_extra = union (on n'en retire jamais) ;
--  · niveaux : chaque ligne de p_version est réécrite (ramenée sous le plafond d'un garde-fou ajouté depuis) ; une ligne
--    née APRÈS p_version est ramenée au niveau SÛR si elle est au-dessus (jamais remontée) et nommée (`nicht_exakt`) ;
--  · DESCENTE (aucun niveau écrit au-dessus du niveau actuel de sa ligne, réglages pas moins sûrs) : libre ;
--    sinon p_simulation est EXIGÉE : une simulation du réglage visé (werte, stufen de la version), même règle qu'anwenden.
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
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, simulation_id, ergebnis, grund, geaendert_von)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), p_version, s.id, s.ergebnis, v_grund, v_wer);
  if s.id is not null then
    update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  end if;
  return jsonb_build_object('version', v_neu, 'zurueck_auf', p_version, 'nicht_exakt', v_nicht, 'mit_simulation', s.id is not null);
end;
$$;
revoke all on function public.netz_steuerung_zurueck(int, text, uuid) from public, anon;
grant execute on function public.netz_steuerung_zurueck(int, text, uuid) to authenticated, service_role;

create or replace function public.netz_steuerung_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  return public.netz_steuerung_zurueck(p_version, p_grund, null::uuid);   -- M9 (01.12) netz-steuerung-4 (3) : sans simulation, une DESCENTE seulement (hier : tout retour, en un clic, sans simulation)
end;
$$;
revoke all on function public.netz_steuerung_zurueck(int, text) from public, anon;
grant execute on function public.netz_steuerung_zurueck(int, text) to authenticated, service_role;
