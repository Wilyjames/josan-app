# Cockpit-Test · Kapitel 19 · Ergebnis Schirm (K1-COCKPIT-01)

Kapitel 19 „Rechnungen, Ausgaben und Erlöse“, `beschreibung.txt` @ `d199b2bca`, Z. 903–938.
Verteilung: Koordinator #43 6530470772.
Testzweig: `test/cockpit-k1-k19`, Basis r363 `ad11ace5f`. Katalog und Bänke von K4 sind unverändert übernommen (Cherry-pick von `test/cockpit-k4-k19` @ `f2195f1e2`).
Bank: erneut gelaufen, 4 Dateien, 30/30 Tests grün (`--pool=forks --maxWorkers=1`).
Schirm: Staging (r363), 1440 px und 390 px, Konten `p-rolle-lnb`, `p-rolle-statistiker`, `p-rolle-verwaltung`, `p-rolle-lohn`. **Nur gelesen:** Nichts bestätigt, nichts abgelehnt. Das Formular „+ Kostenposition“ wurde geöffnet und nicht gespeichert. Fotos liegen im Scratchpad.

## Katalog mit Schirm

| Punkt | Aussage (kurz) | Bank (K4) | Schirm (K1, Staging) | Ergebnis |
|---|---|---|---|---|
| K19.1 | Rechnung ↔ Baustelle, A-Nummer, Kunde, Periode | GRÜN | LNB › Leistungsnachweise › Rechnungen, KW 40: Vorschlag „VT2609-B01 Frankfurt · **A-Nr. exakt** · A9001001 · DB InfraGO · RB Mitte · Nr. RE-VT2609-9001 34400,00 €“; Modi „Manuell / Nach A-Nummer / Leistungszeitraum“ (1440 und 390). Foto `k19-lnb-rechnungen-kw40-1440.png`, `-390.png` | **GRÜN** |
| K19.2 | Suche nach passenden Bezügen | GRÜN | KW 44: „103 Vorschläge warten in ANDEREN Wochen … → 21.09–27.09 (37) → 28.09–04.10 (46) → 05.10–11.10 (20)“; KW 40 zeigt tatsächlich 46 | **GRÜN** |
| K19.3 | Fachliche Zuordnung bleibt zu prüfen | GRÜN | Jeder Vorschlag ist „zu bestätigen“, mit „✓ Bestätigen & RE setzen · Andere Rechnung wählen · ✕ Vorschlag ablehnen“; „Manuelle Zuordnung — Storno · Sammel · Mehrdeutig (6)“; Zähler „0/54 zugeordnet“ | **GRÜN** |
| K19.4 | Erbrachte Stunden sind kein Rechnungsbetrag | GRÜN | Wirtschaft: Stufe „Erbracht, noch nicht fakturiert“; Rentabilität: „9 Schichten geleistet, aber ohne LN/Rechnung nicht fakturierbar“. Foto `k19-st-defizit-bestaetigt-1440.png` | **GRÜN** |
| K19.5 | Rechnung ist kein Zahlungseingang | GRÜN | Wirtschaft: „‚Fakturiert‘ ist, was die Rechnung sagt. ‚Eingegangen‘ ist, was auf dem Konto steht.“, getrennte Zeilen fakturiert / eingegangen | **GRÜN** |
| K19.6 | LN ist Voraussetzung, ersetzt die Rechnung nicht | GRÜN | Lohn › Monatsabschluss November: „Leistungsnachweise vollständig · 25 offen → Ohne LN kann die Baustelle nicht abgerechnet werden.“; LN-Seite: „ohne LN · ohne RE · komplett (LN & RE)“. Foto `k19-lohn-abschluss-nov-1440.png` | **GRÜN** |
| K19.7 | Kosten aus Lohn, Kraftstoff, Fuhrpark, Material, Unterkunft, Verwaltung, Kostenbereichen | GRÜN | Rentabilität: Spalten Lohn · Kraftstoff · Material · Unterkunft · Sonstige · Pauschal-Umlage; Verwaltung › Kosten: Kategorien (Verpflegung, Ausbildung, Leasing, PSA, Steuern & Versicherung Kfz …), „Leasing-Fahrzeuge kommen aus dem Fuhrpark“. Foto `k19-st-rentab-details-1440.png`, `k19-verw-kosten-1440.png` | **GRÜN** |
| K19.8 | Kategorien und Belege machen Beträge erklärbar | GRÜN | Wirtschaft: je Stufe „▸ n Belege“, ohne Quelle „Kein benannter Beleg — ohne Quelle bleibt es eine Vermutung“; Kostenmodell: Kategorie, Bezeichnung, Kostenart, Betrag, Datum, Baustelle, Verteilung, Rhythmus | **GRÜN** |
| K19.8b | Beleg bei von Hand ergänzten Kosten | FRAGE | QCM K19.8b = a „möglich, nicht Pflicht“. Am Schirm hat Verwaltung › Kosten › „+ Kostenposition“ **kein Beleg- oder Dateifeld**. Felder: Kategorie, Bezeichnung, Betrag, Datum, Verteilung, Baustelle, Fahrzeug, Mitarbeiter (optional), Speichern/Abbrechen. Auch das Kostenmodell des Statistikers hat keines. Ein Beleg ist damit nicht „möglich“. Foto `k19-verw-kosten-formular-1440.png` | **ROT** |
| K19.9 | Direkte Kosten zum Auftrag, gemeinsame Kosten verteilt | GRÜN | Kostenmodell „Verteilung: 🎯 Direkt auf EINE Baustelle …“; Rentabilität: „Pauschal-Umlage 5605,72 € auf 11 Baustellen verteilt … — 587,00 € nicht umgelegt (Gemeinkosten, bewusst keiner Baustelle)“. Foto `k19-st-kostenmodell-1440.png` | **GRÜN** |
| K19.10 | Hinweise auf unvollständige Prozesskette | GRÜN | Rentabilität: „Datenqualität 60 % — keine Erlöse erfasst — LN/Rechnung fehlt, 2 Schichten nicht bestätigt“; Wirtschaft „Wer trägt die Lücke“; LN „60 ohne RE“ | **GRÜN** |
| K19.11 | Unterdeckung = Verlust oder offene Zuordnung | GRÜN | „BE-EL2 Probekasten“: „Datenbild unzureichend · **Defizit vermutet** · Rechnerisch -1255,37 € — aber das Bild ist nicht vollständig …“; „VT2609-B04 Saarbrücken“: „Datenbild vollständig · **Defizit bestätigt** · 602,82 € bei 100 %“. Foto `k19-st-defizit-vermutet-1440.png`, `k19-st-defizit-bestaetigt-1440.png` | **GRÜN** |
| K19.12 | Keine Überweisung, Bankanbindung, CAMT, SEPA, E-Rechnung | GRÜN | Für eine negative Aussage gibt es keinen eigenen Ort am Schirm. In allen gespielten Ansichten gibt es keinen Überweisungs-, SEPA- oder E-Rechnungs-Knopf | **GRÜN** |

## Stand

- 30.10.2026 ~19:40Z: **13 Punkte · GRÜN 12 · ROT 1 (K19.8b) · FRAGE 0 · offen 0.** Bank 30/30, Schirm alle 13.
- **ROT K19.8b** geht als FEHLER-Fall an FEHLER-1/K1-MONTAGE. `QCM-VERTEILUNG` führt K19.8b als „erledigt · nichts zu tun“. Am Schirm stimmt das nicht.
  - Vorschlag: In `VerwaltungBereich.jsx` (Kostenformular, um Z. 2179) und `verwaltung/repository.js:2874` ein optionales Feld „📎 Beleg anhängen“ ergänzen, wie bei den Dokumenten (Z. 2592).

## Hinweise ohne Befund

- Rentabilität: „(Schlüssel: 5605,72 € pro Kopf & Tag)“ liest sich wie ein Satz je Kopf und Tag. Gemeint ist der Betrag, der nach diesem Schlüssel verteilt wurde (`StatistikBereich.jsx:183–191`). Klarer wäre „5605,72 € verteilt pro Kopf & Tag“.
