-- =============================================================================
-- 20261218100000 · C24 (18.12.2026) · alt_ablauf_weg_tor() : EXECUTE retiré à PUBLIC, anon, authenticated.
-- ÉCRITE SEULEMENT : la coordination l'applique. Banc : src/__tests__/c20-rechte-1217/anon-rechte-pglite.test.js (①, ④).
--
-- CONSTAT (suite complète C24, UTC 1/4) : 20261217201900 (C8 K8, posée en prod) crée la fonction de trigger
--   public.alt_ablauf_weg_tor() sans retirer le droit par défaut : EXECUTE pour PUBLIC, donc pour anon. La règle de C20
--   (20261217420100) veut qu'anon n'exécute plus que konto_vor_anfrage().
-- QUI L'APPELLE : personne. C'est la fonction des triggers trg_alt_ablauf_weg (BEFORE INSERT sur netz_motor_aktionen,
--   netz_motor_vorgaenge, tagesbericht_netz_vorschlaege). Un trigger ne vérifie pas EXECUTE au déclenchement (C20 ③) :
--   la porte filtre comme avant. Le client n'en sait rien.
-- PAS DE CLÉ : retrait d'un droit que rien n'utilise ; client inchangé, à l'octet. Aucune table, ligne ni corps touché.
-- INVERSE : supabase/rollback/20261218100000_c24_alt_weg_tor_rechte_inverse.sql (rend EXECUTE à PUBLIC, l'état de 201900).
-- =============================================================================

do $c24$
begin
  if to_regprocedure('public.alt_ablauf_weg_tor()') is not null then
    revoke all on function public.alt_ablauf_weg_tor() from public, anon, authenticated;
  end if;
end
$c24$;
