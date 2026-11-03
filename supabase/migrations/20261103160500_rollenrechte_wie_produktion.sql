-- =============================================================================
-- 03.11.2026 — DIE ROLLENRECHTE DER PRODUKTION IM DEPOT (und auf Staging).
-- =============================================================================
-- BEFUND (Audit Lohn/Kraftstoff, lesend) : in der Produktion tragen teamleiter,
-- einsatzleiter, geschaeftsfuehrung, ln_manager und fuhrpark 44 Rechte, die
-- weder das Depot noch Staging kennen (gesetzt über den Rechte-Editor der App).
-- Inhaber 03.11. : « Oui » — gewollt, überall nachtragen.
-- WAS : genau diese 44 Zeilen in role_permissions — NUR hinzufügen, wenn sie
-- fehlen (Produktion : wirkungslos). REJOUABLE.
-- NICHT GEÄNDERT : keine Zeile entfernt (auch nicht die nur auf Staging
-- vorhandenen) ; Matrizen, Funktionen, Policies unverändert.
-- ROLLBACK : die 44 Zeilen auf Staging wieder löschen (nicht in Produktion).
-- =============================================================================
insert into public.role_permissions (rolle, permission)
select v.rolle::public.rolle, v.permission
  from (values
  ('einsatzleiter', 'schreiben.fuhrpark'),
  ('einsatzleiter', 'schreiben.kraftstoff'),
  ('einsatzleiter', 'schreiben.ln'),
  ('einsatzleiter', 'schreiben.nachtrag'),
  ('einsatzleiter', 'schreiben.nachtrag_entscheiden'),
  ('einsatzleiter', 'schreiben.projekte'),
  ('einsatzleiter', 'schreiben.urlaubkonto'),
  ('einsatzleiter', 'schreiben.verwaltung'),
  ('fuhrpark', 'schreiben.material'),
  ('geschaeftsfuehrung', 'personalkosten.select'),
  ('geschaeftsfuehrung', 'sonder.alle_postfaecher'),
  ('geschaeftsfuehrung', 'sonder.papierkorb_lesen'),
  ('geschaeftsfuehrung', 'sonder.plan_mit_auto'),
  ('geschaeftsfuehrung', 'sonder.verdienst_eigen'),
  ('ln_manager', 'ansicht.unterkunft'),
  ('ln_manager', 'schreiben.unterkunft'),
  ('ln_manager', 'unterkunft.select'),
  ('teamleiter', 'lohn.vertragsstunden_pflegen'),
  ('teamleiter', 'schreiben.abschluss'),
  ('teamleiter', 'schreiben.abwesenheit'),
  ('teamleiter', 'schreiben.audit_mappe'),
  ('teamleiter', 'schreiben.buero'),
  ('teamleiter', 'schreiben.lohn'),
  ('teamleiter', 'schreiben.lohn_abzuege'),
  ('teamleiter', 'schreiben.lohn_export'),
  ('teamleiter', 'schreiben.nachfassen'),
  ('teamleiter', 'schreiben.nachtrag'),
  ('teamleiter', 'schreiben.notation'),
  ('teamleiter', 'schreiben.projekte'),
  ('teamleiter', 'schreiben.urlaubkonto'),
  ('teamleiter', 'schreiben.verwaltung'),
  ('teamleiter', 'sonder.ist_bestaetigen'),
  ('teamleiter', 'sonder.ist_freigabe'),
  ('teamleiter', 'sonder.mitarbeiter_einladen'),
  ('teamleiter', 'sonder.papierkorb_lesen'),
  ('teamleiter', 'sonder.plan_lohnschaetzung'),
  ('teamleiter', 'sonder.plan_mit_auto'),
  ('teamleiter', 'sonder.verdienst_eigen'),
  ('teamleiter', 'sonder.verdienst_je_person'),
  ('teamleiter', 'sonder.verwaltung_rueckweg'),
  ('teamleiter', 'sonder.woche_abrechnen'),
  ('teamleiter', 'sonder.wochenabschluss_sehen'),
  ('teamleiter', 'sonder.zeit_abrechnen'),
  ('teamleiter', 'sonder.zeit_nachtrag')
  ) as v(rolle, permission)
 where not exists (select 1 from public.role_permissions rp
                    where rp.rolle::text = v.rolle and rp.permission = v.permission);
