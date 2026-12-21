# Schalter `read_from["smart.morgen_abend"]` — Morgen und Abend in der Lage jedes Büro-Profils (SMART CH11)

M2.smart-f1, 12.11.2026. PLAN-SMART-1112, Kapitel CH11. Keine Migration, kein PATCH an App.jsx (die Lage hat schon alles, was sie braucht).
Code: `src/modules/smart/morgenAbend.js`, Abschnitt `MorgenAbend` in `src/modules/smart/components/Lage.jsx`. Leser: `src/modules/smart/schalter.js` → `readFromKarte`.
Bank: `src/modules/smart/__tests__/lage-morgen-15.test.jsx` (mit der alten Lage 47 rot, mit der neuen 63 grün) und `src/__tests__/smart-mass/abdeckung.test.js` (CH14: Lage vollständig 1/16 → 16/16 bei EIN).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Die Lage ist die von heute, Zeichen für Zeichen (Bank ③: EIN ohne den neuen Abschnitt = AUS). |
| `"ein"` | Unter der Begrüßung steht „Heute zuerst“: die erste Morgen-Lesung des Postens (`MORGEN_JE_PROFIL`, morgen.js) mit einer offenen Aufgabe des Kompass, mit ihrer Tür. Ungelesen → „nicht gelesen“ ohne Zahl. Ab 16 Uhr dazu „Was heute erledigt ist, was offen bleibt“ (`abendBericht`/`abendSaetze`). |

Alle 15 Büro-Profile. Der Mitarbeiter hat Morgen und Abend schon im Reiter Heute. Kein Recht ändert sich, nichts wird geschrieben; jede Aufgabe kommt aus dem schon gerichteten Kompass des Profils.

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select value->>'smart.morgen_abend' as schalter from public.app_config where key = 'read_from';
```

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"smart.morgen_abend": "ein"}'::jsonb where key = 'read_from';
```

## Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'smart.morgen_abend' where key = 'read_from';
```

## Entscheid des Inhabers (Q5, 12.11.2026 ~16:30Z, über M2)

**Option A:** „Heute zuerst“ ganz oben in der Lage jedes Büro-Profils, direkt unter der Begrüßung, **ohne** Josan-Zeichen. Das ist genau, was dieser Schalter bei `"ein"` zeigt; am Code ändert sich nichts.
Bank, die den Entscheid festhält: `src/modules/smart/__tests__/entscheid-q5-heute-zuerst.test.jsx` (EIN: erster Block nach der Begrüßung, vor Raster und Aufgaben; kein `jd-marke` und kein „Josan“ im Abschnitt; das Josan-Zeichen der Lage bleibt weiter unten bei `lage.beruf`; AUS: kein Abschnitt). Probe: Josan-Zeichen in den Abschnitt gesetzt und einen Block davor geschoben → 30 rot; Original → 61 grün.
Umlegen bleibt bei A, wie oben.
