# Schalter `read_from["auth:ma_sitzung_id"]` — die Mitarbeiter-Sitzung liest die Akte über die ID

A.u-app3, Wagen d (a/u-app3-d-1111), 11.11.2026. Keine Migration, kein Edge, nur Client (`src/legacy/App.jsx`).
Faute : T-08 (audit transverse, MAJEURE) — die Sitzung `{role:"ma"}` trug nur den Namen ; die Ansicht suchte
die Akte mit `maByName`. Bei zwei gleichnamigen Akten sah der zweite Mitarbeiter die Akte des ersten.

## Was sich ändert
Immer (ohne Schalter, nimmt nichts weg) : jede `setSession({role:"ma",…})` trägt `maId`
(`account.mitarbeiter_id`, sonst die ID der eigenen Akte) ; `MA` bekommt `maId`.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : die Akte wird über den Namen gefunden. |
| `"an"` | die Akte wird über `maId` gefunden ; nur ohne ID (oder ID unbekannt) über den Namen. |

Kein Recht ändert sich ; die Lesung über die ID kann aber eine andere Akte zeigen als vorher (die richtige) — darum AUS.

## Bank
`src/__tests__/u-app3-1111/t08-ma-sitzung-id-schalter.test.js` : alle Einstiegspunkte tragen eine ID ;
AN = Homonym b liest b ; AN ohne ID = Name ; AUS = Name.

## Umlegen (zuerst Staging, dann Prod)
```sql
update public.app_config set value = value || '{"auth:ma_sitzung_id":"an"}'::jsonb where key = 'read_from';
```
## Zurück
```sql
update public.app_config set value = value - 'auth:ma_sitzung_id' where key = 'read_from';
```
