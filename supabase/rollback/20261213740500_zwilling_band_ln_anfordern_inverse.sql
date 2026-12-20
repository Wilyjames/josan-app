-- =============================================================================
-- Inverse de 20261213740500_zwilling_band_ln_anfordern.sql — n'efface RIEN.
-- La migration n'a ajouté qu'UNE ligne de rattachement (art='band', ln_fehlt), sans redéfinir aucune fonction. Retirer
-- cette ligne demanderait un DELETE, interdit ici : elle reste. Ce qui l'éteint sans rien effacer :
--   · côté client, la clé zwilling:band_handeln_1213 absente ou ≠ « an » (défaut) : aucune action de bande ne part ;
--   · côté serveur, l'inverse de 20261213740400 rend zwilling_eine_hand_lesen sans la clé 'band' : aucune action ne
--     trouve de niveau (« ohne Zeile », elle reste un clic).
-- Rejouable : ce fichier ne change rien à la base.
-- =============================================================================
select 1;
