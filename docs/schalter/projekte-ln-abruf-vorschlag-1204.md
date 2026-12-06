# Schalter `projekte:ln_abruf_vorschlag_1204` — Abruf-Vorschlag bei der Freigabe eines LN (Lot D1, M40-D1, 05.12.2026)

Defekt D1 / C1-D1 / D-C2-7 (DEFAUTS.md) : ein freigegebener LN Büro kommt nirgends im Los an ; `los.abrufe` wird nur von Hand
(« Leistungsnachweis erfassen ») oder per Excel-Import geschrieben. Entscheidungen M10 pt 7, 31, 32, 102, 103, 104.
Schlüssel **CLIENT** (`read_from`), Standard **AUS**. Keine Migration, keine Edge, keine Zeile in `ETAT-CIBLE.json`.

## Code (Team C, nur `src/lib/lv/`)
- `src/lib/lv/lnAbrufTabelle.js` (rein, liest und schreibt nichts) :
  - `ABRUF_TABELLE` : die Tabelle aus pt 102 als Daten (Buchstabe → Position) ;
  - `lnZeilenAusDokument(dok)` : die Personalzeilen des LN, so wie das Dokument sie trägt (Tabellen `blattN`, ohne Leerzeile) ;
  - `abrufVorschlag(lnZeilen, lv)` : liefert Zeilen `{ position, menge, quelle }` ; eine Zeile ohne Position ist « zuzuordnen » und trägt
    `grund` und gegebenenfalls `kandidat` ;
  - `abrufVorschlaegeFuerProjekt(projekt, dokumente)` : ein Vorschlag je freigegebenem LN des Projekts, der noch kein Abruf ist
    (gleiche LN-Nr. : idempotent) ;
  - `abrufAusVorschlag(vorschlag, { wahl, datum })` : der Abruf für die bestehende Tür (`{ ln, rechnungNr, datum, mengen }`, wie
    `LnErfassen#onSpeichern`).
  - `abrufHinzufuegen(abruf)` (D38) : der Updater für die bestehende Tür ; gleiche LN-Nr. schon im Los → Los unverändert (zwei Klicks = ein Abruf) ;
  - `abrufAbweichungen(projekt, dokumente)` (D38) : übernommene Abrufe, deren LN danach zurückgezogen, nicht mehr vorhanden oder neu
    freigegeben wurde — zum ANZEIGEN ; der Abruf selbst ändert sich nie. Ein Abruf aus einem Vorschlag trägt `ausLn: { dokId, version }`.
  - Der Vorschlag wird memoisiert (gleiche Objekte → keine Rechnung). Gemessen : 3 640 LN-Zeilen in ~15 ms.
- Nichts ruft das Modul heute auf. Die Bildschirme (M11) und das LN-Modell (M13) werden NICHT geändert. Die Diffs für das Einhängen
  stehen im Bericht `travail/M10/GRAND-CHANTIER/C/d1-abruf.md` (« pour arbitrage M3 »).

## Regeln (pt 102, 103)
- C, O → 01.01.* ; A, F, L → 01.02.* ; M → nur 03.02.0010 (ZSS).
- Die Zulagen kommen ZU den Einsatzstunden (0010) hinzu : ein Sonntag zählt in 0010 UND in 0040.
- 1 ZSS je Person und Einsatztag (Entscheidung 113 von M10) : eine einzige, nicht eine je Gruppe ; sie geht an die Gruppe der Funktion mit den meisten Stunden an diesem Tag, bei Gleichstand 01.01. M (Bahnerder) ist kein Kandidat : 03.02.0010 bleibt, seine Stunden erscheinen « zuzuordnen » (zur Information). Person = Name nach trim, mehrfachen Leerzeichen zu einem, Kleinbuchstaben. Tag = Datum der LN-Zeile (Beginn einer Schicht über Mitternacht).
  - Fehlt die ZSS-Position der Gruppe mit den meisten Stunden im LV des Loses, erscheint die ZSS « zuzuordnen » (`nicht_im_lv`) ; sie geht NICHT an die andere Gruppe über : nie geraten (Entscheidung 123 von M10, R2).
- « zuzuordnen » (nie geraten) :
  - Nacht (0030) und Feiertag (0050) : Zeitfenster und Kalender des Vertrags fehlen. Die Stunden NZ / FZ des LN werden als Menge
    mitgegeben ;
  - Buchstabe K ;
  - D, H, P, Q, U, V, W (keine Position im LV) ;
  - unbekannter oder fehlender Buchstabe ;
  - fehlender Wochentag (der Sonntagsanteil) ;
  - fehlende Stunden ;
  - fehlender Name (ZSS) ;
  - Sonntag einer Schicht über Mitternacht (der Sonntagsanteil) ;
  - Position nicht im LV des Loses.
- Mengen ≥ 0, auf den Hundertstel gerundet. Keine Neuberechnung von Stunden : es zählt, was der LN trägt (SVS, NZ, FZ).
- Material (03.01, 03.02.0020/0030) kommt nicht aus den Personalzeilen : es wird wie heute getrennt erfasst.

## Warum der Vorschlag berechnet und nicht bei der Freigabe gespeichert wird
Wer freigibt (LN-Manager, `lnb`), darf `state:projekte` nicht schreiben (RLS, Bank C1 ⑪ und D1 ⑦). Der Vorschlag wird deshalb neben
dem Los aus den freigegebenen LN des Projekts berechnet. Geschrieben wird erst mit der Bestätigung der Leitung, über die bestehende Tür.
Ein bestätigter LN (gleiche LN-Nr. in `abrufe`) wird nicht mehr vorgeschlagen.

## AUS
Wie gestern : nichts ruft das Modul auf, kein Bildschirm ändert sich (Bank AUS md5 der Basis a7d700c21f).

## AN
Erst wirksam, wenn das Einhängen bei M11 / M13 gesetzt ist (Arbitrage M3). Bis dahin ändert AN nichts am Bildschirm.

## Bänke
- `src/lib/lv/__tests__/ln-abruf-vorschlag-1204.test.js` : jeder Buchstabe, jeder Fall « zuzuordnen », ZSS, LN leer, Dezimalzahlen,
  keine negativen Mengen, Projekt, Idempotenz, Bestätigung.
- `src/lib/lv/__tests__/ln-abruf-vorschlag-1204-aus.test.jsx` : AUS md5 (LV & Lose von gestern und Nachtrag-Modell, mit und ohne LN).
- `src/__tests__/offenbach-circuit-1204/ln-abruf-vorschlag-1204-pglite.test.js` : Integration PGlite, Ablauf freigegeben → Vorschlag →
  Bestätigung → « RE fehlt » → « RE offen » → « Bezahlt ».

## Offen (Eigentümerin / M3)
- ZSS je Person und Einsatztag (pt 103) : ein Wort der Eigentümerin.
- Buchstabe K (pt 102 b) : Papierformular prüfen.
- Nachtfenster und Feiertagskalender des Vertrags (pt 102 a).

## Rückweg
Schlüssel AUS (sofort). Es wird nie etwas automatisch gespeichert.
