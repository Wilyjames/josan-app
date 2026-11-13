-- =============================================================================
-- FAUTE-A2-droits-03 partie 2 · LE HAKEN « EIGENEN VERDIENST » DIT QU'IL EST SANS EFFET (13.11.2026)
-- Audit 2 (M2.a2-droits, docs/AUDIT-1113/droits.md) ; porté par M2.s-droits37 ; OUI M1 (bus h9oz).
-- =============================================================================
-- Befund : `sonder.verdienst_eigen` hat KEINEN Leser (kein Bildschirm, keine Server-Garde).
-- Die Matrix « Alle Rechte » zeigt den Haken trotzdem wie ein wirksames Recht.
-- Diese Migration ändert NUR den TEXT der Katalogzeile (label, erklaerung) :
-- kein Recht, keine Rolle, kein Standard, keine Funktion. Daher kein Interrupteur :
-- es wird nichts entzogen (role_permissions unverändert).
-- Der W4-Block von 20261028030000 bleibt byte-gleich (scripts/w4/rechte-saat.mjs,
-- TEXT_NACH_W4 : er wird mit dem Text der W4 gespielt).
--
-- ROLLBACK :
--   update public.rechte_katalog
--      set label = 'Eigenen Verdienst in € sehen (Mitarbeiter-App)',
--          erklaerung = 'Der Mitarbeiter sieht in seiner App die Euro-Beträge seines eigenen Verdienstes.'
--    where recht = 'sonder.verdienst_eigen';
-- =============================================================================

update public.rechte_katalog
   set label = 'Eigenen Verdienst in € sehen (Mitarbeiter-App) — ohne Wirkung',
       erklaerung = 'Ohne Wirkung : kein Bildschirm liest dieses Recht. Entscheidung des Inhabers (20261028030100 ②) : der Mitarbeiter sieht keine eigenen €-Beträge.'
 where recht = 'sonder.verdienst_eigen';
