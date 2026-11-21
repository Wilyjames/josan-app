# Schalter `read_from["ma:homonym_rest_maid_1121"]` — Smart « Deine Lage » und Sakra-Mappe lesen die Person nach maId

M8, Nacht 21.11.2026 (n°139 ; OUI M3 yh6f « OUI CODER »). Bank: `src/__tests__/m8-nuit-1121/homonym-rest-maid.test.js`. Code: `src/lib/homonymRestMaId.js` ; Leser: `src/lib/smart/lageMitarbeiter.js` (`lageMitarbeiter`), `src/lib/sakra-mappe.js` (`schichtenHeute`, `sakraMappe`).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: « Deine Lage » (Heute / 7 / 30 Tage) und die Mappe « Heute » suchen die Schichten **nach dem Namen** (`nextShifts`), « bin ich Sakra? » ebenso (`istSakra`). Zwei Stammdaten-Einträge mit gleichem Namen sehen die Schichten des anderen. |
| `"an"` | Trägt die Sitzung eine maId, gilt die Regel des Plans (`istMeineSchicht`): maId der Zelle und der Fiche entscheiden allein; eine Zelle ohne maId wird nach dem Namen gelesen. Zellen mit der eigenen maId unter einem anderen Namen (umbenannte Fiche) zählen mit. Ohne maId: wie AUS. |

Kein Recht, kein Schreiben, kein Server, kein Bildschirm geändert. Die Bestätigungs-Schlüssel (A22) bleiben unberührt.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"ma:homonym_rest_maid_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'ma:homonym_rest_maid_1121' where key = 'read_from';
```
