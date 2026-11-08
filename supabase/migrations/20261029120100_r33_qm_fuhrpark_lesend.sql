-- =============================================================================
-- R33 · QM SIEHT DEN FUHRPARK GANZ, NUR LESEND (27.10.2026, Koordinator-Entscheid b).
-- =============================================================================
-- Befund R33 (Modul Fuhrpark, Rolle QM) : ohne geladene Rechte-Tabelle (Code-
-- Standard, rechte_katalog.standard) sah QM nur « Fahrzeugliste ». Die
-- Zuordnungen, Protokolle, Führerscheine, ADAC, TÜV & Wartung, Ereignisse,
-- Fahrten, Versicherung und Kfz-Kosten fehlten (DISPO_ALLOW.qm), obwohl 030300
-- « QM sieht alles, nur lesend » schon jedes ansicht.* in role_permissions sät.
-- Standard und Tabelle sagten also Verschiedenes ; « Standard wiederherstellen »
-- in der Matrix hätte QM die Fuhrpark-Menüs genommen.
--
-- ENTSCHEID : diese neun Menüs für QM, NUR ansicht.* — kein schreiben.*, kein
-- *.write. Keine € je Person und keine Gesundheitsdaten : Führerscheindaten
-- sind keine Gesundheitsdaten, Kosten je Fahrzeug sind erlaubt. Das
-- Fahrzeugpostfach (fzpostfach) kommt NICHT in den Standard : es ist ein
-- Arbeitseingang, keine Ansicht (offene Frage an die Koordination ; 030300 hat
-- ansicht.fzpostfach in der Tabelle schon gesät, hier bleibt es unberührt).
-- Teamleiter : unverändert.
--
-- Die Saat von 030000 trägt den neuen Standard (scripts/w4/rechte-saat.mjs,
-- Code = roles.js DISPO_ALLOW.qm) ; diese Migration bringt ihn auf eine Basis,
-- auf der 030000 schon lief. Wiederholbar : on conflict do nothing, und der
-- Standard nimmt « qm » nur auf, wenn er fehlt.
--
-- ROLLBACK :
--   update public.rechte_katalog set standard = array_remove(standard, 'qm')
--    where recht in (<die neun ansicht.fz*>);
--   delete from public.role_permissions where rolle = 'qualitaetsmanagement'
--    and permission in (<die neun ansicht.fz*>);
-- =============================================================================

update public.rechte_katalog
   set standard = standard || array['qm']::text[]
 where recht in ('ansicht.fzzuord', 'ansicht.fzprotokoll', 'ansicht.fzfuehrerschein', 'ansicht.fzadac',
                 'ansicht.fzwartung', 'ansicht.fzereignis', 'ansicht.fzfahrten', 'ansicht.fzversicherung',
                 'ansicht.fzkosten')
   and not ('qm' = any(standard));

insert into public.role_permissions (rolle, permission)
select 'qualitaetsmanagement', v
  from unnest(array['ansicht.fzzuord', 'ansicht.fzprotokoll', 'ansicht.fzfuehrerschein', 'ansicht.fzadac',
                    'ansicht.fzwartung', 'ansicht.fzereignis', 'ansicht.fzfahrten', 'ansicht.fzversicherung',
                    'ansicht.fzkosten']) as v
on conflict do nothing;
