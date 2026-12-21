-- =============================================================================
-- 20261217201500 · C8 K2 (REPRISE, 17.12.2026) — la distribution des deux signaux restés sans pas, décidée par la coordination
-- (src/modules/signale1216/signalPlan.js ; 20261216300000 régénérée pour les bases neuves). Ici, pour les bases POSÉES :
--  · tagesbericht_erinnerung : ablauf = d2_tagesbericht_tagesbericht_schreiben#1 ; destinataire = la seule personne dont le
--    Tagesbericht du jour manque (SONDER « mitarbeiter » : aucun profil de bureau imposé, profile reste '{}').
--  · ln_freigabe_ohne_empfaenger : aucune ligne au serveur (règle du client « regel: », pas une cloche) → rien ici ; le client
--    l'adresse à la Chefin (master par auch), pas 4 de « LN-Versand einrichten ».
-- Par égalité sur la clé typ, seulement depuis l'état sans pas (ablauf null) : une valeur réglée autrement n'est pas touchée.
-- À jouer APRÈS 20261217201400. Idempotente. Inverse : supabase/rollback/20261217201500_signale_v2_verteilung_inverse.sql.
-- =============================================================================
do $verteilung$
begin
  if to_regclass('public.signale_v2_plan') is null then return; end if;
  update public.signale_v2_plan as p set ablauf = 'd2_tagesbericht_tagesbericht_schreiben#1'
   where p.typ = 'tagesbericht_erinnerung' and p.ablauf is null;
end
$verteilung$;
