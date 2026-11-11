-- ============================================================
--  20261111400300 · S-INDEX-16 (11.11.2026, A.l-supakv) — LES CLÉS D'UNE FAMILLE, SANS LEURS VALEURS.
--  backup.js#h3AlteTeileLeeren lisait toutes les VALEURS du filet « backup:vor_wiederherstellung:g: »
--  (une photo entière de la maison) pour n'en garder que les clés. Fonction NEUVE, à côté de
--  app_state_praefix_lesen (20261026200300) : mêmes bornes leakproof ~>=~ / ~<~ (index
--  app_state_key_prefix_idx), SECURITY INVOKER (la RLS de app_state juge, comme pour toute lecture),
--  la colonne key SEULE. Aucun droit retiré, aucune table touchée, aucun calcul de paie : pas d'interrupteur.
--  Client : src/supabase.js#schluesselPraefix (repli getPraefix tant que la fonction manque).
--  Banc : src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js
-- ============================================================
create or replace function public.app_state_praefix_schluessel(p_praefix text, p_limit integer default 20000)
returns table (key text)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select a.key
    from public.app_state a
   where p_praefix is not null and p_praefix <> ''
     and a.key ~>=~ p_praefix
     and a.key ~<~ (p_praefix || chr(1114111))
   order by a.key
   limit greatest(coalesce(p_limit, 20000), 0)
$$;

revoke all on function public.app_state_praefix_schluessel(text, integer) from public, anon;
grant execute on function public.app_state_praefix_schluessel(text, integer) to authenticated, service_role;

comment on function public.app_state_praefix_schluessel(text, integer) is
  'S-INDEX-16 : clés seules d''une famille, sous RLS, par app_state_key_prefix_idx (opérateurs de motif leakproof).';
