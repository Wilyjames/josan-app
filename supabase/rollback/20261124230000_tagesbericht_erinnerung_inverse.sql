-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261124230000_tagesbericht_erinnerung.sql (Tagesbericht, lot 5).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:erinnerung"] = "aus" (UPDATE ||) suffit à
-- tout éteindre. Cet inverse retire en plus les fonctions ; la TABLE tagesbericht_erinnerungen RESTE
-- (aucune donnée perdue : on archive, on ne supprime pas) et le droit sonder.tagesbericht_stand reste
-- au catalogue et dans role_permissions (sans RPC, il n'ouvre plus rien ; un retrait de droit se décide
-- dans la matrice des droits, pas par un retour de migration). Re-aller : les données se relisent.
-- =============================================================================
drop function if exists public.tagesbericht_erinnerung_kanal(uuid, text);
drop function if exists public.tagesbericht_erinnern(uuid, date[]);
drop function if exists public.tagesbericht_stand(date, date);
drop function if exists public.tagesbericht_erinnerung_text(date[]);
drop function if exists public.tagesbericht_soll_tage(uuid, date, date);
drop function if exists public.tagesbericht_tag_erfasst(uuid);
drop function if exists public.tagesbericht_erinnerung_konto();
drop function if exists public.tagesbericht_feiertage_rp(int);
drop function if exists public.tagesbericht_erinnerung_an();
