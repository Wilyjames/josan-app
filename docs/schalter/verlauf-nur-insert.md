# Schalter · `read_from["verlauf:kv"] = "aus"` (Verlauf nur noch als Insert)

K4-KOLL-EVENTLOG, Koordinator #43 6521833843, Zweig `fix/eventlog-nur-insert`, Basis `ad11ace5f`.
Das ist Vorbereitung. Umlegen darf nur der Deploy-Agent, und nur mit OK des Inhabers. Erst Staging, dann Prod.

## Warum
Unter `read_from.verlauf = "dual"` (Prod heute) schreibt jede Verlauf-Zeile zuerst den KV:
- Sie liest `state:eventlog` (die Tranche des Tages, ~170–250 KB) und schreibt sie **ganz** zurück, mit CAS auf die Version des Schlüssels (`logEreignisKv`, `src/lib/verlauf.js:472`).
- Alle ~50 Zeilen kommen die Archiv-Tranche der Stunde (`state:eventlog_archiv_tag_<Tag>__<Std>`) und `state:eventlog_archiv_stand` hinzu.
- Danach schreibt sie dieselbe Zeile in die Tabelle (`verlauf_anhaengen`).

Alle Geräte hängen an dieselbe Liste an, also verliert fast jeder das CAS-Rennen. `sSeriell` versucht es bis zu 10-mal, jedes Mal mit einem vollen Lesen und einem vollen Schreiben. Fällt die Verbindung weg, landet die Liste in der Warteschlange. Beim Nachsenden wird sie zusammengeführt (`ausstand_automatisch_zusammengefuehrt`, `storage.js:2327`), und diese Zusammenführung schreibt selbst wieder eine Verlauf-Zeile auf denselben Schlüssel (Rückkopplung).

## Was der Schalter tut
Er wirkt **nur** zusammen mit `read_from.verlauf = "dual"`. Unter `kv` oder `tables` wird er nicht gelesen.

| | `dual` ohne Schalter (heute) | `dual` + `verlauf:kv = aus` |
|---|---|---|
| Schreiben | KV ganz (CAS) + Tabelle | **nur** `verlauf_anhaengen` (Insert, idempotent über die id) |
| `state:eventlog*` | bei jeder Zeile gelesen und geschrieben | weder gelesen noch geschrieben (eingefroren) |
| Fenster (`verlaufListe`) | KV | KV (eingefroren) ∪ Tabelle (letzte 14 Tage, gelesen wie unter `tables`: bis 5 000 Zeilen, ein Schnitt wird als `unvollstaendig` markiert), ohne Doppel über die id |
| Archiv (`verlaufArchiv`) | KV | KV ∪ Tabelle vor der 14-Tage-Grenze (nur beim Klick) |
| Refus der Tabelle | Kopie geht still verloren | Zeile bleibt im Depot (`verlauf:offen`), `verlaufNachholen` sendet nach |
| Papierkorb-Zeile | Client | Server (wie unter `tables`) |

Rechte ändern sich nicht. Daten werden nicht umgeschrieben. Der KV bleibt stehen, wie er ist.

**Grenzen:**
- **`verlaufArchivGezielt`** (Richtigstellungs-Marke) liest unter dem Schalter weiter **nur das KV-Archiv**. Das ist richtig, solange die Tabellen-Zeilen jünger als 14 Tage sind, also im ganzen geplanten Zeitraum: Sie stehen im Fenster, nicht im Archiv. Deshalb innerhalb von 14 Tagen auf `tables` weiterschalten, sobald H1 (K4-AUDIT-28) behoben ist; dort liest `verlaufArchivGezielt` die Tabelle.
- Fremde Geräte bekommen keine Echtzeit-Invalidierung über `state:eventlog` mehr. Der Verlauf frischt sich beim Öffnen auf, so wie unter `tables`.

## Messung (PGlite, Bank `src/__tests__/k4/eventlog-kollision-last-pglite.test.js`)
8 Geräte × 40 Zeilen, 3–12 ms je Aufruf, 2 % Funkloch, Fenster bei 480 Einträgen:
- **vorher:** 561 Kollisionen auf 320 Zeilen (≈ 1 750 je 1 000 Zeilen; hochgerechnet auf 17 500 Zeilen/h ≈ 30 000/h). 927 KV-Schreibungen, ≈ 218 MB hoch und 220 MB runter. 6 Zusammenführungen. 7 Tabellen-Kopien fehlen, 14 KV-Zeilen fehlen nach 4 Nachhol-Runden.
- **nachher:** 0 KV-Schreibungen, 0 Kollisionen, 0 Zusammenführungen, 82 KB hoch. 320/320 Zeilen genau einmal in `event_log`.

## Vorbedingung
1. Client mit `fix/eventlog-nur-insert` ausgerollt (ohne Schalter ändert sich nichts).
2. `read_from.verlauf = "dual"` und die Übernahme `verlauf_uebernahme_aus_kv` gelaufen (`docs/BETRIEB-VERLAUF-TABELLE.md`).
3. Vorher-Zahl notieren (nur lesen): `select tag, n from kv_kollision_zaehler where schluessel_gefaltet like 'state:eventlog%' order by tag desc limit 5;` sowie `select count(*) from event_log where aktion = 'ausstand_automatisch_zusammengefuehrt' and am > now() - interval '1 hour';`

## Befehl (nur Deploy-Agent, Staging, danach Prod mit Inhaber-OK)
```sql
update public.app_config
   set value = jsonb_set(value, '{verlauf:kv}', '"aus"')
 where key = 'read_from' and value ->> 'verlauf' = 'dual';
```
Die Browser übernehmen den Schalter nach höchstens 5 min (`backendFlag.js`).

**Staging-Probe:** eine Geste mit Verlauf-Zeile ausführen, dann prüfen:
- Die Zeile steht in `event_log` (`quelle_key = 'verlauf'`).
- `state:eventlog` hat seine Version nicht geändert.
- Der Verlauf-Schirm zeigt die Zeile.

## Nachher (nach 1 h)
- `kv_kollision_zaehler`: `state:eventlog` und `state:eventlog_<Tranche>` steigen nicht mehr.
- **Erwartetes kurzes Nachlaufen, kein Fehlschlag:** Einträge, die schon **vor** dem Umschalten in einer Geräte-Warteschlange (`ausstand:schreiben`) standen, schreiben beim Nachsenden **einmal** noch `state:eventlog*` (Rejeu, ggf. mit Zusammenführung). Der Zähler und die Version von `state:eventlog` können deshalb kurz weiterlaufen, bis jedes Gerät einmal nachgesendet hat. Danach hört es auf, denn kein Gerät schreibt mehr neu dorthin.
- `ausstand_automatisch_zusammengefuehrt` mit `ref_text like 'state:eventlog%'` → 0. Höchstens noch Restläufer aus schon wartenden Warteschlangen.
- `app_state.version` von `state:eventlog` steht still (nach dem Nachlaufen oben).

## Rückweg (immer erlaubt)
```sql
update public.app_config set value = value - 'verlauf:kv' where key = 'read_from';
```
Danach schreibt der Client wieder KV + Tabelle. Zeilen aus der Schalter-Zeit stehen nur in der Tabelle. Der Verlauf-Schirm unter `dual` ohne Schalter liest nur den KV und zeigt sie dann **nicht**; sie sind aber nicht verloren. Endgültiger Weg: `read_from.verlauf = "tables"` (nach H1).
