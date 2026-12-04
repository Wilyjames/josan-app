-- INVERSE de 20261204202020_ln_mail_signatur_1204.sql (M10-C5, C1-D2). JAMAIS JOUÉ D'OFFICE : acte de M3.
-- Mettre d'abord la clé ln:mail_signatur_pflicht_1204 à AUS (l'edge n'appelle plus la fonction), puis :
drop function if exists public.ln_mail_buero_signiert(text[]);
