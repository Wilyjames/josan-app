# Schalter `read_from["abwesenheit:aenderung_nach_genehmigung"]` — genehmigten Urlaub verkürzen oder stornieren (T06)

M1.ba-02, 12.11.2026. Migration `20261113432320_t06_urlaub_aenderung_garde.sql` (Nummer von A). Frontend: `src/modules/abwesenheit/aenderung.js`, `repository.js` (`abwesenheitAenderungTor`), `wirkung.js` (`urlaubAenderungWirkung`), `MaUrlaubAenderung.jsx`, `UrlaubAenderungen.jsx`.
Bänke: `src/modules/abwesenheit/__tests__/ba02-t06-*.test.js(x)`, `src/__tests__/t06-1112/t06-aenderung-garde-pglite.test.js` (ohne Migration rot, mit grün).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | Genau wie heute. Kein Knopf, keine Liste. Die Server-Wache `app_state_antraege_ma_garde` lässt nur die drei alten Gesten zu. |
| `"an"` | Mitarbeiter: bei einem **genehmigten Urlaub** gibt es den Knopf „Änderung beantragen“: ganz stornieren oder verkürzen (nur innerhalb des genehmigten Zeitraums), Grund Pflicht. Büro (Abwesenheiten): Liste „URLAUB — ÄNDERUNG BEANTRAGT“ mit Annehmen / Ablehnen (Ablehnen nur mit Grund). Angenommen: Das Urlaubskonto folgt von selbst (urlaubStornieren, dann urlaubVerbuchen der restlichen Tage). |

Vergangene Tage (Berliner Tag) ändern sich nie. Ein begonnener Urlaub kann nicht ganz storniert werden, nur verkürzt; der Anfang bleibt. Das prüfen das Formular, die Tür (beim Beantragen und noch einmal bei der Entscheidung) und der Server (Geste d der Wache).

## Umlegen (A, nach dem Beweis)

1. Migration auf Staging, dann Prod (A).
2. `read_from["abwesenheit:aenderung_nach_genehmigung"] = "an"` in `app_config`. Das Frontend liest den Cache alle 5 Minuten neu; der Server liest den Wert bei jeder Schreibung.

## Zurück

Wert entfernen. Offene Anträge bleiben in der Zeile stehen (`aenderung.status = "offen"`), werden aber nicht mehr angezeigt; der Server nimmt keine neuen an. Schon angenommene Änderungen bleiben, wie sie sind.
