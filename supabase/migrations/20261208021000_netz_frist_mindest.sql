-- =============================================================================
-- 20261208021000 · NETZ — « FRIST MINIMALE DE TRANSITION » (M3-DF, 08.12.2026 ; clé netz:frist_mindest_1208).
-- BROUILLON M3-DF — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture. Prérequis : 20261201001000 (la table des
-- Vorgänge), 20261130198200 (corps d'hier de aufgabe_eskalation_soll), 20261130132000 (corps d'hier de notify_auto_taeglich_soll).
--
-- LA DEMANDE (propriétaire, 08.12) : « la Verteilung doit laisser une Frist élevée, tout le monde ne travaille pas encore à 100 %
-- dans l'app ». Les Fristen des étapes (souvent 1 à 2 jours ouvrés) déclenchent Mahnungen / Vertretung / Leitung / GF et
-- « Aufgabe eskaliert » sur des personnes qui ne sont pas encore dans l'app.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:frist_mindest_1208. N jours : app_config « netz_frist_mindest » → { "tage": N }
-- (1…60 ; absent ou illisible : 14, décision M3 du 08.12) — ajustable sans code. Fiche docs/schalter/netz-frist-mindest-1208.md.
-- FRIST EFFECTIVE = max(Frist de l'étape, jour de Berlin de l'ouverture + N jours), SAUF les étapes à Frist LÉGALE (liste
-- fermée netz_frist_ausnahme ci-dessous, + app_config netz_frist_mindest.ausnahmen_zusatz : ["ablauf#nr", …]) : jamais allongées.
-- Les étapes Lohn et Geld reçoivent la Frist effective comme les autres ; leur NIVEAU (netz_motor_stufe) et leur GARDE
-- (netz_motor_schutz, classes, garde Lohn) ne changent pas — aucun de ces corps n'est touché. Aucun calcul de paie, aucune table de paie lue.
--
-- DEUX VOIES, UNE RÈGLE :
--  ① les Vorgänge du moteur (herkunft motor ET dossier) : le moteur (netz_motor_ticken, redéfini aussi par une autre branche en
--     cours) lit `frist` dans la table. Plutôt que de recopier ses 560 lignes (et d'écraser l'autre branche à la pose), la Frist
--     effective est ÉCRITE, journalisée et réversible :
--       · un déclencheur BEFORE INSERT / UPDATE (frist, eroeffnet_am, stand) : clé AN → un Vorgang ouvert ou rouvert reçoit la
--         Frist effective (ligne de journal « neu ») ; clé AUS → la ligne telle quelle (l'app d'hier, à l'octet) ;
--       · les Vorgänge DÉJÀ ouverts : geste explicite netz_frist_mindest_anwenden(p_trocken) (GF ou service_role / pose) —
--         comptage à blanc par défaut ; sinon (clé AN exigée) Frist relevée (journal « bestand ») et les rappels du moteur DÉJÀ
--         programmés sur l'ancienne Frist (erinnern wartet / vorgeschlagen, réels) passent « hinfaellig » (journal « aktion ») :
--         l'échelle (Stufe 1→2→3→4 : Erinnerung, Vertretung, Leitung, GF) repart de la Frist effective ;
--       · retour : netz_frist_mindest_zurueck() (même garde ; 55000 tant que la clé est AN) rend EXACTEMENT les valeurs journalisées
--         (une Frist que quelqu'un a changée depuis n'est pas touchée).
--  ② les tâches d'étape des chaînes (state:koordination.todos, id « kette:funktion_folge:<modell>:…:folge_<n>[:teil_<k>] ») :
--     LECTURE CALCULÉE, rien n'est réécrit : netz_frist_mindest_aufgabe(todo, frist) = la Frist effective (pose = createdAt) ou null
--     (clé AUS, autre tâche, Frist légale, date illisible). Deux corps d'hier + lignes « -- lot FM » sans effet sous AUS :
--       · aufgabe_eskalation_soll (corps de 20261130198200) : « Aufgabe eskaliert » (poseur + GF) ne part pas avant que la Frist
--         effective soit passée (hier : 24 h après la pose) ; le texte dit la Frist effective. Les escalades vivantes devenues non
--         dues sont retirées par aufgabe_eskalation_fuehren comme hier (zurueckgezogen_am, jamais supprimées) ;
--       · notify_auto_taeglich_soll (corps de 20261130132000) : « Aufgabe überfällig / heute fällig » à la Frist effective.
-- Aucune table de paie lue ; 0 DELETE ; aucun corps du moteur touché.
-- Inverse : supabase/rollback/20261208021000_netz_frist_mindest_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé AN).
-- =============================================================================

do $fm$
begin
  if to_regclass('public.netz_motor_vorgaenge') is null or to_regclass('public.netz_motor_aktionen') is null
     or to_regprocedure('public.aufgabe_eskalation_soll(timestamp with time zone)') is null
     or to_regprocedure('public.notify_auto_taeglich_soll(date)') is null
     or to_regprocedure('public.e6_js_berlin_tag(jsonb)') is null then
    raise exception '20261208021000 : 20261201001000, 20261130198200 et 20261130132000 doivent être posées avant' using errcode = 'P0001';
  end if;
end
$fm$;

-- ① l'interrupteur et N ------------------------------------------------------------------------------------------------------
create or replace function public.netz_frist_mindest_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'netz:frist_mindest_1208' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.netz_frist_mindest_an() from public, anon, authenticated;
grant execute on function public.netz_frist_mindest_an() to service_role;

create or replace function public.netz_frist_mindest_tage()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select case when jsonb_typeof(c.value -> 'tage') = 'number' and (c.value ->> 'tage')::numeric between 1 and 60
                               then (c.value ->> 'tage')::numeric::int end
                     from public.app_config c where c.key = 'netz_frist_mindest'), 14);
$$;
revoke all on function public.netz_frist_mindest_tage() from public, anon, authenticated;
grant execute on function public.netz_frist_mindest_tage() to service_role;

-- ② les étapes à Frist LÉGALE : jamais allongées (liste fermée ; app_config netz_frist_mindest.ausnahmen_zusatz l'étend) -------
create or replace function public.netz_frist_ausnahme(p_ablauf text, p_nr int)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_build_object(
      'abwesenheit_ersatz#1', 'EFZG § 5: AU-Bescheinigung (Krankmeldung)',
      'arbeitsunfall#1', 'SGB VII § 193 / DGUV V1: Unfallmeldung sofort',
      'arbeitsunfall#3', 'SGB VII § 193: Unfallanzeige an die BG binnen 3 Tagen',
      'austritt#7', 'SGB IV § 28a / DEÜV: Abmeldung Sozialversicherung',
      'austritt#8', 'GewO § 109, SGB III § 312: Arbeitspapiere bei Austritt',
      'neueinstellung#2', 'SGB IV § 28a: Sofortmeldung / Anmeldung Sozialversicherung',
      'monatsabschluss_lohn#1', 'MiLoG § 17 / ArbZG § 16: Arbeitszeitaufzeichnung binnen 7 Tagen',
      'monatsabschluss_lohn#5', 'MiLoG § 2: Fälligkeit des Lohns',
      'monatsabschluss_lohn#6', 'MiLoG § 2: Fälligkeit des Lohns (Zahlung)',
      'monatsabschluss_lohn#7', 'EStG § 41a: Lohnsteuer-Anmeldung zum 10.',
      'wochenplan_bestaetigung#5', 'ArbZG § 16 / MiLoG § 17: tägliche Schicht- und Arbeitszeitverfolgung',
      'steuer_finanzamt#1', 'AO § 355: Einspruchsfrist ein Monat',
      'steuer_finanzamt#4', 'AO § 355: Einspruchsfrist ein Monat',
      'ust_bwa#2', 'UStG § 18: Umsatzsteuer-Voranmeldung zum 10.',
      'ust_bwa#4', 'UStG § 18: Umsatzsteuer-Voranmeldung zum 10.',
      'jahresabschluss#5', 'HGB § 264 / AO § 149: Abgabefristen Jahresabschluss',
      'jahresabschluss#6', 'AO § 149: Abgabefristen Jahreserklärungen',
      'strafzettel#4', 'OWiG § 55: Anhörungsbogen',
      'fahrzeug_schaden#3', 'VVG § 30 / AKB: Schadenmeldung an die Versicherung',
      'fahrzeug#3', 'StVZO § 29: Hauptuntersuchung (TÜV) fällig',
      'ausschreibung_angebot#6', 'VgV / VOB/A: Angebotsabgabefrist (extern, fest)',
      'unterkunft_auszug#3', 'BGB §§ 573c, 580a: Kündigungsfrist des Mietvertrags'
    ) ->> (coalesce(p_ablauf, '') || '#' || coalesce(p_nr::text, '')),
    (select 'Zusatz (app_config netz_frist_mindest)' from public.app_config c
      where c.key = 'netz_frist_mindest' and jsonb_typeof(c.value -> 'ausnahmen_zusatz') = 'array'
        and (c.value -> 'ausnahmen_zusatz') ? (coalesce(p_ablauf, '') || '#' || coalesce(p_nr::text, ''))));
$$;
revoke all on function public.netz_frist_ausnahme(text, int) from public, anon, authenticated;
grant execute on function public.netz_frist_ausnahme(text, int) to service_role;

-- ③ la règle, SANS la clé (le comptage à blanc la calcule clé AUS) : max(Frist, ouverture + N) ; Frist légale / null : inchangée
create or replace function public.netz_frist_mindest_rechnen(p_frist date, p_ab date, p_ablauf text, p_nr int)
returns date
language sql
stable
security definer
set search_path = ''
as $$
  select case when p_frist is null or p_ab is null or public.netz_frist_ausnahme(p_ablauf, p_nr) is not null then p_frist
              else greatest(p_frist, p_ab + public.netz_frist_mindest_tage()) end;
$$;
revoke all on function public.netz_frist_mindest_rechnen(date, date, text, int) from public, anon, authenticated;
grant execute on function public.netz_frist_mindest_rechnen(date, date, text, int) to service_role;

-- ④ une tâche d'étape de chaîne : (ablauf, nr, jour de pose) ; null si ce n'en est pas une ou si la pose est illisible
create or replace function public.netz_frist_mindest_aufgabe_roh(p_todo jsonb, p_frist date)
returns date
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id text := coalesce(p_todo ->> 'id', '');
  v_nr int;
  v_roh jsonb := p_todo -> 'createdAt';
  v_ab date;
begin
  if p_frist is null or v_id not like 'kette:funktion\_folge:%' then return null; end if;
  v_nr := substring(v_id from ':folge_([1-8])(:teil_[0-9]+)?$')::int;
  if v_nr is null then return null; end if;
  begin
    if jsonb_typeof(v_roh) = 'number' then v_ab := (to_timestamp((v_roh #>> '{}')::numeric / 1000) at time zone 'Europe/Berlin')::date;
    elsif jsonb_typeof(v_roh) = 'string' and btrim(v_roh #>> '{}') <> '' then v_ab := ((v_roh #>> '{}')::timestamptz at time zone 'Europe/Berlin')::date;
    end if;
  exception when others then v_ab := null;
  end;
  if v_ab is null then return null; end if;
  if public.netz_frist_ausnahme(split_part(v_id, ':', 3), v_nr) is not null then return null; end if;
  return public.netz_frist_mindest_rechnen(p_frist, v_ab, split_part(v_id, ':', 3), v_nr);
end;
$$;
revoke all on function public.netz_frist_mindest_aufgabe_roh(jsonb, date) from public, anon, authenticated;
grant execute on function public.netz_frist_mindest_aufgabe_roh(jsonb, date) to service_role;

-- la lecture calculée des tâches : clé AUS → null (l'appelant garde sa Frist d'hier)
create or replace function public.netz_frist_mindest_aufgabe(p_todo jsonb, p_frist date)
returns date
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.netz_frist_mindest_an() then public.netz_frist_mindest_aufgabe_roh(p_todo, p_frist) end;
$$;
revoke all on function public.netz_frist_mindest_aufgabe(jsonb, date) from public, anon, authenticated;
grant execute on function public.netz_frist_mindest_aufgabe(jsonb, date) to service_role;

-- ⑤ le journal (jamais effacé par ce lot) ----------------------------------------------------------------------------------------
--   art 'neu' (déclencheur) | 'bestand' (geste) : ziel = Vorgang, vorher / nachher = { frist } ;
--   art 'aktion' : ziel = geste erinnern, vorher = { zustand, faellig_ab, erledigt_am, erledigt_von }, nachher = { erledigt_am }
create table if not exists public.netz_frist_mindest_journal (
  id          uuid primary key default gen_random_uuid(),
  art         text not null check (art in ('neu', 'bestand', 'aktion')),
  ziel_id     uuid not null,
  vorher      jsonb not null,
  nachher     jsonb not null,
  am          timestamptz not null default clock_timestamp(),
  zurueck_am  timestamptz
);
create index if not exists netz_frist_mindest_journal_ziel on public.netz_frist_mindest_journal (ziel_id);
alter table public.netz_frist_mindest_journal enable row level security;
revoke all on public.netz_frist_mindest_journal from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_frist_mindest_journal to service_role;

-- ⑥ le déclencheur : clé AN, un Vorgang ouvert (ou rouvert, ou dont la Frist / l'ouverture change) reçoit la Frist effective -----
create or replace function public.netz_frist_mindest_tg()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_eff date;
begin
  if not public.netz_frist_mindest_an() or new.stand <> 'offen' or new.frist is null then return new; end if;
  if tg_op = 'UPDATE' and new.frist is not distinct from old.frist and new.eroeffnet_am is not distinct from old.eroeffnet_am
     and old.stand = new.stand then
    return new;
  end if;
  v_eff := public.netz_frist_mindest_rechnen(new.frist, (new.eroeffnet_am at time zone 'Europe/Berlin')::date, new.ablauf_id, new.nr);
  if v_eff > new.frist then
    insert into public.netz_frist_mindest_journal (art, ziel_id, vorher, nachher)
    values ('neu', new.id, jsonb_build_object('frist', new.frist), jsonb_build_object('frist', v_eff));
    new.frist := v_eff;
  end if;
  return new;
end;
$$;
revoke all on function public.netz_frist_mindest_tg() from public, anon, authenticated;
drop trigger if exists netz_frist_mindest on public.netz_motor_vorgaenge;
create trigger netz_frist_mindest before insert or update of frist, eroeffnet_am, stand on public.netz_motor_vorgaenge
  for each row execute function public.netz_frist_mindest_tg();

-- ⑦ la garde des gestes : Geschäftsführung (chefin, actif) ou service_role / session directe (pose) -----------------------------
create or replace function public.netz_frist_mindest_gf()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rolle text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
  v_wer uuid := auth.uid();
begin
  if v_rolle = 'service_role' then return 'motor'; end if;
  if v_wer is not null and exists (select 1 from public.profiles p where p.id = v_wer and coalesce(p.aktiv, true)
                                     and (p.drole = 'chefin' or 'chefin' = any (coalesce(p.droles, '{}'::text[])))) then
    return v_wer::text;
  end if;
  if v_wer is null and v_rolle = '' and session_user not in ('authenticator', 'anon', 'authenticated') then return 'motor'; end if;
  raise exception 'Keine Berechtigung — nur die Geschäftsführung' using errcode = '42501';
end;
$$;
revoke all on function public.netz_frist_mindest_gf() from public, anon, authenticated;
grant execute on function public.netz_frist_mindest_gf() to service_role;

-- le profil d'une étape au modèle (comptes) : profil | teile:<p1>+<p2> | ohne
create or replace function public.netz_frist_mindest_profil(p_ablauf text, p_nr int)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select coalesce(case when jsonb_typeof(s -> 'profil') = 'string' then s ->> 'profil' end,
                    case when jsonb_typeof(s -> 'teile') = 'array' then 'teile:' || (select string_agg(coalesce(t ->> 'profil', '?'), '+' order by o)
                                                                                      from jsonb_array_elements(s -> 'teile') with ordinality q(t, o)) end)
      from public.tagesbericht_ablaeufe a,
           jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
     where a.id = p_ablauf and (s ->> 'nr') = p_nr::text
     limit 1), 'ohne');
$$;
revoke all on function public.netz_frist_mindest_profil(text, int) from public, anon, authenticated;
grant execute on function public.netz_frist_mindest_profil(text, int) to service_role;

-- ⑧ les Vorgänge déjà ouverts : comptage à blanc (défaut) ou Frist relevée + rappels programmés tombés, journalisés ------------
create or replace function public.netz_frist_mindest_anwenden(p_trocken boolean default true)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer text := public.netz_frist_mindest_gf();
  v_plan jsonb;
  v_todos jsonb;
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_res jsonb;
  v_n int := 0;
  v_a int := 0;
  v_jetzt timestamptz := now();
begin
  if not coalesce(p_trocken, true) and not public.netz_frist_mindest_an() then
    raise exception 'Anwenden nur mit netz:frist_mindest_1208 = an' using errcode = '55000';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'ablauf', x.ablauf_id, 'nr', x.nr, 'herkunft', x.herkunft, 'frist', x.frist,
           'eff', public.netz_frist_mindest_rechnen(x.frist, (x.eroeffnet_am at time zone 'Europe/Berlin')::date, x.ablauf_id, x.nr),
           'ausnahme', public.netz_frist_ausnahme(x.ablauf_id, x.nr), 'profil', public.netz_frist_mindest_profil(x.ablauf_id, x.nr),
           'erinnern', (select count(*) from public.netz_motor_aktionen a where a.vorgang_id = x.id and a.aktion = 'erinnern'
                          and not a.simuliert and a.zustand in ('wartet', 'vorgeschlagen')))), '[]'::jsonb)
    into v_plan
    from public.netz_motor_vorgaenge x where x.stand = 'offen';
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_todos
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; end if;
  with t as (
    select e, case when btrim(left(coalesce(e ->> 'deadline', ''), 10)) ~ '^\d{4}-\d{2}-\d{2}$' then btrim(left(e ->> 'deadline', 10))::date end d
      from jsonb_array_elements(v_todos) e
     where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') like 'kette:funktion\_folge:%'
       and coalesce(e ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen')
  ), u as (select e, d, public.netz_frist_mindest_aufgabe_roh(e, d) eff from t)
  select jsonb_build_object('offen', count(*), 'mit_frist', count(*) filter (where d is not null),
           'aendern', count(*) filter (where eff > d), 'ausnahme_legal', count(*) filter (where d is not null and eff is null and (e ->> 'createdAt') is not null),
           'heute_ueberfaellig_vorher', count(*) filter (where d < v_heute), 'heute_ueberfaellig_nachher', count(*) filter (where coalesce(eff, d) < v_heute),
           'nach_profil', coalesce((select jsonb_object_agg(k, n) from (select coalesce(nullif(u2.e ->> 'besitzerRolle', ''), 'person') k, count(*) n from u u2 where u2.eff > u2.d group by 1) q), '{}'::jsonb))
    into v_res from u;
  v_res := jsonb_build_object(
    'trocken', coalesce(p_trocken, true), 'tage', public.netz_frist_mindest_tage(), 'heute', v_heute,
    'vorgaenge', jsonb_build_object(
      'offen', (select count(*) from jsonb_array_elements(v_plan)),
      'aendern', (select count(*) from jsonb_array_elements(v_plan) e where (e ->> 'eff')::date > (e ->> 'frist')::date),
      'ausnahme_legal', coalesce((select jsonb_object_agg(k, n) from (select (e ->> 'ablauf') || '#' || (e ->> 'nr') k, count(*) n
                                   from jsonb_array_elements(v_plan) e where e ->> 'ausnahme' is not null group by 1) q), '{}'::jsonb),
      'ueberfaellig_vorher', (select count(*) from jsonb_array_elements(v_plan) e where (e ->> 'frist')::date < v_heute),
      'ueberfaellig_nachher', (select count(*) from jsonb_array_elements(v_plan) e where (e ->> 'eff')::date < v_heute),
      'erinnern_programmiert_fallen', (select coalesce(sum((e ->> 'erinnern')::int), 0) from jsonb_array_elements(v_plan) e where (e ->> 'eff')::date > (e ->> 'frist')::date),
      'nach_profil', coalesce((select jsonb_object_agg(k, jsonb_build_object('offen', n, 'aendern', z))
                                 from (select e ->> 'profil' k, count(*) n, count(*) filter (where (e ->> 'eff')::date > (e ->> 'frist')::date) z
                                         from jsonb_array_elements(v_plan) e group by 1) q), '{}'::jsonb),
      'nach_herkunft', coalesce((select jsonb_object_agg(k, z) from (select e ->> 'herkunft' k, count(*) filter (where (e ->> 'eff')::date > (e ->> 'frist')::date) z
                                         from jsonb_array_elements(v_plan) e group by 1) q), '{}'::jsonb)),
    'aufgaben', v_res);
  if coalesce(p_trocken, true) then return v_res; end if;
  -- les rappels DÉJÀ programmés sur l'ancienne Frist tombent (journal « aktion », réversible)
  with z as (
    select a.id, a.zustand, a.faellig_ab, a.erledigt_am, a.erledigt_von
      from public.netz_motor_aktionen a
      join jsonb_array_elements(v_plan) e on (e ->> 'id')::uuid = a.vorgang_id and (e ->> 'eff')::date > (e ->> 'frist')::date
     where a.aktion = 'erinnern' and not a.simuliert and a.zustand in ('wartet', 'vorgeschlagen')
  ), j as (
    insert into public.netz_frist_mindest_journal (art, ziel_id, vorher, nachher)
    select 'aktion', z.id, jsonb_build_object('zustand', z.zustand, 'faellig_ab', z.faellig_ab, 'erledigt_am', z.erledigt_am, 'erledigt_von', z.erledigt_von),
           jsonb_build_object('erledigt_am', v_jetzt) from z
    returning ziel_id
  )
  update public.netz_motor_aktionen a set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = v_jetzt, erledigt_von = 'motor'
    from j where a.id = j.ziel_id;
  get diagnostics v_a = row_count;
  -- la Frist relevée (journal « bestand ») ; le déclencheur voit la Frist déjà effective et ne journalise rien de plus
  insert into public.netz_frist_mindest_journal (art, ziel_id, vorher, nachher)
  select 'bestand', (e ->> 'id')::uuid, jsonb_build_object('frist', e -> 'frist'), jsonb_build_object('frist', e -> 'eff')
    from jsonb_array_elements(v_plan) e
   where (e ->> 'eff')::date > (e ->> 'frist')::date
     and exists (select 1 from public.netz_motor_vorgaenge x where x.id = (e ->> 'id')::uuid and x.stand = 'offen' and x.frist = (e ->> 'frist')::date);
  update public.netz_motor_vorgaenge x set frist = (e ->> 'eff')::date
    from jsonb_array_elements(v_plan) e
   where x.id = (e ->> 'id')::uuid and (e ->> 'eff')::date > (e ->> 'frist')::date and x.stand = 'offen' and x.frist = (e ->> 'frist')::date;
  get diagnostics v_n = row_count;
  return v_res || jsonb_build_object('geaendert', v_n, 'erinnern_hinfaellig', v_a, 'von', v_wer);
end;
$$;
revoke all on function public.netz_frist_mindest_anwenden(boolean) from public, anon;
grant execute on function public.netz_frist_mindest_anwenden(boolean) to authenticated, service_role;

-- ⑨ le retour : clé AUS exigée ; rend EXACTEMENT les valeurs journalisées (une valeur changée depuis n'est pas touchée) ------------
create or replace function public.netz_frist_mindest_zurueck()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer text := public.netz_frist_mindest_gf();
  j public.netz_frist_mindest_journal;
  v_f int := 0;
  v_a int := 0;
  v_n int;
begin
  if public.netz_frist_mindest_an() then
    raise exception 'Zurück nur mit netz:frist_mindest_1208 aus (sonst hebt der Auslöser die Frist wieder an)' using errcode = '55000';
  end if;
  for j in select * from public.netz_frist_mindest_journal l where l.zurueck_am is null order by l.am desc, l.id desc loop
    if j.art = 'aktion' then
      update public.netz_motor_aktionen a
         set zustand = j.vorher ->> 'zustand', faellig_ab = (j.vorher ->> 'faellig_ab')::timestamptz,
             erledigt_am = (j.vorher ->> 'erledigt_am')::timestamptz, erledigt_von = j.vorher ->> 'erledigt_von'
       where a.id = j.ziel_id and a.zustand = 'hinfaellig' and a.erledigt_am = (j.nachher ->> 'erledigt_am')::timestamptz;
      get diagnostics v_n = row_count; v_a := v_a + v_n;
    else
      update public.netz_motor_vorgaenge x set frist = (j.vorher ->> 'frist')::date
       where x.id = j.ziel_id and x.frist = (j.nachher ->> 'frist')::date;
      get diagnostics v_n = row_count; v_f := v_f + v_n;
    end if;
    update public.netz_frist_mindest_journal l set zurueck_am = now() where l.id = j.id;
  end loop;
  return jsonb_build_object('fristen', v_f, 'erinnern', v_a, 'von', v_wer);
end;
$$;
revoke all on function public.netz_frist_mindest_zurueck() from public, anon;
grant execute on function public.netz_frist_mindest_zurueck() to authenticated, service_role;

-- >>> lot FM : deux corps d'hier À L'OCTET + lignes « -- lot FM » (sans elles : la base, banc)
-- ⑩ « Aufgabe eskaliert » (corps de 20261130198200)
create or replace function public.aufgabe_eskalation_soll(p_jetzt timestamptz default now())
returns table (quelle_id text, an text, titel text, text text)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_todos jsonb; t jsonb; v_id text; v_poseur text; v_g text; v_zv text; v_geboren timestamptz;
  v_roh jsonb; v_frist text; v_wer text; v_r text; v_empf text[];
  v_fm date;   -- lot FM : la Frist minimale de transition d'une tâche de chaîne (null : clé AUS, pas une tâche de chaîne, Frist légale)
  v_tr text;   -- F1 (193000) : le PORTEUR de la tâche, dans l'id de l'escalade
  v_uebergabe timestamptz;   -- vague 4 G1 (196100) : l'instant de la dernière réattribution (uebergabeAm)
  v_ab_uebergabe constant boolean := coalesce((select c.value ->> 'koordination:eskalation_ab_uebergabe_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  -- vague 4 G4 (20261130198200) : l'épisode d'une réattribution entre dans l'id, sous read_from["koordination:eskalation_episode_1130"] = "an"
  v_episode constant boolean := coalesce((select c.value ->> 'koordination:eskalation_episode_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
  c_rollen constant text[] := array['master','chefin','teamleiter','einsatzleiter','statistiker','kraftstoff',
    'fuhrpark','verwaltung','lohn','material','lnb','projektmanager','unterkunft','fahrgemeinschaft','qm'];
begin
  begin
    select pg_catalog.regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_todos
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_todos := null;                                   -- illisible → rien
  end;
  if v_todos is null or pg_catalog.jsonb_typeof(v_todos) <> 'array' then return; end if;
  for t in select e from pg_catalog.jsonb_array_elements(v_todos) e where pg_catalog.jsonb_typeof(e) = 'object' loop
    if coalesce(t ->> 'quelle', '') <> 'zugewiesen' then continue; end if;
    if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen') then continue; end if;   -- rien n'est venu
    -- une organisation (proposée ou acceptée) EST une réponse : la vérité de JS (« if (t.organisationStatus) »)
    if coalesce(t -> 'organisationStatus', 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb) then continue; end if;
    v_id := coalesce(t ->> 'id', '');
    if v_id = '' then continue; end if;
    -- createdAt : un ISO ou un nombre (ms) ; illisible → aucun délai mesurable, pas d'escalade
    v_geboren := null; v_roh := t -> 'createdAt';
    begin
      if pg_catalog.jsonb_typeof(v_roh) = 'number' then v_geboren := pg_catalog.to_timestamp((v_roh #>> '{}')::numeric / 1000);
      elsif pg_catalog.jsonb_typeof(v_roh) = 'string' and btrim(v_roh #>> '{}') <> '' then v_geboren := (v_roh #>> '{}')::timestamptz;
      end if;
    exception when others then v_geboren := null;
    end;
    -- vague 4 G1 (20261130196100), sous read_from["koordination:eskalation_ab_uebergabe_1130"] = "an" : le délai court
    -- depuis la DERNIÈRE réattribution (uebergabeAm, posé par koordination/repository.js todoSpeichern quand le porteur
    -- change), si elle est plus récente que la pose — même lecture que createdAt (ISO ou ms) ; illisible → createdAt.
    -- Même règle que le navigateur (koordination/logic.js aufgabeEskalationAb).
    if v_ab_uebergabe and v_geboren is not null then
      v_uebergabe := null; v_roh := t -> 'uebergabeAm';
      begin
        if pg_catalog.jsonb_typeof(v_roh) = 'number' then v_uebergabe := pg_catalog.to_timestamp((v_roh #>> '{}')::numeric / 1000);
        elsif pg_catalog.jsonb_typeof(v_roh) = 'string' and btrim(v_roh #>> '{}') <> '' then v_uebergabe := (v_roh #>> '{}')::timestamptz;
        end if;
      exception when others then v_uebergabe := null;
      end;
      if v_uebergabe is not null and v_uebergabe > v_geboren then v_geboren := v_uebergabe; end if;
    end if;
    if v_geboren is null or v_geboren > p_jetzt - interval '24 hours' then continue; end if;
    v_fm := public.netz_frist_mindest_aufgabe(t, case when btrim(left(coalesce(t ->> 'deadline', ''), 10)) ~ '^\d{4}-\d{2}-\d{2}$' then btrim(left(t ->> 'deadline', 10))::date end);   -- lot FM : clé AN, tâche d'étape de chaîne : la Frist effective = max(deadline, pose + N jours)
    if v_fm is not null and (p_jetzt at time zone 'Europe/Berlin')::date <= v_fm then continue; end if;   -- lot FM : l'escalade part de la Frist effective (pas avant qu'elle soit passée)
    -- aufgabePoseur (koordination/logic.js)
    v_g := btrim(coalesce(t ->> 'gesetztVon', '')); v_zv := btrim(coalesce(t ->> 'zugewiesenVon', ''));
    v_poseur := coalesce(nullif(case when v_g = any (c_rollen) then v_g else '' end, ''), nullif(v_zv, ''), nullif(v_g, ''), 'teamleiter');
    v_empf := array[v_poseur];
    if not ('chefin' = any (v_empf)) then v_empf := pg_catalog.array_append(v_empf, 'chefin'::text); end if;
    v_frist := case when coalesce(t ->> 'deadline', '') <> '' then ' Frist: ' || (case when btrim(left(t ->> 'deadline', 10)) ~ '^\d{4}-\d{2}-\d{2}$' then split_part(btrim(left(t ->> 'deadline', 10)), '-', 3) || '.' || split_part(btrim(left(t ->> 'deadline', 10)), '-', 2) || '.' || split_part(btrim(left(t ->> 'deadline', 10)), '-', 1) else btrim(left(t ->> 'deadline', 10)) end) || '.' else '' end;   -- train51 (M3) : Frist à l'allemande, comme anzeigeTag de ereignisse.js (AUDIT A3, train50)
    if v_fm is not null then v_frist := ' Frist: ' || to_char(v_fm, 'DD.MM.YYYY') || '.'; end if;   -- lot FM : le texte dit la Frist effective
    v_wer := coalesce(nullif(btrim(coalesce(t ->> 'besitzerRolle', '')), ''), 'die zuständige Abteilung');
    -- F1 (20261130193000) : le porteur (aufgabeEskalationTraeger, ereignisse.js : clean(besitzerRolle) ||
    -- clean(besitzerId)) entre dans l'id : une tâche RÉATTRIBUÉE ouvre un nouvel épisode d'escalade, que la garde
    -- de 20261130133000 (une escalade retirée ne revit pas) ne bloque plus. Sans porteur : l'id d'avant.
    v_tr := btrim(pg_catalog.regexp_replace(coalesce(t ->> 'besitzerRolle', ''), '\s+', ' ', 'g'));
    if v_tr = '' then v_tr := btrim(pg_catalog.regexp_replace(coalesce(t ->> 'besitzerId', ''), '\s+', ' ', 'g')); end if;
    foreach v_r in array v_empf loop
      quelle_id := 'aufgabe-eskal:' || v_id || ':' || v_r || case when v_tr <> '' then ':' || v_tr else '' end
        -- G4 (198200) : sous la clé, l'instant de la dernière réattribution (uebergabeAm, tel que todoSpeichern l'écrit :
        -- toISOString) ferme l'id — un retour au même porteur (A → B → A) ouvre un NOUVEL épisode, que la garde
        -- 20261130133000 (une escalade retirée ne revit pas) ne bloque plus. Même règle que ereignisse.js aufgabeEskalationId.
        || case when v_episode and pg_catalog.jsonb_typeof(t -> 'uebergabeAm') = 'string'
                     and (t ->> 'uebergabeAm') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}Z$'
                then ':' || (t ->> 'uebergabeAm') else '' end;
      an := 'dispo:' || v_r;
      titel := 'Aufgabe eskaliert — keine Rückmeldung';
      text := coalesce(nullif(t ->> 'titel', ''), 'Aufgabe') || ' — ' || v_wer
        || ' hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt.' || v_frist;
      return next;
    end loop;
  end loop;
end $$;
revoke all on function public.aufgabe_eskalation_soll(timestamptz) from public, anon, authenticated, service_role;

-- ⑪ « Aufgabe überfällig / heute fällig » (corps de 20261130132000)
create or replace function public.notify_auto_taeglich_soll(p_heute date default null)
returns table (objekt text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb, schon_heute text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_koord jsonb; t jsonb; v_frist jsonb; v_tag date; v_rolle text; v_id text; v_an text; v_titel text;
  -- L7 (30.11.2026) : ⑤ Vertagung échue, ⑥ Aushang sans Lesebestätigung
  v_ko jsonb; v_zu jsonb; v_bis text; v_bes text; v_grund text;
  v_fm date;   -- lot FM : la Frist minimale de transition d'une tâche de chaîne (null : clé AUS, pas une tâche de chaîne, Frist légale)
  v_brett jsonb; v_les jsonb; v_z jsonb; v_stand text; v_g text; v_gtag date; v_seit date; v_mid text; v_sig jsonb; v_gelesen boolean; v_m text[];
begin
  -- ① Unterweisung fällig (0..14 jours)
  return query
    select 'uw:' || m.schulung_id || ':' || m.ablauf_roh || ':ma:' || m.ma, 'ma:' || m.ma, 'unterweisung_faellig',
           case when m.tage <= 3 then 'wichtig' else 'info' end,
           case when m.tage = 0 then 'Deine Unterweisung läuft heute ab' else 'Deine Unterweisung läuft bald ab' end,
           coalesce(nullif(m.thema, ''), 'Unterweisung') || ' — gültig bis ' || to_char(m.ablauf, 'DD.MM.YYYY')
             || ' · Bitte vereinbare die Auffrischung mit der Verwaltung.',
           '{"tab": "profil"}'::jsonb,
           jsonb_build_object('schulungId', m.schulung_id, 'ablaufAm', m.ablauf_roh, 'auto', 'taeglich'),
           'uw-faellig:' || m.schulung_id || ':' || m.ablauf_roh || ':%'
      from public.uw_massgeblich(v_heute) m
     where m.tage between 0 and 14 and coalesce(m.ma, '') <> '';

  -- ② LN à signer : la demande vivante, née avant ce jour
  return query
    select distinct on (n.quelle_id, n.an)
           'ln:' || n.quelle_id, n.an, 'ln_unterschrift_angefordert', 'wichtig',
           'Erinnerung: Leistungsnachweis zur Unterschrift', n.text, n.ziel,
           coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(n.quelle_id, '%', '\%'), '_', '\_') || '%'
      from public.notifications n
     where n.quelle_id like 'ln-zur-unterschrift:%' and n.quelle_id not like '%:erinnerung:%'
       and n.zurueckgezogen_am is null and coalesce(n.an, '') <> ''
       and (n.created_at at time zone 'Europe/Berlin')::date < v_heute
     order by n.quelle_id, n.an, n.created_at;

  -- ③ Todo échu, au porteur (aufgabenErinnerungen)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_koord := null;                                 -- illisible → rien (n°266)
  end;
  if v_koord is not null and jsonb_typeof(v_koord) = 'array' then
    for t in select e from jsonb_array_elements(v_koord) e where jsonb_typeof(e) = 'object' loop
      if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'unzureichend') then continue; end if;
      v_frist := case when t ->> 'organisationStatus' = 'akzeptiert' and coalesce(t ->> 'organisationDeadline', '') <> ''
                      then t -> 'organisationDeadline' else t -> 'deadline' end;
      v_tag := public.e6_js_berlin_tag(v_frist);
      v_fm := public.netz_frist_mindest_aufgabe(t, v_tag); if v_fm is not null then v_tag := v_fm; end if;   -- lot FM : clé AN, tâche d'étape de chaîne : rappel à la Frist effective = max(Frist, pose + N jours)
      if v_tag is null or v_tag > v_heute then continue; end if;
      v_id := btrim(coalesce(t ->> 'id', ''));
      if v_id = '' then continue; end if;
      v_rolle := btrim(coalesce(t ->> 'besitzerRolle', ''));
      v_an := null;
      if v_rolle <> '' and exists (select 1 from public.profiles p
                                    where p.drole = v_rolle or v_rolle = any (coalesce(p.droles, '{}'))) then
        v_an := 'dispo:' || v_rolle;
      elsif btrim(coalesce(t ->> 'besitzerId', '')) <> '' then
        v_an := 'konto:' || btrim(t ->> 'besitzerId');
      end if;
      if v_an is null then continue; end if;
      v_titel := btrim(coalesce(t ->> 'titel', ''));
      objekt := 'todo:' || v_id; an := v_an; typ := 'aufgabe_erinnerung';
      prioritaet := case when v_tag < v_heute then 'wichtig' else 'info' end;
      titel := case when v_tag < v_heute then 'Aufgabe überfällig' else 'Aufgabe heute fällig' end;
      text := case when v_tag < v_heute then 'Aufgabe überfällig seit ' || to_char(v_tag, 'DD.MM.YYYY') || ': ' || v_titel
                   else 'Aufgabe heute fällig: ' || v_titel end;
      ziel := '{"view": "todos"}'::jsonb;
      daten := jsonb_build_object('aufgabeId', v_id, 'auto', 'taeglich');
      schon_heute := 'aufgabe:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':erinnerung';
      return next;
    end loop;
  end if;

  -- ④ Échéance d'un document de la personne (la donnée du lot E6)
  return query
    select 'dok:' || s.quelle_id, s.an, s.typ, s.prioritaet, s.titel, s.text, s.ziel,
           coalesce(s.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(s.quelle_id, '%', '\%'), '_', '\_')
      from public.dok_ablauf_ma_soll(v_heute) s
     where s.an like 'ma:%' and s.an <> 'ma:*';                               -- la personne, pas le bureau

  -- ⑤ L7 · 30.11.2026 (C44) — UNE VERTAGUNG ÉCHUE REVIENT À SON ABTEILUNG.
  --    « Une situation revient à la date convenue » (koordination/repository.js#entscheidungVertagen) :
  --    le Kompass la remontait à l'écran, aucune cloche ne le disait. La dernière Vertagung vivante
  --    de chaque décision (kompass.js#aufschubFuer : art vertagt, motif, date, non retirée, la plus
  --    récente par `zeit`), dont la date est atteinte depuis 0..6 jours et qui n'est pas fermée
  --    (entscheidungen), sonne chez son `besitzer` (dispo:<rôle>, comme la cloche « vertagt »).
  --    INTERRUPTEUR read_from["notify:auto_taeglich_vertagung_1130"], AUS par défaut.
  if coalesce((select c.value ->> 'notify:auto_taeglich_vertagung_1130' from public.app_config c where c.key = 'read_from'), 'aus') = 'an' then
    begin
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_ko
        from public.app_state a where a.key = 'state:koordination';
    exception when others then v_ko := null;
    end;
    v_zu := case when jsonb_typeof(v_ko -> 'entscheidungAufschuebe') = 'array' then v_ko -> 'entscheidungAufschuebe' else '[]'::jsonb end;
    for t in
      select distinct on (btrim(x.e ->> 'id')) x.e
        from jsonb_array_elements(v_zu) with ordinality as x(e, nr)
       where jsonb_typeof(x.e) = 'object' and x.e ->> 'art' = 'vertagt'
         and coalesce(x.e -> 'zurueckgezogen', 'false'::jsonb) <> 'true'::jsonb
         and btrim(coalesce(x.e ->> 'id', '')) <> '' and btrim(coalesce(x.e ->> 'grund', '')) <> ''
         and btrim(coalesce(x.e ->> 'bis', '')) <> ''
       order by btrim(x.e ->> 'id'), coalesce(x.e ->> 'zeit', '') desc, x.nr desc
    loop
      v_id := btrim(t ->> 'id'); v_bis := btrim(t ->> 'bis'); v_bes := btrim(coalesce(t ->> 'besitzer', ''));
      v_tag := public.e6_js_berlin_tag(to_jsonb(v_bis));
      if v_bes = '' or v_tag is null or v_tag > v_heute or v_tag < v_heute - 6 then continue; end if;
      if jsonb_typeof(v_ko -> 'entscheidungen') = 'array' and exists (
           select 1 from jsonb_array_elements(v_ko -> 'entscheidungen') g
            where jsonb_typeof(g) = 'object' and btrim(coalesce(g ->> 'id', '')) = v_id) then continue; end if;
      v_grund := btrim(coalesce(t ->> 'grund', ''));
      objekt := 'vertagung:' || v_id || ':' || v_bis; an := 'dispo:' || v_bes; typ := 'entscheidung_vertagung_faellig';
      prioritaet := 'wichtig';
      titel := 'Vertagung abgelaufen — Entscheidung wieder offen';
      text := '„' || coalesce(nullif(btrim(coalesce(t ->> 'text', '')), ''), 'Entscheidung') || '“ war bis '
        || to_char(v_tag, 'DD.MM.YYYY') || ' vertagt und steht wieder zur Entscheidung'
        || case when v_grund <> '' then ' (Grund der Vertagung: ' || v_grund || ').' else '.' end;
      ziel := '{"view": "koord"}'::jsonb;
      daten := jsonb_build_object('entscheidungId', v_id, 'bis', v_bis, 'auto', 'taeglich');
      schon_heute := 'entscheidung:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':vertagung-faellig';   -- aucun autre émetteur
      return next;
    end loop;
  end if;

  -- ⑥ L7 · 30.11.2026 (C48) — UN AUSHANG SANS LESEBESTÄTIGUNG EST RELANCÉ.
  --    Le rappel « Lesebestätigung fehlt » ne partait que d'un clic (SchwarzesBrett « Erinnern »,
  --    anschlaege/hooks.js#erinnerungNotifs). Ici, chaque jour 1..7 après la publication (ou le dernier
  --    changement de fond, inhaltGeaendertAm), chaque compte Mitarbeiter ACTIF (team_ma_konto : ni
  --    désactivé, ni sorti, ni Testkonto) visé par un Aushang en vigueur (Zielgruppe alle / mitarbeiter ;
  --    « sakra » seul n'est pas jugé ici) qui n'a pas signé la version d'aujourd'hui
  --    (logic.js#lesungGueltig, versionSigniert.js#gesehenGueltig) reçoit « Lesebestätigung fehlt ».
  --    Le bureau (dispo:*) n'est pas relancé ici : ses clés de signature sont par personne (d:<email>).
  --    INTERRUPTEUR read_from["notify:auto_taeglich_aushang_1130"], AUS par défaut.
  if coalesce((select c.value ->> 'notify:auto_taeglich_aushang_1130' from public.app_config c where c.key = 'read_from'), 'aus') = 'an' then
    begin
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'items' into v_brett
        from public.app_state a where a.key = 'state:anschlaege';
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_les
        from public.app_state a where a.key = 'state:anschlag_lesungen';
    exception when others then v_brett := null; v_les := null;
    end;
    if jsonb_typeof(v_les) <> 'object' then v_les := '{}'::jsonb; end if;
    if jsonb_typeof(v_brett) = 'array' then
      select coalesce(array_agg(distinct btrim(p.mitarbeiter_id)), '{}') into v_m
        from public.profiles p
       where p.role = 'mitarbeiter' and btrim(coalesce(p.mitarbeiter_id, '')) <> '' and public.team_ma_konto(p.id);
      for t in select e from jsonb_array_elements(v_brett) e where jsonb_typeof(e) = 'object' loop
        v_id := btrim(coalesce(t ->> 'id', ''));
        if v_id = '' then continue; end if;
        -- en vigueur (logic.js#istGueltig : sans date, ou date lisible ≥ aujourd'hui ; illisible = en vigueur)
        v_g := btrim(coalesce(t ->> 'gueltigBis', ''));
        v_gtag := null;
        if v_g ~ '^\d{4}-\d{2}-\d{2}' then
          begin v_gtag := left(v_g, 10)::date; exception when others then v_gtag := null; end;
        elsif v_g ~ '^\d{1,2}[.\-/]\d{1,2}[.\-/]\d{4}$' then
          begin v_gtag := make_date(split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 3)::int,
                                    split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 2)::int,
                                    split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 1)::int);
          exception when others then v_gtag := null; end;
        end if;
        if v_gtag is not null and v_gtag < v_heute then continue; end if;
        -- visé : les Mitarbeiter (anschlagEmpfaenger : alle ou « mitarbeiter »)
        v_z := t -> 'zielgruppe';
        if not (v_z is null or jsonb_typeof(v_z) = 'null' or v_z in ('""'::jsonb, '"alle"'::jsonb, '"mitarbeiter"'::jsonb)
                or (jsonb_typeof(v_z) = 'array' and (v_z ? 'alle' or v_z ? 'mitarbeiter'))) then continue; end if;
        -- la fenêtre : jours 1..7 après la version en vigueur (la publication l'a déjà annoncée le jour même)
        v_stand := nullif(btrim(coalesce(t ->> 'inhaltGeaendertAm', '')), '');
        v_seit := public.e6_js_berlin_tag(to_jsonb(coalesce(v_stand, nullif(btrim(coalesce(t ->> 'ts', '')), ''))));
        if v_seit is null or v_heute < v_seit + 1 or v_heute > v_seit + 7 then continue; end if;
        foreach v_mid in array v_m loop
          v_sig := (v_les -> v_id) -> v_mid;
          if v_sig is null or jsonb_typeof(v_sig) = 'null' then v_gelesen := false;
          elsif jsonb_typeof(v_sig) = 'object' then
            if v_sig ? 'stand' then v_gelesen := nullif(v_sig ->> 'stand', '') is not distinct from v_stand;
            elsif v_stand is null then v_gelesen := coalesce(v_sig ->> 'wann', '') <> '';
            else v_gelesen := coalesce(v_sig ->> 'wann', '') <> '' and (v_sig ->> 'wann') > v_stand;
            end if;
          elsif jsonb_typeof(v_sig) = 'string' then
            v_gelesen := (v_sig #>> '{}') <> '' and (v_stand is null or (v_sig #>> '{}') > v_stand);
          else v_gelesen := v_sig not in ('false'::jsonb, '0'::jsonb);
          end if;
          if v_gelesen then continue; end if;
          objekt := 'aushang:' || v_id || ':ma:' || v_mid; an := 'ma:' || v_mid; typ := 'anschlag_erinnerung';
          prioritaet := 'wichtig'; titel := 'Lesebestätigung fehlt';
          text := coalesce(nullif(btrim(coalesce(t ->> 'titel', '')), ''), 'Aushang');
          ziel := '{"tab": "chat"}'::jsonb;
          daten := jsonb_build_object('anschlagId', v_id, 'auto', 'taeglich');
          schon_heute := 'anschlag\_erinnerung:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':ma:'
            || replace(replace(v_mid, '%', '\%'), '_', '\_');                          -- le rappel du clic « Erinnern » ce jour
          return next;
        end loop;
      end loop;
    end if;
  end if;
end $$;
revoke all on function public.notify_auto_taeglich_soll(date) from public, anon, authenticated;
