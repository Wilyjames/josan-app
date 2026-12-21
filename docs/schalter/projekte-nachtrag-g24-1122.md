# Runbook · Schalter `projekte:nachtrag_g24_1122` — storniert gibt den Kandidaten frei, keine negative Menge

22.11.2026, M8 (Nacht 21→22.11), Befund n°669 (G24, Messung E2). Nur Client, keine Migration, kein neues Recht. Standard AUS.

Befund : Projekte › Nachträge, zwei Lücken, die nach AUD-D14-005 (Status « storniert », Ändern in erfasst/Prüfung) geblieben sind.
1. `nachtragKandidaten` (`src/modules/projekte/logic.js:411`) nahm nur « abgelehnt » aus der Sperre der Kandidaten. Ein Nachtrag, der aus einem Kandidaten der Maschine erfasst und dann storniert wurde (irrtümlich erfasst), sperrte seinen Kandidaten für immer : die Stunden über Soll wurden nie wieder vorgeschlagen.
2. `nachtragErfassen` (`repository.js:629`) und `nachtragAendern` (`repository.js:783`) speicherten eine NEGATIVE Menge (`+menge || 0`), während ein negativer Betrag abgewiesen wird.

Gesucht vor dem Los : keine schriftliche Entscheidung erlaubt eine negative Nachtrags-Menge (Gutschrift, Minderung, Minder-Nachtrag) — weder in `docs/schalter`, noch in den Projekte-Fiches, noch im `git log` von `repository.js`. Die Gutschrift lebt im Rechnungsregister (`statistik-eingang-gedeckelt.md`, `lvLose.js`), nicht im Nachtrag ; die Menge genehmigt wird schon heute bei < 0 abgewiesen (`trackerStatus.js`, « Menge genehmigt: eine Zahl ≥ 0 »).

Code : `src/modules/projekte/logic.js` Zeile 37 (Konstante `NACHTRAG_G24_SCHALTER`) und 411 ; `src/modules/projekte/repository.js` Zeilen 25, 629, 783. Keine Zeile eingefügt (921 / 697 Zeilen wie vorher : repository.js wird nach Zeilennummer zitiert).
Bank : `src/modules/projekte/__tests__/m8-g24-nachtrag-storno-menge-1122.test.js` (9 Fälle ; AUS gegen Instantanés, die auf 1b24a72e31 genommen wurden).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie vor dem Los, Byte für Byte — ein stornierter Nachtrag sperrt seinen Kandidaten weiter ; eine negative Menge wird gespeichert.
- EIN (`"an"`) :
  - ein Nachtrag « storniert » sperrt seinen Kandidaten nicht mehr, genau wie « abgelehnt » (der Kandidat erscheint wieder und lässt sich neu erfassen, mit neuer Nummer). « erfasst », « Prüfung », « eingereicht », « genehmigt », « abgerechnet » sperren weiter ;
  - `nachtragErfassen` und `nachtragAendern` weisen eine negative Menge ab : « Menge darf nicht negativ sein » (gleicher Wortlaut wie « Betrag darf nicht negativ sein »). Nichts wird geschrieben, kein Verlauf. Menge 0 und positive Mengen bleiben erlaubt ; eine unlesbare Eingabe bleibt 0 wie heute.

## Grenzen
- Schon gespeicherte negative Mengen werden nicht umgeschrieben ; sie lassen sich unter EIN nur auf eine Menge ≥ 0 ändern.
- Die Formulare (« Nachtrag frei erfassen », « Ändern », `ProjekteBereich.jsx`) zeigen den Fehler im bestehenden Fehler-Toast (`e.message`), wie den des Betrags ; kein neuer Bildschirm-Text, kein Wörterbuch-Eintrag (der Betrag-Text hat auch keinen).

## Einschalten
```sql
update public.app_config set value = value || '{"projekte:nachtrag_g24_1122": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : ein unter EIN neu erfasster Kandidat ist ein gewöhnlicher Nachtrag ; nach dem Rücksprung sperrt der stornierte wieder, der neue ebenfalls.
