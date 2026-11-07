-- =============================================================================
-- TEAM-CHAT PHASE 2 · T2-i (LAUF 4, B.t2droits, 07.11.2026) — DER KANAL
-- « ALLE MITARBEITER » : jedes aktive Konto, Dispo UND Baustelle, liest und
-- schreibt (D6 : « tout le monde peut y écrire »).
-- =============================================================================
-- Quelle : TEAM-CHAT-ECARTS.md §1 Zeile 49, §1bis (gemessen : ein MA Baustelle
-- hat heute KEINEN Zugang zu Dispo-Team), §3 P2-12, §6.9 D6.
-- Gleiches Muster wie 20261106150100 (dispo_gruppe_*), aber ein EIGENER Kanal :
-- er öffnet KEINEN Dispo-Faden (dispo_gruppe_*, state:dispomsgs bleiben, wie
-- sie sind), und kein bestehendes Objekt aus droits-fuites wird angefasst.
--
-- WAS DIESE DATEI SETZT (wiederholbar) :
--  ① team_alle_nachrichten (id, von, ts, text, zurueckgezogen_am) und
--     team_alle_gelesen (nachricht, profil, gelesen_am). RLS ohne Policy ;
--     revoke für public/anon/authenticated. Kein DELETE.
--  ② team_alle_mitglied(profil) : aktives Konto, role disposition ODER
--     mitarbeiter, kein Testkonto (ist_testkonto). Zur Laufzeit, keine Liste :
--     wer austritt (aktiv = false), liest und schreibt nichts mehr.
--  ③ team_alle_lesen(seit) : Mitglied → die Nachrichten (Anzeigename nach der
--     Vorname-Regel dispo_anzeige_vorname, « seite » dispo|baustelle, « mein »,
--     MEIN Gelesen-Stand), und die Zähler « N Dispo · M Baustelle ».
--     DATENSPARSAM : keine uuid, keine E-Mail, keine Lesebestätigung anderer
--     (wer was gelesen hat, sieht niemand) ; eine zurückgezogene Nachricht
--     verliert ihren Text. Nicht-Mitglied : null.
--  ④ team_alle_senden(id, text) : als ICH (auth.uid()) ; nur Text (1–2000
--     Zeichen) ; idempotent je id ; eine fremde id verrät nichts.
--  ⑤ team_alle_gelesen_setzen(ids) : nur MEIN Stand.
--  ⑥ team_alle_zurueckziehen(id) : nur die EIGENE Nachricht, markiert.
--
-- DECISIONS (Lot, im Geist der Entscheide) :
--  · KEIN Push je Nachricht : ein Kanal für jedes Konto der Firma würde jede
--    Zeile an alle klingeln ; die Glocken sind Lot T2-h (D2 nennt den
--    Sakra-Kanal und Urlaub/Krank, nicht diesen Kanal).
--  · Nur Text : keine Datei, kein Audio, keine Aufgabe/Frage — eine Datei
--    bräuchte eigene Rechte im Speicher ; spätere Erweiterung = neue Migration.
--  · Moderation : nur Zurückziehen der eigenen Nachricht (wie dispo_gruppe).
-- Banc : src/__tests__/team-chat-t2/t2i-alle-mitarbeiter-pglite.test.js (T2I_ROT=1).
-- ROLLBACK :
--   drop function if exists public.team_alle_zurueckziehen(text), public.team_alle_gelesen_setzen(text[]),
--     public.team_alle_senden(text, text), public.team_alle_lesen(timestamptz), public.team_alle_mitglied(uuid);
--   drop table if exists public.team_alle_gelesen, public.team_alle_nachrichten;
-- =============================================================================

create table if not exists public.team_alle_nachrichten (
  id                text primary key check (id ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  von               uuid not null references public.profiles (id),
  ts                timestamptz not null default now(),
  text              text not null check (char_length(btrim(text)) between 1 and 2000),
  zurueckgezogen_am timestamptz null
);
create index if not exists team_alle_nachrichten_ts on public.team_alle_nachrichten (ts);

create table if not exists public.team_alle_gelesen (
  nachricht_id text not null references public.team_alle_nachrichten (id),
  profil       uuid not null references public.profiles (id),
  gelesen_am   timestamptz not null default now(),
  primary key (nachricht_id, profil)
);

alter table public.team_alle_nachrichten enable row level security;
alter table public.team_alle_gelesen     enable row level security;
revoke all on public.team_alle_nachrichten, public.team_alle_gelesen from public, anon, authenticated;

create or replace function public.team_alle_mitglied(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p
                  where p.id = p_profil and p.role::text in ('disposition', 'mitarbeiter') and coalesce(p.aktiv, false)
                    and not public.ist_testkonto(p.email));
$$;
revoke all on function public.team_alle_mitglied(uuid) from public, anon, authenticated;
grant execute on function public.team_alle_mitglied(uuid) to service_role;

create or replace function public.team_alle_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.team_alle_mitglied(ich) then return null; end if;
  return jsonb_build_object(
    'nachrichten', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', n.id, 'ts', n.ts,
               'wer', public.dispo_anzeige_vorname(p.name, p.email),
               'seite', case when p.role::text = 'disposition' then 'dispo' else 'baustelle' end,
               'mein', n.von = ich,
               'text', case when n.zurueckgezogen_am is null then n.text end,
               'zurueckgezogen', n.zurueckgezogen_am is not null,
               'gelesen', n.von = ich or exists (select 1 from public.team_alle_gelesen g where g.nachricht_id = n.id and g.profil = ich))
             order by n.ts)
        from public.team_alle_nachrichten n join public.profiles p on p.id = n.von
       where p_seit is null or n.ts > p_seit), '[]'::jsonb),
    'zaehler', jsonb_build_object(
      'dispo',     (select count(*) from public.profiles p where p.role::text = 'disposition' and public.team_alle_mitglied(p.id)),
      'baustelle', (select count(*) from public.profiles p where p.role::text = 'mitarbeiter' and public.team_alle_mitglied(p.id))));
end $$;
revoke all on function public.team_alle_lesen(timestamptz) from public, anon;
grant execute on function public.team_alle_lesen(timestamptz) to authenticated, service_role;

create or replace function public.team_alle_senden(p_id text, p_text text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich   uuid := auth.uid();
  v_neu boolean;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_text is null or char_length(btrim(p_text)) not between 1 and 2000 then
    raise exception 'Text fehlt oder zu lang' using errcode = '22023';
  end if;
  insert into public.team_alle_nachrichten (id, von, text) values (p_id, ich, btrim(p_text))
  on conflict (id) do nothing
  returning true into v_neu;
  if coalesce(v_neu, false) then return jsonb_build_object('id', p_id, 'neu', true); end if;
  if exists (select 1 from public.team_alle_nachrichten n where n.id = p_id and n.von = ich) then
    return jsonb_build_object('id', p_id, 'neu', false);
  end if;
  raise exception 'Keine Berechtigung' using errcode = '42501';
end $$;
revoke all on function public.team_alle_senden(text, text) from public, anon;
grant execute on function public.team_alle_senden(text, text) to authenticated, service_role;

create or replace function public.team_alle_gelesen_setzen(p_ids text[])
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_zahl integer;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  insert into public.team_alle_gelesen (nachricht_id, profil)
  select n.id, ich from public.team_alle_nachrichten n where n.id = any (coalesce(p_ids, '{}'))
  on conflict (nachricht_id, profil) do nothing;
  get diagnostics v_zahl = row_count;
  return v_zahl;
end $$;
revoke all on function public.team_alle_gelesen_setzen(text[]) from public, anon;
grant execute on function public.team_alle_gelesen_setzen(text[]) to authenticated, service_role;

create or replace function public.team_alle_zurueckziehen(p_id text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_zahl integer;
begin
  if ich is null or not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  update public.team_alle_nachrichten set zurueckgezogen_am = now()
   where id = p_id and von = ich and zurueckgezogen_am is null;
  get diagnostics v_zahl = row_count;
  return v_zahl > 0;
end $$;
revoke all on function public.team_alle_zurueckziehen(text) from public, anon;
grant execute on function public.team_alle_zurueckziehen(text) to authenticated, service_role;

comment on table public.team_alle_nachrichten is
  '07.11.2026 · Team-Chat T2-i « Alle Mitarbeiter » : nur über team_alle_* (Mitglied = aktives Dispo- oder Mitarbeiter-Konto, kein Testkonto). Nur Text. Kein DELETE, kein Push.';
