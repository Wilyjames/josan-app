# Schalter `read_from["plan:storno_grund_pflicht"]` — ohne Grund kein Storno

A.u-app3, Wagen e (a/u-app3-e-1111), 11.11.2026. Keine Migration, kein Edge, nur Client (`src/legacy/App.jsx`, `PlanEdit.setDay`).
Faute : RETEST l.223 (docs/AUDIT-1111/plan-anciens/bugs947.md:44). Der Tagesstatus wird VOR der Frage geschrieben
(Lehre vom 06.08). Wer die Box « Grund für diesen Status? » abbrach, ließ « Storniert » (Lohn 0) oder « Problem » ohne Grund stehen.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : der Status bleibt, Verlauf und Glocke gehen ohne Grund. |
| `"an"` | Abbruch ohne Grund : der alte Status kommt zurück (nur wenn das Feld noch den neuen Wert trägt), Hinweis « Ohne Grund bleibt der Status unverändert. », kein Verlauf, keine Glocke. |

Warum hinter einem Schalter : der Status entscheidet über den Lohn (Storniert = 0). Die Rücknahme ändert also die Lohnwirkung eines Klicks.
Die Schreibung vor der Frage bleibt (06.08), es kommt nur ein Rückweg dazu.

## Bank
`src/__tests__/u-app3-e-1111/retest-223-storno-ohne-grund.test.js` : AN + Abbruch = alter Status, ein Hinweis, nichts geht raus ;
AN + Grund = Status bleibt ; AUS + Abbruch = wie bisher.

## Umlegen (zuerst Staging, dann Prod)
```sql
update public.app_config set value = value || '{"plan:storno_grund_pflicht":"an"}'::jsonb where key = 'read_from';
```
## Zurück
```sql
update public.app_config set value = value - 'plan:storno_grund_pflicht' where key = 'read_from';
```
