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
--     (`ansicht_rechte`). Direction proposée à la coordination : les menus
--     sont des décisions du Wortlaut, on donne donc la lecture plutôt que de
--     retirer le menu. Une ligne retirée dans l'app (rechte_setzen) retire le
--     menu avec — le couplage tient dans les deux sens.
--
-- ROLLBACK : les lignes ajoutées ici sont journalisées par trg_99_audit
-- (event_log, tabelle role_permissions, cette transaction) ; les retirer une à
-- une, ou `delete from public.role_permissions where (rolle, permission) in (…)`.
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
