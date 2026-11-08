-- =============================================================================
-- Q11 (Business-Audit 04.11.2026, Entscheidung des Eigentümers ~06:10) —
-- « retirer schreiben.nachtrag_entscheiden à einsatzleiter (seuls Master et
-- Chefin) ». ÜBER EINEN NACHTRAG ENTSCHEIDEN NUR ADMINISTRATOR UND GF.
-- =============================================================================
-- BEFUND (Lot g4b, 20261104070000, NICHT GEÄNDERT dort) : auf Staging trägt
--  die Rolle einsatzleiter in role_permissions das Recht
--  schreiben.nachtrag_entscheiden, das der Katalog (rechte_katalog.standard,
--  20261028030000 ; src/lib/roles.js nachtrag_entscheiden.standard) nur
--  master/chefin gibt. Die Wache trg_18_app_state_nachtrag_entscheiden folgt
--  role_permissions (hat_recht) : der Einsatzleiter konnte also einen Nachtrag
--  genehmigen/ablehnen, gegen den Katalog und gegen die Oberfläche.
--
-- WAS (wiederholbar) :
--  ① delete der EINEN Zeile (einsatzleiter, schreiben.nachtrag_entscheiden)
--    aus role_permissions — falls vorhanden ;
--  ② administrator (master) und geschaeftsfuehrung (chefin) behalten das Recht
--    (insert … on conflict do nothing : der Katalog-Standard, unentziehbar).
--  Kein anderes Profil, kein anderes Recht wird angefasst ; projektmanager &
--  Co. hatten es nie (Bank g4b).
--
-- NICHT GEÄNDERT : trg_18, hat_recht, rechte_katalog, die Matrix der übrigen
--  Rechte, app:stammdaten (Client-Overrides), keine Daten in app_state.
--
-- ROLLBACK (nur falls der Eigentümer es zurücknimmt) :
--   insert into public.role_permissions (rolle, permission)
--   values ('einsatzleiter', 'schreiben.nachtrag_entscheiden') on conflict do nothing;
-- Bank : src/__tests__/audit-entscheid-20261104/q11-nachtrag-entscheiden-el-pglite.test.js
-- =============================================================================

delete from public.role_permissions
 where rolle::text = 'einsatzleiter'
   and permission = 'schreiben.nachtrag_entscheiden';

insert into public.role_permissions (rolle, permission)
select r::public.rolle, 'schreiben.nachtrag_entscheiden'
  from unnest(array['administrator', 'geschaeftsfuehrung']) as r
on conflict do nothing;
