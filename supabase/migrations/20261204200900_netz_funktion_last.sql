-- =============================================================================
-- 20261204200900 · ZWILLING — DIE HÖCHSTLAST EINER FUNKTION (M10-A8, 04.12, lot T7 ; clé zwilling:funktion_regler_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Plage 20261204200900–20261204200990 (brief, ligne A8).
-- Prérequis : 20261124210000 (tagesbericht_funktionen), 20261125270000 (tagesbericht_ablauf_konto).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : zwilling:funktion_regler_1204.
--   AUS = les trois RPC ci-dessous répondent 55000 AVANT toute autre lecture. AUCUNE fonction existante n'est redéfinie :
--   le moteur, le Leitstand, le verlauf et la règle D1 (tagesbericht_traeger_am) restent ceux d'hier, à l'octet.
--
-- LA HÖCHSTLAST (définition) : pour UNE fonction, le nombre d'étapes qui peuvent COMMENCER par jour ouvré (1–50 ; 0 = aucune
--   limite). C'est le réglage « charge maximale par jour » de la ligne « Fonction » de la Steuerung (concept §A / §8).
--   CE QUE LA VALEUR FAIT AUJOURD'HUI : le jumeau la lit (carte « Funktion einstellen » : file d'attente des simulations, et
--   l'indicateur « offen heute / Höchstlast »). ELLE NE FREINE PAS LE MOTEUR : aucune fonction du moteur ne la lit (les corps
--   du moteur appartiennent à d'autres lots) ; netz_funktion_last_wert(p_funktion) est prête pour qui voudra la lire, sous sa clé.
--   Titulaire et remplaçants ne sont PAS écrits ici : ils se saisissent dans Stamm › Zuordnungen (écran existant, versionné là).
--
-- CE QUE CE FICHIER POSE :
--  ① netz_funktion_last (funktion_id pk, max_pro_tag 0–50, version, geaendert_am) — l'état en vigueur ; 0 vaut « aucune limite ».
--  ② netz_funktion_last_versionen — UNE LIGNE PAR CHANGEMENT (Übernehmen ou Zurücksetzen) : fonction, avant, après, qui (uuid,
--     jamais rendu), quand, POURQUOI (3–300), le RÉSUMÉ CHIFFRÉ de la simulation faite dans le navigateur. Jamais modifiée,
--     jamais effacée : revenir en arrière AJOUTE une version.
--     Les deux tables : RLS activée, aucune policy, tout révoqué (service_role : select, insert[, update pour ①]) ; classe « system ».
--  ③ « Übernehmen » : netz_funktion_last_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis)
--     · Leitung seule (tagesbericht_ablauf_konto() = 'leitung', sinon 42501) — jugé ICI ; clé AUS : 55000 d'abord ;
--     · PAS D'APPLICATION SANS SIMULATION : p_ergebnis = objet ≤ 4 000 signes, art = funktion_last, von et stichtag en dates,
--       ET la simulation est celle DU MÊME brouillon (même fonction, même valeur) ; sinon 55000 ;
--     · p_entwurf = { art: funktion_last, funktion, wert } (forme FERMÉE) ; wert = entier 0–50 ; la fonction existe et n'est
--       pas archivée (22023) ; inchangé : 22023 ;
--     · p_stand = la version en vigueur de la fonction lue avant la simulation (0 : jamais réglée) ; changée depuis : PT409.
--  ④ « Zurücksetzen » : netz_funktion_last_zurueck(p_version, p_grund) — rétablit l'AVANT de cette version si elle est encore
--     celle qui vaut pour cette fonction (sinon PT409) ; une version NEUVE (art zurueck) ; pas de simulation (état déjà vécu).
--  ⑤ netz_funktion_last_lesen() → { max_wert, last [{ funktion, wert, version }], liste (50 dernières versions, « von_ich », « gilt ») }.
--  ⑥ netz_funktion_last_wert(p_funktion) → int (0 : aucune limite, ou clé AUS) — service_role seul ; lue par personne aujourd'hui.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; aucun niveau touché.
-- PERSONNES : aucune affectation, aucun nom, aucune absence n'est lue ni écrite ; geaendert_von (uuid) n'est jamais rendu.
-- 0 DELETE. Inverse : supabase/rollback/20261204200900_netz_funktion_last_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/zwilling-funktion-regler-1204.md · Banc : src/modules/tagesbericht/__tests__/netz-funktion-last-1204-pglite.test.js
-- =============================================================================

create table if not exists public.netz_funktion_last (
  funktion_id   text primary key check (funktion_id ~ '^[a-z0-9_]{2,40}$'),
  max_pro_tag   int not null check (max_pro_tag between 0 and 50),
  version       int not null check (version >= 1),
  geaendert_am  timestamptz not null default now()
);
alter table public.netz_funktion_last enable row level security;
revoke all on public.netz_funktion_last from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_funktion_last to service_role;

create table if not exists public.netz_funktion_last_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  funktion_id    text not null check (funktion_id ~ '^[a-z0-9_]{2,40}$'),
  alt            int not null check (alt between 0 and 50),
  neu            int not null check (neu between 0 and 50),
  zurueck_auf    int,
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
create index if not exists netz_funktion_last_versionen_funktion on public.netz_funktion_last_versionen (funktion_id, version desc);
alter table public.netz_funktion_last_versionen enable row level security;
revoke all on public.netz_funktion_last_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_funktion_last_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_funktion_last', 'system', 'Zwilling (04.12, Los T7) : geltende Höchstlast je Funktion (Schritt-Starts pro Werktag), nur über Übernehmen / Zurücksetzen.', null, 0),
      ('netz_funktion_last_versionen', 'system', 'Zwilling (04.12, Los T7) : Versionen der Höchstlast je Funktion (wer, wann, warum, Simulation), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la clé, la garde --------------------------------------------------------------------
create or replace function public.netz_funktion_last_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'zwilling:funktion_regler_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_funktion_last_an() from public, anon, authenticated;
grant execute on function public.netz_funktion_last_an() to service_role;

create or replace function public.netz_funktion_last_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_funktion_last_an() then
    raise exception 'Die Höchstlast einer Funktion ist ausgeschaltet (zwilling:funktion_regler_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — die Höchstlast ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_funktion_last_leitung() from public, anon, authenticated;
grant execute on function public.netz_funktion_last_leitung() to service_role;

-- ⑥ la Höchstlast en vigueur d'une fonction (0 : aucune limite ; clé AUS : 0) — pour un lecteur futur, service_role seul
create or replace function public.netz_funktion_last_wert(p_funktion text)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.netz_funktion_last_an()
    then coalesce((select l.max_pro_tag from public.netz_funktion_last l where l.funktion_id = p_funktion), 0) else 0 end;
$$;
revoke all on function public.netz_funktion_last_wert(text) from public, anon, authenticated;
grant execute on function public.netz_funktion_last_wert(text) to service_role;

-- ③ Übernehmen ------------------------------------------------------------------------------
create or replace function public.netz_funktion_last_anwenden(p_entwurf jsonb, p_grund text, p_stand int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_funktion_last_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text;
  v_funktion text;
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
    if k not in ('art', 'funktion', 'wert') then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  if p_entwurf ->> 'art' is distinct from 'funktion_last' then
    raise exception 'Entwurf ungültig: nur die Höchstlast einer Funktion' using errcode = '22023';
  end if;
  v_funktion := p_entwurf ->> 'funktion';
  if jsonb_typeof(p_entwurf -> 'funktion') is distinct from 'string' or v_funktion !~ '^[a-z0-9_]{2,40}$' then
    raise exception 'Entwurf ungültig: Funktion' using errcode = '22023';
  end if;
  if jsonb_typeof(p_entwurf -> 'wert') is distinct from 'number' or (p_entwurf ->> 'wert')::numeric <> trunc((p_entwurf ->> 'wert')::numeric)
     or (p_entwurf ->> 'wert')::numeric not between 0 and 50 then
    raise exception 'Entwurf ungültig: Höchstlast als ganze Zahl (0–50, 0 = keine Grenze)' using errcode = '22023';
  end if;
  v_neu := (p_entwurf ->> 'wert')::numeric::int;
  -- PAS D'APPLICATION SANS SIMULATION : le résumé de la simulation, DU MÊME brouillon (même fonction, même valeur)
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from 'funktion_last'
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$'
     or p_ergebnis ->> 'funktion' is distinct from v_funktion
     or jsonb_typeof(p_ergebnis -> 'wert') is distinct from 'number' or (p_ergebnis ->> 'wert')::numeric <> v_neu then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  if not exists (select 1 from public.tagesbericht_funktionen f where f.id = v_funktion and f.archiviert_am is null) then
    raise exception 'Entwurf ungültig: Funktion unbekannt oder archiviert' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_funktion_last_versionen'));
  select l.max_pro_tag, l.version into v_alt, v_stand from public.netz_funktion_last l where l.funktion_id = v_funktion for update;
  v_alt := coalesce(v_alt, 0);
  v_stand := coalesce(v_stand, 0);
  if p_stand is distinct from v_stand then
    raise exception 'Die Höchstlast wurde inzwischen geändert — bitte erneut durchspielen' using errcode = 'PT409';
  end if;
  if v_neu = v_alt then
    raise exception 'Keine Änderung: das ist schon die geltende Höchstlast' using errcode = '22023';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_funktion_last_versionen;
  insert into public.netz_funktion_last_versionen (version, art, funktion_id, alt, neu, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', v_funktion, v_alt, v_neu, p_ergebnis, v_grund, v_wer);
  insert into public.netz_funktion_last (funktion_id, max_pro_tag, version, geaendert_am) values (v_funktion, v_neu, v_version, now())
  on conflict (funktion_id) do update set max_pro_tag = excluded.max_pro_tag, version = excluded.version, geaendert_am = excluded.geaendert_am;
  return jsonb_build_object('version', v_version, 'funktion', v_funktion, 'wert', v_neu);
end;
$$;
revoke all on function public.netz_funktion_last_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_funktion_last_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- ④ Zurücksetzen ----------------------------------------------------------------------------
create or replace function public.netz_funktion_last_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_funktion_last_leitung();
  v_grund text;
  v public.netz_funktion_last_versionen;
  v_jetzt public.netz_funktion_last;
  v_version int;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  select * into v from public.netz_funktion_last_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_funktion_last_versionen'));
  select * into v_jetzt from public.netz_funktion_last l where l.funktion_id = v.funktion_id for update;
  if not found or v_jetzt.version <> v.version or v_jetzt.max_pro_tag <> v.neu then
    raise exception 'Die Höchstlast wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_funktion_last_versionen;
  insert into public.netz_funktion_last_versionen (version, art, funktion_id, alt, neu, zurueck_auf, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.funktion_id, v_jetzt.max_pro_tag, v.alt, v.version, null, v_grund, v_wer);
  update public.netz_funktion_last l set max_pro_tag = v.alt, version = v_version, geaendert_am = now() where l.funktion_id = v.funktion_id;
  return jsonb_build_object('version', v_version, 'funktion', v.funktion_id, 'wert', v.alt);
end;
$$;
revoke all on function public.netz_funktion_last_zurueck(int, text) from public, anon;
grant execute on function public.netz_funktion_last_zurueck(int, text) to authenticated, service_role;

-- ⑤ lire : l'état en vigueur et l'historique ---------------------------------------------------
create or replace function public.netz_funktion_last_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_funktion_last_leitung();
begin
  return jsonb_build_object(
    'max_wert', 50,
    'last', coalesce((select jsonb_agg(jsonb_build_object('funktion', l.funktion_id, 'wert', l.max_pro_tag, 'version', l.version) order by l.funktion_id)
              from public.netz_funktion_last l), '[]'::jsonb),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'funktion', x.funktion_id, 'alt', x.alt, 'neu', x.neu,
                         'zurueck_auf', x.zurueck_auf, 'ergebnis', x.ergebnis, 'grund', x.grund,
                         'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         'gilt', l.version is not distinct from x.version)
                         order by x.version desc)
               from (select * from public.netz_funktion_last_versionen order by version desc limit 50) x
               left join public.netz_funktion_last l on l.funktion_id = x.funktion_id), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_funktion_last_lesen() from public, anon;
grant execute on function public.netz_funktion_last_lesen() to authenticated, service_role;
