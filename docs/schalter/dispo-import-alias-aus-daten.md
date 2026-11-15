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

* Die reine Regel und die Bank sind da (Teil 1, `72284b37dd`). `namenZuordnen` und `alleNamenAufloesen`
  nehmen die Tabellen als Parameter (`tabellen`, Standard `null` = die Konstanten).
* Teil 2 (Entscheidung M4 `p4jd`, Wahl a) : `scripts/dispo/woche-ersetzen.mjs` und
  `woche-ersetzen-tabellen.mjs` lesen Schalter und Daten mit GENAU EINER Abfrage, `IMPORT_KONFIG_SQL` :
  die Zeile `dispo:import_namen` und, aus `read_from`, NUR den Schalter `dispo:import_alias_aus_daten`.
  Die Probe-Tür `dateiSql` (Trockenlauf `--lesen-aus`) beantwortet diese Abfrage aus `app_config` der Datei,
  sonst mit keiner Zeile (= AUS). `--schluessel-liste` nennt beide Schlüssel (`appConfig`).
* Die Garde `okt-essai-a-blanc.test.js` (Z. 87/89) erlaubt GENAU diese eine Abfrage mehr ; der erwartete Text
  steht in der Bank selbst. Ein Werkzeug, das einen anderen Schlüssel von `app_config` liest oder schreibt,
  macht sie rot (Mutanten geprüft, nicht eingecheckt).
* Unter AUS ist die Ausgabe des Werkzeugs im Trockenlauf byte-gleich mit der von vorher (bis auf die
  zufälligen Fiche-IDs und den Zeitstempel der Sicherung, die schon zwischen zwei alten Läufen wechseln).

## Einschalten (nicht von dieser Fiche aus)

1. Die Daten in `app_config` schreiben (UPDATE, mit dem Satz des Inhabers), zuerst Staging.
2. Den Schalter in `read_from` setzen, zuerst Staging.
3. Erst danach verlassen die vier Konstanten den Code.

Rückweg : den Schalter entfernen → AUS → die Konstanten, Wort für Wort.
