# Schalter `read_from["unterkunft:zahlung_monat_fallback"]` — die Fälligkeit ohne Monat folgt ihrem Fälligkeitsdatum

M1.ba-18, 14.11.2026. UK-10 (l4c-d1/d3). Keine Migration.
Bank : `src/modules/unterkunft/__tests__/uk10-ohne-monat-und-ohne-dublette.test.js` (①).
Ort der Regel : `zahlungMonat()` in `src/modules/unterkunft/repository.js`.

## Was der Schalter tut

`planen` schreibt `monat: daten.monat || ""` und `zahlungFehler` verlangt das Feld nicht :
eine Fälligkeit kann OHNE Monat entstehen. `monatSperrePruefen` gibt bei einer Zeichenkette,
die nicht die Form JJJJ-MM hat, wortlos zurück — kassieren, korrigieren oder löschen ging
damit durch einen GESCHLOSSENEN Monat hindurch, ohne ein Wort. Das Fälligkeitsdatum
(`faelligAm`) ist immer da, und es nennt den Monat, in dem das Geld geschuldet ist.

| Wert | Verhalten der drei Türen (`erfassen`, `korrigieren`, `loeschen`) |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : eine Fälligkeit ohne Monat geht durch den geschlossenen Monat. |
| `"an"` | der Monat von `faelligAm` urteilt ; der Monatsabschluss verweigert wie bei jeder anderen Fälligkeit. |

Eine Fälligkeit, die IHREN Monat trägt, ist nie betroffen : der Rückgriff greift nur auf
die Leere. Kein Betrag und keine Berechnung ändert sich — nur ein Riegel, der fehlte.

## Vor dem Umlegen (nur lesend)

```sql
-- ZÄHLUNG : Fälligkeiten ohne Monat, deren Fälligkeitsdatum in einem geschlossenen Monat liegt
select count(*) from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb -> 'zahlungen') = 'array' then s.value::jsonb -> 'zahlungen' else '[]'::jsonb end) z
 where s.key = 'state:unterkunft_zahlungen' and coalesce(z ->> 'monat', '') !~ '^\d{4}-\d{2}$';
```
Ist die Zählung 0, ändert das Umlegen heute nichts.

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"unterkunft:zahlung_monat_fallback": "an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'unterkunft:zahlung_monat_fallback' where key = 'read_from';
```
