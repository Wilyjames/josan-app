# Schalter `projekte:nachtrag_terrain_1208` — Mehrleistung melden, Nachweis beifügen, Mehrleistung bestätigen (Einsatz)

08.12.2026, M3 (AUDIT-CIRCUITS-1207 §C « Nachtrag terrain »), Branche `m3/nachtrag-terrain-1208`.
Migration `20261208011700_nachtrag_terrain_nachweis.sql`, Inverse
`supabase/rollback/20261208011700_nachtrag_terrain_nachweis_inverse.sql` (nie automatisch).
Standard AUS (Schlüssel fehlt). EIN Schlüssel (`read_from`) für Bildschirm UND Server; nur `"an"` schaltet ein.

## Befund
Der Ablauf « nachtrag » gibt dem Einsatz drei Schritte: 1a « Mehrleistung melden (Menge, Fotos) » (einsatzleiter),
3a « LN + Nachweise beifügen » (lnb), 3b « Mehrleistung bestätigen » (einsatzleiter). Es gab keinen Bildschirm dafür;
die Einsatzleitung hat weder die Ansicht « projekte » noch den Bereich `nachtrag` (master, chefin, projektmanager);
`NachtragNachweis` (PN-08) verlangt `nachtrag` und `projekte:nachtrag_zahlung`. In den Migrationen trägt die Rolle
einsatzleiter **kein** Recht `nachtrag*` (Q11 hat ihr `nachtrag_entscheiden` genommen). Die in `nachtragAutor.js`
genannte Prod-Überschreibung ist in den Migrationen nicht sichtbar. **In Prod (von M3 lesend geprüft, 08.12.2026):**
`role_permissions` gibt `schreiben.nachtrag` bereits an einsatzleiter (neben administrator, geschaeftsfuehrung,
teamleiter, projektmanager). Das enge Recht `nachtrag_nachweis` ändert für die EL in Prod also nichts; es dient vor
allem lnb (ln_manager). Die Garde `trg_18n` lässt jeden mit `schreiben.nachtrag` unberührt durch (Bank ⑤:
EL mit breitem Recht schreibt Betrag, Geburt, Nachweis, Übernahme; Entfernen wird wie beim PM beurteilt (Listen-Wache) — AN wie AUS, mit und ohne Migration).

## Das neue Recht (eng)
`schreiben.nachtrag_nachweis` — « Nachtrag-Nachweis & Mehrleistung (Einsatz) ».
Standard: master, chefin, einsatzleiter, lnb (unentziehbar: master, chefin). Gesät einmal an administrator,
geschaeftsfuehrung, einsatzleiter, ln_manager. Kein anderes Recht ändert sich; `nachtrag` und `nachtrag_entscheiden`
bleiben wie sie sind.
- `src/lib/roles.js` Zeile 1752 (bestehende Zeile, 1901 Zeilen bleiben): `SCHREIB_BEREICHE.nachtrag_nachweis`,
  **nicht aufzählbar** — die Schreibrechte-Tabelle der Stammdaten, Zählungen und Bereichs-Durchläufe bleiben die von
  gestern; `darfSchreiben`/`torWache` kennen ihn; einstellbar über `role_permissions` (Rechte-Editor, Katalogzeile).

## Was AN tut
- **Kasten im Wochenplan** (über `EinsatzProjektChip`, kein App.jsx): « ＋ Mehrleistung » für Profile mit
  `nachtrag_nachweis` oder `nachtrag`. Formular: Datum, Menge + Einheit, Beschreibung, Fotos (Muster
  `fuhrpark/fotoAnhang.js`: höchstens 6, ohne Netz gesagt). Schreibt einen Eintrag « gemeldet » in
  `state:mehrleistungen` (Projekt/Los aus dem Kasten, sonst Projekt-Nr./A-Nr./Baustelle) — **ohne Betrag**.
  Glocke `mehrleistung_gemeldet` an `dispo:projektmanager`. Darunter: die Mehrleistungen dieser Baustelle; ist eine
  schon Nachtrag, mit 3a/3b.
- **Projekte → Nachträge** (Projektmanager): Block « Gemeldete Mehrleistungen » → « Als Nachtrag erfassen »
  (Nachtrag « erfasst », Betrag 0 €, Menge/Einheit/Fotos übernommen; den Betrag setzt der PM wie immer). Die
  Mehrleistung wird « uebernommen » (mit Nachtrag-Nr.).
- **Karte des Nachtrags**: « Mehrleistung bestätigen » (nur an einem Nachtrag aus einer Mehrleistung, einmal, `mehrleistungBestaetigt`) und « LN / Nachweis
  beifügen » (LN-IDs, Einsätze, Anlagen — nur ergänzen). Glocke `mehrleistung_bestaetigt` an den PM.

## Server (Garde)
`trg_18n_nachtrag_terrain` + eine Bedingung in `trg_18_pj02`. Wer `schreiben.nachtrag_nachweis` OHNE
`schreiben.nachtrag` trägt (für `state:nachtraege` auch ohne `schreiben.projekte`), schreibt NUR:
- `state:nachtraege`: an einem BESTEHENDEN Nachtrag `dateien`, `einsaetze`, `lnIds` (wachsen nur) und
  `mehrleistungBestaetigt` (einmal). Kein Betrag, kein Status, keine Positionen, kein Neuer, kein Entfernen.
- `state:mehrleistungen`: NEUE Einträge « gemeldet », Menge > 0, ohne `betrag`/`preis`/`summe`/`positionen`/
  `rechnungNr`/`nachtragId`/`nachtragNr`; nichts ändern, nichts entfernen.
Alles andere: 42501. Matrix: `state:nachtraege` + `nachtrag_nachweis`; `state:mehrleistungen` + `nachtrag_nachweis`, `nachtrag`.

## AUS
Kein Knopf, kein Block (die Komponenten rendern nichts; `EinsatzProjektChip` geht den Weg von gestern). Die Pforten
verweigern (« noch nicht freigeschaltet »). Der Server verweigert dem engen Recht allein jede Schreibung (42501).
Beträge, Rechnungen, Lohn: nie berührt, auch AN nicht.

## Zurück
Schlüssel AUS (sofort, Bildschirm und Server). Inverse: verweigert 55000 unter dem Schlüssel; `trg_18_pj02` wieder
wörtlich wie 20261108209810; `nachtrag_terrain_an()` gibt immer false (die Garde bleibt und verweigert dem engen Recht
alles = Basis); kein DELETE — Katalog-, role_permissions- und Matrixzeilen bleiben, wirkungslos.

## Bänke
- `src/__tests__/m3-nachtrag-terrain-1208/nachtrag-terrain-client.test.jsx` (rot auf c7856fce90).
- `src/__tests__/m3-nachtrag-terrain-1208/nachtrag-terrain-server-pglite.test.js` (`NT_TERRAIN_OHNE=1` → rot).

- `src/modules/projekte/__tests__/nachtrag-kette-ln-bis-alarm-1208.test.jsx` — Kette nt_v12 von Anfang bis Ende:
  LN-Mengen → Alarm-Zentrale (Vorschlag R zum LV-Preis des Loses, ohne Aufschlag) → NT-Antrag → Register NT-010-001
  (Beantragt, « nachfassen ») → genehmigt (Menge + Budget auf den Cent, Alarm weg) → NachtragModellPanel.

## CSS-Kontrolle (Playwright, 440 px und 1280 px, hell und dunkel)
Kasten (Einsatzleitung): `.kauf-grid`/`.kauf-feld` wie KastenAuftrag, offen über die ganze Zeile `.k2-rech`.
Projekte → Nachträge (PM, LN-Management): Karte in `.kf-lt-akt`-Zeilen wie PN-08. Kein waagrechtes Scrollen,
nichts abgeschnitten oder überlagert, Kontrast ≥ 5,5:1. Keine neue Klasse, keine feste Farbe.

## Nachträge
- **11.12.2026, rot-q (M3, Branche `m3/rot-q-1211`) — Doppelklick ohne zweite Spur.** `nachtragTerrainRepository.js`:
  `mehrleistungUebernehmen` mit demselben Nachtrag schreibt weder neu noch eine zweite Verlaufszeile
  (`schonVorhanden`); mit einem ANDEREN Nachtrag wird verweigert, der Text sagt warum (« Diese Mehrleistung ist schon in
  den Nachtrag N-… übernommen — sie kann nicht in einen zweiten Nachtrag übernommen werden »), die erste Verknüpfung
  bleibt. `nachtragNachweisErgaenzen` ohne neues Stück (gleiche Eingabe oder Teil des Vorhandenen): kein Schreiben,
  keine Verlaufszeile, Antwort `unveraendert` (die Karte sagt « Keine Änderung — dieser Nachweis ist schon
  beigefügt. »); mit neuem Stück wie bisher (Vereinigung, eine Zeile). AUS unverändert (jede Pforte verweigert vor
  jedem Lesen). Kein Betrag, kein Status, kein Server, keine Migration berührt.
  Bank: `src/modules/projekte/__tests__/mehrleistung-doppelklick-1211.test.js` (rot auf 589f294c12).
  LAUF-4-Fiches (`scripts/v10/lauf4/kontrollen.mjs`) nachgezogen: doppel/idempotenz/cas der beiden Pforten, Zeilen.

## Offen
- Die Ansicht « projekte » bleibt dem Einsatzleiter verschlossen: 3a/3b macht er im Kasten (Mehrleistungen mit Nachtrag).
- Das Ablauf-Motiv (Netz/Ablaufvorlage « nachtrag ») liest die neuen Einträge noch nicht als Schritt-Ereignis.
- EL hat in Prod bereits `schreiben.nachtrag` (geprüft, s. Befund): kein Rückschritt, das enge Recht zählt dort nur für lnb.
- Version: ursprünglich 20261208010200 — in Prod/Staging schon von `20261208010200_uk_plan_kreis.sql` belegt, daher 20261208011700.
