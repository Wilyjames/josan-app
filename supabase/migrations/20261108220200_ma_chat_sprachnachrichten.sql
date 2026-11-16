-- =============================================================================
-- LAUF 4 · B.ma2 · t-3 — DIE SPRACHNACHRICHT IM CHAT DES MITARBEITERS
-- (07.11.2026, voie hotfix, décision de Wilfrid, registre 8ost-7 ; plage A
-- 20261108220000-221999). Côté MA seulement : rien pour Team DISPO (son module
-- audio/ reste à lui, non touché).
-- =============================================================================
-- QUOI : dans un fil du chat (chat:konv:<id>, démo comprise), un Mitarbeiter
--  enregistre un message vocal et l'envoie ; les membres du fil l'écoutent.
--  Le son vit ICI (pas dans le KV, pas dans un bucket) ; le fil porte un
--  message « 🎤 Sprachnachricht (m:ss) » avec `sprache: { id, dauerMs, … }`.
--
-- STOCKAGE BORNÉ :
--  · 1 000 000 octets au plus par message, de 0,3 à 120 s ;
--  · formats : audio/webm, audio/ogg, audio/mp4, audio/mpeg (avec ou sans
--    ;codecs=opus) — l'en-tête des octets doit correspondre au format annoncé ;
--  · 30 messages et 15 000 000 octets par personne et 24 h ;
--  · retirer (l'auteur) VIDE le son et archive la ligne : rien ne s'efface.
--
-- DROITS (modèle 20261108203100 team_reaktionen : la porte est CELLE DU FIL) :
--  · table ma_chat_sprachnachrichten : RLS active, AUCUNE policy, tout révoqué
--    (public, anon, authenticated) ; seules les RPC SECURITY DEFINER y touchent ;
--  · un compte Mitarbeiter ACTIF, jamais un Testkonto (team_ma_konto) ; jamais anon ;
--  · ABLEGEN : le fil EXISTE et l'appelant y ÉCRIT (app_state_schreibbar) ;
--  · LESEN(id) : le fil du message existe et l'appelant le LIT (app_state_lesbar) ;
--    absent, archivé ou illisible répondent pareil (42501) : aucun oracle ;
--  · ARCHIVIEREN : l'auteur seul.
--
-- Rejouable (if not exists / create or replace / on conflict).
-- ROLLBACK :
--   drop function if exists public.ma_chat_sprache_archivieren(text);
--   drop function if exists public.ma_chat_sprache_lesen(text);
--   drop function if exists public.ma_chat_sprache_ablegen(text, text, text, integer, text, integer[]);
--   drop function if exists public.ma_chat_sprache_kopf_passt(text, bytea);
--   delete from public.tabellen_klassen where tabelle = 'ma_chat_sprachnachrichten';
--   drop table if exists public.ma_chat_sprachnachrichten;
-- Banc : src/__tests__/ma-chat-plus/sprache-pglite.test.js
--        (mutant SPRACHE_MUTANT=ablegen|lesen : sans le contrôle de membre, le banc tombe).
-- =============================================================================

create table if not exists public.ma_chat_sprachnachrichten (
  id            text primary key check (id ~ '^[A-Za-z0-9_-]{6,80}$'),
  schluessel    text not null check (schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$'),
  von           uuid not null references public.profiles (id) on delete cascade,
  mime          text not null check (mime in ('audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg', 'audio/mp4', 'audio/mpeg')),
  dauer_ms      integer not null check (dauer_ms between 300 and 120000),
  groesse       integer not null check (groesse between 1 and 1000000),
  daten         bytea,
  wellenform    integer[] not null default '{}' check (cardinality(wellenform) <= 64),
  am            timestamptz not null default now(),
  archiviert_am timestamptz,
  check ((archiviert_am is null and daten is not null and octet_length(daten) = groesse)
      or (archiviert_am is not null and daten is null))
);
create index if not exists ma_chat_sprachnachrichten_von on public.ma_chat_sprachnachrichten (von, am);
create index if not exists ma_chat_sprachnachrichten_faden on public.ma_chat_sprachnachrichten (schluessel);

alter table public.ma_chat_sprachnachrichten enable row level security;
revoke all on public.ma_chat_sprachnachrichten from public, anon, authenticated;
comment on table public.ma_chat_sprachnachrichten is
  'B.ma2 t-3, 07.11.2026 : le son d''une Sprachnachricht du chat MA (≤ 1 Mo, ≤ 120 s). RLS sans policy : '
  'seules ma_chat_sprache_ablegen / _lesen / _archivieren (security definer) y touchent ; lecture réservée aux membres du fil.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('ma_chat_sprachnachrichten', 'betrieb',
   'B.ma2 t-3 (07.11.2026) : le son d une Sprachnachricht posée dans un fil du chat MA. Saisie du quotidien, comme les fils ; '
   'retirée par son auteur, elle est vidée et archivée.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- L'en-tête des octets correspond au format annoncé (intern).
-- ------------------------------------------------------------
create or replace function public.ma_chat_sprache_kopf_passt(p_mime text, p_daten bytea)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select case
    when p_daten is null or octet_length(p_daten) < 12 then false
    when p_mime like 'audio/webm%' then substring(p_daten from 1 for 4) = '\x1a45dfa3'::bytea
    when p_mime like 'audio/ogg%'  then substring(p_daten from 1 for 4) = '\x4f676753'::bytea   -- « OggS »
    when p_mime = 'audio/mp4'      then substring(p_daten from 5 for 4) = '\x66747970'::bytea   -- « ftyp »
    when p_mime = 'audio/mpeg'     then substring(p_daten from 1 for 3) = '\x494433'::bytea     -- « ID3 »
                                     or (get_byte(p_daten, 0) = 255 and get_byte(p_daten, 1) >= 224)
    else false end;
$$;
revoke execute on function public.ma_chat_sprache_kopf_passt(text, bytea) from public, anon, authenticated;
grant execute on function public.ma_chat_sprache_kopf_passt(text, bytea) to service_role;

-- ------------------------------------------------------------
-- ABLEGEN : le son en base64 ; rend l'id.
-- ------------------------------------------------------------
create or replace function public.ma_chat_sprache_ablegen(p_schluessel text, p_id text, p_mime text, p_dauer_ms integer,
                                                          p_daten_b64 text, p_wellenform integer[] default '{}')
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  roh  bytea;
  alt  public.ma_chat_sprachnachrichten;
  w    integer[];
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
    raise exception 'Sprachnachricht-Id ungültig' using errcode = '22023';
  end if;
  if p_mime is null or p_mime not in ('audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg', 'audio/mp4', 'audio/mpeg') then
    raise exception 'Audioformat nicht erlaubt' using errcode = '22023';
  end if;
  if p_dauer_ms is null or p_dauer_ms < 300 or p_dauer_ms > 120000 then
    raise exception 'Sprachnachricht zu kurz oder zu lang' using errcode = '22023';
  end if;
  if p_daten_b64 is null or char_length(p_daten_b64) > 1400000 then
    raise exception 'Sprachnachricht zu groß' using errcode = '22023';
  end if;
  begin
    roh := decode(p_daten_b64, 'base64');
  exception when others then
    raise exception 'Sprachnachricht unlesbar' using errcode = '22023';
  end;
  if octet_length(roh) < 1 or octet_length(roh) > 1000000 then
    raise exception 'Sprachnachricht zu groß' using errcode = '22023';
  end if;
  if not public.ma_chat_sprache_kopf_passt(p_mime, roh) then
    raise exception 'Audioformat passt nicht' using errcode = '22023';
  end if;
  w := coalesce(p_wellenform, '{}'::integer[]);
  if cardinality(w) > 64 or exists (select 1 from unnest(w) x where x is null or x < 0 or x > 100) then
    raise exception 'Wellenform ungültig' using errcode = '22023';
  end if;
  -- rejeu du même envoi (même id, même auteur, même fil) : rendu tel quel
  select * into alt from public.ma_chat_sprachnachrichten s where s.id = p_id;
  if found then
    if alt.von = ich and alt.schluessel = p_schluessel then return alt.id; end if;
    raise exception 'Sprachnachricht-Id vergeben' using errcode = '22023';
  end if;
  if (select count(*) from public.ma_chat_sprachnachrichten s where s.von = ich and s.am > now() - interval '24 hours') >= 30
     or (select coalesce(sum(s.groesse), 0) from public.ma_chat_sprachnachrichten s
          where s.von = ich and s.am > now() - interval '24 hours') + octet_length(roh) > 15000000 then
    raise exception 'Zu viele Sprachnachrichten heute' using errcode = '54000';
  end if;
  insert into public.ma_chat_sprachnachrichten (id, schluessel, von, mime, dauer_ms, groesse, daten, wellenform)
  values (p_id, p_schluessel, ich, p_mime, p_dauer_ms, octet_length(roh), roh, w);
  return p_id;
end;
$$;
revoke execute on function public.ma_chat_sprache_ablegen(text, text, text, integer, text, integer[]) from public, anon;
grant execute on function public.ma_chat_sprache_ablegen(text, text, text, integer, text, integer[]) to authenticated, service_role;

-- ------------------------------------------------------------
-- LESEN : le son d'UN message, pour un membre du fil seulement.
-- ------------------------------------------------------------
create or replace function public.ma_chat_sprache_lesen(p_id text)
returns table (mime text, dauer_ms integer, daten_b64 text, wellenform integer[])
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  s   public.ma_chat_sprachnachrichten;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into s from public.ma_chat_sprachnachrichten x where x.id = p_id;
  -- absent, archivé ou fil illisible : la même réponse (pas d'oracle d'existence)
  if not found or s.archiviert_am is not null
     or not exists (select 1 from public.app_state a where a.key = s.schluessel)
     or not public.app_state_lesbar(s.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query select s.mime, s.dauer_ms, translate(encode(s.daten, 'base64'), E'\n', ''), s.wellenform;   -- sans les retours de ligne d'encode
end;
$$;
revoke execute on function public.ma_chat_sprache_lesen(text) from public, anon;
grant execute on function public.ma_chat_sprache_lesen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- ARCHIVIEREN : l'auteur retire son message ; le son est vidé, la ligne reste.
-- ------------------------------------------------------------
create or replace function public.ma_chat_sprache_archivieren(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if not exists (select 1 from public.ma_chat_sprachnachrichten x where x.id = p_id and x.von = ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.ma_chat_sprachnachrichten x set daten = null, archiviert_am = coalesce(x.archiviert_am, now())
   where x.id = p_id and x.von = ich;
end;
$$;
revoke execute on function public.ma_chat_sprache_archivieren(text) from public, anon;
grant execute on function public.ma_chat_sprache_archivieren(text) to authenticated, service_role;
