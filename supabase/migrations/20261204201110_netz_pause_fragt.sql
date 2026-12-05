-- ============================================================
--  NETZ · LOT T11 (M10-A10, 04.12.2026) — LA VRAIE PAUSE : « AUTOMATIK PAUSIEREN » = TOUT REPASSE À « FRAGT VORHER ».
--  Concept du jumeau, « Le pilotage », trois boutons : « Automatik pausieren (tout repasse à « fragt vorher ») ».
--  Hier (netz-cockpit-1202) : ⏸ = netz_steuerung_zurueck vers la dernière version de TEST — le réseau sortait du réel
--  (« Pausiert », plus rien n'est exécuté, même un « Ja » de la Leitung est refusé : 55000). Ce n'est pas « fragt vorher ».
--
--  Clé SERVEUR ET CLIENT  netz:pause_fragt_1204  (read_from ; absente = AUS). Fiche docs/schalter/netz-pause-fragt-1204.md.
--   · AUS : les trois RPC répondent 55000 AVANT toute autre lecture ; rien n'est écrit ; les deux tables restent vides.
--     AUCUNE fonction existante n'est redéfinie (ni le moteur, ni la Steuerung, ni le verlauf du jumeau) : le ⏸ / ▶ d'hier,
--     les niveaux, les passages du moteur sont ceux d'hier.
--   · AN (Leitung seule : netz_steuerung_leitung() — 42501 hors Leitung ou moteur éteint, 55000 Steuerung éteinte) :
--       netz_pause_fragt_setzen()      ⏸ : le plafond global du réseau (réglage `stufe_max`) passe à 1 — le juge d'hier
--                                      (netz_motor_stufe : least(niveau, stufe_max)) rend alors AU PLUS 1 pour chaque Ablauf,
--                                      étape et signal : le réseau PROPOSE, la Leitung dit « Ja » ou « Nein ». Le réseau RESTE
--                                      en réel (testmodus inchangé) : un « Ja » est exécuté. Une descente : sans simulation,
--                                      comme toute descente de la Steuerung. UNE version neuve de la Steuerung (qui, quand,
--                                      pourquoi) ; l'instantané d'avant est gardé.
--       netz_pause_fragt_fortsetzen()  ▶ : `stufe_max` revient à SA VALEUR D'AVANT LA PAUSE (jamais plus, jamais 3 d'office),
--                                      UNE version neuve (« zurueck » sur la version d'avant la pause). RIEN d'autre n'a été
--                                      touché par la pause (aucune ligne de niveau, aucun défaut, aucun garde-fou, aucune
--                                      horloge du moteur) : la reprise est l'état d'avant, à l'identique — la réponse le dit
--                                      (`identisch`), et dit aussi si la Leitung a changé autre chose pendant la pause
--                                      (ces changements-là restent : ils sont les siens).
--       netz_pause_fragt_status()      lecture : en pause ou non, depuis quand, pausable ou non (et pourquoi).
--  Paie et argent : rien ne monte. La pause ne fait que BAISSER ; la reprise ne rend que le plafond d'avant — les garde-fous
--  (paie ≤ 1, « neu » ≤ 1, argent selon la décision en vigueur) sont jugés à chaque geste par netz_motor_stufe, inchangée.
--  Aucune table de paie lue ni écrite. 0 DELETE. Le jumeau n'écrit rien : seule la Leitung, par son geste, écrit.
--  Inverse : supabase/rollback/20261204201110_netz_pause_fragt_inverse.sql (jamais joué d'office ; 55000 tant que la clé est « an »
--  ou qu'une pause est en cours).
-- ============================================================

-- ① l'état de la pause (une ligne) et son journal (jamais effacé) ---------------------------------------------------------
create table if not exists public.netz_pause_fragt (
  id               int primary key check (id = 1),
  aktiv            boolean not null default false,
  pause_version    int check (pause_version is null or pause_version >= 1),       -- la version de la Steuerung écrite par la pause
  vorher_version   int check (vorher_version is null or vorher_version >= 1),     -- la version en vigueur juste avant
  vorher_stufe_max int check (vorher_stufe_max is null or vorher_stufe_max between 0 and 3),
  seit             timestamptz,
  von              uuid
);
insert into public.netz_pause_fragt (id) values (1) on conflict (id) do nothing;
alter table public.netz_pause_fragt enable row level security;
revoke all on public.netz_pause_fragt from public, anon, authenticated, service_role;
grant select on public.netz_pause_fragt to service_role;

create table if not exists public.netz_pause_fragt_verlauf (
  nr               bigint generated always as identity primary key,
  art              text not null check (art in ('pause', 'fortsetzen', 'extern')),
  version          int,                 -- la version de la Steuerung écrite par ce geste (null : « extern », rien écrit au réglage)
  vorher_version   int,
  stufe_max_alt    int,
  stufe_max_neu    int,
  identisch        boolean,             -- ▶ : l'état rendu est-il celui d'avant la pause, à l'identique ?
  am               timestamptz not null default now(),
  von              uuid
);
alter table public.netz_pause_fragt_verlauf enable row level security;
revoke all on public.netz_pause_fragt_verlauf from public, anon, authenticated, service_role;
grant select on public.netz_pause_fragt_verlauf to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_pause_fragt', 'system', 'Netz (04.12, T11) : der Stand der Pause „fragt vorher“ des Cockpits (eine Zeile; die Obergrenze von vor der Pause, die „Fortsetzen“ zurückgibt).', null, 0),
      ('netz_pause_fragt_verlauf', 'system', 'Netz (04.12, T11) : Journal der Pausen „fragt vorher“ (wer, wann, welche Version); nie gelöscht.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- ② la clé --------------------------------------------------------------------------------------------------------------
create or replace function public.netz_pause_fragt_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:pause_fragt_1204' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_pause_fragt_an() from public, anon, authenticated;
grant execute on function public.netz_pause_fragt_an() to service_role;

-- le plafond global EFFECTIF, lu comme netz_motor_stufe le lit (absent ou illisible : 1)
create or replace function public.netz_pause_fragt_max()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end
    from (select public.netz_motor_werte() w) x;
$$;
revoke all on function public.netz_pause_fragt_max() from public, anon, authenticated;
grant execute on function public.netz_pause_fragt_max() to service_role;

-- ③ la lecture ----------------------------------------------------------------------------------------------------------
create or replace function public.netz_pause_fragt_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p public.netz_pause_fragt;
  v_max int;
  v_test boolean;
  v_aktiv boolean;
begin
  if not public.netz_pause_fragt_an() then
    raise exception 'Die Pause „fragt vorher“ ist nicht freigeschaltet (netz:pause_fragt_1204)' using errcode = '55000';
  end if;
  perform public.netz_steuerung_leitung();   -- 42501 : pas la Leitung (ou moteur éteint) ; 55000 : Steuerung AUS
  select * into p from public.netz_pause_fragt where id = 1;
  v_max := public.netz_pause_fragt_max();
  v_test := public.netz_motor_testmodus();
  v_aktiv := coalesce(p.aktiv, false) and v_max <= 1;
  return jsonb_build_object(
    'aktiv', v_aktiv,
    'seit', case when v_aktiv then p.seit end,
    'testmodus', v_test,
    -- pausable : en réel, et quelque chose peut encore agir seul (plafond ≥ 2)
    'pausierbar', not v_aktiv and not v_test and v_max >= 2,
    'grund', case when v_aktiv then 'pausiert' when v_test then 'testbetrieb' when v_max <= 1 then 'fragt_schon' end);
end;
$$;
revoke all on function public.netz_pause_fragt_status() from public, anon, service_role;
grant execute on function public.netz_pause_fragt_status() to authenticated;

-- ④ ⏸ : tout repasse à « fragt vorher » ----------------------------------------------------------------------------------
create or replace function public.netz_pause_fragt_setzen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  c_grund constant text := 'Im Cockpit pausiert: das Netz fragt vorher';
  v_wer uuid;
  e public.netz_motor_einstellungen;
  p public.netz_pause_fragt;
  v_max int;
  v_neu int;
begin
  if not public.netz_pause_fragt_an() then
    raise exception 'Die Pause „fragt vorher“ ist nicht freigeschaltet (netz:pause_fragt_1204)' using errcode = '55000';
  end if;
  v_wer := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung (ou moteur éteint) ; 55000 : Steuerung AUS
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if e.id is null then
    raise exception 'Einstellungen fehlen' using errcode = '55000';
  end if;
  select * into p from public.netz_pause_fragt where id = 1 for update;
  v_max := public.netz_pause_fragt_max();
  if coalesce(p.aktiv, false) and v_max <= 1 then
    return jsonb_build_object('pausiert', true, 'schon', true, 'version', e.version);   -- double clic : rien écrit
  end if;
  if public.netz_motor_testmodus() then
    return jsonb_build_object('pausiert', false, 'grund', 'testbetrieb', 'version', e.version);   -- en test rien n'agit seul : rien à mettre en pause, rien écrit
  end if;
  if v_max <= 1 then
    return jsonb_build_object('pausiert', false, 'grund', 'fragt_schon', 'version', e.version);   -- le réseau demande déjà avant chaque geste : rien écrit
  end if;
  v_neu := e.version + 1;
  perform public.netz_steuerung_ausgangslage();   -- l'état d'avant, gardé comme « Ausgangslage » s'il n'a pas encore de version
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || jsonb_build_object('stufe_max', 1), version = v_neu, geaendert_am = now(), geaendert_von = v_wer, grund = c_grund
   where id = 1;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, grund, geaendert_von, simulation_bericht)
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), null, c_grund, v_wer,
          'Ohne Simulation: eine Senkung. Die Obergrenze aller Stufen geht von ' || v_max::text || ' auf 1 (fragt vorher); keine Stufenzeile, kein Standard, kein Schutz wird geändert. „Fortsetzen“ gibt die Obergrenze von Version ' || e.version::text || ' zurück.');
  update public.netz_pause_fragt
     set aktiv = true, pause_version = v_neu, vorher_version = e.version, vorher_stufe_max = v_max, seit = now(), von = v_wer
   where id = 1;
  insert into public.netz_pause_fragt_verlauf (art, version, vorher_version, stufe_max_alt, stufe_max_neu, von)
  values ('pause', v_neu, e.version, v_max, 1, v_wer);
  perform set_config('netz.echt_frei', '', true);
  perform set_config('netz.echt_alles', '', true);
  return jsonb_build_object('pausiert', true, 'schon', false, 'version', v_neu, 'vorher_version', e.version, 'stufe_max_vorher', v_max);
end;
$$;
revoke all on function public.netz_pause_fragt_setzen() from public, anon, service_role;
grant execute on function public.netz_pause_fragt_setzen() to authenticated;

-- ⑤ ▶ : l'état d'avant la pause, à l'identique -----------------------------------------------------------------------------
create or replace function public.netz_pause_fragt_fortsetzen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  c_grund constant text := 'Im Cockpit fortgesetzt: wie vor der Pause';
  v_wer uuid;
  e public.netz_motor_einstellungen;
  p public.netz_pause_fragt;
  t public.netz_steuerung_versionen;
  v_max int;
  v_ziel int;
  v_neu int;
  v_gleich boolean;
begin
  if not public.netz_pause_fragt_an() then
    raise exception 'Die Pause „fragt vorher“ ist nicht freigeschaltet (netz:pause_fragt_1204)' using errcode = '55000';
  end if;
  v_wer := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung (ou moteur éteint) ; 55000 : Steuerung AUS
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if e.id is null then
    raise exception 'Einstellungen fehlen' using errcode = '55000';
  end if;
  select * into p from public.netz_pause_fragt where id = 1 for update;
  if not coalesce(p.aktiv, false) then
    return jsonb_build_object('fortgesetzt', false, 'schon_aktiv', true, 'version', e.version);   -- pas de pause en cours : rien écrit
  end if;
  v_max := public.netz_pause_fragt_max();
  if v_max >= 2 then
    -- le plafond a été remonté entre-temps par la Steuerung (simulé, versionné) : la pause est finie par ce geste-là ;
    -- seul le carnet de la pause est mis à jour, AUCUN réglage n'est écrit
    update public.netz_pause_fragt set aktiv = false where id = 1;
    insert into public.netz_pause_fragt_verlauf (art, version, vorher_version, stufe_max_alt, stufe_max_neu, von)
    values ('extern', null, p.vorher_version, v_max, v_max, v_wer);
    return jsonb_build_object('fortgesetzt', false, 'schon_aktiv', true, 'extern', true, 'version', e.version);
  end if;
  v_ziel := greatest(0, least(3, coalesce(p.vorher_stufe_max, 1)));   -- la valeur d'avant la pause, jamais plus
  select * into t from public.netz_steuerung_versionen v where v.version = p.vorher_version;
  v_neu := e.version + 1;
  perform public.netz_steuerung_ausgangslage();
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || jsonb_build_object('stufe_max', v_ziel), version = v_neu, geaendert_am = now(), geaendert_von = v_wer, grund = c_grund
   where id = 1;
  -- à l'identique ? les valeurs effectives et les lignes de niveau d'aujourd'hui = celles de la version d'avant la pause
  v_gleich := t.version is not null and public.netz_motor_werte() = t.werte and public.netz_steuerung_stufen_jetzt() = t.stufen;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, grund, geaendert_von, simulation_bericht)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), p.vorher_version, c_grund, v_wer,
          'Ohne neue Simulation: nur die Obergrenze der Stufen von vor der Pause (Version ' || coalesce(p.vorher_version::text, '?') || ': ' || v_ziel::text || ') zurückgegeben; '
          || case when v_gleich then 'der Stand ist genau der von vor der Pause.' else 'was die Leitung während der Pause sonst geändert hat, bleibt.' end);
  update public.netz_pause_fragt set aktiv = false where id = 1;
  insert into public.netz_pause_fragt_verlauf (art, version, vorher_version, stufe_max_alt, stufe_max_neu, identisch, von)
  values ('fortsetzen', v_neu, p.vorher_version, v_max, v_ziel, v_gleich, v_wer);
  perform set_config('netz.echt_frei', '', true);
  perform set_config('netz.echt_alles', '', true);
  return jsonb_build_object('fortgesetzt', true, 'schon_aktiv', false, 'version', v_neu, 'vorher_version', p.vorher_version,
    'stufe_max', v_ziel, 'identisch', v_gleich);
end;
$$;
revoke all on function public.netz_pause_fragt_fortsetzen() from public, anon, service_role;
grant execute on function public.netz_pause_fragt_fortsetzen() to authenticated;
