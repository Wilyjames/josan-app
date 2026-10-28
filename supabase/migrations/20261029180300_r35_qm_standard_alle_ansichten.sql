-- =============================================================================
-- r35 Q4 (28.10.2026, Koordination) — DER STANDARD VON QM SAGT, WAS DIE MATRIX SAGT.
-- =============================================================================
-- Befund ECRAN-TEST (6) : p-rolle-qm sieht 68 Menüs, darunter stamm, diagnose,
-- lohn, lohnmonat, speicher, medizinisch, urlaubverw, kosten. Gemessen : das ist
-- der Inhaber-Entscheid vom 27.10 (20261028030300_w4_qm_alles_lesend, « QM sieht
-- ALLE Menüs, aber nur LESEND » ; Werte maskiert, kein schreiben.*), Staging und
-- Prod gleich. Der Code-Standard (roles.js DISPO_ALLOW.qm) und
-- rechte_katalog.standard sagten noch 44 — « Standard wiederherstellen » in der
-- Matrix hätte QM 24 Menüs genommen, und roles.js nannte sie « geschlossen ».
--
-- ENTSCHEID (Koordination 28.10) : nichts schließen ; der Standard folgt der
-- Matrix. Diese Migration nimmt « qm » in den Standard der 24 Ansichten auf.
-- Sie setzt KEINE Zeile in role_permissions : die Matrix bleibt, wie der Inhaber
-- sie eingestellt hat (eine dort entfernte Ansicht kommt nicht zurück).
-- Kein Schreib- und kein Leserecht ändert sich.
--
-- Die Saat von 030000 trägt den neuen Standard (scripts/w4/rechte-saat.mjs) ;
-- diese Migration bringt ihn auf eine Basis, auf der 030000 schon lief.
-- Wiederholbar : « qm » kommt nur dazu, wenn es fehlt.
--
-- ROLLBACK :
--   update public.rechte_katalog set standard = array_remove(standard, 'qm')
--    where recht in (<die 24 ansicht.* unten>);
-- =============================================================================

update public.rechte_katalog
   set standard = standard || array['qm']::text[]
 where recht in ('ansicht.cockpit', 'ansicht.gfcockpit', 'ansicht.koord', 'ansicht.todosall', 'ansicht.ziele',
                 'ansicht.ueberwachung', 'ansicht.finanzen', 'ansicht.rentab', 'ansicht.statzuord',
                 'ansicht.statkosten', 'ansicht.defizit', 'ansicht.fzpostfach', 'ansicht.matverfolgung',
                 'ansicht.wa', 'ansicht.unbest', 'ansicht.lohn', 'ansicht.lohnmonat', 'ansicht.speicher',
                 'ansicht.diagnose', 'ansicht.stamm', 'ansicht.urlaubverw', 'ansicht.kosten',
                 'ansicht.medizinisch', 'ansicht.notation')
   and not ('qm' = any(standard));
