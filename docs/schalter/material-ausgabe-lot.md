# Schalter `read_from["material.ausgabe_lot"]` — die Ausgabe-Liste des Baustellen-QR (mehrere Zeilen) (PR-verw-c-02)

M2.smart-f1, 12.11.2026, Auftrag M2 (Defekte von chef-profils-2, Profil verw-c). Keine Migration (nur Lesen von `app_config.read_from`).
Code: `src/modules/material/baustellenQr.js` (`baustellenAusgabeBuchen`; Funktion am Dateiende); Leser `readFromKarte` (`src/data/backendFlag.js`). Kein Patch an `src/legacy/App.jsx` und keiner an `src/lib`.
Bänke: `src/__tests__/verw-c-konflikt/verw-c-konflikt.test.js` (vor dem Code 7 rot, danach 12 grün; EIN und AUS) und `src/__tests__/verw-c-konflikt/verw-c-02-pr-ein.test.js` (der Bank von chef-profils-2, unverändert, unter EIN: vorher rot, danach grün).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Wie heute: ohne `ruf` des Aufrufers geht jede Zeile ohne Schlüssel; eine halb abgelehnte und neu gesendete Liste bucht die schon gebuchte Zeile ein zweites Mal (Bank ②). |
| `"ein"` | Ohne `ruf` des Aufrufers bekommt die offene Liste (ihr lokaler Zähler `inventar`) EINEN Schlüssel, solange sie lebt; jede Zeile geht mit `<Schlüssel>:<Artikel>`, und die Ausgabe-Tür gibt die auf dem Server schon gebuchte Bewegung zurück (clientRequestId, K12), statt eine zweite zu schreiben. Ein `ruf` des Aufrufers (der Bildschirm, M1C-01) geht vor. Eine NEUE Liste bucht neu. |

Kein Recht ändert sich, keinem Profil wird etwas genommen. Unter EIN wird höchstens ein veralteter Schreibversuch abgelehnt (mit Namen), statt fremde Arbeit still zu überschreiben.

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select (select value->>'material.ausgabe_lot' from public.app_config where key = 'read_from') as schalter,
       (select count(*) from jsonb_array_elements(coalesce(value->'bewegungen', '[]'::jsonb)) b where b->>'clientRequestId' like 'bslot-%') as lot_schluessel
from public.app_state where key = 'state:material';
```
AUS: `schalter` = `null`, `lot_schluessel` = 0.

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"material.ausgabe_lot": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'material.ausgabe_lot' where key = 'read_from';
```

Nach dem Zurückdrehen bleiben die schon geschriebenen `fassung`-Zahlen in den Karten stehen; sie werden von AUS nicht gelesen und stören nichts (AUS schreibt `{ ...alt, ...felder }` wie heute).
