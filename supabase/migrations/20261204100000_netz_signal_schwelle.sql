-- =============================================================================
-- 20261204100000 · ZWILLING — DIE SCHWELLE EINES SIGNALS (M10, 04.12, lot S ; clé zwilling:signal_schwelle_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Plage 20261204100000–20261204100090 demandée à M3.
-- Prérequis : 20261202000400 (netz_motor_aktion_anlegen en vigueur, netz_perf_jetzt), 20261128900300 (tagesbericht_netz_vorschlaege),
-- 20261125270000 (tagesbericht_ablauf_konto).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : zwilling:signal_schwelle_1204.
--   AUS = les quatre RPC ci-dessous répondent 55000 AVANT toute autre lecture ; le moteur fait exactement ce qu'il faisait hier
--   (la seule fonction redéfinie, netz_motor_aktion_anlegen, garde le corps de 20261202000400 à l'octet, plus UN bloc qui ne
--   s'ouvre que sous la clé AN — banc : md5 du prosrc sans ce bloc = celui d'hier, et passage du moteur au volume identique).
--
-- LA SCHWELLE (définition) : la « Wartezeit » d'un TYPE de signal, en heures (0–168 ; 0 = aucune). Le réseau ne démarre un Ablauf
--   AUTOMATIQUEMENT (niveau ≥ 2 : moteur ⓔ ; niveau 3 : netz_vorschlaege_folgen ⓓ) depuis la proposition d'un signal qu'une fois
--   la proposition âgée d'au moins N heures — le signal étant toujours là (sinon le moteur ⓓ ferme la proposition, signal_weg,
--   comme aujourd'hui : un faux départ évité). Tant que l'âge manque, la porte rend null : le moteur réessaie au passage suivant,
--   netz_vorschlaege_folgen note « bleibt » (rotation existante). Ni le Ja de la Leitung, ni un geste de niveau 1, ni une
--   fermeture, ni un rappel ne sont touchés. UNE SCHWELLE NE MONTE JAMAIS UN NIVEAU : elle ne fait que retenir un départ ;
--   paie et argent restent ≤ 1 (aucune ligne de netz_motor_stufen n'est lue ni écrite ici).
--   Types admis : glocke:* et ereignis:* (des faits qui peuvent disparaître vite). Refusés (22023) : kalender (périodique, ne
--   disparaît pas seul), schritt / ende / kette (suites d'une étape faite), frist, regel.
--
-- CE QUE CE FICHIER POSE :
--  ① netz_signal_schwellen (signal pk, stunden 0–168, version, geaendert_am) — l'état en vigueur ; une ligne à 0 vaut « aucune ».
--  ② netz_signal_schwelle_versionen — UNE LIGNE PAR CHANGEMENT (Übernehmen ou Zurücksetzen) : signal, avant, après, qui (uuid),
--     quand, POURQUOI (3–300), d'où (lernen | entlastung | hand), le RÉSUMÉ CHIFFRÉ du rejeu fait dans le navigateur. Jamais
--     modifiée, jamais effacée : revenir en arrière AJOUTE une version.
--     Pourquoi pas netz_reglage_versionen (lot R) : sa colonne feld est fermée (frist | traeger), ablauf_id et nr y sont NOT NULL,
--     et ses fonctions zurueck / versionen lisent un pas d'Ablauf — la réutiliser exigerait de redéfinir le lot R (en revue).
--     Les deux tables : RLS activée, aucune policy, tout révoqué (service_role : select, insert[, update pour ①]) ; classe « system ».
--  ③ « Übernehmen » : netz_signal_schwelle_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)
--     · Leitung seule (tagesbericht_ablauf_konto() = 'leitung', sinon 42501) — jugé ICI ;
--     · PAS D'APPLICATION SANS SIMULATION : même garde que netz_reglage_anwenden (objet ≤ 4 000 signes, art = signal_schwelle,
--       von et stichtag en dates), sinon 55000 ;
--     · p_entwurf = { art: signal_schwelle, signal, wert, quelle? } (forme FERMÉE) ; wert = heures 0–168 ; inchangé : 22023 ;
--     · p_stand = la version en vigueur du signal lue avant le rejeu (0 : jamais réglé) ; changé depuis : PT409.
--  ④ « Zurücksetzen » : netz_signal_schwelle_zurueck(p_version, p_grund) — rétablit l'AVANT de cette version si elle est encore
--     celle qui vaut pour ce signal (sinon PT409) ; une version NEUVE (art zurueck) ; pas de simulation (état déjà vécu).
--  ⑤ netz_signal_schwellen_lesen() → { schwellen [{ signal, stunden, version }], liste (50 dernières versions, « von_ich »,
--     « gilt »), max_stunden }.
--  ⑥ netz_motor_aktion_anlegen : le corps EN VIGUEUR (20261202000400) + le bloc « M10 (04.12) lot S » (clé AN seulement).
--  ⑦ M10 (04.12) lot S-2 — LE JUMEAU CONNAÎT LA SCHWELLE : netz_zwilling_verlauf = le corps EN VIGUEUR (20261202000310) + la clé
--     `schwellen` { signal: heures } (lignes > 0 ; signal pseudonymisé par la même règle et le MÊME sel que vorschlaege.quelle,
--     le p_signal de la porte ⑥), ajoutée SEULEMENT sous la clé AN ; AUS : la réponse d'hier à l'octet (le sel, tiré une fois
--     comme hier, est seulement nommé). `stand` (empreinte de roh) inchangé. Rien n'est écrit ; droits inchangés.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; aucun niveau touché.
-- 0 DELETE. Inverse : supabase/rollback/20261204100000_netz_signal_schwelle_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/zwilling-signal-schwelle-1204.md · Banc : src/modules/tagesbericht/__tests__/netz-signal-schwelle-1204-pglite.test.js
-- =============================================================================

create table if not exists public.netz_signal_schwellen (
  signal        text primary key check (signal ~ '^(glocke|ereignis):[A-Za-z0-9_:#./-]{1,120}$'),
  stunden       int not null check (stunden between 0 and 168),
  version       int not null check (version >= 1),
  geaendert_am  timestamptz not null default now()
);
alter table public.netz_signal_schwellen enable row level security;
revoke all on public.netz_signal_schwellen from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_signal_schwellen to service_role;

create table if not exists public.netz_signal_schwelle_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  signal         text not null check (signal ~ '^(glocke|ereignis):[A-Za-z0-9_:#./-]{1,120}$'),
  alt            int not null check (alt between 0 and 168),
  neu            int not null check (neu between 0 and 168),
  zurueck_auf    int,
  quelle         text not null default 'hand' check (quelle in ('lernen', 'entlastung', 'hand')),
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
create index if not exists netz_signal_schwelle_versionen_signal on public.netz_signal_schwelle_versionen (signal, version desc);
alter table public.netz_signal_schwelle_versionen enable row level security;
revoke all on public.netz_signal_schwelle_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_signal_schwelle_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_signal_schwellen', 'system', 'Zwilling (04.12, Los S) : geltende Wartezeit je Signaltyp (Stunden), nur über Übernehmen / Zurücksetzen.', null, 0),
      ('netz_signal_schwelle_versionen', 'system', 'Zwilling (04.12, Los S) : Versionen der Signal-Schwellen (wer, wann, warum, Simulation), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la clé, la garde --------------------------------------------------------------------
create or replace function public.netz_signal_schwelle_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'zwilling:signal_schwelle_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_signal_schwelle_an() from public, anon, authenticated;
grant execute on function public.netz_signal_schwelle_an() to service_role;

create or replace function public.netz_signal_schwelle_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_signal_schwelle_an() then
    raise exception 'Schwellen für Signale sind ausgeschaltet (zwilling:signal_schwelle_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — Schwellen ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_signal_schwelle_leitung() from public, anon, authenticated;
grant execute on function public.netz_signal_schwelle_leitung() to service_role;

-- la Wartezeit en vigueur d'un type de signal (0 : aucune) — lue par la porte du moteur, sous la clé AN seulement
create or replace function public.netz_signal_schwelle_von(p_signal text)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select s.stunden from public.netz_signal_schwellen s where s.signal = p_signal), 0);
$$;
revoke all on function public.netz_signal_schwelle_von(text) from public, anon, authenticated;
grant execute on function public.netz_signal_schwelle_von(text) to service_role;

-- ③ Übernehmen ------------------------------------------------------------------------------
create or replace function public.netz_signal_schwelle_anwenden(p_entwurf jsonb, p_grund text, p_stand int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_schwelle_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text;
  v_signal text;
  v_quelle text;
  v_neu int;
  v_alt int;
  v_stand int;
  v_version int;
  k text;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  if p_entwurf is null or jsonb_typeof(p_entwurf) <> 'object' then
    raise exception 'Entwurf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_entwurf) loop
    if k not in ('art', 'signal', 'wert', 'quelle') then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  if p_entwurf ->> 'art' is distinct from 'signal_schwelle' then
    raise exception 'Entwurf ungültig: nur die Schwelle eines Signals' using errcode = '22023';
  end if;
  v_quelle := coalesce(p_entwurf ->> 'quelle', 'hand');
  if v_quelle not in ('lernen', 'entlastung', 'hand') then
    raise exception 'Entwurf ungültig: Quelle' using errcode = '22023';
  end if;
  -- PAS D'APPLICATION SANS SIMULATION : le résumé du rejeu, du même changement (même garde que netz_reglage_anwenden)
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from 'signal_schwelle'
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  v_signal := p_entwurf ->> 'signal';
  if jsonb_typeof(p_entwurf -> 'signal') is distinct from 'string' or v_signal !~ '^(glocke|ereignis):[A-Za-z0-9_:#./-]{1,120}$'
     or v_signal ~ 'pt_[0-9a-f]{12}|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-' then
    raise exception 'Entwurf ungültig: nur Glocken und Ereignisse haben eine Schwelle (Kalender, Schritte, Ketten, Fristen, Regeln nicht)' using errcode = '22023';
  end if;
  if jsonb_typeof(p_entwurf -> 'wert') is distinct from 'number' or (p_entwurf ->> 'wert')::numeric <> trunc((p_entwurf ->> 'wert')::numeric)
     or (p_entwurf ->> 'wert')::numeric not between 0 and 168 then
    raise exception 'Entwurf ungültig: Wartezeit in Stunden (0–168)' using errcode = '22023';
  end if;
  v_neu := (p_entwurf ->> 'wert')::numeric::int;
  perform pg_advisory_xact_lock(hashtext('netz_signal_schwelle_versionen'));
  select s.stunden, s.version into v_alt, v_stand from public.netz_signal_schwellen s where s.signal = v_signal for update;
  v_alt := coalesce(v_alt, 0);
  v_stand := coalesce(v_stand, 0);
  if p_stand is distinct from v_stand then
    raise exception 'Die Schwelle wurde inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
  end if;
  if v_neu = v_alt then
    raise exception 'Keine Änderung: das ist schon die geltende Schwelle' using errcode = '22023';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_signal_schwelle_versionen;
  insert into public.netz_signal_schwelle_versionen (version, art, signal, alt, neu, quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', v_signal, v_alt, v_neu, v_quelle, p_ergebnis, v_grund, v_wer);
  insert into public.netz_signal_schwellen (signal, stunden, version, geaendert_am) values (v_signal, v_neu, v_version, now())
  on conflict (signal) do update set stunden = excluded.stunden, version = excluded.version, geaendert_am = excluded.geaendert_am;
  return jsonb_build_object('version', v_version, 'signal', v_signal, 'stunden', v_neu);
end;
$$;
revoke all on function public.netz_signal_schwelle_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_signal_schwelle_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- ④ Zurücksetzen ----------------------------------------------------------------------------
create or replace function public.netz_signal_schwelle_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_schwelle_leitung();
  v_grund text;
  v public.netz_signal_schwelle_versionen;
  v_jetzt public.netz_signal_schwellen;
  v_version int;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  select * into v from public.netz_signal_schwelle_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_signal_schwelle_versionen'));
  select * into v_jetzt from public.netz_signal_schwellen s where s.signal = v.signal for update;
  if not found or v_jetzt.version <> v.version or v_jetzt.stunden <> v.neu then
    raise exception 'Die Schwelle wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_signal_schwelle_versionen;
  insert into public.netz_signal_schwelle_versionen (version, art, signal, alt, neu, zurueck_auf, quelle, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.signal, v_jetzt.stunden, v.alt, v.version, 'hand', null, v_grund, v_wer);
  update public.netz_signal_schwellen s set stunden = v.alt, version = v_version, geaendert_am = now() where s.signal = v.signal;
  return jsonb_build_object('version', v_version, 'signal', v.signal, 'stunden', v.alt);
end;
$$;
revoke all on function public.netz_signal_schwelle_zurueck(int, text) from public, anon;
grant execute on function public.netz_signal_schwelle_zurueck(int, text) to authenticated, service_role;

-- ⑤ lire : l'état en vigueur et l'historique ---------------------------------------------------
create or replace function public.netz_signal_schwellen_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_schwelle_leitung();
begin
  return jsonb_build_object(
    'max_stunden', 168,
    'schwellen', coalesce((select jsonb_agg(jsonb_build_object('signal', s.signal, 'stunden', s.stunden, 'version', s.version) order by s.signal)
                 from public.netz_signal_schwellen s), '[]'::jsonb),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'signal', x.signal, 'alt', x.alt, 'neu', x.neu,
                         'zurueck_auf', x.zurueck_auf, 'quelle', x.quelle, 'ergebnis', x.ergebnis, 'grund', x.grund,
                         'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         'gilt', s.version is not distinct from x.version)
                         order by x.version desc)
                 from (select * from public.netz_signal_schwelle_versionen order by version desc limit 50) x
                 left join public.netz_signal_schwellen s on s.signal = x.signal), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_signal_schwellen_lesen() from public, anon;
grant execute on function public.netz_signal_schwellen_lesen() to authenticated, service_role;

-- ⑥ la porte du moteur : corps de 20261202000400 À L'OCTET + le bloc « M10 (04.12) lot S » (clé AN seulement) ----------------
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
  v_sw int;   -- M10 (04.12) lot S (hier : —)
begin
  if v_stufe = 0 then return null; end if;
  if p_aktion = 'starten' and p_vorschlag is not null and p_signal is not null and v_stufe >= 2 then   -- M10 (04.12) lot S : la Schwelle d'un signal, clé AN seulement (hier : —)
    if public.netz_signal_schwelle_an() then
      v_sw := public.netz_signal_schwelle_von(p_signal);
      if v_sw > 0 and exists (select 1 from public.tagesbericht_netz_vorschlaege x where x.id = p_vorschlag
                               and x.erstellt_am > public.netz_perf_jetzt() - make_interval(hours => v_sw)) then
        return null;   -- trop jeune : le moteur réessaie au passage suivant ; netz_vorschlaege_folgen note « bleibt »
      end if;
    end if;
  end if;   -- M10 (04.12) lot S (fin)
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

-- ⑦ M10 (04.12) lot S-2 : le verlauf du jumeau porte les Schwellen en vigueur, clé AN seulement — corps de 20261202000310 À L'OCTET
--    + les lignes marquées « lot S-2 » (banc : src/lib/zwilling/__tests__/zwilling-signal-schwelle-1204-gleich-pglite.test.js) ----
create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_roh jsonb;   -- M9 (02.12) netz-perf
  v_salz text;   -- M10 (04.12) lot S-2 (hier : —)
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  -- M9 (01.12) netz-steuerung-4 (1)/(2) : pseudonymes (un sel par lecture) et empreinte de l'état d'entrée (hier : le corps de lecture ici, uuid tels quels, sans empreinte)
  -- M9 (02.12) netz-perf : roh lu UNE fois (sans sel) ; la réponse pseudonymisée en est tirée par netz_perf_salzen (les mêmes champs, le même
  -- jeton) ; l'empreinte est celle du même document (hier : roh(p_tage, sel) || { stand: md5(roh(p_tage, null)) } — deux lectures)
  v_roh := public.netz_zwilling_verlauf_roh(p_tage, null);
  v_salz := gen_random_uuid()::text;   -- M10 (04.12) lot S-2 : le sel, tiré UNE fois comme hier, nommé pour les clés de schwellen (hier : en ligne)
  return public.netz_perf_salzen(v_roh, v_salz) || jsonb_build_object('stand', md5(v_roh::text))
    || case when public.netz_signal_schwelle_an() then jsonb_build_object('schwellen', coalesce((select jsonb_object_agg(   -- M10 (04.12) lot S-2 : clé AN seulement (hier : —)
         case when s.signal ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(s.signal, v_salz) else s.signal end, s.stunden)   -- la règle de vorschlaege.quelle (netz_perf_salzen)
         from public.netz_signal_schwellen s where s.stunden > 0), '{}'::jsonb)) else '{}'::jsonb end;   -- M10 (04.12) lot S-2 (fin)
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;
