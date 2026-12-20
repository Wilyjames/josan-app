-- INVERSE de 20261204300000_ln_mail_adressen_ok_revoke.sql (M12, OF-2). JAMAIS JOUÉ D'OFFICE : acte de M3.
-- Rend l'état d'avant (EXECUTE par défaut de PUBLIC, donc anon) — rouvre l'écart signalé par M13 ; à n'employer que pour
-- annuler la pose elle-même.
grant execute on function public.ln_mail_adressen_ok(text[]) to public;
