-- =============================================================================
-- LAUF 4 · B.k7-s · Team DISPO, part serveur — lot y6dp (A), point b :
-- team_reaktion_* accepte aussi le fil « Alle Mitarbeiter » (pas seulement
-- chat:konv:%) (08.11.2026 ; manque n° 2 de KOMM-DESIGN-4 ; plage 260500-260999).
-- =============================================================================
-- QUOI (rejouable) :
--  ① clé dédiée 'team:alle' dans team_reaktionen : la CHECK de schluessel
--     l'admet en plus de chat:konv ; nachricht_id = une id de
--     team_alle_nachrichten. Aucune table neuve.
--  ② team_reaktion_nachricht_da : + un message Alle existant et NON retiré.
--  ③ team_reaktion_setzen / team_reaktionen_lesen : pour 'team:alle', la porte
--     est CELLE DU FIL (team_alle_mitglied, 202200 : actif, Dispo ou MA, pas de
--     Testkonto) ; pour chat:konv, rien ne change (mêmes lignes qu'en 203100).
--  ④ AUCUN DELETE NEUF : sur 'team:alle', retirer sa réaction garde la ligne
--     (emoji null, colonne rendue nullable ; la CHECK des emojis tient) ;
--     lesen ignore emoji null et les réactions d'un message retiré. Le DELETE
--     de 203100 (retrait sur chat:konv) est recopié tel quel, inchangé.
--  ⑤ (A, 08.11.2026, re-revue C.aud-droits) : ✅ s'ajoute aux emojis permis —
--     sept emojis fixes, dans team_reaktion_setzen ET dans la CHECK de table
--     team_reaktionen_emoji_check (203100), remplacée de façon rejouable. Pour
--     les deux fils (chat:konv et team:alle). Rien d'autre ne change.
--  Le profil vient toujours de auth.uid() ; sept emojis fixes ; jamais anon.
-- DROITS : objets existants seulement (droits-fuites : team_reaktion_setzen,
--  team_reaktionen_lesen, team_reaktion_nachricht_da, team_reaktionen) ; grants
--  inchangés. Un MA lit les réactions du fil Alle parce qu'il lit le fil (D6).
-- ROLLBACK : rejouer les trois fonctions de 20261108203100 ;
--   alter table public.team_reaktionen drop constraint team_reaktionen_schluessel_check,
--     add constraint team_reaktionen_schluessel_check check (schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$');
--   (les lignes 'team:alle' doivent être archivées avant ; emoji not null : idem.)
--   ⑤ : les lignes à ✅ archivées avant, puis
--   alter table public.team_reaktionen drop constraint team_reaktionen_emoji_check,
--     add constraint team_reaktionen_emoji_check check (emoji in ('👍', '❤️', '😂', '😮', '😢', '🙏'));
-- Banc : src/__tests__/team-dispo-server-k7/reaktion-alle-pglite.test.js.
-- =============================================================================

alter table public.team_reaktionen alter column emoji drop not null;
do $do$ begin
  if exists (select 1 from pg_constraint where conname = 'team_reaktionen_schluessel_check'
              and pg_get_constraintdef(oid) not like '%team:alle%') then
    alter table public.team_reaktionen drop constraint team_reaktionen_schluessel_check;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'team_reaktionen_schluessel_check') then
    alter table public.team_reaktionen add constraint team_reaktionen_schluessel_check
      check (schluessel = 'team:alle' or schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$');
  end if;
  -- ⑤ ✅ : la CHECK des emojis de 203100 (six) cède la place à la même liste plus ✅ (null reste admis : retrait Alle)
  if exists (select 1 from pg_constraint where conname = 'team_reaktionen_emoji_check'
              and pg_get_constraintdef(oid) not like '%✅%') then
    alter table public.team_reaktionen drop constraint team_reaktionen_emoji_check;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'team_reaktionen_emoji_check') then
    alter table public.team_reaktionen add constraint team_reaktionen_emoji_check
      check (emoji in ('👍', '❤️', '😂', '😮', '😢', '🙏', '✅'));
  end if;
end $do$;

create or replace function public.team_reaktion_nachricht_da(p_schluessel text, p_nachricht text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.app_state s
     cross join lateral jsonb_array_elements(
       case when jsonb_typeof(public.app_state_ma_json(s.value) -> 'messages') = 'array'
            then public.app_state_ma_json(s.value) -> 'messages' else '[]'::jsonb end) n
     where s.key = p_schluessel
       and n ->> 'id' = p_nachricht)
  -- 260700 (y6dp b) : le fil « Alle Mitarbeiter » — un message de team_alle_nachrichten, non retiré.
  or (p_schluessel = 'team:alle'
      and exists (select 1 from public.team_alle_nachrichten a where a.id = p_nachricht and a.zurueckgezogen_am is null));
$$;
revoke execute on function public.team_reaktion_nachricht_da(text, text) from public, anon, authenticated;
grant execute on function public.team_reaktion_nachricht_da(text, text) to service_role;

-- ------------------------------------------------------------
-- SETZEN : p_emoji null oder '' = zurücknehmen. Nur die EIGENE Reaktion.
-- ------------------------------------------------------------
create or replace function public.team_reaktion_setzen(p_schluessel text, p_nachricht text, p_emoji text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  e   text := nullif(btrim(coalesce(p_emoji, '')), '');
begin
  if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel = 'team:alle' then
    -- 260700 (y6dp b) : la porte du fil Alle, pas une neuve (team_alle_mitglied, 202200).
    if not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  else
  if p_schluessel is null or public.app_state_grundschluessel(p_schluessel) not like 'chat:konv:%' then
    raise exception 'Kein Chat-Faden' using errcode = '22023';
  end if;
  if not public.app_state_schreibbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  end if;
  if p_nachricht is null or not public.team_reaktion_nachricht_da(p_schluessel, p_nachricht) then
    raise exception 'Nachricht nicht gefunden' using errcode = '22023';
  end if;
  -- 260700 : sur le fil Alle, le retrait garde la ligne (emoji null) — aucun DELETE neuf.
  if e is null and p_schluessel = 'team:alle' then
    update public.team_reaktionen r set emoji = null, am = now()
     where r.schluessel = p_schluessel and r.nachricht_id = p_nachricht and r.profil = ich;
    return;
  end if;
  if e is null then
    delete from public.team_reaktionen r
     where r.schluessel = p_schluessel and r.nachricht_id = p_nachricht and r.profil = ich;
    return;
  end if;
  if e not in ('👍', '❤️', '😂', '😮', '😢', '🙏', '✅') then   -- ⑤ ✅
    raise exception 'Reaktion nicht erlaubt' using errcode = '22023';
  end if;
  insert into public.team_reaktionen (schluessel, nachricht_id, profil, emoji)
  values (p_schluessel, p_nachricht, ich, e)
  on conflict (schluessel, nachricht_id, profil) do update set emoji = excluded.emoji, am = now();
end;
$$;
revoke execute on function public.team_reaktion_setzen(text, text, text) from public, anon;
grant execute on function public.team_reaktion_setzen(text, text, text) to authenticated, service_role;

-- ------------------------------------------------------------
-- LESEN : je Nachricht und Emoji die Zahl, ob ICH so reagiert habe, und die
-- Namen (wer den Faden liest, liest auch, wer darin schreibt).
-- ------------------------------------------------------------
create or replace function public.team_reaktionen_lesen(p_schluessel text)
returns table (nachricht_id text, emoji text, anzahl integer, meine boolean, namen text[])
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel = 'team:alle' then
    if not public.team_alle_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  else
  if p_schluessel is null or public.app_state_grundschluessel(p_schluessel) not like 'chat:konv:%' then
    raise exception 'Kein Chat-Faden' using errcode = '22023';
  end if;
  if not exists (select 1 from public.app_state s where s.key = p_schluessel)
     or not public.app_state_lesbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  end if;
  return query
    select r.nachricht_id, r.emoji, count(*)::integer, bool_or(r.profil = ich),
           array_agg(public.team_anzeige_name(p.name, p.email) order by r.am)
      from public.team_reaktionen r
      join public.profiles p on p.id = r.profil
     where r.schluessel = p_schluessel
       and r.emoji is not null   -- 260700 : une réaction retirée du fil Alle ne compte pas
       and (p_schluessel <> 'team:alle'   -- 260700 : ni celle d'un message retiré
            or exists (select 1 from public.team_alle_nachrichten a where a.id = r.nachricht_id and a.zurueckgezogen_am is null))
     group by r.nachricht_id, r.emoji
     order by r.nachricht_id, min(r.am);
end;
$$;
revoke execute on function public.team_reaktionen_lesen(text) from public, anon;
grant execute on function public.team_reaktionen_lesen(text) to authenticated, service_role;

