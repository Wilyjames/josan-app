-- =============================================================================
-- INVERSE de 20261210110000_mehrleistungen_lese_rest.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- Ferme la ligne (permission vide : app_state_lese_recht('') = false), modèle HF2 20261116140100 : c'est exactement
-- l'état d'avant (clé sans ligne → false sous AUS-06 EIN). Effet : state:mehrleistungen de nouveau fermée à la Dispo.
-- =============================================================================
do $do$
begin
  if to_regclass('public.app_state_lese_rest') is null then return; end if;
  update public.app_state_lese_rest
     set permission = '', notiz = 'rot-f 20261210110000 RETOUR : fermée (permission vide)'
   where muster = 'state:mehrleistungen';
end
$do$;
