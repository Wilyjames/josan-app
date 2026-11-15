# Runbook · Schalter « dispo:import_namen · an » — die Namenstabellen des Dispo-Imports kommen aus den Daten, nicht mehr aus dem Code (NOMS-A)

15.11.2026, Zug 44, Entscheidungen M4 `cgu2` (NOMS-A), `p4jd` (Garde) und `anl2` (Wahl A). NICHT in Prod.
Regel : `src/lib/dispo/wocheErsetzenPlan.js` (Ende der Datei : `IMPORT_NAMEN_KEY`, `IMPORT_KONFIG_SQL`,
`namenTabellen`, `namenTabellenAusZeilen`, `inNamenListe`).
Bank : `src/lib/dispo/__tests__/noms-a-import-alias-aus-daten.test.js` (rot ohne den Code) und die Garde
`src/lib/dispo/__tests__/okt-essai-a-blanc.test.js` (Z. 10, 48, 87, 89).
KEINE Migration, keine Schreibung in Prod.

## Wichtig : der Schalter steht IN DER DATENZEILE, NICHT in `read_from`

Der Schalter ist das Feld `an` der Zeile `app_config` mit dem Schlüssel `dispo:import_namen`. Er steht
**nicht** in `read_from` und erscheint deshalb nicht in `docs/schalter/ETAT-CIBLE.json` (diese Liste hält nur
die Garden aus `read_from`/`kv_spiegel`, und ihre Bank vergleicht eine exakte Liste ; M4 entscheidet gesondert,
ob dort eine Zeile mit dieser Quelle dazukommt).

## Warum

Die vier Tabellen des Imports (`NAMEN_ENTSCHIEDEN`, `FICHES_ANLEGEN`, `OHNE_FICHE`, `OFFEN_BLEIBEN`) sind
Entscheidungen des Inhabers über die Schreibweise der Namen im Dispo-Klassor. Sie tragen echte Namen von
Personen und gehören deshalb nicht in den Code, sondern in die Daten.

## Was der Schalter tut

* **AUS** — keine Zeile, oder `an` fehlt, oder `an` ist nicht genau `true` : die vier Konstanten des Codes,
  Wort für Wort (Rückfall). Die Ausgabe des Werkzeugs bleibt byte-gleich (bis auf zufällige Fiche-IDs und
  den Zeitstempel der Sicherung, die schon zwischen zwei alten Läufen wechseln).
* **EIN** — `an: true` : die Tabellen kommen aus der Zeile ; die Konstanten werden nicht mehr benutzt.
* **EIN mit falschen Daten** (falsche Version, Feld fehlt, falscher Typ) oder ein Wert, der kein JSON ist :
  klarer Fehler `dispo:import_namen : … — Import gestoppt`. Nie ein stiller Rückfall auf die Konstanten.

## Form der Daten (`app_config.value`, jsonb)

```json
{
  "version": 1,
  "an": true,
  "namenEntschieden": [{ "von": "…", "nach": "…", "maId": "…", "klausel": 0, "am": "JJJJ-MM-TT" }],
  "fichesAnlegen":    [{ "name": "…", "klausel": 0 }],
  "ohneFiche":        ["…"],
  "offenBleiben":     ["…"]
}
```

## Wie die Werkzeuge lesen

* `scripts/dispo/woche-ersetzen.mjs` und `woche-ersetzen-tabellen.mjs` lesen mit GENAU EINER Abfrage,
  `IMPORT_KONFIG_SQL` = `select key, value from public.app_config where key = 'dispo:import_namen'`.
  `read_from` wird NICHT gelesen.
* Die Probe-Tür `dateiSql` (Trockenlauf `--lesen-aus`) beantwortet diese Abfrage aus `app_config` der Datei,
  sonst mit keiner Zeile (= AUS). `--schluessel-liste` nennt den Schlüssel (`appConfig: ["dispo:import_namen"]`).
* Die Garde `okt-essai-a-blanc.test.js` erlaubt GENAU diese eine Abfrage mehr ; der erwartete Text steht in der
  Bank selbst (Z. 10). Ein Werkzeug, das einen anderen Schlüssel von `app_config` liest oder schreibt, macht
  sie rot (Mutanten geprüft, nicht eingecheckt).

## Einschalten (nicht von dieser Fiche aus)

1. Die Zeile `dispo:import_namen` mit `an: true` in `app_config` schreiben — das IST das Einschalten.
   Es braucht den Satz des Inhabers ; zuerst Staging.
2. Erst danach verlassen die vier Konstanten den Code.

Rückweg : `an` auf `false` setzen oder die Zeile entfernen → AUS → die Konstanten, Wort für Wort.
