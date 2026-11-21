# Schalter `read_from["statistik:monat_ist_1121"]` — « Monat & Statistik » zeigt die Ist-Stunden neben dem Plan

M8, Nacht 21.11.2026 (R17, n°17 neu geschrieben aus `a/u-app1-ba07-f9-1111@3634b62af1`, BA-07 F9). Bank: `src/__tests__/m8-nuit-1121/r17-monat-ist.test.js`. Code: `src/modules/statistik/monatIst.js` (Schalter) ; Rechnung: `src/modules/statistik/istStunden.js` (schon in Prod, 533bbdbe54) ; Leser: `src/legacy/App.jsx` › `MonatView` (5 Zeilen ersetzt, keine eingefügt).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: « Monat & Statistik » zeigt nur die Stunden aus dem Plan (« Netto h »). `istH` ist `null`, nichts wird gelesen, keine Spalte. |
| `"an"` | Spalte « Ist h » hinter « Netto h » je Mitarbeiter: Ist so gelesen wie die Lohnabrechnung (Zeitbefund, sonst `state:ist`); ohne bestätigtes Ist zählt der Plan. Nur STUNDEN — kein Satz, kein Euro (n°5 gilt weiter: « Verdienst und Lohnsumme berechnet nur der Lohn »). |

Kein Recht, kein Server, keine Migration, kein Lohnweg geändert. `MonatView` erhält `ist` und `befund` aus `{...props}` (dort schon vorhanden).

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"statistik:monat_ist_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'statistik:monat_ist_1121' where key = 'read_from';
```
