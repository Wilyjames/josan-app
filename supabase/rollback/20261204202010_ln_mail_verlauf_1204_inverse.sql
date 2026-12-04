-- INVERSE de 20261204202010_ln_mail_verlauf_1204.sql (M10-C5, D-C3-10). JAMAIS JOUÉ D'OFFICE : acte de M3.
-- Mettre d'abord la clé ln:mail_verlauf_1204 à AUS (l'edge n'appelle plus la fonction), puis :
drop function if exists public.ln_mail_verlauf_eintragen(bigint);
-- Les traces déjà écrites (event_log, Verlauf des documents LN) restent : le Verlauf est en ajout seul.
