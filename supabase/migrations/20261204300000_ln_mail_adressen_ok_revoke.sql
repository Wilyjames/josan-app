-- =============================================================================
-- 20261204300000_ln_mail_adressen_ok_revoke.sql — M12 (04.12.2026), lot OF-2, rouge de sécurité trouvé par M13 (ordre M3).
-- Exige 20261203001200_ln_mail.sql (posée ; NON modifiée). Clé ln:mail_ms_1203 : non lue ici.
-- =============================================================================
-- LE DÉFAUT : public.ln_mail_adressen_ok(text[]) (20261203001200 l.119) gardait l'EXECUTE par défaut de PUBLIC, donc
--  anon pouvait l'appeler — contre la règle « anon n'exécute que konto_vor_anfrage » (bancs c15-38-10 ④, s-secu37 ②).
--  Ses voisines ln_mail_an / ln_mail_leser avaient leur revoke ; elle seule l'avait oublié.
-- LE CORRECTIF : retirer l'EXECUTE à public et anon ; le rendre à authenticated (le CHECK ln_mail_einstellungen_adressen
--  l'appelle au nom de l'utilisateur qui écrit les réglages) et à service_role (l'edge ln-mail).
-- Fonction pure (immutable, aucune lecture) : rien n'a pu fuir ; c'est la règle de surface qui est rétablie.
-- Aucune table, aucune ligne, aucune policy. Rejouable.
-- INVERSE : supabase/rollback/20261204300000_ln_mail_adressen_ok_revoke_inverse.sql.
-- BANC : src/modules/projekte/lnVersand/__tests__/of2-ln-mail-adressen-revoke.test.js
-- =============================================================================
revoke all on function public.ln_mail_adressen_ok(text[]) from public, anon;
grant execute on function public.ln_mail_adressen_ok(text[]) to authenticated, service_role;
