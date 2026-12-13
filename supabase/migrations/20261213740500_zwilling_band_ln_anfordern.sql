-- =============================================================================
-- 20261213740500 · ZWILLING — LA SECONDE ACTION DE BANDE RATTACHÉE À SA LIGNE DU CATALOGUE : « LN anfordern »
-- (Z1 / lot F5b, 13.12.2026 ; numéro donné par Z1 ; capacité 9 « Handeln », clé client zwilling:band_handeln_1213).
-- Inverse : supabase/rollback/20261213740500_zwilling_band_ln_anfordern_inverse.sql (n'efface rien).
--
-- ADDITIF : UNE ligne art='band' (le contrôle « band » est posé par 20261213740400) — la règle de bande « ln_fehlt » →
-- la ligne du catalogue de son action, telle qu'elle est : ba5bb34441 « LN anfordern / Erneut erinnern » (aktion,
-- eig=false). « on conflict do nothing » : rien n'est réécrit. Aucune ligne du catalogue n'est modifiée, aucun choix de
-- la propriétaire (eig) ; aucune fonction redéfinie (zwilling_eine_hand_lesen rend déjà la clé 'band', 740400).
-- Le niveau reste celui que la Geschäftsführung règle au Regler (zwilling_autonomie). Côté client, seule la PREMIÈRE
-- demande part seule (la relance ne s'annule pas). Rien sur la paie, les absences, la santé.
-- =============================================================================
insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
select 'band', 'ln_fehlt', k.id, true,
       'Bande LN : mgmt.lnAnfordern (BoxKarte « LN anfordern »), première demande seule ; Rückgängig : lnAnfrageRepository.erledigen'
  from public.zwilling_katalog k
 where k.id = 'ba5bb34441' and k.herkunft is distinct from 'inhaberin'
on conflict (art, element) do nothing;
