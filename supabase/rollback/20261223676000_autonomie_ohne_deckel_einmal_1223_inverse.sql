-- INVERSE de 20261223676000_autonomie_ohne_deckel_einmal_1223 : le corps de 20261221950000 revient, à l'octet. Rien d'effacé, aucune clé touchée.
create or replace function public.autonomie_ohne_deckel_tx()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'fix:autonomie_ohne_deckel_1221' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.autonomie_ohne_deckel_tx() from public, anon, authenticated;
