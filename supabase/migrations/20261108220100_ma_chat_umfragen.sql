-- =============================================================================
-- LAUF 4 · B.ma2 · t-2 — DIE UMFRAGE IM CHAT DES MITARBEITERS
-- (07.11.2026, voie hotfix, décision de Wilfrid, registre 8ost-6 ; plage A
-- 20261108220000-221999). Côté MA seulement : rien pour Team DISPO.
-- =============================================================================
-- QUOI : dans un fil du chat (groupe de Baustelle, privé, Abteilung — tout
--  chat:konv:<id>, démo comprise), un Mitarbeiter pose une question avec 2 à 10
--  réponses (une seule ou plusieurs au choix) ; les membres du fil votent,
--  changent ou retirent leur voix ; l'auteur clôt l'Umfrage (elle reste lisible,
--  plus personne ne vote). Le fil porte un message « 📊 Umfrage: … » avec
--  `umfrageId` ; la vérité (question, réponses, voix) vit ICI.
--
-- DROITS (modèle 20261108203100 team_reaktionen : la porte est CELLE DU FIL) :
--  · tables ma_chat_umfragen / ma_chat_umfrage_stimmen : RLS active, AUCUNE
--    policy, tout révoqué (public, anon, authenticated) ; seules les RPC
--    SECURITY DEFINER lisent et écrivent ;
--  · un compte Mitarbeiter ACTIF, jamais un Testkonto (team_ma_konto) ; jamais anon ;
--  · ANLEGEN : le fil EXISTE et l'appelant y ÉCRIT (app_state_schreibbar) ;
--    20 Umfragen par personne et 24 h au plus (stockage borné) ;
--  · ABSTIMMEN : le fil de l'Umfrage existe et l'appelant y ÉCRIT ; Umfrage
--    ouverte ; SA voix seulement (profil = auth.uid()) ; vide = voix retirée
--    (la ligne reste, vidée : on n'efface pas) ;
--  · SCHLIESSEN : l'auteur seul, et seulement s'il écrit encore dans le fil ;
--  · LESEN : le fil existe et l'appelant le LIT (app_state_lesbar) ; les noms
--    des votants se lisent comme les noms des auteurs du fil.
--
-- Rejouable (if not exists / create or replace / on conflict).
-- ROLLBACK :
--   drop function if exists public.ma_chat_umfragen_lesen(text);
--   drop function if exists public.ma_chat_umfrage_schliessen(text);
--   drop function if exists public.ma_chat_umfrage_abstimmen(text, int[]);
--   drop function if exists public.ma_chat_umfrage_anlegen(text, text, text, text[], boolean);
--   delete from public.tabellen_klassen where tabelle in ('ma_chat_umfragen', 'ma_chat_umfrage_stimmen');
--   drop table if exists public.ma_chat_umfrage_stimmen; drop table if exists public.ma_chat_umfragen;
-- Banc : src/__tests__/ma-chat-plus/umfragen-pglite.test.js
--        (mutant UMFRAGE_MUTANT=lesen|abstimmen|anlegen : sans le contrôle de membre, le banc tombe).
-- =============================================================================

create table if not exists public.ma_chat_umfragen (
  id            text primary key check (id ~ '^[A-Za-z0-9_-]{6,80}$'),
  schluessel    text not null check (schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$'),
  frage         text not null check (char_length(frage) between 1 and 200 and frage !~ '[[:cntrl:]]'),
  optionen      text[] not null check (cardinality(optionen) between 2 and 10),
  mehrfach      boolean not null default false,
  von           uuid not null references public.profiles (id) on delete cascade,
  am            timestamptz not null default now(),
  geschlossen_am timestamptz
);
create index if not exists ma_chat_umfragen_faden on public.ma_chat_umfragen (schluessel);
create index if not exists ma_chat_umfragen_von on public.ma_chat_umfragen (von, am);

create table if not exists public.ma_chat_umfrage_stimmen (
  umfrage  text not null references public.ma_chat_umfragen (id) on delete cascade,
  profil   uuid not null references public.profiles (id) on delete cascade,
  optionen int[] not null default '{}' check (cardinality(optionen) <= 10),
  am       timestamptz not null default now(),
  primary key (umfrage, profil)
);
create index if not exists ma_chat_umfrage_stimmen_profil on public.ma_chat_umfrage_stimmen (profil);

alter table public.ma_chat_umfragen enable row level security;
alter table public.ma_chat_umfrage_stimmen enable row level security;
revoke all on public.ma_chat_umfragen from public, anon, authenticated;
revoke all on public.ma_chat_umfrage_stimmen from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('ma_chat_umfragen', 'betrieb',
   'B.ma2 t-2 (07.11.2026) : une Umfrage posée dans un fil du chat MA (chat:konv:<id>). Saisie du quotidien, comme les fils.',
   null, 1),
  ('ma_chat_umfrage_stimmen', 'betrieb',
   'B.ma2 t-2 (07.11.2026) : la voix d un membre du fil sur une Umfrage (une ligne par personne, vidée quand il la retire).',
   null, 2)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- Le fil existe et l'appelant y écrit (intern, jamais du client).
-- ------------------------------------------------------------
create or replace function public.ma_chat_umfrage_faden_schreibbar(p_schluessel text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_schluessel is not null
     and public.app_state_grundschluessel(p_schluessel) like 'chat:konv:%'
     and exists (select 1 from public.app_state a where a.key = p_schluessel)
     and public.app_state_schreibbar(p_schluessel);
$$;
revoke execute on function public.ma_chat_umfrage_faden_schreibbar(text) from public, anon, authenticated;
grant execute on function public.ma_chat_umfrage_faden_schreibbar(text) to service_role;

-- ------------------------------------------------------------
-- ANLEGEN
-- ------------------------------------------------------------
create or replace function public.ma_chat_umfrage_anlegen(p_schluessel text, p_id text, p_frage text, p_optionen text[], p_mehrfach boolean default false)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  f    text := nullif(btrim(regexp_replace(coalesce(p_frage, ''), '[[:space:]]+', ' ', 'g')), '');
  opts text[];
  alt  public.ma_chat_umfragen;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel is null or public.app_state_grundschluessel(p_schluessel) not like 'chat:konv:%' then
    raise exception 'Kein Chat-Faden' using errcode = '22023';
  end if;
  if not public.ma_chat_umfrage_faden_schreibbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{6,80}$' then
    raise exception 'Umfrage-Id ungültig' using errcode = '22023';
  end if;
  if f is null or char_length(f) > 200 or f ~ '[[:cntrl:]]' then
    raise exception 'Frage fehlt oder zu lang' using errcode = '22023';
  end if;
  select coalesce(array_agg(o order by n), '{}') into opts
    from (select nullif(btrim(regexp_replace(x, '[[:space:]]+', ' ', 'g')), '') o, n
            from unnest(coalesce(p_optionen, '{}'::text[])) with ordinality u(x, n)) q
   where o is not null;
  if cardinality(opts) < 2 or cardinality(opts) > 10 then
    raise exception 'Zwei bis zehn Antworten' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(opts) o where char_length(o) > 80 or o ~ '[[:cntrl:]]') then
    raise exception 'Antwort zu lang' using errcode = '22023';
  end if;
  if (select count(distinct lower(o)) from unnest(opts) o) <> cardinality(opts) then
    raise exception 'Antworten doppelt' using errcode = '22023';
  end if;
  -- rejeu du même envoi (même id, même auteur, même fil) : rendu tel quel
  select * into alt from public.ma_chat_umfragen u where u.id = p_id;
  if found then
    if alt.von = ich and alt.schluessel = p_schluessel then return alt.id; end if;
    raise exception 'Umfrage-Id vergeben' using errcode = '22023';
  end if;
  if (select count(*) from public.ma_chat_umfragen u where u.von = ich and u.am > now() - interval '24 hours') >= 20 then
    raise exception 'Zu viele Umfragen heute' using errcode = '54000';
  end if;
  insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, mehrfach, von)
  values (p_id, p_schluessel, f, opts, coalesce(p_mehrfach, false), ich);
  return p_id;
end;
$$;
revoke execute on function public.ma_chat_umfrage_anlegen(text, text, text, text[], boolean) from public, anon;
grant execute on function public.ma_chat_umfrage_anlegen(text, text, text, text[], boolean) to authenticated, service_role;

-- ------------------------------------------------------------
-- ABSTIMMEN : p_optionen = les index (0…n-1) choisis ; vide = voix retirée.
-- ------------------------------------------------------------
create or replace function public.ma_chat_umfrage_abstimmen(p_id text, p_optionen int[])
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  u    public.ma_chat_umfragen;
  wahl int[];
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into u from public.ma_chat_umfragen x where x.id = p_id;
  if not found then
    raise exception 'Umfrage nicht gefunden' using errcode = '22023';
  end if;
  if not public.ma_chat_umfrage_faden_schreibbar(u.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if u.geschlossen_am is not null then
    raise exception 'Umfrage beendet' using errcode = '22023';
  end if;
  select coalesce(array_agg(distinct x order by x), '{}') into wahl from unnest(coalesce(p_optionen, '{}'::int[])) x where x is not null;
  if exists (select 1 from unnest(wahl) x where x < 0 or x >= cardinality(u.optionen)) then
    raise exception 'Antwort unbekannt' using errcode = '22023';
  end if;
  if not u.mehrfach and cardinality(wahl) > 1 then
    raise exception 'Nur eine Antwort' using errcode = '22023';
  end if;
  insert into public.ma_chat_umfrage_stimmen as s (umfrage, profil, optionen, am)
  values (u.id, ich, wahl, now())
  on conflict (umfrage, profil) do update set optionen = excluded.optionen, am = now();
end;
$$;
revoke execute on function public.ma_chat_umfrage_abstimmen(text, int[]) from public, anon;
grant execute on function public.ma_chat_umfrage_abstimmen(text, int[]) to authenticated, service_role;

-- ------------------------------------------------------------
-- SCHLIESSEN : l'auteur seul ; l'Umfrage reste lisible (archivée, pas effacée).
-- ------------------------------------------------------------
create or replace function public.ma_chat_umfrage_schliessen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  u   public.ma_chat_umfragen;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into u from public.ma_chat_umfragen x where x.id = p_id;
  if not found then
    raise exception 'Umfrage nicht gefunden' using errcode = '22023';
  end if;
  if u.von <> ich or not public.ma_chat_umfrage_faden_schreibbar(u.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.ma_chat_umfragen x set geschlossen_am = coalesce(x.geschlossen_am, now()) where x.id = u.id;
end;
$$;
revoke execute on function public.ma_chat_umfrage_schliessen(text) from public, anon;
grant execute on function public.ma_chat_umfrage_schliessen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- LESEN : les Umfragen d'un fil, avec les comptes, MA voix et les noms.
-- ------------------------------------------------------------
create or replace function public.ma_chat_umfragen_lesen(p_schluessel text)
returns table (id text, frage text, optionen text[], mehrfach boolean, von_name text, eigene boolean,
               am timestamptz, geschlossen boolean, stimmen integer[], meine integer[], waehler integer, namen jsonb)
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
    select u.id, u.frage, u.optionen, u.mehrfach,
           public.team_anzeige_name(pv.name, pv.email),
           u.von = ich, u.am, u.geschlossen_am is not null,
           (select array_agg((select count(*)::integer from public.ma_chat_umfrage_stimmen s
                               where s.umfrage = u.id and (i - 1) = any (s.optionen)) order by i)
              from generate_series(1, cardinality(u.optionen)) i),
           coalesce((select s.optionen from public.ma_chat_umfrage_stimmen s where s.umfrage = u.id and s.profil = ich), '{}'::int[]),
           (select count(*)::integer from public.ma_chat_umfrage_stimmen s where s.umfrage = u.id and cardinality(s.optionen) > 0),
           (select coalesce(jsonb_agg(coalesce((select jsonb_agg(public.team_anzeige_name(p.name, p.email) order by s.am)
                                                  from public.ma_chat_umfrage_stimmen s join public.profiles p on p.id = s.profil
                                                 where s.umfrage = u.id and (i - 1) = any (s.optionen)), '[]'::jsonb) order by i), '[]'::jsonb)
              from generate_series(1, cardinality(u.optionen)) i)
      from public.ma_chat_umfragen u
      left join public.profiles pv on pv.id = u.von
     where u.schluessel = p_schluessel
     order by u.am, u.id;
end;
$$;
revoke execute on function public.ma_chat_umfragen_lesen(text) from public, anon;
grant execute on function public.ma_chat_umfragen_lesen(text) to authenticated, service_role;
