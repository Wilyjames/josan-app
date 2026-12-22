-- =============================================================================
-- INVERSE de 20261222125500_perf_schluessel_einmal_1222 (C2-VITESSE-SERVEUR P9, 22.12.2026) : perf_netz_wort_memo_1221_an et
-- fix_eine_abwesenheit_1217_an reprennent leurs corps (20261222110000, 20261217200400) à l'octet ; les 2 fonctions neuves sont retirées.
-- Idempotent, aucune donnée touchée. À jouer AVANT l'inverse de 20261222110000.
-- Plus simple : laisser la migration et remettre read_from["perf:schluessel_einmal_1222"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.perf_netz_wort_memo_1221_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:netz_wort_memo_1221' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_netz_wort_memo_1221_an() from public, anon, authenticated;
grant execute on function public.perf_netz_wort_memo_1221_an() to service_role;

create or replace function public.fix_eine_abwesenheit_1217_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:eine_abwesenheit_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fix_eine_abwesenheit_1217_an() from public, anon;
grant execute on function public.fix_eine_abwesenheit_1217_an() to authenticated, service_role;

drop function if exists public.schluessel_gemerkt_1222(text);
drop function if exists public.perf_schluessel_einmal_1222_an();
