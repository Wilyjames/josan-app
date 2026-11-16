-- =============================================================================
-- A.mig · 11.11.2026 · FAUTE D'ORDRE au 32b — remet le corps de 20261111423220.
-- 423220 (s_komm_ungelesen_paritaet, corps EXT-38 de 20261030391000) était DÉJÀ posée
-- en staging et en prod. La pose de 423210 au 32b, venue après, a remis son corps à elle
-- (« is distinct from » : un message sans autor_id compte comme non lu ; parité RPC ↔
-- client rompue). Constaté par A en staging et en prod.
-- CE FICHIER : le bloc fonction + revoke/grant + comment de 20261111423220, à l'octet,
-- rien d'autre. SECURITY INVOKER, droits inchangés, aucune donnée. Rejouable.
-- Preuve : md5(pg_get_functiondef) = celui que produit 423220 (PG16 local, §11.32).
-- ROLLBACK : rejouer le bloc S-KOMM-16 de 20261111423210 (ce serait la faute).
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
