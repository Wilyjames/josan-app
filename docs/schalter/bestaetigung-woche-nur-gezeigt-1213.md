# Schalter `bestaetigung:woche_nur_gezeigt_1213` (J2, 13.12.2026 — Z1 Punkt c)

## Worum es geht
„Ganze Woche bestätigen“ im Tabellen-Modus (`v2:write_to = tables`, doppeltes Schreiben): die App schreibt in den
Lese-Speicher (`state:conf2`) nur die Schichten, die der Knopf gezeigt hat (`faellige` — ohne Abwesenheitstage, ohne
schon beantwortete). Auf dem Server rief sie aber `woche_bestaetigen(jahr, kw)` auf, und diese RPC bestätigt **alle**
offenen / Pendel-Zuweisungen der Kalenderwoche, die gesendet sind. Der Server unterschrieb damit Schichten, die der
Mitarbeiter nie gesehen hat. Beweis auf der Bank (PGlite, Produktionsrechte): 2 Schichten gezeigt → Server 7 bestätigt.

Mit dem Schalter AN bestätigt der Server **nur die gezeigten Schichten**, einzeln über `schicht_bestaetigen`
(gleicher Server-Richter `schicht_antwort_richter`). Eine Schicht, die (noch) nicht in den Tabellen steht, wird
übersprungen — wie bei der Einzel-Antwort.

Unverändert: der Lese-Speicher `state:conf2`, die Einzel-Antwort, der KV-Modus (Standard), alle Stunden- und
Lohnberechnungen.

## Schalter
- `app_config.read_from["bestaetigung:woche_nur_gezeigt_1213"] = "an"` → AN.
- fehlt / jeder andere Wert → AUS (Standard, Prod): Verhalten byte-gleich wie bisher.
- Keine Migration, kein neuer Serverteil (nur bestehende RPCs). Client: `src/modules/bestaetigung/repository.js`
  (`WOCHE_NUR_GEZEIGT`, `rpcWocheGezeigt`).

## Einschalten / Zurück
- Ein: Eintrag in `app_config.read_from`. Aus: Wert entfernen. Kein Redeploy.
- Schon bestätigte Zuweisungen werden NICHT zurückgesetzt.

## Bank
`src/__tests__/q8-ma-app-1213/ma-woche-tables-pglite.test.js` — ① AUS: der Fehler (7 statt 2), ② AN: nur die 2 gezeigten.
