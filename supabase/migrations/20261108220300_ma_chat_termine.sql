-- =============================================================================
-- LAUF 4 · B.ma2 · t-4 — LE TERMIN (RSVP) DANS LE FIL DU CHAT MITARBEITER
-- (07.11.2026, voie hotfix ; lot A dl9l « RSVP / événement dans le fil, en plus
-- des sondages » ; maquette Team partie MA : « Termin erstellen », carte au
-- calendrier, « Zusagen / Zugesagt ✓ » ; plage A 20261108220000-221999).
-- Côté MA seulement : rien pour Team DISPO.
-- =============================================================================
-- QUOI : dans un fil chat:konv:<id> (démo comprise), un Mitarbeiter pose un
--  Termin : un nom (1–80), un début (de maintenant − 1 jour à + 365 jours), un
--  lieu facultatif (1–60). Les membres du fil sagen zu (ou retirent leur
--  Zusage) ; l'auteur peut l'annuler (« abgesagt » : la ligne reste, plus
--  personne ne répond). Le fil porte un message « 📅 Termin: … » avec `terminId`.
--
-- DROITS (modèle 20261108220100 ma_chat_umfragen : la porte est CELLE DU FIL) :
--  · tables ma_chat_termine / ma_chat_termin_zusagen : RLS active, AUCUNE
--    policy, tout révoqué (public, anon, authenticated) ; seules les RPC
--    SECURITY DEFINER lisent et écrivent ;
--  · compte Mitarbeiter ACTIF, jamais un Testkonto (team_ma_konto) ; jamais anon ;
--  · ANLEGEN : le fil EXISTE et l'appelant y ÉCRIT (app_state_schreibbar) ;
--    20 Termine par personne et 24 h au plus ;
--  · ZUSAGEN : le fil du Termin existe et l'appelant y ÉCRIT ; Termin non annulé ;
--    SA réponse seulement ; retirer = la ligne reste, zugesagt = false ;
--  · ABSAGEN : l'auteur seul, s'il écrit encore dans le fil ;
--  · LESEN : le fil existe et l'appelant le LIT (app_state_lesbar).
--  · PAS D'ORACLE (remarque 1 de C.aud-droits sur t-2, 98vh) : un id inconnu et
--    le Termin d'un fil étranger répondent tous deux 42501.
--
-- Rejouable (if not exists / create or replace / on conflict).
-- ROLLBACK :
--   drop function if exists public.ma_chat_termine_lesen(text);
--   drop function if exists public.ma_chat_termin_absagen(text);
--   drop function if exists public.ma_chat_termin_zusagen(text, boolean);
--   drop function if exists public.ma_chat_termin_anlegen(text, text, text, timestamptz, text);
--   delete from public.tabellen_klassen where tabelle in ('ma_chat_termine', 'ma_chat_termin_zusagen');
--   drop table if exists public.ma_chat_termin_zusagen; drop table if exists public.ma_chat_termine;
-- Banc : src/__tests__/ma-chat-plus/termine-pglite.test.js
--        (mutant TERMIN_MUTANT=anlegen|zusagen|lesen : sans le contrôle de membre, le banc tombe).
-- =============================================================================

create table if not exists public.ma_chat_termine (
  id          text primary key check (id ~ '^[A-Za-z0-9_-]{6,80}$'),
  schluessel  text not null check (schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$'),
  titel       text not null check (char_length(titel) between 1 and 80 and titel !~ '[[:cntrl:]]'),
  beginn      timestamptz not null,
  ort         text check (ort is null or (char_length(ort) between 1 and 60 and ort !~ '[[:cntrl:]]')),
  von         uuid not null references public.profiles (id) on delete cascade,
  am          timestamptz not null default now(),
  abgesagt_am timestamptz
);
create index if not exists ma_chat_termine_faden on public.ma_chat_termine (schluessel);
create index if not exists ma_chat_termine_von on public.ma_chat_termine (von, am);

create table if not exists public.ma_chat_termin_zusagen (
  termin    text not null references public.ma_chat_termine (id) on delete cascade,
  profil    uuid not null references public.profiles (id) on delete cascade,
  zugesagt  boolean not null default true,
  am        timestamptz not null default now(),
  primary key (termin, profil)
);
create index if not exists ma_chat_termin_zusagen_profil on public.ma_chat_termin_zusagen (profil);

alter table public.ma_chat_termine enable row level security;
alter table public.ma_chat_termin_zusagen enable row level security;
revoke all on public.ma_chat_termine from public, anon, authenticated;
revoke all on public.ma_chat_termin_zusagen from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('ma_chat_termine', 'betrieb',
   'B.ma2 t-4 (07.11.2026) : un Termin posé dans un fil du chat MA (chat:konv:<id>). Saisie du quotidien, comme les fils.',
   null, 1),
  ('ma_chat_termin_zusagen', 'betrieb',
   'B.ma2 t-4 (07.11.2026) : la Zusage d un membre du fil à un Termin (une ligne par personne ; retirée = zugesagt false).',
   null, 2)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- ANLEGEN
-- ------------------------------------------------------------
create or replace function public.ma_chat_termin_anlegen(p_schluessel text, p_id text, p_titel text, p_beginn timestamptz, p_ort text default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  t   text := nullif(btrim(regexp_replace(coalesce(p_titel, ''), '[[:space:]]+', ' ', 'g')), '');
  o   text := nullif(btrim(regexp_replace(coalesce(p_ort, ''), '[[:space:]]+', ' ', 'g')), '');
  alt public.ma_chat_termine;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel is null or public.app_state_grundschluessel(p_schluessel) not like 'chat:konv:%' then
    raise exception 'Kein Chat-Faden' using errcode = '22023';
  end if;
  if not exists (select 1 from public.app_state a where a.key = p_schluessel)
     or not public.app_state_schreibbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{6,80}$' then
    raise exception 'Termin-Id ungültig' using errcode = '22023';
  end if;
  if t is null or char_length(t) > 80 or t ~ '[[:cntrl:]]' then
    raise exception 'Name des Termins fehlt oder zu lang' using errcode = '22023';
  end if;
  if o is not null and (char_length(o) > 60 or o ~ '[[:cntrl:]]') then
    raise exception 'Ort zu lang' using errcode = '22023';
  end if;
  if p_beginn is null or p_beginn < now() - interval '1 day' or p_beginn > now() + interval '365 days' then
    raise exception 'Termin-Zeit ungültig' using errcode = '22023';
  end if;
  -- rejeu du même envoi (même id, même auteur, même fil) : rendu tel quel
  select * into alt from public.ma_chat_termine x where x.id = p_id;
  if found then
    if alt.von = ich and alt.schluessel = p_schluessel then return alt.id; end if;
    raise exception 'Termin-Id vergeben' using errcode = '22023';
  end if;
  if (select count(*) from public.ma_chat_termine x where x.von = ich and x.am > now() - interval '24 hours') >= 20 then
    raise exception 'Zu viele Termine heute' using errcode = '54000';
  end if;
  insert into public.ma_chat_termine (id, schluessel, titel, beginn, ort, von)
  values (p_id, p_schluessel, t, p_beginn, o, ich);
  return p_id;
end;
$$;
revoke execute on function public.ma_chat_termin_anlegen(text, text, text, timestamptz, text) from public, anon;
grant execute on function public.ma_chat_termin_anlegen(text, text, text, timestamptz, text) to authenticated, service_role;

-- ------------------------------------------------------------
-- ZUSAGEN : p_ja = true (zusagen) / false (Zusage zurücknehmen).
-- ------------------------------------------------------------
create or replace function public.ma_chat_termin_zusagen(p_id text, p_ja boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  x   public.ma_chat_termine;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into x from public.ma_chat_termine t where t.id = p_id;
  -- inconnu ou fil étranger : la même réponse (pas d'oracle d'existence)
  if not found
     or not exists (select 1 from public.app_state a where a.key = x.schluessel)
     or not public.app_state_schreibbar(x.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if x.abgesagt_am is not null then
    raise exception 'Termin abgesagt' using errcode = '22023';
  end if;
  insert into public.ma_chat_termin_zusagen as z (termin, profil, zugesagt, am)
  values (x.id, ich, coalesce(p_ja, false), now())
  on conflict (termin, profil) do update set zugesagt = excluded.zugesagt, am = now();
end;
$$;
revoke execute on function public.ma_chat_termin_zusagen(text, boolean) from public, anon;
grant execute on function public.ma_chat_termin_zusagen(text, boolean) to authenticated, service_role;

-- ------------------------------------------------------------
-- ABSAGEN : l'auteur seul ; le Termin reste lisible, marqué abgesagt.
-- ------------------------------------------------------------
create or replace function public.ma_chat_termin_absagen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  x   public.ma_chat_termine;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into x from public.ma_chat_termine t where t.id = p_id;
  if not found or x.von <> ich
     or not exists (select 1 from public.app_state a where a.key = x.schluessel)
     or not public.app_state_schreibbar(x.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.ma_chat_termine t set abgesagt_am = coalesce(t.abgesagt_am, now()) where t.id = x.id;
end;
$$;
revoke execute on function public.ma_chat_termin_absagen(text) from public, anon;
grant execute on function public.ma_chat_termin_absagen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- LESEN : les Termine d'un fil, avec le compte, MA réponse et les noms.
-- ------------------------------------------------------------
create or replace function public.ma_chat_termine_lesen(p_schluessel text)
returns table (id text, titel text, beginn timestamptz, ort text, von_name text, eigene boolean,
               abgesagt boolean, zusagen integer, meine boolean, namen jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel is null or public.app_state_grundschluessel(p_schluessel) not like 'chat:konv:%' then
    raise exception 'Kein Chat-Faden' using errcode = '22023';
  end if;
  if not exists (select 1 from public.app_state a where a.key = p_schluessel)
     or not public.app_state_lesbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query
    select t.id, t.titel, t.beginn, t.ort,
           public.team_anzeige_name(pv.name, pv.email),
           t.von = ich, t.abgesagt_am is not null,
           (select count(*)::integer from public.ma_chat_termin_zusagen z where z.termin = t.id and z.zugesagt),
           coalesce((select z.zugesagt from public.ma_chat_termin_zusagen z where z.termin = t.id and z.profil = ich), false),
           coalesce((select jsonb_agg(public.team_anzeige_name(p.name, p.email) order by z.am)
                       from public.ma_chat_termin_zusagen z join public.profiles p on p.id = z.profil
                      where z.termin = t.id and z.zugesagt), '[]'::jsonb)
      from public.ma_chat_termine t
      left join public.profiles pv on pv.id = t.von
     where t.schluessel = p_schluessel
     order by t.beginn, t.id;
end;
$$;
revoke execute on function public.ma_chat_termine_lesen(text) from public, anon;
grant execute on function public.ma_chat_termine_lesen(text) to authenticated, service_role;
