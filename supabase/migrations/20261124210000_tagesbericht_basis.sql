-- =============================================================================
-- 20261124210000 · TAGESBERICHT — LOT 1 : LA BASE (fonctions, tâches, jours, lecture GF).
-- ORDRE DIRECT DU PROPRIÉTAIRE (24.11.2026, SUIVI 1065n) : le Tagesbericht des bureaux quitte
-- le classeur Excel et vit dans le cockpit ; chaque personne écrit son rapport depuis son profil
-- principal, par tâche fixe (comme le classeur) ; la Geschäftsführung et l'Administrator lisent tout.
-- =============================================================================
-- BEFUND : aucune table, aucune RPC « tagesbericht » (grep 0 hors docs). Le « Tagesbericht » de la
-- Koordination (state:koordination.berichte) est un rapport d'ABTEILUNG, sans personne, sans tâche
-- fixe, sans réponse de la GF : ce n'est pas le même objet ; il n'est pas touché.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré) :
--  ① les tables, toutes RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ (seules les RPC ci-dessous y vont) ;
--    jamais de DELETE : `archiviert_am` ; `korrekturen` garde l'ancienne valeur du statut et de von/bis ;
--    d'un texte (erledigt, geplant, zielbezug) SEULEMENT qu'il a changé, jamais son contenu (DSGVO Art. 17).
--    · tagesbericht_funktionen      une fonction du bureau (« tank », « ln », « verwaltung »…)
--    · tagesbericht_themen          ses tâches, DATÉES (gueltig_ab / gueltig_bis) : une tâche renommée
--                                   ou retirée garde son passé, les jours anciens gardent leurs tâches
--    · tagesbericht_zuordnungen     qui tient la fonction (haupt) et qui la remplace (vertretung), datées
--    · tagesbericht_personen        l'heure standard d'une personne (temps partiel) et sa couleur
--    · tagesbericht_einstellungen   l'heure standard du bureau (09:00–17:30, comme le classeur)
--    · tagesbericht_tage            un jour d'une personne : statut, von / bis, version
--    · tagesbericht_eintraege       une tâche d'un jour : erledigt, geplant, zielbezug
--    · tagesbericht_signale         la correspondance type de signal → fonction → tâche. VIDE ici,
--                                   lue par AUCUNE RPC de ce lot : elle sert l'étape C (réserve de la KW) ;
--                                   l'op « signal » de stamm_schreiben est REFUSÉE en Stufe A (22023).
--  ② l'interrupteur read_from["tagesbericht:modul"] = "an" ; ABSENT = AUS : toute RPC refuse (42501).
--  ③ QUI (tagesbericht_konto, dans cet ordre — relecture M3) :
--    · profil existant et ACTIF, sinon 42501 ;
--    · le droit EXISTANT sonder.vollzugriff (Administrator, Geschäftsführung ; role_permissions, lu par
--      hat_recht_fuer) → 'leitung', testé AVANT profiles.role : lit tout rapport, le tableau d'équipe,
--      et tient le référentiel (fonctions, tâches, affectations, heures). En prod tous ces comptes sont
--      'disposition' : l'ordre ne change rien, il est seulement plus robuste ;
--    · sinon un compte BUREAU (profiles.role = 'disposition') → 'buero' : lit et écrit SON rapport, et
--      seulement les tâches de SES fonctions (haupt, ou vertretung) en vigueur ce jour-là, plus celles
--      qui ont déjà une entrée ce jour-là ;
--    · un compte Mitarbeiter n'entre jamais (rollen_von rend ['mitarbeiter'] : jamais sonder.vollzugriff) ;
--      un compte inactif jamais (rollen_von rend '{}') ; anon jamais (aucun EXECUTE).
--  ④ deux appareils : `version` ; un envoi sur une version dépassée est refusé (40001), jamais écrasé.
--    Un REJEU IDENTIQUE (même contenu que le jour tel qu'il est, quelle que soit la version envoyée :
--    réseau coupé après l'écriture) rend le jour tel quel, sans version neuve ni correction.
--    Deux jours neufs simultanés : le second reçoit 40001 (et non une violation d'unicité).
--  ⑤ `nachgetragen` : posé quand un jour DEVIENT saisi (un texte, ou urlaub/krank/frei) plus de 7 jours
--    après sa date ; corriger plus tard un jour saisi à temps ne le pose pas ; posé, il reste.
--  ⑤b T-1 (relecture TB.2) : un jour FUTUR (≤ 90 jours, Berlin) n'accepte qu'une absence posée d'avance,
--    'urlaub' ou 'frei' (jamais 'krank'), sans heures ni texte ; tout autre futur → 22023. Aucune lecture
--    du module Urlaub / Abwesenheit.
--  ⑤c T-7 (relecture TB.2) : l'op zuordnung ne réécrit jamais profil_id ni funktion_id d'une affectation
--    existante (22023) ; la personne visée est un compte bureau ACTIF (22023), sauf pour clore ou archiver
--    l'affectation existante d'une personne partie.
--  ⑤d vertretung_aktiv (relecture TB.2) : borné à [heute − 7 ; heute + 90] (Berlin) ∩ la période demandée —
--    le remplaçant ne reçoit jamais la carte annuelle des absences du titulaire.
--    Q6 (décision du propriétaire, 24.11) : une fonction peut avoir DEUX titulaires (haupt) en même temps —
--    aucune contrainte ne l'interdit (ni index unique, ni exclusion sur fonction/art) ; un jour n'est en
--    vertretung que si TOUS les titulaires en vigueur ce jour-là sont absents (urlaub / krank / frei).
--  ⑤e TEXTE (ordre du propriétaire, saisie riche) : erledigt / geplant / zielbezug jusqu'à 20000 caractères
--    chacun (check de table ET tagesbericht_tag_schreiben). Le contenu est du TEXTE (petite syntaxe de mise
--    en forme du client, jamais d'HTML) : le serveur ne le lit ni ne l'interprète jamais, il le rogne et
--    le range tel quel.
--  ⑤f B1 (banc visuel TB.2) : tagesbericht_lesen ne rend rien d'archivé (fonction, tâche, affectation) ;
--    seule une tâche qui porte déjà une entrée de la période est rendue (avec sa fonction), le passé reste
--    lisible. tag_schreiben ignore une entrée VIDE pour une tâche non permise ; avec contenu → 42501.
--  ⑥ RPC :
--    · tagesbericht_lesen(profil, von, bis)          soi, ou sonder.vollzugriff pour un autre
--    · tagesbericht_tag_schreiben(datum, tag, version) soi seulement
--    · tagesbericht_team(von, bis)                   sonder.vollzugriff
--    · tagesbericht_stamm_lesen()                    sonder.vollzugriff
--    · tagesbericht_stamm_schreiben(ops)             sonder.vollzugriff
--
-- SAISIE : toute forme invalide → 22023, message allemand (stamm_schreiben aussi pour un uuid, une date,
-- un nombre ou un booléen mal formé, ou une borne de table : « Änderung Nr. n ungültig … »).
--
-- DONNÉE PERSONNELLE VISIBLE : tagesbericht_team et tagesbericht_stamm_lesen rendent l'E-MAIL du compte
-- (profiles.email) de chaque personne affectée, à la leitung (sonder.vollzugriff) SEULEMENT. Aucune autre
-- donnée de profil ne sort ; un compte bureau ne voit que son propre rapport ; le remplaçant voit les jours
-- d'absence du titulaire (vertretung_aktiv : fonction + date), JAMAIS le statut (ni krank, ni urlaub).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite. Les heures du rapport ne vont dans aucun calcul.
--
-- ROLLBACK : retirer l'interrupteur (valeur "aus") suffit à tout éteindre. Complet (jamais joué
-- d'office) : supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql (les fonctions
-- tombent ; les tables restent : on archive, on ne supprime pas).
-- Fiche : docs/schalter/tagesbericht-modul.md
-- Bancs : src/modules/tagesbericht/__tests__/tagesbericht-basis-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_funktionen (
  id            text primary key check (id ~ '^[a-z0-9_]{2,40}$'),
  name          text not null check (length(btrim(name)) between 1 and 80),
  position      int  not null default 0 check (position between 0 and 999),
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  archiviert_am timestamptz
);

create table if not exists public.tagesbericht_themen (
  id            uuid primary key,
  funktion_id   text not null references public.tagesbericht_funktionen (id),
  titel         text not null check (length(btrim(titel)) between 1 and 120),
  position      int  not null default 0 check (position between 0 and 999),
  gueltig_ab    date not null,
  gueltig_bis   date,
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  archiviert_am timestamptz,
  check (gueltig_bis is null or gueltig_bis >= gueltig_ab)
);
create index if not exists tagesbericht_themen_funktion_idx on public.tagesbericht_themen (funktion_id);

create table if not exists public.tagesbericht_zuordnungen (
  id            uuid primary key,
  profil_id     uuid not null references public.profiles (id),
  funktion_id   text not null references public.tagesbericht_funktionen (id),
  art           text not null check (art in ('haupt', 'vertretung')),
  gueltig_ab    date not null,
  gueltig_bis   date,
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  archiviert_am timestamptz,
  check (gueltig_bis is null or gueltig_bis >= gueltig_ab)
);
create index if not exists tagesbericht_zuordnungen_profil_idx on public.tagesbericht_zuordnungen (profil_id);
create index if not exists tagesbericht_zuordnungen_funktion_idx on public.tagesbericht_zuordnungen (funktion_id);

create table if not exists public.tagesbericht_personen (
  profil_id     uuid primary key references public.profiles (id),
  std_von       time,
  std_bis       time,
  farbe         text check (farbe is null or farbe ~ '^[a-z_]{2,30}$'),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  check ((std_von is null) = (std_bis is null)),
  check (std_bis is null or std_bis > std_von)
);

create table if not exists public.tagesbericht_einstellungen (
  schluessel    text primary key check (schluessel in ('standardzeit')),
  wert          jsonb not null,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
insert into public.tagesbericht_einstellungen (schluessel, wert)
values ('standardzeit', '{"von":"09:00","bis":"17:30"}'::jsonb)
on conflict (schluessel) do nothing;

create table if not exists public.tagesbericht_tage (
  id            uuid primary key default gen_random_uuid(),
  profil_id     uuid not null references public.profiles (id),
  datum         date not null,
  status        text check (status is null or status in ('buero', 'einsatz', 'aussendienst', 'bereitschaft',
                  'schulung', 'homeoffice', 'urlaub', 'krank', 'frei', 'feiertag')),
  von           time,
  bis           time,
  version       int  not null default 1 check (version >= 1),
  nachgetragen  boolean not null default false,
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  korrekturen   jsonb not null default '[]'::jsonb,
  archiviert_am timestamptz,
  check ((von is null) = (bis is null)),
  check (bis is null or bis > von)
);
create unique index if not exists tagesbericht_tage_tag_uidx
  on public.tagesbericht_tage (profil_id, datum) where archiviert_am is null;
create index if not exists tagesbericht_tage_datum_idx on public.tagesbericht_tage (datum);

create table if not exists public.tagesbericht_eintraege (
  id            uuid primary key default gen_random_uuid(),
  tag_id        uuid not null references public.tagesbericht_tage (id),
  thema_id      uuid not null references public.tagesbericht_themen (id),
  erledigt      text check (erledigt is null or length(erledigt) <= 20000),
  geplant       text check (geplant is null or length(geplant) <= 20000),
  zielbezug     text check (zielbezug is null or length(zielbezug) <= 20000),
  geaendert_am  timestamptz not null default now(),
  unique (tag_id, thema_id)
);

create table if not exists public.tagesbericht_signale (
  typ           text primary key check (typ ~ '^[a-z0-9_]{2,60}$'),
  funktion_id   text not null references public.tagesbericht_funktionen (id),
  thema_id      uuid references public.tagesbericht_themen (id),
  aktiv         boolean not null default true,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);

comment on table public.tagesbericht_funktionen is
  'Tagesbericht (24.11.2026, 1065n) : Funktion des Büros (Tank, LN, Verwaltung …). Nur über RPC. Nie löschen, archivieren.';
comment on table public.tagesbericht_themen is
  'Tagesbericht : feste Aufgabe (Thema) einer Funktion, mit Gültigkeit (gueltig_ab / gueltig_bis). Nur über RPC.';
comment on table public.tagesbericht_zuordnungen is
  'Tagesbericht : wer eine Funktion hält (haupt) oder vertritt (vertretung), mit Gültigkeit. Nur über RPC.';
comment on table public.tagesbericht_personen is
  'Tagesbericht : Standardzeit (Teilzeit) und Registerfarbe einer Person. Nur über RPC.';
comment on table public.tagesbericht_einstellungen is
  'Tagesbericht : Einstellungen des Büros (Standardzeit). Nur über RPC.';
comment on table public.tagesbericht_tage is
  'Tagesbericht : ein Tag einer Person (Status, von/bis, Version). Kein Bezug zu Lohn oder Stundenzettel. Nur über RPC. Nie löschen, archivieren.';
comment on table public.tagesbericht_eintraege is
  'Tagesbericht : eine Aufgabe eines Tages (Erledigt, Geplant, Zielbezug & Hindernisse). Nur über RPC.';
comment on table public.tagesbericht_signale is
  'Tagesbericht : Zuordnung Signaltyp → Funktion → Aufgabe (Stufe C, Arbeitsvorrat der KW). In Lot 1 leer und von keiner RPC gelesen.';

do $do$
declare
  t text;
begin
  foreach t in array array['tagesbericht_funktionen', 'tagesbericht_themen', 'tagesbericht_zuordnungen',
    'tagesbericht_personen', 'tagesbericht_einstellungen', 'tagesbericht_tage', 'tagesbericht_eintraege',
    'tagesbericht_signale'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end
$do$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_funktionen', 'betrieb', 'Tagesbericht (24.11.2026) : Funktionen des Büros, von der Geschäftsführung gepflegt.', null, 0),
  ('tagesbericht_themen', 'betrieb', 'Tagesbericht : feste Aufgaben je Funktion, datiert.', null, 0),
  ('tagesbericht_zuordnungen', 'betrieb', 'Tagesbericht : wer welche Funktion hält oder vertritt, datiert.', null, 0),
  ('tagesbericht_personen', 'betrieb', 'Tagesbericht : Standardzeit und Farbe je Person.', null, 0),
  ('tagesbericht_einstellungen', 'betrieb', 'Tagesbericht : Standardzeit des Büros.', null, 0),
  ('tagesbericht_tage', 'betrieb', 'Tagesbericht : Tage der Personen, Saisie du quotidien.', null, 0),
  ('tagesbericht_eintraege', 'betrieb', 'Tagesbericht : Einträge je Aufgabe und Tag, Saisie du quotidien.', null, 0),
  ('tagesbericht_signale', 'betrieb', 'Tagesbericht : Zuordnung Signal → Funktion → Aufgabe (Stufe C).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:modul' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_an() is
  'Tagesbericht : read_from["tagesbericht:modul"] = "an". Absent = AUS : jede Tagesbericht-RPC lehnt ab.';
revoke all on function public.tagesbericht_an() from public, anon, authenticated;   -- interne (R1, relecture M8.ersatz-m3) : les RPC SECURITY DEFINER l'appellent comme propriétaires
grant execute on function public.tagesbericht_an() to service_role;

-- Le jour de Berlin (le bureau écrit en heure locale).
create or replace function public.tagesbericht_heute()
returns date
language sql
stable
set search_path = ''
as $$ select (now() at time zone 'Europe/Berlin')::date; $$;
revoke all on function public.tagesbericht_heute() from public, anon, authenticated;
grant execute on function public.tagesbericht_heute() to service_role;

-- ③ qui appelle : 'leitung' (sonder.vollzugriff), 'buero' (compte bureau actif), sinon 42501.
-- L'ordre (relecture M3) : d'abord sonder.vollzugriff, quel que soit profiles.role, mais toujours pour un
-- profil EXISTANT et ACTIF ; ensuite role = 'disposition' → 'buero'. Un Mitarbeiter n'a jamais
-- sonder.vollzugriff (rollen_von rend ['mitarbeiter']), un compte inactif n'a aucun rôle (rollen_von → '{}').
create or replace function public.tagesbericht_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  p public.profiles;
begin
  if not public.tagesbericht_an() then
    raise exception 'Tagesbericht ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into p from public.profiles x where x.id = ich;
  if not found or not coalesce(p.aktiv, true) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if coalesce(public.hat_recht_fuer(ich, 'sonder.vollzugriff'), false) then return 'leitung'; end if;
  if p.role is distinct from 'disposition' then
    raise exception 'Keine Berechtigung — der Tagesbericht gehört zu einem Büro-Konto' using errcode = '42501';
  end if;
  return 'buero';
end;
$$;
revoke execute on function public.tagesbericht_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_konto() to service_role;

-- Les tâches qu'une personne peut écrire un jour donné : celles de SES fonctions en vigueur.
create or replace function public.tagesbericht_themen_am(p_profil uuid, p_datum date)
returns table (thema_id uuid, funktion_id text, art text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (t.id) t.id, t.funktion_id, z.art
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
    join public.tagesbericht_themen t on t.funktion_id = z.funktion_id and t.archiviert_am is null
   where z.profil_id = p_profil and z.archiviert_am is null
     and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
     and t.gueltig_ab <= p_datum and (t.gueltig_bis is null or t.gueltig_bis >= p_datum)
   order by t.id, case z.art when 'haupt' then 0 else 1 end;
$$;
revoke execute on function public.tagesbericht_themen_am(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_themen_am(uuid, date) to service_role;

-- Une heure « HH:MM » (ou null) ; autre chose → 22023.
create or replace function public.tagesbericht_zeit(p text, p_feld text)
returns time
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p is null or btrim(p) = '' then return null; end if;
  if p !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    raise exception '%: Uhrzeit als HH:MM', p_feld using errcode = '22023';
  end if;
  return p::time;
end;
$$;
revoke execute on function public.tagesbericht_zeit(text, text) from public, anon, authenticated;
grant execute on function public.tagesbericht_zeit(text, text) to service_role;

-- Un jour, tel que l'écran le lit.
create or replace function public.tagesbericht_tag_json(p_tag_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
           'datum', g.datum, 'status', g.status,
           'von', to_char(g.von, 'HH24:MI'), 'bis', to_char(g.bis, 'HH24:MI'),
           'version', g.version, 'nachgetragen', g.nachgetragen, 'geaendert_am', g.geaendert_am,
           'eintraege', coalesce((select jsonb_agg(jsonb_build_object('thema_id', e.thema_id,
                           'erledigt', e.erledigt, 'geplant', e.geplant, 'zielbezug', e.zielbezug)
                           order by e.thema_id)
                         from public.tagesbericht_eintraege e where e.tag_id = g.id), '[]'::jsonb))
    from public.tagesbericht_tage g where g.id = p_tag_id;
$$;
revoke execute on function public.tagesbericht_tag_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_tag_json(uuid) to service_role;

-- ⑥ ---------------------------------------------------------------------------
-- Lire un rapport sur une période (≤ 400 jours) : le sien, ou celui d'un autre avec sonder.vollzugriff.
create or replace function public.tagesbericht_lesen(p_profil uuid, p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_konto();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_funk text[];
  v_mit_eintrag uuid[];
begin
  if v_wer <> auth.uid() and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  -- B1 (banc visuel TB.2) : ce qui est archivé (fonction, tâche, affectation) n'est plus rendu, comme dans
  -- tagesbericht_themen_am ; seule exception : une tâche (et sa fonction) qui porte déjà une ENTRÉE de la
  -- personne dans la période — le passé reste lisible avec son titre.
  select coalesce(array_agg(distinct z.funktion_id), '{}') into v_funk
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
   where z.profil_id = v_wer and z.archiviert_am is null
     and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von);
  select coalesce(array_agg(distinct e.thema_id), '{}') into v_mit_eintrag
    from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
   where g.profil_id = v_wer and g.archiviert_am is null and g.datum between p_von and p_bis;
  return jsonb_build_object(
    'profil_id', v_wer,
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'person', (select jsonb_build_object('std_von', to_char(p.std_von, 'HH24:MI'), 'std_bis', to_char(p.std_bis, 'HH24:MI'), 'farbe', p.farbe)
                 from public.tagesbericht_personen p where p.profil_id = v_wer),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position) order by f.position, f.id)
                              from public.tagesbericht_funktionen f
                             where f.id = any (v_funk)
                                or f.id in (select t.funktion_id from public.tagesbericht_themen t where t.id = any (v_mit_eintrag))), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.gueltig_ab, z.funktion_id)
                               from public.tagesbericht_zuordnungen z
                              where z.profil_id = v_wer and z.archiviert_am is null and z.funktion_id = any (v_funk)
                                and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                           'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis)
                           order by t.funktion_id, t.position, t.gueltig_ab)
                          from public.tagesbericht_themen t
                         where (t.archiviert_am is null and t.funktion_id = any (v_funk)
                                and t.gueltig_ab <= p_bis and (t.gueltig_bis is null or t.gueltig_bis >= p_von))
                            or t.id = any (v_mit_eintrag)), '[]'::jsonb),
    'tage', coalesce((select jsonb_agg(public.tagesbericht_tag_json(g.id) order by g.datum)
                        from public.tagesbericht_tage g
                       where g.profil_id = v_wer and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb),
    -- les jours où la personne REMPLACE : TOUS les titulaires (haupt) en vigueur ce jour-là sont absents
    -- (urlaub / krank / frei) — Q6 (24.11) : une fonction peut avoir deux titulaires, un présent la couvre.
    -- Sans dire pourquoi (jamais le statut), bornés à [heute − 7 ; heute + 90] (Berlin) ∩ la période.
    'vertretung_aktiv', coalesce((select jsonb_agg(distinct jsonb_build_object('funktion_id', z.funktion_id, 'datum', g.datum))
                                    from public.tagesbericht_zuordnungen z
                                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
                                    join public.tagesbericht_zuordnungen h on h.funktion_id = z.funktion_id and h.art = 'haupt'
                                         and h.archiviert_am is null and h.profil_id <> v_wer
                                    join public.tagesbericht_tage g on g.profil_id = h.profil_id and g.archiviert_am is null
                                         and g.status in ('urlaub', 'krank', 'frei')
                                   where z.profil_id = v_wer and z.art = 'vertretung' and z.archiviert_am is null
                                     and g.datum between p_von and p_bis
                                     -- relecture TB.2 : jamais la carte annuelle des absences du titulaire
                                     and g.datum between public.tagesbericht_heute() - 7 and public.tagesbericht_heute() + 90
                                     and g.datum >= z.gueltig_ab and (z.gueltig_bis is null or g.datum <= z.gueltig_bis)
                                     and g.datum >= h.gueltig_ab and (h.gueltig_bis is null or g.datum <= h.gueltig_bis)
                                     -- Q6 : aucun AUTRE titulaire en vigueur ce jour-là n'est présent (sans jour écrit = présent)
                                     and not exists (
                                       select 1 from public.tagesbericht_zuordnungen h2
                                        where h2.funktion_id = z.funktion_id and h2.art = 'haupt' and h2.archiviert_am is null
                                          and h2.profil_id <> v_wer
                                          and h2.gueltig_ab <= g.datum and (h2.gueltig_bis is null or h2.gueltig_bis >= g.datum)
                                          and not exists (select 1 from public.tagesbericht_tage g2
                                                           where g2.profil_id = h2.profil_id and g2.datum = g.datum
                                                             and g2.archiviert_am is null and g2.status in ('urlaub', 'krank', 'frei')))), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_lesen(uuid, date, date) from public, anon;
grant execute on function public.tagesbericht_lesen(uuid, date, date) to authenticated, service_role;

-- Écrire SON jour. p_tag = { status, von, bis, eintraege: [{ thema_id, erledigt, geplant, zielbezug }] }.
-- p_version = la version lue (null pour un jour neuf). Un champ texte vide vaut null ; un texte est rogné.
-- Ordre des contrôles : forme (22023) → tâches permises (42501) → rejeu identique (rend le jour tel quel,
-- sans version ni correction ni nachgetragen) → version (40001) → écriture.
-- nachgetragen : posé quand le jour devient saisi (un texte, ou urlaub/krank/frei) plus de 7 jours après
-- sa date ; corriger plus tard un jour saisi à temps ne le pose pas ; posé, il reste (une fois pour toutes).
create or replace function public.tagesbericht_tag_schreiben(p_datum date, p_tag jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_heute date;
  v_status text;
  v_von time;
  v_bis time;
  alt public.tagesbericht_tage;
  v_tag_id uuid;
  v_korr jsonb := '[]'::jsonb;
  v_e jsonb;
  v_thema uuid;
  v_alt_e jsonb;
  v_neu jsonb;
  v_liste jsonb := '[]'::jsonb;
  f text;
  v_ids uuid[] := '{}';
  v_gleich boolean;
  v_war_erfasst boolean;
  v_nach boolean;
begin
  perform public.tagesbericht_konto();
  v_heute := public.tagesbericht_heute();
  if p_datum is null or p_datum < date '2026-01-01' or p_datum > v_heute + 90 then
    raise exception 'Datum ungültig — bis heute, oder höchstens 90 Tage im Voraus (Urlaub, Frei)' using errcode = '22023';
  end if;
  if p_tag is null or jsonb_typeof(p_tag) <> 'object' then
    raise exception 'Eingabe ungültig — kein Tag' using errcode = '22023';
  end if;
  v_status := nullif(btrim(coalesce(p_tag ->> 'status', '')), '');
  if v_status is not null and v_status not in ('buero', 'einsatz', 'aussendienst', 'bereitschaft', 'schulung',
      'homeoffice', 'urlaub', 'krank', 'frei', 'feiertag') then
    raise exception 'Status: bitte aus der Liste wählen' using errcode = '22023';
  end if;
  v_von := public.tagesbericht_zeit(p_tag ->> 'von', 'Von');
  v_bis := public.tagesbericht_zeit(p_tag ->> 'bis', 'Bis');
  if (v_von is null) <> (v_bis is null) then
    raise exception 'Von und Bis gehören zusammen' using errcode = '22023';
  end if;
  if v_bis is not null and v_bis <= v_von then
    raise exception 'Bis muss nach Von liegen' using errcode = '22023';
  end if;
  if p_tag ? 'eintraege' and (jsonb_typeof(p_tag -> 'eintraege') <> 'array' or jsonb_array_length(p_tag -> 'eintraege') > 60) then
    raise exception 'Einträge: höchstens 60 Aufgaben' using errcode = '22023';
  end if;
  -- T-1 (relecture TB.2) : un jour FUTUR n'est qu'une absence posée d'avance — urlaub ou frei (jamais krank),
  -- sans heures ni texte, au plus 90 jours devant (Berlin). Ainsi vertretung_aktiv s'allume le jour utile.
  -- Aucune lecture du module Urlaub / Abwesenheit : c'est la personne qui le pose dans SON rapport.
  if p_datum > v_heute and (v_status is null or v_status not in ('urlaub', 'frei') or v_von is not null
      or exists (select 1 from jsonb_array_elements(coalesce(p_tag -> 'eintraege', '[]'::jsonb)) e
                  where nullif(btrim(coalesce(e.value ->> 'erledigt', '')), '') is not null
                     or nullif(btrim(coalesce(e.value ->> 'geplant', '')), '') is not null
                     or nullif(btrim(coalesce(e.value ->> 'zielbezug', '')), '') is not null)) then
    raise exception 'Im Voraus nur Urlaub oder Frei, ohne Uhrzeit und ohne Text' using errcode = '22023';
  end if;

  select * into alt from public.tagesbericht_tage g
   where g.profil_id = ich and g.datum = p_datum and g.archiviert_am is null
   for update;

  -- 1er passage : forme et droit de chaque entrée, sans rien écrire.
  for v_e in select * from jsonb_array_elements(coalesce(p_tag -> 'eintraege', '[]'::jsonb)) loop
    if jsonb_typeof(v_e) <> 'object' then
      raise exception 'Eintrag ungültig' using errcode = '22023';
    end if;
    begin
      v_thema := (v_e ->> 'thema_id')::uuid;
    exception when others then
      raise exception 'Eintrag ungültig — keine Aufgabe' using errcode = '22023';
    end;
    if v_thema is null or v_thema = any (v_ids) then
      raise exception 'Eintrag ungültig — Aufgabe fehlt oder doppelt' using errcode = '22023';
    end if;
    v_ids := v_ids || v_thema;
    foreach f in array array['erledigt', 'geplant', 'zielbezug'] loop
      if jsonb_typeof(v_e -> f) not in ('string', 'null') then
        raise exception '%: Text erwartet', f using errcode = '22023';
      end if;
      if length(coalesce(v_e ->> f, '')) > 20000 then
        raise exception '%: höchstens 20000 Zeichen', f using errcode = '22023';
      end if;
    end loop;
    v_alt_e := null;
    if alt.id is not null then
      select jsonb_build_object('id', e.id, 'erledigt', e.erledigt, 'geplant', e.geplant, 'zielbezug', e.zielbezug)
        into v_alt_e
        from public.tagesbericht_eintraege e where e.tag_id = alt.id and e.thema_id = v_thema for update;
    end if;
    v_neu := jsonb_build_object(
      'erledigt', nullif(btrim(coalesce(v_e ->> 'erledigt', '')), ''),
      'geplant', nullif(btrim(coalesce(v_e ->> 'geplant', '')), ''),
      'zielbezug', nullif(btrim(coalesce(v_e ->> 'zielbezug', '')), ''));
    -- une tâche qui a déjà son entrée ce jour-là reste corrigeable (le passé reste visible) ;
    -- sinon, seulement une tâche d'une de SES fonctions en vigueur ce jour-là. B1 (banc visuel TB.2) :
    -- une entrée VIDE (3 champs null) pour une tâche non permise n'est pas une faute — ignorée, rien écrit ;
    -- seule une entrée avec contenu donne 42501.
    if v_alt_e is null and not exists (select 1 from public.tagesbericht_themen_am(ich, p_datum) a where a.thema_id = v_thema) then
      if v_neu ->> 'erledigt' is null and v_neu ->> 'geplant' is null and v_neu ->> 'zielbezug' is null then
        continue;
      end if;
      raise exception 'Diese Aufgabe gehört an diesem Tag nicht zu deinen Funktionen' using errcode = '42501';
    end if;
    v_liste := v_liste || jsonb_build_array(jsonb_build_object('thema_id', v_thema, 'alt', v_alt_e, 'neu', v_neu));
  end loop;

  -- Rejeu identique (même contenu que le jour tel qu'il est) : rien ne bouge, le jour est rendu.
  if alt.id is not null then
    v_gleich := alt.status is not distinct from v_status and alt.von is not distinct from v_von
      and alt.bis is not distinct from v_bis
      and not exists (select 1 from jsonb_array_elements(v_liste) x
                       where (x.value -> 'neu' ->> 'erledigt') is distinct from (x.value -> 'alt' ->> 'erledigt')
                          or (x.value -> 'neu' ->> 'geplant') is distinct from (x.value -> 'alt' ->> 'geplant')
                          or (x.value -> 'neu' ->> 'zielbezug') is distinct from (x.value -> 'alt' ->> 'zielbezug'));
    if v_gleich then
      return public.tagesbericht_tag_json(alt.id);
    end if;
  end if;

  if alt.id is null then
    if coalesce(p_version, 0) <> 0 then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = '40001';
    end if;
    v_war_erfasst := false;
    begin
      insert into public.tagesbericht_tage (profil_id, datum, status, von, bis)
      values (ich, p_datum, v_status, v_von, v_bis)
      returning id into v_tag_id;
    exception when unique_violation then
      -- deux appareils écrivent le même jour neuf au même instant : le second recharge
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = '40001';
    end;
  else
    if p_version is distinct from alt.version then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = '40001';
    end if;
    v_tag_id := alt.id;
    v_war_erfasst := alt.status in ('urlaub', 'krank', 'frei')
      or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = alt.id
                  and (e.erledigt is not null or e.geplant is not null or e.zielbezug is not null));
    if alt.status is distinct from v_status then
      v_korr := v_korr || jsonb_build_object('feld', 'status', 'vorher', alt.status, 'am', now());
    end if;
    if alt.von is distinct from v_von or alt.bis is distinct from v_bis then
      v_korr := v_korr || jsonb_build_object('feld', 'zeit', 'vorher',
        jsonb_build_object('von', to_char(alt.von, 'HH24:MI'), 'bis', to_char(alt.bis, 'HH24:MI')), 'am', now());
    end if;
  end if;

  -- 2e passage : écrire. Un texte remplacé ou effacé laisse dans korrekturen SEULEMENT qu'il a changé
  -- ({ feld, thema_id, am, art:'text_geaendert' }), JAMAIS son contenu (DSGVO Art. 17 : ce que la personne
  -- efface disparaît). L'ancienne valeur n'est gardée que pour status et von/bis.
  for v_e in select * from jsonb_array_elements(v_liste) loop
    v_thema := (v_e ->> 'thema_id')::uuid;
    v_alt_e := v_e -> 'alt';
    v_neu := v_e -> 'neu';
    if v_alt_e is null or jsonb_typeof(v_alt_e) = 'null' then
      if v_neu ->> 'erledigt' is not null or v_neu ->> 'geplant' is not null or v_neu ->> 'zielbezug' is not null then
        insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt, geplant, zielbezug)
        values (v_tag_id, v_thema, v_neu ->> 'erledigt', v_neu ->> 'geplant', v_neu ->> 'zielbezug');
      end if;
    elsif (v_alt_e ->> 'erledigt') is distinct from (v_neu ->> 'erledigt')
       or (v_alt_e ->> 'geplant') is distinct from (v_neu ->> 'geplant')
       or (v_alt_e ->> 'zielbezug') is distinct from (v_neu ->> 'zielbezug') then
      foreach f in array array['erledigt', 'geplant', 'zielbezug'] loop
        if (v_alt_e ->> f) is not null and (v_alt_e ->> f) is distinct from (v_neu ->> f) then
          v_korr := v_korr || jsonb_build_object('feld', f, 'thema_id', v_thema, 'am', now(), 'art', 'text_geaendert');
        end if;
      end loop;
      update public.tagesbericht_eintraege e set erledigt = v_neu ->> 'erledigt', geplant = v_neu ->> 'geplant',
        zielbezug = v_neu ->> 'zielbezug', geaendert_am = now()
       where e.id = (v_alt_e ->> 'id')::uuid;
    end if;
  end loop;

  -- nachgetragen : le jour DEVIENT saisi, plus de 7 jours après sa date
  v_nach := p_datum < v_heute - 7 and not v_war_erfasst
    and (v_status in ('urlaub', 'krank', 'frei')
         or exists (select 1 from public.tagesbericht_eintraege e where e.tag_id = v_tag_id
                     and (e.erledigt is not null or e.geplant is not null or e.zielbezug is not null)));

  update public.tagesbericht_tage g set status = v_status, von = v_von, bis = v_bis,
    version = case when alt.id is null then g.version else g.version + 1 end,
    nachgetragen = g.nachgetragen or v_nach,
    korrekturen = g.korrekturen || v_korr, geaendert_am = now()
   where g.id = v_tag_id;
  return public.tagesbericht_tag_json(v_tag_id);
end;
$$;
revoke execute on function public.tagesbericht_tag_schreiben(date, jsonb, int) from public, anon;
grant execute on function public.tagesbericht_tag_schreiben(date, jsonb, int) to authenticated, service_role;

-- Le tableau d'équipe (le « Cockpit » du classeur) : par personne affectée, ses jours en résumé.
create or replace function public.tagesbericht_team(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'profil_id', w.profil_id,
               'email', (select p.email from public.profiles p where p.id = w.profil_id),
               'person', (select jsonb_build_object('std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                            from public.tagesbericht_personen x where x.profil_id = w.profil_id),
               'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.funktion_id)
                                from public.tagesbericht_zuordnungen z
                               where z.profil_id = w.profil_id and z.archiviert_am is null
                                 and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
               'tage', coalesce((select jsonb_agg(jsonb_build_object(
                           'datum', g.datum, 'status', g.status,
                           'von', to_char(g.von, 'HH24:MI'), 'bis', to_char(g.bis, 'HH24:MI'), 'nachgetragen', g.nachgetragen,
                           'n_erledigt', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.erledigt is not null),
                           'n_geplant', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.geplant is not null),
                           'n_ziel', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.zielbezug is not null))
                           order by g.datum)
                          from public.tagesbericht_tage g
                         where g.profil_id = w.profil_id and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb))
             order by w.profil_id)
        from (select z.profil_id from public.tagesbericht_zuordnungen z
               where z.archiviert_am is null and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)
              union
              select g.profil_id from public.tagesbericht_tage g
               where g.archiviert_am is null and g.datum between p_von and p_bis) w), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_team(date, date) from public, anon;
grant execute on function public.tagesbericht_team(date, date) to authenticated, service_role;

-- Le référentiel entier (pour l'écran de la GF).
create or replace function public.tagesbericht_stamm_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'einstellungen', coalesce((select jsonb_object_agg(e.schluessel, e.wert) from public.tagesbericht_einstellungen e), '{}'::jsonb),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position,
                     'archiviert', f.archiviert_am is not null) order by f.position, f.id) from public.tagesbericht_funktionen f), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                 'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis,
                 'archiviert', t.archiviert_am is not null) order by t.funktion_id, t.position, t.gueltig_ab) from public.tagesbericht_themen t), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'profil_id', z.profil_id,
                      'email', (select p.email from public.profiles p where p.id = z.profil_id),
                      'funktion_id', z.funktion_id, 'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis,
                      'archiviert', z.archiviert_am is not null) order by z.funktion_id, z.art, z.gueltig_ab) from public.tagesbericht_zuordnungen z), '[]'::jsonb),
    'personen', coalesce((select jsonb_agg(jsonb_build_object('profil_id', x.profil_id,
                   'std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                   order by x.profil_id) from public.tagesbericht_personen x), '[]'::jsonb),
    'signale', coalesce((select jsonb_agg(jsonb_build_object('typ', s.typ, 'funktion_id', s.funktion_id, 'thema_id', s.thema_id,
                  'aktiv', s.aktiv) order by s.typ) from public.tagesbericht_signale s), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_stamm_lesen() from public, anon;
grant execute on function public.tagesbericht_stamm_lesen() to authenticated, service_role;

-- Tenir le référentiel : une liste d'opérations, appliquée EN BLOC (tout ou rien).
-- op = { art: funktion | thema | zuordnung | person | signal | einstellung, … } ; « archiviert »: true archive.
create or replace function public.tagesbericht_stamm_schreiben(p_ops jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  o jsonb;
  n int := 0;
  v_ab date;
  v_bis date;
  v_id uuid;
  v_von time;
  v_bis_t time;
  v_z public.tagesbericht_zuordnungen;
  v_role text;
  v_aktiv boolean;
  v_arch boolean;
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) = 0 or jsonb_array_length(p_ops) > 500 then
    raise exception 'Eingabe ungültig — 1 bis 500 Änderungen' using errcode = '22023';
  end if;
  -- tout le bloc dans une transaction : une op qui tombe annule les précédentes (tout ou rien) ;
  -- une valeur mal formée (uuid, date, nombre, booléen) ou hors des bornes des tables → 22023, en allemand.
  begin
  for o in select * from jsonb_array_elements(p_ops) loop
    if jsonb_typeof(o) <> 'object' then raise exception 'Änderung ungültig' using errcode = '22023'; end if;
    case o ->> 'art'
    when 'funktion' then
      if coalesce(o ->> 'id', '') !~ '^[a-z0-9_]{2,40}$' or length(btrim(coalesce(o ->> 'name', ''))) not between 1 and 80 then
        raise exception 'Funktion: Kennung (a-z, 0-9, _) und Name nötig' using errcode = '22023';
      end if;
      insert into public.tagesbericht_funktionen as f (id, name, position, geaendert_von, archiviert_am)
      values (o ->> 'id', btrim(o ->> 'name'), coalesce((o ->> 'position')::int, 0), ich,
              case when (o ->> 'archiviert')::boolean then now() end)
      on conflict (id) do update set name = excluded.name, position = excluded.position, geaendert_am = now(),
        geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(f.archiviert_am, now()) else null end;
    when 'thema' then
      v_id := (o ->> 'id')::uuid;
      v_ab := (o ->> 'gueltig_ab')::date;
      v_bis := nullif(o ->> 'gueltig_bis', '')::date;
      if v_id is null or v_ab is null or length(btrim(coalesce(o ->> 'titel', ''))) not between 1 and 120
         or not exists (select 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id') then
        raise exception 'Aufgabe: Id, Funktion, Titel und gültig ab nötig' using errcode = '22023';
      end if;
      insert into public.tagesbericht_themen as t (id, funktion_id, titel, position, gueltig_ab, gueltig_bis, geaendert_von, archiviert_am)
      values (v_id, o ->> 'funktion_id', btrim(o ->> 'titel'), coalesce((o ->> 'position')::int, 0), v_ab, v_bis, ich,
              case when (o ->> 'archiviert')::boolean then now() end)
      on conflict (id) do update set funktion_id = excluded.funktion_id, titel = excluded.titel, position = excluded.position,
        gueltig_ab = excluded.gueltig_ab, gueltig_bis = excluded.gueltig_bis, geaendert_am = now(), geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(t.archiviert_am, now()) else null end;
    when 'zuordnung' then
      v_id := (o ->> 'id')::uuid;
      v_ab := (o ->> 'gueltig_ab')::date;
      v_bis := nullif(o ->> 'gueltig_bis', '')::date;
      if v_id is null or v_ab is null or coalesce(o ->> 'rolle', '') not in ('haupt', 'vertretung')
         or not exists (select 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id') then
        raise exception 'Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig' using errcode = '22023';
      end if;
      v_arch := coalesce((o ->> 'archiviert')::boolean, false);
      -- T-7 (relecture TB.2) : une affectation existante ne change JAMAIS de personne ni de fonction
      -- (l'historique des jours écrits en dépend) ; seulement dates, rolle et archivage.
      select * into v_z from public.tagesbericht_zuordnungen x where x.id = v_id for update;
      if v_z.id is not null and (v_z.profil_id is distinct from (o ->> 'profil_id')::uuid
                                 or v_z.funktion_id is distinct from o ->> 'funktion_id') then
        raise exception 'Änderung Nr. % ungültig — eine Zuordnung wechselt nie Person oder Funktion (neue Zuordnung anlegen)', n + 1
          using errcode = '22023';
      end if;
      -- la personne visée : un compte bureau ACTIF. Pour une personne partie (inactive), seule l'affectation
      -- existante peut être close (gueltig_bis) ou archivée — même rolle, même début, jamais rouverte.
      v_role := null;
      v_aktiv := null;
      select p.role, coalesce(p.aktiv, true) into v_role, v_aktiv from public.profiles p where p.id = (o ->> 'profil_id')::uuid;
      if v_role is distinct from 'disposition' then
        raise exception 'Änderung Nr. % ungültig — Zuordnung: nur ein Büro-Konto', n + 1 using errcode = '22023';
      end if;
      if not v_aktiv and not (v_z.id is not null and o ->> 'rolle' = v_z.art and v_ab = v_z.gueltig_ab
                              and (v_arch or (v_bis is not null and v_z.archiviert_am is null))) then
        raise exception 'Änderung Nr. % ungültig — Zuordnung: nur ein aktives Büro-Konto (eine bestehende wird nur beendet oder archiviert)', n + 1
          using errcode = '22023';
      end if;
      insert into public.tagesbericht_zuordnungen as z (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, geaendert_von, archiviert_am)
      values (v_id, (o ->> 'profil_id')::uuid, o ->> 'funktion_id', o ->> 'rolle', v_ab, v_bis, ich,
              case when v_arch then now() end)
      on conflict (id) do update set art = excluded.art,
        gueltig_ab = excluded.gueltig_ab, gueltig_bis = excluded.gueltig_bis, geaendert_am = now(), geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(z.archiviert_am, now()) else null end;
    when 'person' then
      if not exists (select 1 from public.profiles p where p.id = (o ->> 'profil_id')::uuid and p.role = 'disposition') then
        raise exception 'Person: nur ein Büro-Konto' using errcode = '22023';
      end if;
      v_von := public.tagesbericht_zeit(o ->> 'std_von', 'Standard von');
      v_bis_t := public.tagesbericht_zeit(o ->> 'std_bis', 'Standard bis');
      if (v_von is null) <> (v_bis_t is null) or (v_bis_t is not null and v_bis_t <= v_von) then
        raise exception 'Person: Standardzeit von/bis ungültig' using errcode = '22023';
      end if;
      if o ->> 'farbe' is not null and (o ->> 'farbe') !~ '^[a-z_]{2,30}$' then
        raise exception 'Person: Farbe ungültig' using errcode = '22023';
      end if;
      insert into public.tagesbericht_personen as x (profil_id, std_von, std_bis, farbe, geaendert_von)
      values ((o ->> 'profil_id')::uuid, v_von, v_bis_t, o ->> 'farbe', ich)
      on conflict (profil_id) do update set std_von = excluded.std_von, std_bis = excluded.std_bis, farbe = excluded.farbe,
        geaendert_am = now(), geaendert_von = ich;
    when 'signal' then
      -- relecture TB.2 (DSGVO) : aucun écran de la Stufe A ne s'en sert ; un code libre (même de paie) ne
      -- doit pas entrer. Refusée entièrement ; la table reste vide jusqu'à la Stufe C.
      raise exception 'Änderung Nr. % ungültig — Signale kommen erst mit Stufe C', n + 1 using errcode = '22023';
    when 'einstellung' then
      if o ->> 'schluessel' is distinct from 'standardzeit' then
        raise exception 'Einstellung unbekannt' using errcode = '22023';
      end if;
      v_von := public.tagesbericht_zeit(o -> 'wert' ->> 'von', 'Standard von');
      v_bis_t := public.tagesbericht_zeit(o -> 'wert' ->> 'bis', 'Standard bis');
      if v_von is null or v_bis_t is null or v_bis_t <= v_von then
        raise exception 'Standardzeit: von und bis nötig, bis nach von' using errcode = '22023';
      end if;
      update public.tagesbericht_einstellungen e
         set wert = jsonb_build_object('von', to_char(v_von, 'HH24:MI'), 'bis', to_char(v_bis_t, 'HH24:MI')),
             geaendert_am = now(), geaendert_von = ich
       where e.schluessel = 'standardzeit';
    else
      raise exception 'Änderung unbekannt: %', coalesce(o ->> 'art', '—') using errcode = '22023';
    end case;
    n := n + 1;
  end loop;
  exception
    when invalid_text_representation or invalid_datetime_format or datetime_field_overflow
      or numeric_value_out_of_range or check_violation or not_null_violation or foreign_key_violation then
      raise exception 'Änderung Nr. % ungültig — Kennung, Datum, Zahl oder Ja/Nein prüfen', n + 1 using errcode = '22023';
  end;
  return jsonb_build_object('angewendet', n);
end;
$$;
revoke execute on function public.tagesbericht_stamm_schreiben(jsonb) from public, anon;
grant execute on function public.tagesbericht_stamm_schreiben(jsonb) to authenticated, service_role;
