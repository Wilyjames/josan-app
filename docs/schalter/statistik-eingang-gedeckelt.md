# Schalter `read_from["statistik:eingang_gedeckelt"]` — eingegangen ≤ fakturiert

ST-17 (Vorbehalt ST-07, AUDIT-statistik), train 42. Korridor C2a, Zweig `m5/t42-st17-1114`. Keine Migration.
Bank : `src/__tests__/t42-c2a/st17-eingang-gedeckelt.test.js`.

## Was heute passiert

Rechnung 1000 € voll bezahlt, danach Gutschrift 200 € « zu » dieser Rechnung (mindernd). `buildGeld`
senkt das Fakturierte auf 800 € (ST-07) und bucht als Erlös 800 € (min(eingegangen, netto − Gutschriften)).
Die Erlös-Reihe in Wirtschaft (`erloesBewegungen`) liest aber das eingegangene Netto BRUTTO : « eingegangen
1000 » neben « fakturiert 800 ». Das Geld einer Gutschrift ging an den Kunden zurück.

## Mit `"an"`

Je Rechnung : eingegangen = min(eingNetto, netto nach Gutschriften), nie unter 0. Eine teilweise bezahlte
Rechnung ändert sich nicht. Nur die Reihe in Wirtschaft ; `lib/geld.js` bleibt unberührt.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute. |
| `"an"` | eingegangen ≤ fakturiert, je Rechnung. |

Leser : `eingangGedeckeltAn()` in `statistik/wirtschaft.js` (`lib/schalterKarte`, `=== "an"`), Fehler → AUS.

## Umlegen / Zurück (Geste von A, nach Zustimmung des Inhabers ; Staging vor Prod)

```sql
update public.app_config set value = value || '{"statistik:eingang_gedeckelt": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'statistik:eingang_gedeckelt' where key = 'read_from';
```
