# Schalter `read_from["dispoteam:glocke_hintergrund_1121"]` — Senden und Reaktion im Disposition-Kanal warten nicht auf die Glocke

M8, Nacht 21.11.2026 (n°106, von lnw übernommen). Bank: `src/__tests__/m8-nuit-1121/dispoteam-glocke-hintergrund.test.js`. Code: `src/modules/dispoteam/glockeHintergrund.js` ; Leser: `src/modules/dispoteam/nachrichtenRepository.js` (`senden`, `reagieren`).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: `senden` wartet auf die Glocke(n) an die Konten der Empfänger, `reagieren` auf `sende` / `zurueckziehenAlle`. Antwortet die Glocken-Tür nicht (offline, Netz tot), hängt die Geste — und mit ihr die serielle Schreib-Warteschlange des Kanals —, obwohl die Nachricht schon steht. |
| `"an"` | Die Glocke geht im Hintergrund (`void`); Fehler bleiben im Browser-Journal wie bisher. `senden` gibt sofort zurück (`glocke: "hintergrund"`), `reagieren` sofort `{ gesetzt: true }`. Die Glocke kommt bei gesunder Tür genauso an (Bank). |

Kein Recht, kein Server, keine Migration geändert. Gleiche Glocken, gleiche Ids.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"dispoteam:glocke_hintergrund_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'dispoteam:glocke_hintergrund_1121' where key = 'read_from';
```
