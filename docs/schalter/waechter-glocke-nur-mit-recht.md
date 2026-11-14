# Schalter `read_from["waechter:glocke_nur_mit_recht"]` — Wächter-Glocken nur mit dem Recht des Bereichs (UK-09)

T41, 14.11.2026. SQL ohne Nummer: `supabase/vorschlaege/t41_uk09_waechter_glocke_nur_mit_recht.sql` (M4 nummeriert).
Bank: `src/__tests__/t41-sql/uk09-waechter-glocke-pglite.test.js` (AUS = Stand vor der Datei, Zeile für Zeile; zwei Mutanten).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: jedes Dispo-Konto schreibt jede Glocke. |
| `"an"` | Die Glocken der Wächter werden nur mit dem Recht des Bereichs **geschrieben**: `uk-pruefung:`, `uk-bedarf:`, `uk-leerstand:`, `uk-freigabe:` → `schreiben.unterkunft`; `ks-beleg-mahnung:` → `kraftstoff.bearbeiten`. Ohne Recht bleibt die Zeile, wie sie ist (kein Fehler). |

Gebunden: neue Glocke, geänderter Inhalt, eine zurückgezogene Glocke wieder hervorholen.
Frei: das Zurückziehen (ein Tankbeleg im Baustellen-Postfach zieht die Mahnung zurück, auch beim Teamleiter oder LNB), der Lesestand, Push-Spalten, Aufrufe ohne Konto (Cron, Edge Function), alle anderen Glocken.
Kein Recht wird entzogen: die Rechte kommen aus `role_permissions`. Heute (Produktion 03.11.): `schreiben.unterkunft` = administrator, einsatzleiter, geschaeftsfuehrung, ln_manager, unterkunft, verwaltung; `kraftstoff.bearbeiten` = administrator, geschaeftsfuehrung, kraftstoff. Der Client startet die Wächter schon nur mit diesen Rechten (`src/lib/waechterGate.js`).

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"waechter:glocke_nur_mit_recht":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'waechter:glocke_nur_mit_recht' where key = 'read_from';
```
