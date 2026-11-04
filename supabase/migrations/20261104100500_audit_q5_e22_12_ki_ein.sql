-- =============================================================================
-- Q5 (04.11.2026, décision du propriétaire) · AUD-D01-G1-008 (g1.json) —
-- « ALLUMER L'ASSISTANT IA POUR LES MA (e22_12) ».
-- =============================================================================
-- BEFUND : le Josan-Assistent KI répondait à TOUT compte actif (MA compris,
--   200 mesuré avec p-vt2609-m01) : la porte C15 E22/38-12 (20261031160400)
--   n'est jugée que si l'interrupteur `e22_12` est EIN, et il était AUS.
-- WAS : l'interrupteur `e22_12` de public.app_state_c15_schalter passe à EIN.
--   La Edge Function assistent-ki juge alors chaque appel : le Mitarbeiter
--   passe par son rôle (décision Q5 : l'assistant IA reste ALLUMÉ dans l'app
--   MA, onglet « heute ») ; un profil Dispo passe par ansicht.assistent (un
--   profil auquel le Rechte-Editor a retiré le menu n'appelle plus l'IA).
-- ORDRE DE DÉPLOIEMENT : la Edge Function assistent-ki (lot
--   audit/lot-entscheid-ecrans, bloc « Q5 ») AVANT cette migration. Posée sur
--   l'ANCIENNE fonction, cette ligne couperait l'IA à tous les Mitarbeiter
--   (403 → l'appareil répond sans IA, comme en 429/503).
-- NICHT GEÄNDERT : aucun rôle, aucun droit (role_permissions, rechte_katalog
--   intacts), aucune autre porte C15, aucune donnée métier.
-- Rejouable (insert … on conflict). Banc :
--   src/__tests__/audit-entscheid/q5-e22-12-ki-ein-pglite.test.js
--   src/__tests__/rechte/c15/c15-e22-12-ki-recht-pglite.test.js
-- ROLLBACK (instantané) :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e22_12';
-- =============================================================================
do $do$
begin
  if to_regclass('public.app_state_c15_schalter') is null then
    raise notice 'Q5 : public.app_state_c15_schalter fehlt (Welt ohne 20261031160400) — nichts umgelegt';
    return;
  end if;
  insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
    ('e22_12', true, 'C15 E22/38-12 EIN (Q5, Inhaber 04.11.2026) : assistent-ki prueft Mitarbeiter-Rolle oder ansicht.assistent.')
  on conflict (tuer) do update set scharf = true, notiz = excluded.notiz;
end
$do$;
