-- =============================================================================
-- 20261205102200 — LOT ADMIN (M40-NZ, 05.12, DEMANDE-TRAVAIL-M10 09:36Z point 2 ; propriétaire : « GF + Admin complet »).
-- Clé read_from["zwilling:admin_voll_1205"] (AUS = absente). POSÉ PAR M3 SEULEMENT, après revue renforcée (R17 + M3).
--
-- Constat (carte du module) : dans le Netz / Zwilling (Steuerung, moteur, Leitung-Entscheid, Reglage, Schwellen, Eskalation,
--   Leitstand, Cockpit), l'Admin écrit DÉJÀ comme la GF : toutes les portes testent tagesbericht_konto() = 'leitung'
--   (sonder.vollzugriff, donné aux deux rôles). La seule différence serveur est public.tagesbericht_dialog_gf(uuid) (20261125220000) :
--   « sonder.vollzugriff ET PAS administrator ». Elle décide : Rückmeldungen schreiben, Faden gelesen, GF-Punkte erledigen
--   (darf_schliessen), « Braucht GF »-Glocken, Zielgespräche planen / protokollieren (darf_planen).
-- Ce lot : tagesbericht_dialog_gf redéfinie = le corps de 20261125220000 À L'OCTET (sans son « ; » final) + UN bloc « or » sous la clé :
--   clé AN, un profil actif avec sonder.vollzugriff est « GF » du dialogue même s'il porte administrator. Clé AUS : la fonction d'hier.
--   Conséquence voulue (« Admin complet ») : sous AN l'Admin reçoit aussi les cloches « Braucht GF » / « Dringend » de la GF.
-- Rien d'autre : aucune autre fonction, aucune table, aucune donnée lue ou écrite, aucun DELETE. Rien de la paie : aucune table de paie,
--   la classe « paie » et ses plafonds (niveau 1, décision humaine) ne passent pas par cette fonction. roles.js inchangé.
-- Inverse : supabase/rollback/20261205102200_zwilling_admin_voll_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé ; corps d'hier).
-- Fiche : docs/schalter/zwilling-admin-voll-1205.md · Banc : src/modules/tagesbericht/__tests__/zwilling-admin-voll-1205-pglite.test.js
-- =============================================================================

create or replace function public.zwilling_admin_voll_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'zwilling:admin_voll_1205' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.zwilling_admin_voll_an() is
  'Lot ADMIN (05.12.2026) : read_from["zwilling:admin_voll_1205"] = "an". Absent = AUS.';
revoke all on function public.zwilling_admin_voll_an() from public, anon, authenticated;
grant execute on function public.zwilling_admin_voll_an() to service_role;

-- le corps de 20261125220000 à l'octet (sans son « ; » final), puis le seul bloc « lot ADMIN »
create or replace function public.tagesbericht_dialog_gf(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select coalesce(p.aktiv, true)
                          and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false)
                          and not ('administrator' = any (coalesce(public.rollen_von(p.id), '{}'::text[])))
                     from public.profiles p where p.id = p_uid), false)
    -- lot ADMIN (zwilling:admin_voll_1205, M40-NZ 05.12) : sous la clé, l'Admin (profil actif, sonder.vollzugriff) est « GF » du dialogue
    or (public.zwilling_admin_voll_an()
        and coalesce((select coalesce(p.aktiv, true) and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false)
                        from public.profiles p where p.id = p_uid), false));
$$;
revoke all on function public.tagesbericht_dialog_gf(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_gf(uuid) to service_role;
