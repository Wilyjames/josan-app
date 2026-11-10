-- =============================================================================
--  AUDIT2 SERVEUR · EDGE-2 (10.11.2026) — LES « SEINEN » D'UN MITARBEITER,
--  COMPTÉS PAR LA BASE ET NON PLUS TRONQUÉS À 1 000 LIGNES.
--
--  LE TROU (supabase/functions/notify, s2:notifyRegeln ①) : pour savoir si un
--  Mitarbeiter a le droit d'adresser un avis à une personne (« qui est avec lui
--  dans une conversation »), la fonction edge lisait chat_kv_nachrichten en
--  deux requêtes :
--     .select("konv_id").in("von_id", meine).limit(1000)      -- SANS ordre
--     .select("von_id").in("konv_id", konvIds).limit(10000)   -- plafonnée par
--                                                 PostgREST (max_rows = 1 000)
--  Dès qu'un Mitarbeiter a écrit plus de 1 000 messages, ou que ses fils en
--  portent plus de 1 000, les lignes rendues sont un échantillon quelconque :
--  un fil récent (ou un collègue qui écrit peu) manque, et l'avis légitime à ce
--  collègue reçoit « 403 Keine Berechtigung » — ni cloche ni push, sans un mot.
--  Et chaque avis d'un Mitarbeiter à une personne parcourait toute la table :
--  aucun index ne porte von_id.
--
--  LE GESTE :
--   ① notify_ma_teilnehmer(text[]) : les von_id DISTINCTS des fils où l'un des
--     identifiants donnés (compte, Mitarbeiter-id) a écrit — une liste courte,
--     quel que soit le nombre de messages. service_role seul (la fonction edge),
--     aucune session ne l'appelle.
--   ② un index sur von_id (partiel : les lignes qui en portent un).
--  La fonction edge appelle ① et garde ses deux requêtes en repli tant que
--  cette migration n'est pas posée (ordre de déploiement libre).
--
--  NON TOUCHÉ : la règle elle-même (qui a le droit d'écrire à qui), la table,
--  ses droits, sa policy, les données. Aucun droit retiré.
--
--  ROLLBACK :
--    drop function if exists public.notify_ma_teilnehmer(text[]);
--    drop index if exists public.chat_kv_nachrichten_von_idx;
--  REJOUABLE : create or replace, create index if not exists, revoke/grant.
--  Banc : src/__tests__/audit2-serveur/edge2-notify-teilnehmer-pglite.test.js
-- =============================================================================

create index if not exists chat_kv_nachrichten_von_idx
  on public.chat_kv_nachrichten (von_id)
  where von_id is not null;

create or replace function public.notify_ma_teilnehmer(p_ids text[])
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(distinct m.von_id), '{}'::text[])
    from public.chat_kv_nachrichten m
   where m.von_id is not null
     and m.konv_id in (select f.konv_id
                         from public.chat_kv_nachrichten f
                        where f.von_id = any (coalesce(p_ids, '{}'::text[]))
                          and f.konv_id is not null);
$$;

revoke all on function public.notify_ma_teilnehmer(text[]) from public, anon, authenticated;
grant execute on function public.notify_ma_teilnehmer(text[]) to service_role;

comment on function public.notify_ma_teilnehmer(text[]) is
  'Audit2 EDGE-2 (10.11.2026) : les von_id distincts des fils (chat_kv_nachrichten) où l''un des identifiants donnés a écrit. Lue par la fonction edge notify (s2:notifyRegeln ①), service_role seul.';
