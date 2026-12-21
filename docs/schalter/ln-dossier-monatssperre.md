# Runbook · Schalter `ln:dossier_monatssperre` (12.11.2026 · Lot ln-dossier-props, M3 INVENTAIRE §D)

Client: `lnDossierRepository.monatSperre` (`src/modules/ln/dossierRepository.js`), aufgerufen vom Bildschirm
LN-Dossier (`src/modules/ln/components/LnDossier.jsx`, Prop `monatPruefen`, vom Host `LnDossierMontage` in
`src/legacy/App.jsx` übergeben). Hilfsfunktion: `monatSperreFuerDossier` (`src/modules/ln/dossierPhase.js`).
Bank: `src/modules/ln/__tests__/m2-ln-dossier-monatssperre.test.js`. Keine Migration, keine Daten.

Befund (M3): `monatGeschlossen` wurde dem Dossier nie übergeben. Ein einzelner Wahrheitswert wäre auch falsch
gewesen — der Monat gehört zu JEDEM Tag des Dossiers. Heute bietet der Bildschirm « Phase setzen » an, und erst
der Klick wird vom Server abgelehnt (`phaseSetzen`); bei einem Dossier über zwei Monate konnte die Phase auf den
ersten Tagen landen und mitten im Dossier abbrechen (« 2 von 5 Tagen geändert — Monat … ist geschlossen »).

- AUS (Standard, kein Eintrag): nichts ändert sich. `monatSperre` antwortet `""`, ohne etwas zu lesen; der
  Bildschirm ist der von c502a3e5b3; die Server-Tür lehnt beim Klick ab wie bisher.
- EIN: für das gewählte Dossier fragt der Bildschirm JEDEN Tag, den die Phase schreiben würde
  (`phaseZielTage`). Liegt ein Tag in einem geschlossenen — oder nicht lesbaren (H3, Entscheidung b) — Monat,
  ist « Phase setzen » ausgegraut, und der `title` trägt GENAU den Satz, den die Server-Tür beim Klick sagen
  würde (`monatSperrSatz`, eine Quelle für beide). Profile ohne Schreibrecht sehen weiter zuerst « kein
  Schreibrecht ». Ein Fehler beim Fragen sperrt nichts: die Server-Tür bleibt.
- Nicht berührt: « Phase zurücknehmen » (die Server-Tür lehnt dort weiter beim Klick ab), `fristTage`
  (bleibt `null`: es gibt im Haus keine Quelle für die LN-Frist — Frage an den Eigentümer, Entscheidung M2).

```sql
-- EIN (Geste des Eigentümers)
update public.app_config set value = value || '{"ln:dossier_monatssperre": "ein"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'ln:dossier_monatssperre' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.
