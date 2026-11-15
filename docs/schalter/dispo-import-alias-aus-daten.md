# Runbook · Schalter `dispo:import_alias_aus_daten` — die Namenstabellen des Dispo-Imports kommen aus den Daten, nicht mehr aus dem Code (NOMS-A)

15.11.2026, Zug 44, Entscheidung M4 `cgu2`. NICHT in Prod.
Regel : `src/lib/dispo/wocheErsetzenPlan.js` (Ende der Datei : `IMPORT_ALIAS_SCHALTER`, `IMPORT_NAMEN_KEY`,
`IMPORT_KONFIG_SQL`, `namenTabellen`, `namenTabellenAusZeilen`, `inNamenListe`).
Bank : `src/lib/dispo/__tests__/noms-a-import-alias-aus-daten.test.js` (3 Fälle ; rot ohne den Code).
KEINE Migration, keine Schreibung in Prod.

## Warum

Die vier Tabellen des Imports (`NAMEN_ENTSCHIEDEN`, `FICHES_ANLEGEN`, `OHNE_FICHE`, `OFFEN_BLEIBEN`) sind
Entscheidungen des Inhabers über die Schreibweise der Namen im Dispo-Klassor. Sie tragen echte Namen von
Personen und gehören deshalb nicht in den Code, sondern in die Daten.

## Was der Schalter tut

* **AUS** (Standard ; der Schlüssel fehlt heute in `read_from`) : die vier Konstanten des Codes, Wort für Wort.
  Das ist der Rückfall, und er bleibt im Code bis nach dem Einschalten. Die Bank prüft, dass es DIESELBEN
  Objekte sind (Fall ①).
* **EIN** (`read_from["dispo:import_alias_aus_daten"] = "an"`) : die Tabellen kommen aus der Zeile
  `app_config` mit dem Schlüssel `dispo:import_namen`. Die Konstanten werden nicht mehr benutzt (Fall ②).
* **EIN ohne gültige Daten** (Zeile fehlt, falsche Version, Feld fehlt, falscher Typ, unlesbares JSON) :
  klarer Fehler `dispo:import_namen : … — Import gestoppt`. Nie ein stiller Rückfall auf die Konstanten (Fall ③).

## Form der Daten (`app_config.value`, jsonb)

```json
{
  "version": 1,
  "namenEntschieden": [{ "von": "…", "nach": "…", "maId": "…", "klausel": 0, "am": "JJJJ-MM-TT" }],
  "fichesAnlegen":    [{ "name": "…", "klausel": 0 }],
  "ohneFiche":        ["…"],
  "offenBleiben":     ["…"]
}
```

## Stand der Anbindung

* Die reine Regel und die Bank sind da. `namenZuordnen` und `alleNamenAufloesen` nehmen die Tabellen
  als Parameter (`tabellen`, Standard `null` = die Konstanten) — heute ändert sich nichts.
* Die Werkzeuge `scripts/dispo/woche-ersetzen.mjs` und `woche-ersetzen-tabellen.mjs` lesen den Schalter
  NOCH NICHT. Ihre Anbindung liest eine zweite Tabelle (`app_config`). Die Bank
  `okt-essai-a-blanc.test.js` (Zeile 87) verlangt aber, dass das Werkzeug NUR `app_state` liest. Ob diese
  Garde erweitert wird, entscheidet M4 ; bis dahin bleibt die Anbindung liegen.

## Einschalten (nicht von dieser Fiche aus)

1. Die Daten in `app_config` schreiben (UPDATE, mit dem Satz des Inhabers), zuerst Staging.
2. Den Schalter in `read_from` setzen, zuerst Staging.
3. Erst danach verlassen die vier Konstanten den Code.

Rückweg : den Schalter entfernen → AUS → die Konstanten, Wort für Wort.
