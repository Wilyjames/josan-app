# Schalter `fuhrpark:bussgeld_abzug` — Bußgeld, Fahrer zur Tatzeit, Lohnabzug vorschlagen

M1.ba-14 · 12.11.2026 · T07 (Konzept `coord/bus-1111:travail/concepts/T07.md`, vom Inhaber freigegeben 12.11 07:30Z) · **keine Migration**.

## Worum es geht

Das Menü verspricht unter Fuhrpark „Schäden, Unfälle, **Bußgelder**“ (`src/modules/gemeinsam/zentralen.js:43`), die Ereignisse kennen aber nur Panne / Unfall / Wartung / TÜV / Sonstiges (`fuhrpark/logic.js` `EREIGNIS_TYPEN`). Es gibt weder einen Fahrer zur Tatzeit noch einen Weg zum Lohnabzug. Wortlaut §193 (2): bei der Übernahme bestätigt der Mitarbeiter, dass Schäden/Strafen zu seinen Lasten gehen — der Abzug selbst bleibt eine Entscheidung der Lohnbuchhaltung (Doktrin Wortlaut 25.07 (24), wie beim Kraftstoff).

## Zwei Stellungen

`app_config.read_from["fuhrpark:bussgeld_abzug"] = "an"`

| Zustand | Fuhrpark › Ereignisse | Lohn › Lohnabzüge | Lohn-Monat / DATEV / Dokumentation |
|---|---|---|---|
| fehlt / anderer Wert (**Standard, AUS**) | wie heute, bytegleich : kein Typ „Bußgeld“, keine Uhrzeit, kein Fahrer, kein Knopf | wie heute : keine Sektion, keine Abfrage | wie heute : keine dritte Abzugsquelle |
| `"an"` | Typ **Bußgeld** (Datum + Uhrzeit, Betrag, Beleg). Die App **schlägt** den Fahrer zur Tatzeit vor (signiertes Übernahme/Rückgabe-Protokoll auf die Minute, sonst Zuordnung des Tages, sonst Plan); das Büro **bestätigt** ihn. „Lohnabzug vorschlagen“ für Bußgeld und Unfall (Selbstbeteiligung) — nur mit bestätigtem Fahrer und Beleg. Der Mitarbeiter wird sofort informiert (Glocke mit Beleg). | Sektion **FUHRPARK-ABZÜGE** : Bestätigen (mit Rückfrage) oder Ablehnen (Grund Pflicht). Nur Profile mit `lohn_abzuege`. | Nur **bestätigte** Abzüge zählen, im Monat der Entscheidung (ist der Lohn des Mitarbeiters schon freigegeben : nächster offener Monat ; abgeschlossener Monat : Refus). Zeile „Fuhrpark · <Grund>“, DATEV Lohnart 2000 wie bisher als eine Summe. |

Nichts geschieht automatisch : der Vorschlag ändert keinen Lohn. Erst „Bestätigen“ der Lohnbuchhaltung zieht ab.

## Wo was gespeichert wird

- Vorschlag : auf dem Ereignis (`state:fuhrpark`, `ereignisse[].abzug`), geschrieben vom Fuhrpark (bestehendes Recht `schreiben.fuhrpark`), lesbar für die Dispo (Lohn inklusive).
- Entscheidung : `state:lohnabzug_fuhrpark` — fällt unter `app_state_ist_lohn` (`state:lohn%`, Migration 20260912130000), schreibbar nur mit `lohn.write`. Die Entscheidung kopiert Mitarbeiter, Betrag, Grund und Monat : die Lohnrechnung hängt danach nicht mehr am Ereignis.
- Kein Recht wird gegeben oder entzogen ; keine Migration.

## Einschalten / Zurück

- Einschalten (Geste von A, nach Beweis im Staging) : `"an"` setzen. EIN **erweitert** : ein neuer Ereignistyp, ein neuer Vorschlag, eine neue Lohn-Sektion.
- Zurück : den Wert entfernen — sofort wieder der heutige Bildschirm und die heutige Lohnrechnung. Gespeicherte Vorschläge und Entscheidungen bleiben liegen (nichts wird gelöscht) und gelten wieder beim nächsten Einschalten. **Achtung** : bestätigte Abzüge zählen bei AUS nicht mehr im Lohn-Monat — nicht ausschalten, solange ein bestätigter Abzug in einem noch nicht exportierten Monat liegt (zuerst den Monat abschließen).

## Bank

`src/__tests__/t07-1112/t07-bussgeld-abzug.test.js` — ① Fahrer zur Tatzeit (Protokoll, Rückgabe, Zuordnung, widerrufenes Protokoll), ② kein Abzug ohne Entscheidung des Lohns (Vorschlag ≠ Abzug, Recht, Ablehnung, Beleg/Fahrer Pflicht, Unfall-Selbstbeteiligung), ③ AUS = heute (Typ refusé, Felder nicht geschrieben, Türen zu, Lohnrechnung identisch).

## Grenzen (offen)

- „Verlorenes Material“ : die Lohn-Tür nimmt `art: "material_verlust"` schon an (`fuhrpark/bussgeld.js#abzugVorschlagSatz`) ; der Knopf im Material-Modul gehört M1.ba-05.
- Der Fuhrpark sieht die Entscheidung des Lohns als Glocke, nicht in der Ereigniszeile (die Entscheidung liegt in einem Lohn-Schlüssel, den der Fuhrpark nicht liest).
- Plan als dritte Quelle : die Funktion nimmt ihn an (`plan`), das Écran reicht ihn noch nicht durch.
