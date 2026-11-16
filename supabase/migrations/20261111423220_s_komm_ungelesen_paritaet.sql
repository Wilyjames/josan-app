-- =============================================================================
-- M2.s-komm · VERDICT train 31 (A, 11.11.2026) — 423210 ROUGE sur S-KOMM-16.
-- 423210 a changé chat_ungelesen_tabellen (« <> » → « is distinct from ») SANS
-- interrupteur : le serveur compte alors les messages sans auteur, le client
-- (chat/repository.js, tables.bilanz, `.neq`) non. La parité RPC ↔ client est
-- rompue (bancs ext38/chat-ungelesen-tabellen ①③, gpt-retest/retest-chat-bilanz
-- ①②③).
-- CORRECTION par migration NEUVE (423210 n'est pas réécrite) : on remet le corps
-- EXACT de 20261030391000 (EXT-38). S-KOMM-16 revient en file : à relivrer, si
-- voulu, client ET serveur ensemble, derrière un interrupteur.
-- Après 423210. Rejouable. Aucune donnée écrite ; droits inchangés.
-- ROLLBACK : rejouer le bloc S-KOMM-16 de 20261111423210.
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
