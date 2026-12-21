-- INVERSE de 20261219510000_exklusiv_ressource_a4.sql (A4, V2-TERRAIN 19.12.2026) : le garde et ses fonctions retirés.
-- Aucune donnée n'est touchée (le garde n'écrit rien). La clé fix:exklusiv_ressource_1219 peut rester dans read_from : sans
-- fonction, elle n'a plus d'effet.
drop trigger if exists trg_42_exklusiv_a4 on public.app_state;
-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then   -- monde sans 20261103171100 : pas de Probe
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
drop function if exists public.app_state_exklusiv_a4();
drop function if exists public.exklusiv_a4_fahrzeug_paare(jsonb);
drop function if exists public.exklusiv_a4_bett_paare(jsonb);
drop function if exists public.exklusiv_a4_an();
