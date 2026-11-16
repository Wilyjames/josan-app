-- =============================================================================
-- QCM LOS-R2 · 30.10.2026 — VIER NEUE EINZELRECHTE (Inhaber-Entscheide C8, C9,
-- C10, R1 ; docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md auf docs/inhaber-entscheide).
-- =============================================================================
--   C8  sonder.baustelle_ueberall_loeschen — « Droit séparé, donné aux mêmes
--       profils qu'aujourd'hui, puis vous ajustez ». Heute fragt die Kaskade
--       (lib/baustelleCascade.js darfKaskade) sonder.vollzugriff. Gesät wird
--       daher aus den HEUTIGEN Haltern von sonder.vollzugriff.
--   C9  sonder.kontrolle_vorbereiten — « Nouveau droit pour EL, QM et chef de
--       projet ». Gesät : einsatzleiter, qualitaetsmanagement, projektmanager
--       (+ administrator). Wer heute über schreiben.dateien vorbereitet, behält
--       das (das Écran fragt « dateien ODER dieses Recht »).
--   C10 sonder.lohnsperren_baustelle — « QM et EL voient les blocages de paie
--       d'un chantier : une liste sans montants ». Gesät : einsatzleiter,
--       qualitaetsmanagement (+ administrator, geschaeftsfuehrung).
--   R1  lohn.saetze_pflegen — « lecture et saisie par des droits propres,
--       donnés à ceux qui les ont aujourd'hui sauf QM ». Lesen IST schon ein
--       eigenes Recht (lohn.saetze_lesen, 20261027040600 ; QM entzogen durch
--       20261028030300). Schreiben : heute schreibt, wer schreiben.lohn UND
--       lohn.saetze_lesen trägt — genau diese Rollen, ohne QM.
--
-- REGELN (Rechte-Regel des Inhabers #20 6491613069, wie 20261031097010) :
--   · neue Rechte : Katalog + Standard-Zeilen ; kein bestehendes Recht wird
--     vergeben, entzogen oder zurückgesetzt ;
--   · die Zeilen fallen NUR im ersten Lauf : solange der Katalog das Recht
--     noch nicht kennt (die Zeilen stehen VOR dem Katalog-Insert ; der Trigger
--     trg_rechte_katalog_nachziehen legt dabei eine Platzhalter-Zeile an, die
--     ② ersetzt). Ein zweiter Lauf legt nichts wieder an, was der Inhaber
--     inzwischen entzogen hat ;
--   · Katalog-Zeilen = rechteKatalog.js (Banc w4-rechte-einheit : saatFehlt ;
--     scripts/w4/rechte-saat.mjs NACH_W4 / SERVER_VORHANDEN).
--
-- Rejouable. Keine Funktion, keine Policy, keine Tabelle : der Manifest-
-- Vergleich bleibt ohne neue Abweichung.
-- ROLLBACK :
--   delete from public.role_permissions where permission in ('sonder.baustelle_ueberall_loeschen',
--     'sonder.kontrolle_vorbereiten', 'sonder.lohnsperren_baustelle', 'lohn.saetze_pflegen');
--   delete from public.rechte_katalog where recht in ('sonder.baustelle_ueberall_loeschen',
--     'sonder.kontrolle_vorbereiten', 'sonder.lohnsperren_baustelle', 'lohn.saetze_pflegen');
-- =============================================================================

-- ① die Zeilen (nur im ersten Lauf) --------------------------------------------
insert into public.role_permissions (rolle, permission)
select z.rolle, z.permission
from (
  -- C8 : dieselben Profile wie heute (Halter von sonder.vollzugriff) + administrator
  select rp.rolle, 'sonder.baustelle_ueberall_loeschen'::text as permission
    from public.role_permissions rp where rp.permission = 'sonder.vollzugriff'
  union select 'administrator'::public.rolle, 'sonder.baustelle_ueberall_loeschen'
  -- C9
  union select r.rolle::public.rolle, 'sonder.kontrolle_vorbereiten'
    from (values ('administrator'), ('einsatzleiter'), ('qualitaetsmanagement'), ('projektmanager')) as r(rolle)
  -- C10
  union select r.rolle::public.rolle, 'sonder.lohnsperren_baustelle'
    from (values ('administrator'), ('geschaeftsfuehrung'), ('einsatzleiter'), ('qualitaetsmanagement')) as r(rolle)
  -- R1 : wer heute die Sätze schreibt (schreiben.lohn ∩ lohn.saetze_lesen), ohne QM
  union select a.rolle, 'lohn.saetze_pflegen'
    from public.role_permissions a
    join public.role_permissions b on b.rolle = a.rolle and b.permission = 'lohn.saetze_lesen'
   where a.permission = 'schreiben.lohn' and a.rolle::text <> 'qualitaetsmanagement'
  union select 'administrator'::public.rolle, 'lohn.saetze_pflegen'
) as z
where not exists (select 1 from public.rechte_katalog k where k.recht = z.permission)
on conflict do nothing;

-- ② der Katalog ----------------------------------------------------------------
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('sonder.baustelle_ueberall_loeschen', 'sonder', 'Planung', 'Baustelle überall löschen',
   'Löscht eine Baustelle vollständig: alle Wochen und ihre Nebendaten (Chat, Dateien, Glocken, Tabellen). Abgeschlossene Lohnmonate und fremde Daten bleiben gesperrt.',
   array['master', 'chefin']::text[], array['master']::text[]),
  ('sonder.kontrolle_vorbereiten', 'sonder', 'Qualität', 'Baustellenkontrolle vorbereiten',
   'Bereitet den Kontrollbogen einer Baustelle aus dem aktuellen Plan vor und legt ihn ab, auch ohne das Schreibrecht „Dateien & Postfach“.',
   array['master', 'einsatzleiter', 'qm', 'projektmanager']::text[], array['master']::text[]),
  ('sonder.lohnsperren_baustelle', 'sonder', 'Qualität', 'Lohnsperren einer Baustelle sehen (ohne Beträge)',
   'Sieht im Baustellen-Postfach, wessen Lohn-Freigabe gesperrt ist und warum (fehlende, abgelaufene oder ungeprüfte Nachweise). Keine Euro-Beträge.',
   array['master', 'chefin', 'einsatzleiter', 'qm']::text[], array['master']::text[]),
  ('lohn.saetze_pflegen', 'sonder', 'Lohn', 'Stundensätze pflegen',
   'Ändert Stundenlöhne, Zuschläge, Funktionszuschläge, VMA und Konditionen mit „gültig ab“. Braucht zusätzlich das Leserecht der Stundensätze (lohn.saetze_lesen).',
   array['master', 'chefin', 'lohn']::text[], array['master']::text[])
-- trg_rechte_katalog_nachziehen (20261028030000) legt beim ersten Zeilen-Insert oben schon eine
-- Platzhalter-Zeile an (gruppe 'Datenbank') : nur DIESE wird hier ersetzt, nie eine spätere Pflege.
on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label,
  erklaerung = excluded.erklaerung, standard = excluded.standard, unentziehbar = excluded.unentziehbar
  where public.rechte_katalog.gruppe = 'Datenbank';
