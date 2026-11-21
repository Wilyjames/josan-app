# Schalter `read_from["lohn:fuhrpark_abzug_glocke_1121"]` — die verlorene Glocke eines Fuhrpark-Lohnabzugs wird gesagt

M8, Nacht 21.11.2026 (n°238 ; OUI M3 ulyq « OUI CODER », Lohn). Bank: `src/__tests__/m8-nuit-1121/fuhrpark-abzug-glocke.test.js`. Code: `src/modules/lohn/abzugGlocke.js` ; Leser: `src/modules/lohn/fuhrparkAbzug.js` (melde, bestaetigen, ablehnen), `src/modules/lohn/components/FuhrparkAbzuegeTeil.jsx` (Toast).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: bestätigt oder lehnt der Lohn einen Abzug ab und geht die Benachrichtigung an den Mitarbeiter oder an `dispo:fuhrpark` verloren (Adresse abgelehnt, Netz), steht es nur in der Konsole. Kein Feld `glocke`, kein Hinweis. |
| `"an"` | `melde` gibt den Erfolg zurück. `glocke` = `"gesendet"` (beide Glocken raus) oder `"verloren"` (mindestens eine verloren) steht im Verlauf (`logEreignis.details.glocke`) und in der Rückgabe von `bestaetigen` / `ablehnen`. Der Toast des Lohns sagt « Benachrichtigung nicht zugestellt — bitte selbst Bescheid geben ». |

Kein Betrag, kein Abzug, kein Schreibweg geändert: die gespeicherte Entscheidung (`state:lohnabzug_fuhrpark`) trägt die Glocke NIE, die Lohnberechnung liest den Speicher wie gestern. Zwei gleichzeitige `bestaetigen` → ein einziger Abzug (Bank, beide Schalterstellungen). Abhängig von `fuhrpark:bussgeld_abzug` (ohne ihn gibt es keinen Abzug und damit keine Glocke).

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"lohn:fuhrpark_abzug_glocke_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'lohn:fuhrpark_abzug_glocke_1121' where key = 'read_from';
```

Allumage : G3 (OUI M3). Diese Datei legt nichts um.
