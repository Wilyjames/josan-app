-- =============================================================================
-- LAUF 4 · B.ma2 · t-1 — DER PERSÖNLICHE STATUS IM CHAT DES MITARBEITERS
-- (07.11.2026, voie hotfix, décision de Wilfrid, registre 8ost-5 ; plage A
-- 20261108220000-221999). Côté MA seulement : rien pour Team DISPO.
-- =============================================================================
-- QUOI : un Mitarbeiter pose un statut court — un emoji d'une liste fixe et/ou
--  un texte de 60 signes au plus, éventuellement jusqu'à une heure (« heute ») —
--  qui se lit À CÔTÉ DE SON NOM dans les fils du chat. Il INFORME ; il ne
--  remplace ni le check-in (ma_checkin_status) ni « Nicht stören »
--  (ma_nicht_stoeren), qu'il ne touche pas.
--
-- DROITS (modèle 20261108203100 team_reaktionen) :
--  · table ma_chat_status : RLS active, AUCUNE policy, tout révoqué (public,
--    anon, authenticated) — seules les RPC SECURITY DEFINER lisent et écrivent ;
--  · ma_chat_status_setzen : le profil est TOUJOURS auth.uid(), un compte
--    Mitarbeiter ACTIF, jamais un Testkonto (team_ma_konto) ; personne ne pose
--    le statut d'un autre ; tout vide = statut retiré (la ligne reste, vidée) ;
--  · ma_chat_status_meiner : le sien seulement ;
--  · ma_chat_status_lesen(schluessel) : SEULS LES MEMBRES DU FIL — le fil doit
--    EXISTER (app_state) et se lire par l'appelant (app_state_lesbar, la porte
--    du fil, la même que pour lire ses messages) ; il rend le statut des seuls
--    auteurs de CE fil (vonId = mitarbeiter_id), actifs, non échus.
--  · jamais anon (revoke execute from public, anon).
--
-- Rejouable (if not exists / create or replace / on conflict).
-- ROLLBACK :
--   drop function if exists public.ma_chat_status_lesen(text);
--   drop function if exists public.ma_chat_status_meiner();
--   drop function if exists public.ma_chat_status_setzen(text, text, timestamptz);
--   delete from public.tabellen_klassen where tabelle = 'ma_chat_status';
--   drop table if exists public.ma_chat_status;
-- Banc : src/__tests__/ma-chat-plus/status-pglite.test.js (mutant STATUS_MUTANT=1).
-- =============================================================================

create table if not exists public.ma_chat_status (
  profil     uuid primary key references public.profiles (id) on delete cascade,
  emoji      text check (emoji is null or emoji in ('🟢', '🚗', '🚧', '☕', '🤒', '🌴', '🔕', '⏰', '👍', '📞')),
  text       text check (text is null or (char_length(text) between 1 and 60 and text !~ '[[:cntrl:]]')),
  bis        timestamptz,
  geaendert_am timestamptz not null default now()
);
alter table public.ma_chat_status enable row level security;
revoke all on public.ma_chat_status from public, anon, authenticated;
comment on table public.ma_chat_status is
  'B.ma2 t-1, 07.11.2026 : statut personnel du Mitarbeiter dans le chat (emoji fixe et/ou 60 signes, échéance facultative). '
  'RLS sans policy : seules ma_chat_status_setzen / _meiner / _lesen (security definer) y touchent ; lecture réservée aux membres du fil.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('ma_chat_status', 'betrieb',
   'B.ma2 t-1 (07.11.2026) : le statut que le Mitarbeiter affiche à côté de son nom dans le chat. '
   'Saisie du quotidien, sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- POSER (ou retirer) SON statut.
-- ------------------------------------------------------------
create or replace function public.ma_chat_status_setzen(p_emoji text, p_text text, p_bis timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  e   text := nullif(btrim(coalesce(p_emoji, '')), '');
  t   text := nullif(btrim(regexp_replace(coalesce(p_text, ''), '[[:space:]]+', ' ', 'g')), '');
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if e is not null and e not in ('🟢', '🚗', '🚧', '☕', '🤒', '🌴', '🔕', '⏰', '👍', '📞') then
    raise exception 'Status-Emoji nicht erlaubt' using errcode = '22023';
  end if;
  if t is not null and (char_length(t) > 60 or t ~ '[[:cntrl:]]') then
    raise exception 'Status-Text zu lang' using errcode = '22023';
  end if;
  if p_bis is not null and (p_bis <= now() or p_bis > now() + interval '8 days') then
    raise exception 'Status-Ende ungültig' using errcode = '22023';
  end if;
  insert into public.ma_chat_status as s (profil, emoji, text, bis, geaendert_am)
  values (ich, e, t, case when e is null and t is null then null else p_bis end, now())
  on conflict (profil) do update
    set emoji = excluded.emoji, text = excluded.text, bis = excluded.bis, geaendert_am = now();
  return jsonb_build_object('emoji', e, 'text', t, 'bis', case when e is null and t is null then null else p_bis end);
end;
$$;
revoke execute on function public.ma_chat_status_setzen(text, text, timestamptz) from public, anon;
grant execute on function public.ma_chat_status_setzen(text, text, timestamptz) to authenticated, service_role;

-- ------------------------------------------------------------
-- LIRE LE SIEN (l'éditeur « Mein Status »).
-- ------------------------------------------------------------
create or replace function public.ma_chat_status_meiner()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  r   public.ma_chat_status;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into r from public.ma_chat_status s
   where s.profil = ich and (s.bis is null or s.bis > now()) and (s.emoji is not null or s.text is not null);
  if not found then return null; end if;
  return jsonb_build_object('emoji', r.emoji, 'text', r.text, 'bis', r.bis);
end;
$$;
revoke execute on function public.ma_chat_status_meiner() from public, anon;
grant execute on function public.ma_chat_status_meiner() to authenticated, service_role;

-- ------------------------------------------------------------
-- LIRE LES STATUTS D'UN FIL : membres du fil seulement, auteurs du fil seulement.
-- ------------------------------------------------------------
create or replace function public.ma_chat_status_lesen(p_schluessel text)
returns table (ma_id text, emoji text, status_text text, bis timestamptz)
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
  -- la porte du fil : il existe, et l'appelant le lit (un fil neuf ne se « lit » pas ici)
  if not exists (select 1 from public.app_state a where a.key = p_schluessel)
     or not public.app_state_lesbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query
    select p.mitarbeiter_id, s.emoji, s.text, s.bis
      from public.ma_chat_status s
      join public.profiles p on p.id = s.profil
     where (s.emoji is not null or s.text is not null)
       and (s.bis is null or s.bis > now())
       and public.team_ma_konto(p.id)
       and p.mitarbeiter_id is not null
       and p.mitarbeiter_id in (
         select btrim(n ->> 'vonId')
           from public.app_state a
          cross join lateral jsonb_array_elements(
            case when jsonb_typeof(public.app_state_ma_json(a.value) -> 'messages') = 'array'
                 then public.app_state_ma_json(a.value) -> 'messages' else '[]'::jsonb end) n
          where a.key = p_schluessel)
     order by p.mitarbeiter_id;
end;
$$;
revoke execute on function public.ma_chat_status_lesen(text) from public, anon;
grant execute on function public.ma_chat_status_lesen(text) to authenticated, service_role;
