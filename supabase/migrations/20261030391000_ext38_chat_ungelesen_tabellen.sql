-- =============================================================================
-- EXT-38 · 28.10.2026 · Audit 26.10 P11 (badge de non-lus) — CÔTÉ `tables` :
-- LE COMPTE DE N FILS EN UNE REQUÊTE.
--
-- POURQUOI. En backend `tables`, `useSchichtUnread` (chat/hooks.js) appelle
-- `tables.bilanz` (chat/repository.js) PAR FIL : deux requêtes chacune
-- (letzte_lesung_am du lecteur, puis COUNT des messages). N badges = 2·N
-- allers-retours. Le volet KV (chat_faden_bilanz, EXT-32, 20261030390200) ne
-- touche pas ce chemin.
--
-- CE QUE FAIT chat_ungelesen_tabellen(p_konv) : pour chaque uuid DISTINCT de
-- `p_konv` (200 au plus ; au-delà, rien — le client découpe), une ligne
-- (konversation_id, ungelesen) avec EXACTEMENT la règle de `tables.bilanz` :
--   ungelesen = COUNT(nachrichten) du fil
--               dont autor_id <> auth.uid()      (un auteur NULL ne compte pas,
--                                                 comme le `neq` de PostgREST)
--               et, si le lecteur a une letzte_lesung_am, created_at > celle-ci.
-- Sans lecteur (auth.uid() NULL) : 0 partout (le client ne l'appelle pas).
--
-- LES DROITS NE BOUGENT PAS. SECURITY INVOKER : les deux SELECT passent par la
-- RLS de konversation_teilnehmer et de nachrichten, exactement comme les deux
-- requêtes d'aujourd'hui. Un fil que l'appelant ne lit pas compte 0, comme
-- aujourd'hui. Aucune écriture.
--
-- Le client ne l'appelle que si `app_config.read_from["chat:bilanz"]` vaut
-- "server" (défaut : éteint) ; sinon, si elle manque ou si l'appel tombe, les
-- deux requêtes par fil d'avant. Rejouable.
--
-- ROLLBACK :
--   drop function if exists public.chat_ungelesen_tabellen(uuid[]);
-- =============================================================================

create or replace function public.chat_ungelesen_tabellen(p_konv uuid[])
returns table (konversation_id uuid, ungelesen integer)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with ids as (
    select distinct k as id
      from unnest(case when coalesce(cardinality(p_konv), 0) <= 200 then p_konv else '{}'::uuid[] end) as k
     where k is not null
  )
  select ids.id,
         (select count(*)::int
            from public.nachrichten n
           where n.konversation_id = ids.id
             and n.autor_id <> auth.uid()
             and (t.letzte_lesung_am is null or n.created_at > t.letzte_lesung_am))
    from ids
    left join public.konversation_teilnehmer t
      on t.konversation_id = ids.id and t.profil_id = auth.uid()
$$;

revoke all on function public.chat_ungelesen_tabellen(uuid[]) from public, anon;
grant execute on function public.chat_ungelesen_tabellen(uuid[]) to authenticated, service_role;

comment on function public.chat_ungelesen_tabellen(uuid[]) is
  'EXT-38 P11 : non-lus de N fils tables en une requête (règle de tables.bilanz). SECURITY INVOKER, RLS inchangée. Client derrière read_from["chat:bilanz"]="server".';
