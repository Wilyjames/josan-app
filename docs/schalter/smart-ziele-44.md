# Schalter `read_from["smart.ziele_44"]` — Touch-Ziele ≥ 44 px auf der Lage und im Josan-Assistenten

M2.smart-f1, 12.11.2026. Übernommen von M3.css-cibles-2 (Wagon W5c), der sie aus seinem Wagon genommen hat („Smart / Josan Assistant à M2 seul“, …sfz9). Regeln von M3, Zeichen für Zeichen.
Code: `src/modules/smart/zieleStil.js` (`zieleStilEinsetzen`), gesetzt in `Lage.jsx` und `AssistentFrage.jsx` (useInsertionEffect, einmal). Kein .css-Import (kein Asset mehr in dist/assets). Leser `src/modules/smart/schalter.js` → `readFromKarte`.
Bank: `src/modules/smart/__tests__/ziele-44.test.jsx` (ohne Modul 4 rot, mit 5 grün; ohne Browser). Die Messung in Pixeln (375/820/390 px, Touch) gehört zu chef-preuves unter der Falle (Regel M2 08:11Z).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Nichts wird gesetzt: beide Schirme wie heute. |
| `"ein"` | Nur bei `pointer:coarse` (Touch): „Tagesplan öffnen“ (`.sx-link` der Lage) und die Reiter `.ja-reiter` bekommen eine unsichtbare ::after-Fläche von 44 px; `.ja-chip`, `.ja-btn`, `.jar-btn` im großen Assistenten 44 px hoch. Mit der Maus ändert sich nichts. |

Kein Recht ändert sich, nichts wird geschrieben. Alle 15 Büro-Profile (Lage, Assistent).

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select value->>'smart.ziele_44' as schalter from public.app_config where key = 'read_from';
```

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"smart.ziele_44": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'smart.ziele_44' where key = 'read_from';
```
