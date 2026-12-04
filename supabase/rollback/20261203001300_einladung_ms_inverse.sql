-- INVERSE de 20261203001300_einladung_ms.sql (M12, OF-3). JAMAIS JOUÉ D'OFFICE : acte de M3.
-- La colonne et sa valeur RESTENT (retirer une donnée = décision humaine) ; on retire seulement le droit d'écriture client.
-- Le chemin Microsoft se coupe par la clé : read_from["auth:einladung_ms_1203"] ≠ "an".
revoke update (einladung_absender) on public.ln_mail_einstellungen from authenticated;
