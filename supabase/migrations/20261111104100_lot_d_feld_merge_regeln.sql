-- =============================================================================
-- 20261111104100 · LOT D · FELD-MERGE — die ersten Regeln (Dispo-Einträge, an denen mehrere arbeiten).
-- =============================================================================
-- Nur ZEILEN in kv_feld_merge_regeln (20261111104000). Ohne den Schalter feld_merge.<domaene> = "ein"
-- (Standard AUS) liest sie niemand : nichts ändert sich.
--
--   koordination · todos / entscheidungen / ziele  (Aufgaben und Entscheide der Einsatzleitung je Baustelle)
--     gewöhnlich : titel, text, beschreibung, baustelle (Ort), notiz, bemerkung, kontakt
--     Stempel    : updatedAt (jede Geste setzt ihn ; kein Hinweis)
--     alles andere (status, statusVerlauf, deadline, besitzer*, organisation*, geprueft*, nachrichten,
--     dateien, unteraufgaben …) : rest = sensibel → die zweite Schreibung wird abgelehnt wie heute.
--   projekte · ""   (Baustellen-Projekte)  und  planungsfaelle · ""  (offene Fälle der Planung)
--     gewöhnlich : nur Beschreibungs-Texte ; Geld (budget, preise), Mengen (sollStunden, sollMaterial),
--     Zeitraum, Status und die Merkmale der Wächter-Regel (titel, pnr, kunde / tag, name, schichtKey)
--     bleiben sensibel. GRENZE : beide Domänen senden für jeden geänderten Eintrag die Wächter-Zeile
--     seines Bereichs (KERN v2i) ; zwei Gesten am SELBEN Eintrag treffen denselben Bereich, die Tür
--     lehnt die zweite deshalb weiterhin ab (benannt). Die Regel steht bereit für den Tag, an dem der
--     Wächter je Eintrag unterscheidet (Runbook docs/schalter/feld-merge.md « Offen »).
--
-- Rechte : unverändert. Daten : keine bestehende Zeile geändert. Sperre : keine (INSERT in eine neue Tabelle).
-- Idempotent : on conflict do nothing — eine von Hand angepasste Regel wird nicht zurückgesetzt.
-- ROLLBACK : update public.kv_feld_merge_regeln set gewoehnlich = '{}', stempel = '{}' where … (alles sensibel =
--   das heutige Verhalten) oder den Schalter entfernen.
-- =============================================================================
insert into public.kv_feld_merge_regeln (domaene, teil, gewoehnlich, sensibel, stempel, atome, rest, notiz) values
  ('koordination', 'todos',
   '{titel,text,beschreibung,baustelle,notiz,bemerkung,kontakt}',
   '{status,statusVerlauf,deadline,besitzer,besitzerRolle,besitzerName,besitzerId,organisationStatus,organisationDeadline,geprueftVon,geprueftAm,erledigtAm,nachrichten,dateien,unteraufgaben}',
   '{updatedAt}',
   '[["status","statusVerlauf","erledigtAm"],["besitzer","besitzerRolle","besitzerName","besitzerId"],["geprueftVon","geprueftAm"]]'::jsonb,
   'sensibel', 'LOT D 11.11.2026 : Aufgaben der Einsatzleitung.'),
  ('koordination', 'entscheidungen',
   '{titel,text,beschreibung,baustelle,notiz,bemerkung,kontakt}',
   '{status,entschiedenVon,entschiedenAm,massnahme,verantwortlich}',
   '{updatedAt}',
   '[["status","entschiedenVon","entschiedenAm"]]'::jsonb,
   'sensibel', 'LOT D 11.11.2026 : Entscheide je Baustelle.'),
  ('koordination', 'ziele',
   '{titel,text,beschreibung,notiz,bemerkung}',
   '{status,gemeldetAm,wert,zielwert}',
   '{updatedAt}',
   '[["status","gemeldetAm"]]'::jsonb,
   'sensibel', 'LOT D 11.11.2026 : Ziele.'),
  ('projekte', '',
   '{anforderungen,sollPersonal,notiz,bemerkung,kontakt}',
   '{titel,pnr,kunde,budget,preise,sollStunden,sollMaterial,zeitraum,anrs,sap,shareId,status}',
   '{updatedAt}',
   '[["titel","pnr","kunde"]]'::jsonb,
   'sensibel', 'LOT D 11.11.2026 : Baustellen-Projekte ; wirksam erst, wenn der Wächter je Eintrag unterscheidet.'),
  ('planungsfaelle', '',
   '{beschreibung,notiz,bemerkung}',
   '{status,entschiedenVon,entschiedenAm,tag,name,schichtKey,day}',
   '{updatedAt}',
   '[["status","entschiedenVon","entschiedenAm"],["tag","name","schichtKey","day"]]'::jsonb,
   'sensibel', 'LOT D 11.11.2026 : Planungsfälle ; wirksam erst, wenn der Wächter je Eintrag unterscheidet.')
on conflict (domaene, teil) do nothing;
