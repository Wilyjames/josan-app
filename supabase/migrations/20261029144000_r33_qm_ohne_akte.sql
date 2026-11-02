-- =============================================================================
-- R3.3 · 27.10.2026 — INHABER-ENTSCHEID (Etappe 2, Punkt 1) : QM VERLIERT
-- `schreiben.akte` (Akte anlegen / konsolidieren).
-- =============================================================================
-- Inhaber : « QM sieht alle Menüs nur lesend (schreibt nur dokumentation,
-- koordination, checkliste_abzeichnen ; behält Freigabe, Abweichungen &
-- Maßnahmen, Kontrollen) ». `akte` (Wortlaut 243, ouvert aux quinze profils
-- depuis le 29.09) n'est pas dans cette liste : le QM le perd.
--
-- CE QUE LE QM GARDE (prouvé par src/__tests__/w4/r33-qm-ohne-akte-pglite.test.js) :
--   schreiben.checkliste_abzeichnen (A14, 030900 — abzeichnen ne dépend plus
--   de `akte` dans Phase C, commit précédent), schreiben.qm_freigabe,
--   schreiben.nichtkonformitaet / _massnahme / _melden, schreiben.audit_mappe,
--   schreiben.nachfassen.
--
-- Trois endroits portent le droit, et les trois bougent :
--   ① role_permissions (ce que hat_recht juge) ;
--   ② rechte_katalog.standard (le standard que l'écran des droits affiche et
--      que schreibrecht_effektiv rend sans surcharge) ;
--   ③ app_state_bereich_override (la surcharge des Stammdaten, si elle
--      nomme qm pour `akte` — sinon le prochain enregistrement des
--      Stammdaten le reposerait par schreibrecht_angleichen).
-- Rejouable : chaque instruction est idempotente.
--
-- ROLLBACK :
--   insert into public.role_permissions (rolle, permission)
--     values ('qualitaetsmanagement', 'schreiben.akte') on conflict do nothing;
--   update public.rechte_katalog set standard = array_append(standard, 'qm')
--    where recht = 'schreiben.akte' and not ('qm' = any (standard));
-- =============================================================================

delete from public.role_permissions
 where rolle = 'qualitaetsmanagement' and permission = 'schreiben.akte';

update public.rechte_katalog
   set standard = array_remove(standard, 'qm')
 where recht = 'schreiben.akte' and 'qm' = any (standard);

update public.app_state_bereich_override
   set droles = array_remove(droles, 'qm')
 where bereich = 'akte' and 'qm' = any (droles);
