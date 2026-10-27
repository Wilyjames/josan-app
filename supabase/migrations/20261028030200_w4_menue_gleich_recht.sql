-- =============================================================================
-- W4 « MENÜ = RECHT » (27.10.2026) — PAS DE MENU QUI S'OUVRE SUR UN REFUS.
-- =============================================================================
-- INHABER (via coordination, smoke Staging du Deploy-Agent) : « master sieht in
-- Verlauf "Zugriff verweigert" ; lohn sieht Menüpunkt "Kraftstoff", Ansicht
-- zeigt "KEINE BERECHTIGUNG". » — « Menü-Sichtbarkeit und Recht kommen künftig
-- aus DERSELBEN Quelle (kein sichtbarer Menüpunkt ohne Recht ;
-- master/administrator hat immer alles). »
--
-- MESURÉ (saat après toutes les migrations) : `ansicht.fuel` sans
-- `kraftstoff.select` chez lohn et qm ; `ansicht.verlauf` sans
-- `verlauf.select` chez qm ; l'Administrator sans certains droits de lot.
--
--  ① l'Administrator porte TOUS les droits connus (catalogue + table) ; le
--     déclencheur trg_rechte_katalog_nachziehen le tient pour les suivants ;
--  ② chaque rôle qui voit un menu reçoit les droits que ce menu lit
--     (`ansicht_rechte`). Fachentscheid de la coordination (27.10.2026) :
--     « GEBEN » — les menus sont des décisions de l'Inhaber — avec une
--     exception fixe : jamais paie, taux, santé, droits ni config
--     (contrainte ansicht_rechte_kopplung_nie). Une ligne retirée dans l'app
--     (rechte_setzen) retire le menu avec — le couplage tient dans les deux sens.
--
-- MESURÉ (PGlite, toutes migrations jusqu'à 030100) — ce que ce fichier ajoute :
--   ② lohn → kraftstoff.select (Menü Kraftstoff) ;
--     qualitaetsmanagement → kraftstoff.select (Kraftstoff), verlauf.select (Verlauf) ;
--   ① administrator → kraftstoff.doppelbeleg_freigeben, lohn.saetze_lesen,
--     lohn.vertragsstunden_pflegen, lohnklaerung.antworten, material.status,
--     personalkosten.select, sonder.plan_mit_auto, sonder.uk_suche_sehen,
--     sonder.zeit_nachtrag.
--
-- ROLLBACK (einzeln rückrollbar, ② seul) :
--   delete from public.role_permissions where (rolle, permission) in
--     (('lohn','kraftstoff.select'), ('qualitaetsmanagement','kraftstoff.select'),
--      ('qualitaetsmanagement','verlauf.select'));
--   ① ne se retire pas : « master/administrator hat immer alles » (Inhaber).
--   Chaque ligne est aussi journalisée par trg_99_audit (event_log).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission)
select 'administrator', k.recht from public.rechte_katalog k
on conflict do nothing;
insert into public.role_permissions (rolle, permission)
select distinct 'administrator'::public.rolle, rp.permission from public.role_permissions rp
on conflict do nothing;

-- ② ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission)
select distinct rp.rolle, a.permission
  from public.role_permissions rp
  join public.ansicht_rechte a on rp.permission = 'ansicht.' || a.ansicht
on conflict do nothing;
