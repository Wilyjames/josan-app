# Schalter `read_from["statistik:lohnkosten_server"]` — Lohnkosten je Baustelle über den Server (ST-12)

T41, 14.11.2026. SQL ohne Nummer: `supabase/vorschlaege/t41_st12_lohnkosten_je_baustelle.sql` (M4 nummeriert).
Bank: `src/__tests__/t41-sql/st12-lohnkosten-je-baustelle-pglite.test.js` (AUS = keine Zeile für niemanden; zwei Mutanten).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | `lohnkosten_je_baustelle` gibt nichts zurück. Der Client liest wie heute `state:lohnkosten`. |
| `"an"` | `lohnkosten_je_baustelle('AAAA-MM')` gibt je Baustelle (und je Topf `#ohneBaustelle:`) die Summe in Cent und das Datum des Fotos zurück. Nur dieser Monat, nie ein Name, ein Satz, eine Stunde. |

Recht: genau das von heute für `state:lohnkosten` — `personalkosten.select` oder `lohn.select` (Produktion 03.11.: administrator, geschaeftsfuehrung, einsatzleiter, statistiker, projektmanager, lohn, qualitaetsmanagement). Kein Recht neu, keins entzogen. Keine Schwelle für kleine Gruppen (Entscheid C7: die Zahl bleibt, die Zeile trägt den Hinweis).
Die Funktion rechnet keinen Lohn: sie liest das Foto, das abgelegt hat, wer die Sätze hat.

Umlegen erst, wenn der Client (statistik/lohnkosten.js, C2b) die Funktion liest.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"statistik:lohnkosten_server":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'statistik:lohnkosten_server' where key = 'read_from';
```
