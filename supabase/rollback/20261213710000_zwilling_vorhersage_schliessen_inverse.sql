-- =============================================================================
-- INVERSE de 20261213710000_zwilling_vorhersage_schliessen.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- N'EFFACE AUCUNE DONNÉE : la ligne state:zwilling-vorhersage (et demo:) et chacune de ses semaines figées restent
-- telles quelles. Aucun DELETE.
--  ③ retire la garde de contenu (trg_19v_app_state_zwilling_vorhersage) et réaligne la Probe ; la fonction de garde
--    et son aide restent, inertes (aucun déclencheur ne les appelle ; aucun droit d'exécution client).
--  ② désarme la ligne de lecture (scharf = false, le levier de 20261116100000) : la lecture revient à la branche
--    générale d'app_state_lesbar, comme avant.
--  ① la ligne d'écriture de l'Ergänzung RESTE (la retirer demanderait un DELETE de paramétrage) : l'écriture reste
--    à la Leitung (sonder.vollzugriff). Avant 20261213710000 personne n'écrivait la clé ; ce retour-là, s'il est
--    voulu, est une décision à part.
-- REJOUABLE.
-- =============================================================================
drop trigger if exists trg_19v_app_state_zwilling_vorhersage on public.app_state;

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;

do $do$
begin
  if to_regclass('public.app_state_lesematrix') is not null then
    update public.app_state_lesematrix set scharf = false where grundschluessel = 'state:zwilling-vorhersage';
  end if;
end
$do$;
