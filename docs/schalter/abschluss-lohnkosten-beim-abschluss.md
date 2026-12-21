# Schalter `read_from["abschluss:lohnkosten_beim_abschluss"]` — Lohnkosten je Baustelle beim Lohn-Monatsabschluss (P33 = ST-03, QCM A4)

T41, 14.11.2026. Couloir LE-a (lohnein), repris par M1.a3-sql (M5). Quelle: `feat/qcm-los-a1` @3074351c06 (Teil A4), auf dem Gel neu geschrieben.
Bank: `src/__tests__/t41-le-a/p33-lohnkosten-beim-abschluss.test.js` (AUS: nichts gerechnet, nichts abgelegt; AN: Monat + Jahr; Mutant ohne Schalter rot).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | Der Monatsabschluss ist wie heute. Die Lohnkosten je Baustelle werden nur abgelegt, wenn jemand mit Sätzen die Rentabilität öffnet. |
| `"an"` | Beim Schließen des Lohn-Monats legt die App die Lohnkosten je Baustelle selbst ab: den Monat (`AAAA-MM`) und das Jahr bis zu diesem Monat (`AAAA`). Gleiche Ablage wie sonst (`lohnkostenAblegen`: Recht `lohnkosten_ablage`, Idempotenz, Verlauf). Nie ein Name, nie ein Satz. Ein Fehler beim Ablegen bricht den Abschluss nicht ab, er steht im Hinweis. |

Die Zahl kommt aus dem zentralen Rechner (`lohnkostenJeBaustelle`, lohn/logic.js), kein zweiter Rechner.
Bildschirm: Lohn › Monatsabschluss › Monat schließen → Statistik › Lohnkosten (Zeile des Monats und des Jahres).

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"abschluss:lohnkosten_beim_abschluss":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'abschluss:lohnkosten_beim_abschluss' where key = 'read_from';
```
