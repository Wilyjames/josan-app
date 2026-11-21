# Schalter `read_from["bestaetigung:erinnern_glocke_1121"]` — « Unbestätigte erinnern » läutet beim Mitarbeiter

M8, Nacht 21.11.2026 (Entscheid M6). Bank: `src/__tests__/m8-nuit-1121/erinnern-glocke.test.js`. Code: `src/modules/bestaetigung/erinnernGlocke.js`, Aufruf in `UnbestaetigtBoard.jsx` (`alleErinnern`).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: « ⏰ Alle erinnern » (Bestätigungen › Unbestätigt-Board) schreibt je erreichbarem Mitarbeiter eine App-Mitteilung und erhöht die Stufe — **keine Glocke**. Die Liste wird als Kopie des Bildschirms geschrieben, « Erinnerung gesendet » erscheint ohne das Ergebnis des Schreibens. |
| `"an"` | Jede geschriebene Erinnerung läutet beim Mitarbeiter: Glocke « Neue Mitteilung · Allgemein », Text « Disposition: ⏰ … », Ziel Reiter Mitteilungen — dieselbe Glocke wie jede andere Mitteilung der Disposition (eine je Empfänger, id je Nachricht). Die Glocke geht im Hintergrund: der Klick wartet nie auf sie, ein Fehler der Glocke nimmt nichts zurück. Die Liste wird auf dem frischen Stand geschrieben (eine inzwischen eingegangene Nachricht bleibt erhalten); wird das Schreiben abgelehnt, erscheint « Erinnerung gesendet » nicht und nichts läutet. |

Kein neues Recht, keine Abfrage mehr, keine Änderung an `state:conf2`, `state:erinner` oder am Text der Erinnerung.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"bestaetigung:erinnern_glocke_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'bestaetigung:erinnern_glocke_1121' where key = 'read_from';
```
