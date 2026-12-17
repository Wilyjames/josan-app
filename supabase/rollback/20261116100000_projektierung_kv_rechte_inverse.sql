-- =============================================================================
-- Inverse de 20261116100000_projektierung_kv_rechte.sql (C5, 17.12.2026 : la migration n'en avait pas).
-- ÉCRIT SEULEMENT. Retire les 6 lignes de matrice posées par la migration, et elles seules :
--   app_state_schreibmatrix            state:projektierung_index, state:projektierung_regelwerk (bereich plan)
--   app_state_schreibmatrix_ergaenzung projektierung:dossier:* (recht schreiben.plan)
--   app_state_lesematrix               state:projektierung_index, state:projektierung_regelwerk, projektierung:dossier:*
-- Effet : le module Projektierung redevient illisible et inécrivable au serveur pour les profils Dispo (l'état d'avant
-- le 16.11 : écriture fermée à tous, lecture par le « true » final d'app_state_lesbar). À ne jouer qu'avec la Chefin.
-- Aucune donnée des dossiers n'est touchée (app_state n'est pas lu ni écrit ici).
-- =============================================================================
do $do$
begin
  if to_regclass('public.app_state_schreibmatrix') is not null then
    delete from public.app_state_schreibmatrix
     where bereich = 'plan' and grundschluessel in ('state:projektierung_index', 'state:projektierung_regelwerk');
  end if;
  if to_regclass('public.app_state_schreibmatrix_ergaenzung') is not null then
    delete from public.app_state_schreibmatrix_ergaenzung
     where muster = 'projektierung:dossier:*' and recht = 'schreiben.plan';
  end if;
  if to_regclass('public.app_state_lesematrix') is not null then
    delete from public.app_state_lesematrix
     where permission = 'schreiben.plan'
       and grundschluessel in ('state:projektierung_index', 'state:projektierung_regelwerk', 'projektierung:dossier:*');
  end if;
end
$do$;
