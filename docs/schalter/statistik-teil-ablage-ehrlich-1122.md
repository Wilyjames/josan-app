# Schalter `read_from["statistik:teil_ablage_ehrlich_1122"]` — eine Marge ohne Lohnkosten ist keine Marge (G15 « Teil-Ablage »)

M3, Nacht 22.11.2026 (Paie/Statistik). Neu geschrieben aus den alten Losen n°676 (`fix/luecken-statistik`) und n°674 (`fix/cockpit-k23-kachel-luecke`), G15 « Teil-Ablage », auf der Produktion 1b24a72e31 rot gemessen. Nur Client, keine Migration, kein SQL. **Standard: AUS.**

Bank: `src/__tests__/m3-nuit-1122/g15-teil-ablage-ehrlich.test.js` (Commit 1 rot auf der Produktion, Commit 2 grün ; Zeugen AUS, Baustelle im Agregat, Agregat vollständig). Erfundene Daten.

## Befund

Wer die Lohnsätze nicht hat (z. B. Statistiker, Chefin ohne Lohnrecht), liest das Lohn-Agregat, das ein Profil mit Sätzen abgelegt hat (`state:lohnkosten`). Ist das Agregat **teilweise** — eine Baustelle fehlt darin —, ließ `mitLohnkosten` (`src/modules/statistik/lohnkosten.js`) deren Zeile unberührt: Lohn 0, Kosten zu niedrig, Gewinn und Marge zu hoch, und die Summe (Gewinn, Marge, « Baustellen im Minus ») mit ihnen. Nur der Zähler « N Baustelle(n) ohne hinterlegte Lohnkosten » sagte es.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (`"aus"`, `"AN"`, `"ein"`, `true` …) | wie heute, Byte für Byte : keine Zeile wird markiert, die Schlussrechnung gibt dasselbe Objekt zurück. |
| `"an"` | Die Zeile einer Baustelle, die im abgelegten Agregat fehlt, wird `lohnkostenFehlen` markiert. Gewinn und Marge dieser Zeile sind `null` ; am Schirm « — Lohnkosten fehlen » (Gewinn) und « — » (Marge). Sie zählt **nicht** in Gewinn und Marge der Summe und nicht in « Baustellen im Minus ». Sie bleibt in der Tabelle (nie versteckt), mit Erlös und den bekannten Kosten ; der Zähler « ohne hinterlegte Lohnkosten » bleibt und nennt sie zusätzlich mit Namen und Erlös, « nicht in Gewinn und Marge der Summe ». |

Erlös und Kosten der Summe ändern sich nicht (der unbekannte Lohn wird nicht erfunden) ; unter AN ist deshalb Erlös − Kosten der Summe nicht mehr gleich ihrem Gewinn — der Hinweis sagt warum. Die Lohnabrechnung selbst ist nicht berührt ; das abgelegte Agregat auch nicht (es wird nur von Profilen MIT Sätzen geschrieben, deren Zeilen nie markiert werden).

## Code

- `src/modules/statistik/lohnkosten.js` : in `mitLohnkosten` eine Zeile ersetzt (Markierung unter AN) ; am Dateiende `TEIL_ABLAGE_EHRLICH_SCHALTER`, `LOHNKOSTEN_FEHLEN_WORT`, `teilAblageEhrlichAn`, `lohnkostenFehlenAusSumme` (Schlussrechnung, idempotent).
- Die Schlussrechnung läuft NACH allem, was die Summe noch neu rechnet (Firmen-Seaux, Marge auf Rechnungen `wirtschaft:marge_rechnung`) :
  - `src/modules/statistik/firmenkosten.js` › `ergebnisAusGeld` (liest : GF-Cockpit über `firmenErgebnis`, Wirtschaft über `firmenErgebnisse`) ;
  - `src/modules/statistik/components/StatistikBereich.jsx` › `useRentabilitaet` (Statistik « Rentabilität », Lohnkosten-Ablage-Ansicht) ;
  - `src/modules/dokumentation/repository.js` › `LESER.statistik` (Wirtschaftsbuch der Dokumentation), nach der Marge auf Rechnungen.
- Schirm Statistik (`StatistikBereich.jsx`, nur ersetzte Zeilen) : Zellen Gewinn/Marge, Hinweiszeile unter dem Titel, PDF-Zeile, Auswahl der Defizit-Analyse. CSV/Excel : Gewinn und Marge der Zeile leer.
- Wirtschaftsbuch (`src/modules/dokumentation/buecher/statistik.js`, nur ersetzte Zeilen) : unter AN Zeile « Gewinn — Lohnkosten fehlen », « Marge — » (Tabelle und Untertitel), keine « Marge unter Ziel » / Defizit-Analyse für sie, Auffälligkeit « Lohnkosten fehlen » (« nicht in Gewinn und Marge der Summe ») ; Kennzahlen Gewinn/Marge = die der Schlussrechnung, also die des Schirms ; unter Fokus ebenso ohne die Zeile neu gerechnet (Marge auf dem Erlös der übrigen Zeilen ; nur solche Zeilen → « — Lohnkosten fehlen » / « — »). Bank `src/__tests__/m3-nuit-1122/g15-teil-ablage-wirtschaftsbuch.test.js` (AUS per Prüfsumme Byte für Byte).
- GF-Cockpit (`GfCockpit.jsx`, ersetzte Zeilen) : unter AN Gewinn/Marge aus der ehrlichen Summe, Chip « N Baustelle(n): Lohnkosten fehlen — nicht in Gewinn und Marge ».

## Grenzen (bekannt, nicht in diesem Los)

- Ganz ohne Agregat (keine Ablage für die Periode) gilt weiter die bestehende Regel « Lohn nicht sichtbar » (`lohnUnbekannt`) — dieser Schalter ändert sie nicht.

## Umlegen (lokal, dann Staging, dann Produktion — nach dem Ja von M3)

```sql
update public.app_config set value = value || '{"statistik:teil_ablage_ehrlich_1122":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort, nichts zu reparieren)

```sql
update public.app_config set value = value - 'statistik:teil_ablage_ehrlich_1122' where key = 'read_from';
```
