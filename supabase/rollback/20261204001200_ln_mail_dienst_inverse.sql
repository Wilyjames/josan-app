-- INVERSE de 20261204001200_ln_mail_dienst.sql (M12, OF-2). JAMAIS JOUÉ D'OFFICE : acte de M3.
-- Après lui, l'edge n'accepte plus que la clé service_role comme preuve du tic : remettre au Vault la clé service_role
-- (geste de la propriétaire) ou laisser la clé ln:mail_ms_1203 AUS.
drop function if exists public.ln_mail_dienst_ok(text);
