# RETEST 3.5 · Teil B · Kreislauf 3 „Unterkunft“ — 6553202c3

Staging: https://josan-app-staging.josan-cockpit.workers.dev · 28.10.2026 · Rollen unterkunft (Desktop 1280, hell), master (Telefon 390, hell).

**Ergebnis: BEFUND** (die drei geprüften Funktionen arbeiten; dazu zwei Befunde B1, B2).

## Version
Die App zeigt keine Versionsnummer an. Die Worker-Version 491b1039 ist von der Seite aus nicht ablesbar, und die Cloudflare-CLI ist ausgeschlossen. Ersatzbeleg: Staging liefert `assets/index-DJD5nVPU.js` aus. Ein lokaler `vite build` von 6553202c3 ergibt genau dieselbe Datei.

## Schritte
| # | Rolle | Schritt | Erwartet | Gesehen | Beleg |
|---|---|---|---|---|---|
| 1 | unterkunft | SUCHEN-Zeile „Andrei Popescu“ aufklappen, Haus „RETEST35 Haus“ (selbst angelegt) wählen, „Haus zuordnen“ | Knopf da, ohne Wahl gesperrt; Aufenthalt am Haus | Knopf da, ohne Wahl gesperrt; Toast „Haus zugeordnet ✓ · 2026-11-02 → 2026-11-03“; Aufenthalt am RETEST35 Haus. **Siehe B1** | unterkunft-1a, 1b, 1c, 1d |
| 2 | unterkunft | „Ändern“ an ECRAN-TEST Haus 2 (Vertrag Aktiv 650 €) | €/Monat, Vertrag von und bis gesperrt, Hinweis „Miete ändern → Verträge & Zahlungen“ | alle drei gesperrt, Hinweis mit Knopf da; Gegenprobe RETEST35 Haus ohne Vertrag: alle drei offen, kein Hinweis. **Siehe B2** | unterkunft-2a, 2b |
| 3 | unterkunft | Verträge: Altbestand „ECRAN-TEST Haus“ (aus Hausdaten, 600 €, 01.–30.11.) → „Als Vertrag übernehmen“ | Vertrag entsteht, Altbestand-Karte verschwindet | Toast „Vertrag angelegt ✓“; Karte weg; Vertrag „ECRAN-TEST Haus · Test Vermieter, AKTIV, 600 €/Monat, 2026-11-01 → 2026-11-30“; danach sperrt „Ändern“ dort Miete, von und bis | unterkunft-3a, 3b, 3c |
| 1 | master | Nachlese SUCHEN / Zuordnung (Telefon) | „Haus zuordnen“ sichtbar; Belegung sichtbar | „Haus zuordnen“ an offener Zeile da; RETEST35 Haus mit Andrei | master-1, 1b |
| 2 | master | „Ändern“ an ECRAN-TEST Haus 2 (Telefon) | gesperrt + Hinweis | gesperrt + Hinweis | master-2 |
| 3 | master | Nachlese Altbestand (Telefon) | Vertrag da, Altbestand weg | Vertrag 600 € da, Altbestand weg, „Ändern“ gesperrt | master-3a, 3b |

## Befunde
- **B1 · Doppelte Unterbringung über „Haus zuordnen“.** Andrei Popescu wohnte für die Nächte 02.→03.11. schon im „ECRAN-TEST Haus“ (unterkunft-1d). Trotzdem stand die SUCHEN-Zeile noch offen und bot „Haus zuordnen“ an. Die Zuordnung legte ohne Rückfrage einen zweiten Aufenthalt an. Erst danach markiert die App „⚠ AUCH …“ an beiden Häusern und meldet „Zweimal Miete für denselben Kopf: Andrei Popescu“ (unterkunft-1c, 2a). Erwartet: Die Zeile ist für eine schon untergebrachte Person nicht offen, oder die Zuordnung warnt bzw. sperrt vorher.
- **B2 · Gesperrtes €/Monat zeigt einen anderen Wert als der Vertrag.** Bei ECRAN-TEST Haus 2 zeigt das gesperrte Feld **700**, die Karte und der lebende Vertrag nennen **650 €** (unterkunft-2a, master-2). Vermutlich ein Rest aus dem alten U4″-Fehler. Erwartet: Das gesperrte Feld zeigt den Betrag des lebenden Vertrags.
- Hinweis (kein Befund): Die SUCHEN-Zeile bleibt nach „Haus zuordnen“ stehen (2 → 2). Laut `planFreigabe.js` schließt die Aufgabe erst bei „gebucht“.

## Selbst angelegte bzw. geänderte Staging-Daten
- Haus „RETEST35 Haus“ (Adresse „RETEST35 Teststraße 1, Mannheim“), kein Vertrag.
- Aufenthalt Andrei Popescu 02.→03.11.2026 im RETEST35 Haus. Er erzeugt die Doppelmeldung aus B1. Nichts gelöscht.
- Vertrag aus Hausdaten für „ECRAN-TEST Haus“ (600 €, 01.–30.11.), angelegt durch Schritt 3. Er trägt kein „RETEST35“, weil der Knopf die Hausdaten übernimmt.

## Umgebung
In diesem Container blieben einzelne Chromium-Anfragen ohne Antwort, auch statische Dateien, die per curl sofort kamen. Die App blieb dadurch auf „wird geladen“ stehen. Die Skripte leiten deshalb jede Anfrage über `route.fetch` mit Zeitlimit und Wiederholung (`scripts/retest35/unterkunft/lib.mjs`). Am App-Verhalten ändert das nichts.

Skripte: `scripts/retest35/unterkunft/` · Rohdaten: `ergebnis-unterkunft.json`, `ergebnis-master.json`, `nachlese-andrei.json`.
