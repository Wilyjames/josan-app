-- =============================================================================
-- D01 (Audit Welle 2, 26.10.2026) — la lecture par préfixe de app_state passe
-- enfin par l'index, MÊME sous RLS
-- =============================================================================
-- MESURÉ sur Staging (pg_stat_statements depuis le 22.10) : 
--   select key, value from app_state where key like $1 order by key  (PostgREST)
--   = 26 % du temps DB, 6 962 appels, 309 ms en moyenne.
-- L'index app_state_key_prefix_idx (text_pattern_ops, 20261023030000) EXISTE et
-- sert au rôle postgres (0,26 ms). Mais pour `authenticated`, EXPLAIN ANALYZE
-- montre un Seq Scan de 201 ms : textlike (LIKE) n'est PAS leakproof, la RLS
-- doit donc évaluer app_state_lesbar(key) sur les 1 118 lignes AVANT le LIKE,
-- et l'index ne peut pas servir. Les opérateurs de motif ~>=~ / ~<~ SONT
-- leakproof : la même lecture, bornée par eux, prend l'index — 3,2 ms mesurés
-- sous le rôle authenticated (Staging, transaction annulée).
--
-- Cette RPC est la porte : SECURITY INVOKER (la RLS de l'appelant s'applique,
-- rien de plus n'est lisible), bornes [p, p || U+10FFFF) en ordre d'octets —
-- exactement la famille « commence par p ». Le client (src/supabase.js
-- getPraefix) l'appelle, et retombe sur l'ancien LIKE si elle manque.
--
-- ROLLBACK :
--   drop function if exists public.app_state_praefix_lesen(text, integer);
--   (le client retombe seul sur l'ancienne lecture)
-- =============================================================================
create or replace function public.app_state_praefix_lesen(p_praefix text, p_limit integer default 20000)
returns table (key text, value text)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select a.key, a.value
    from public.app_state a
   where p_praefix is not null and p_praefix <> ''
     and a.key ~>=~ p_praefix
     and a.key ~<~ (p_praefix || chr(1114111))
   order by a.key
   limit greatest(coalesce(p_limit, 20000), 0)
$$;

revoke all on function public.app_state_praefix_lesen(text, integer) from public, anon;
grant execute on function public.app_state_praefix_lesen(text, integer) to authenticated, service_role;

comment on function public.app_state_praefix_lesen(text, integer) is
  'D01 : lecture par préfixe sous RLS via app_state_key_prefix_idx (opérateurs de motif leakproof).';
