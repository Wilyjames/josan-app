# Schalter `read_from["smart.band_sieben"]` — die Bande „Josan denkt mit“ spricht alle sieben Dimensionen (SMART CH1)

M2.smart-f1, 12.11.2026. PLAN-SMART-1112, Kapitel CH1. Keine Migration.
Code: `src/modules/smart/bandSieben.js` (`bandSieben`, `bandSiebenZahl`), Leser `src/modules/smart/schalter.js` → `readFromKarte`.
Montage: `src/legacy/App.jsx` (PATCH für A.chef-uniques: `docs/smart-f1-patches/CH1-App.jsx.patch`, 8 Ersetzungen, Zeilenzahl gleich).
Bank: `src/modules/smart/__tests__/band-sieben.test.js` (ohne den Code 35 rot, mit 37 grün) und `src/__tests__/smart-mass/abdeckung.test.js` (CH14: Dimensionen in der Bande 5/7 → 7/7 bei EIN).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | `bandSieben` = `beifahrerFuer`, `bandSiebenZahl` = `josanZahlHier` (tiefe Gleichheit, 15 Profile × alle Ansichten, Bank ④). Ketten und Projekte werden wie heute nur auf der Lage gelesen. |
| `"ein"` | Zur Bande kommen Sätze aus Kette (laufende Ketten), Zwilling (offene Varianten), Assistent (Aufträge an Josan, die auf ein Ja warten), Vorschau ausserhalb der Regeln und Radar (sobald die Coque die Quellen reicht) — jeder mit dem Namen seiner Dimension, Warum, Erledigen, Später. Nur auf den Ansichten, wo man handelt (`DIMENSION_ZIELE`), höchstens drei Sätze, Rest in „weitere“. Lage und Entscheidungen bleiben still. Die Pastille des Tiroirs zählt dieselben Sätze. |

Mit `"ein"` liest die Dispo-Coque Ketten und Projekte auf jedem Schirm (dieselben zwei Lesungen wie die Lage, `kettenRepository.liste`, `projekteRepository.liste`; react-query-Cache). Kein Recht ändert sich, nichts wird geschrieben. Betroffen: die 15 Büro-Profile. Die Bande des Mitarbeiters (Kompass, Vorschau, Assistent) bleibt ihre eigene.

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select value->>'smart.band_sieben' as schalter from public.app_config where key = 'read_from';
```

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"smart.band_sieben": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'smart.band_sieben' where key = 'read_from';
```
