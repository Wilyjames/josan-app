# Schalter `offline_sensibel` — Offline-Eingabe überschreibt kein sensibles Feld stillschweigend

LOT G 1 · 11.11.2026 · nur Client, keine Migration.

## Was der Schalter tut

`app_config.read_from["offline_sensibel"] = "ein"`

| Zustand | Verhalten beim Nachsenden der Offline-Warteschlange |
|---|---|
| fehlt / jeder andere Wert (**Standard, AUS**) | wie seit dem 22.10.2026: dasselbe Feld auf beiden Seiten geändert → die jüngere Entscheidung gewinnt, die unterlegene Seite wird auf dem Gerät (`ueberschriebeneWerte`) und im Verlauf festgehalten. Kein Klick. |
| `"ein"` | dasselbe **sensible** Feld auf beiden Seiten geändert → **nichts wird geschrieben**. Die Eingabe bleibt vollständig in der Warteschlange (geparkt, Ursache `sensibel`) und das Band zeigt beide Werte je Feld: „Ende: deine Eingabe 14:00 · inzwischen gespeichert 13:00“. Drei Gesten: **Meine Eingabe senden**, **Gespeicherten Wert behalten**, **Verwerfen** (Papierkorb, wiederherstellbar). Gewöhnliche Felder (Notiz, Kommentar, Zeitstempel) und verschiedene Felder laufen wie bisher allein durch. |

Sensibel (Quelle: `src/lib/offlineSensibel.js`):

- ganze Domänen: `state:ist`, `state:anwesen`, `state:zeitbefunde`, `state:conf`, `state:conf2`, `state:lohn*`, `state:nachweis`, `state:azk*`, `state:monatsabschluss`, `state:bueroabschluss`, `state:fuelreq`, `state:finanzen`, `state:rechnreg`, `state:rechnungzuordnung`, `state:erloeszuordnung`, `state:unterkunft_zahlungen`, `state:material`, `state:antraege`, `state:sonstige_antraege` — dort ist jedes Feld sensibel, außer den gewöhnlichen (Notiz, Bemerkung, Kommentar, ts, geaendertAm …);
- überall sonst Felder mit sprechendem Namen: `von`/`bis`/`pause`, Stunden, Lohn/Satz/Zuschlag, Betrag/Preis/Kosten/Netto/Brutto, Menge/Anzahl/Bestand/Liter/km, Status/Freigabe/genehmigt/abgelehnt/entschieden …

Die Entscheidung gilt für den Serverstand, den die Person **gesehen** hat (`geparkt.sv`): ändert der Server sich vor dem Senden noch einmal, wird neu beurteilt und mit den frischen Werten neu geparkt.

## Entschieden (Delegation des Inhabers vom 10.11.2026)

**Die Wahl gilt für die ganze geparkte Eingabe.** Trägt eine geparkte Eingabe neben dem sensiblen Feld auch ein gewöhnliches Feld, das beide Seiten geändert haben, folgt es derselben Wahl („Meine Eingabe senden“ → meine Werte, „Gespeicherten Wert behalten“ → die gespeicherten). Die unterlegene Seite wird in beiden Fällen vollständig festgehalten (`ueberschriebeneWerte`, Verlauf). Verworfene Alternative: das gewöhnliche Feld weiter „nach Uhrzeit“ regeln, während das sensible der Wahl folgt — zwei Regeln in einer Eingabe und eine Spur mit zwei Seiten; die Person sähe ein Ergebnis, das sie so nicht gewählt hat. Bank: `offline-sensibel-file.test.js` ⑧.

## Warum AUS als Standard

Der Auftrag des Inhabers vom 22.10.2026 („tout doit se faire automatiquement, sans qu'on ne clique sur ok“) ist durch `src/__tests__/urgence-2210-nichts-wartet-auf-ok.test.js` festgeschrieben. EIN nimmt für sensible Felder bewusst einen Klick zurück — das ist eine Entscheidung des Inhabers (Inventar 10.11, Frage 6), kein technischer Standard.

## Einschalten

1. Der Client mit LOT G muss bei allen aktiven Sitzungen angekommen sein (alte Clients kennen den Schalter nicht und verhalten sich wie AUS — kein Schaden, nur keine Wirkung).
2. Staging: `update public.app_config set value = value || '{"offline_sensibel":"ein"}'::jsonb where key = 'read_from';`
3. Probe am Schirm (zwei Geräte): Gerät A offline, Ende einer Ist-Zeit ändern; Gerät B online dasselbe Ende ändern; A wieder online → Band zeigt beide Werte, am Server steht weiter der Wert von B.
4. Produktion: dieselbe Zeile. Wirkt ohne Deploy; jeder Client liest die Karte alle 5 Minuten neu.

Nur ein Gerät zur Probe: `localStorage["v2:read_from"]` mit `{"offline_sensibel":"ein"}` (lokale Übersteuerung wie bei allen Schaltern).

## Zurück

`update public.app_config set value = value - 'offline_sensibel' where key = 'read_from';`

Nichts ist nachzuspielen. Eine bereits geparkte Eingabe bleibt geparkt, bis die Person entscheidet (sie wird nie still gesendet und nie gelöscht).

## Messen

- Verlauf: `ausstand_automatisch_zusammengefuehrt` mit `details.konflikte > 0` = stille Regelungen (AUS). Nach EIN dürfen dort für sensible Felder keine neuen Zeilen mehr entstehen, außer nach einer Entscheidung.
- Diagnose › Warteschlange: geparkte Einträge mit Ursache `sensibel`.

## Bänke

`src/__tests__/lot-g-1111/offline-sensibel-file.test.js` (Warteschlange, echtes storage.js), `offline-sensibel.test.js` (reine Regel), `offline-sensibel-anzeige.test.jsx` (Wortlaut am Schirm).
