# Schalter `read_from["ln:auf_kommando"]` — LN und Checkliste nur auf Kommando

Hotfix LN-Zeitraum, 11.11.2026. Ohne Migration. Branche `m2/hotfix-ln-zeitraum-1111`.
Bänke: `src/__tests__/hotfix-ln-zeitraum-1111/kommando-menage-zuordnung.test.js` (①, ②).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | wie heute: der Wochenplan (planFolger, `lib/dokument/planFolger.js`) legt LN-Vorbereitung und Checkliste je Baustelle von selbst an; das Anlegen einer Akte legt die Checkliste an (`PhaseCSchirme.jsx#checklisteMitAkte`). |
| `"an"` | der Wochenplan legt **nichts mehr neu an** (`nachfuehren(… keineGeburt: true)` → „unveraendert“, Bilanz `ohneKommando`). Die Akte legt keine Checkliste mehr an. Angelegt wird nur per Knopf: „Vorbereitung anlegen“ (LNW-Vorbereitung) bzw. „Entwurf in das Baustellen-Postfach legen“ (Checkliste), je Baustelle, für den eingestellten LN-Zeitraum. Ein bereits angelegtes Dokument folgt dem Plan weiter. |

Rechte ändern sich in keinem Fall.

## Umlegen (A)

```sql
update public.app_config set value = jsonb_set(coalesce(value,'{}'::jsonb), '{ln:auf_kommando}', '"an"') where key = 'read_from';
```

## Zurück

```sql
update public.app_config set value = value - 'ln:auf_kommando' where key = 'read_from';
```

Der Client liest `read_from` alle 5 Minuten neu, ohne Redeploy.
