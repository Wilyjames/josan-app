# Schalter `read_from["smart.ma_pastille"]` — die Pastille des Josan-Knopfs des Mitarbeiters (SMART CH2)

M2.smart-f1, 12.11.2026. PLAN-SMART-1112, Kapitel CH2. Keine Migration (nur Lesen von `app_config.read_from`).
Code: `src/modules/smart/maPastille.js` (Leser `src/modules/smart/schalter.js` → `readFromKarte`, `src/data/backendFlag.js`).
Montage: `src/legacy/App.jsx` (PATCH für A.chef-uniques: `docs/smart-f1-patches/CH2-App.jsx.patch`).
Bank: `src/modules/smart/__tests__/ma-pastille.test.jsx` (ohne den Code 6 rot, mit 7 grün) und `src/__tests__/smart-mass/abdeckung.test.js` (CH14).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Der Knopf des MA bekommt `zahl={null}` wie heute: keine Zahl, Titel „noch nicht gelesen“. Byte-gleich (Bank ①). |
| `"ein"` | Die Pastille zählt die Sätze seiner Bande „Josan denkt mit“ (dieselben wie `beifahrerMitarbeiterBand`, ohne Antrag). Eine ungelesene Quelle → keine Zahl, „nicht gelesen“. Abgelaufene Unterlage → Knopf rot. |

Kein Recht ändert sich, nichts wird geschrieben, kein Profil verliert etwas. Nur der Mitarbeiter-Knopf ist betroffen.

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select value->>'smart.ma_pastille' as schalter from public.app_config where key = 'read_from';
```
AUS: `null` (oder ein Wert ≠ `ein`).

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"smart.ma_pastille": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'smart.ma_pastille' where key = 'read_from';
```
