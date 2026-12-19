# Schalter `read_from["ma:plan_pastille_n1_1121"]` — die Plan-Pastille zählt die veröffentlichte Woche N+1 mit

M8, Nacht 21.11.2026 (n°150). Bank: `src/__tests__/m8-nuit-1121/tabbadges-maid.test.jsx`. Code: `src/modules/maHeute/planPastilleN1.js` ; Leser: `src/modules/maHeute/components/TabBadges.jsx` (PlanPastille).

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: die Pastille « Plan » der unteren Leiste zählt nur die Schichten der LAUFENDEN Woche, die auf die Antwort warten. |
| `"an"` | Ist die Woche N+1 schon veröffentlicht (derselbe Richter wie MaPlan: `schichtFreigegeben`), zählen ihre wartenden Schichten dazu. Eine nicht veröffentlichte Woche zählt nie. |

Teil (A) desselben Loses hat keinen eigenen Schalter: die Pastille übergibt `useBestaetigung` den maId der Sitzung unter `mae:client` (wie MaPlan.jsx:233), damit Pastille und Knopf « Wochenplan bestätigen » denselben Richter haben. `App.jsx` l.19915: `me={me}` an `<MaCab.PlanPastille>` (Ersetzung 1/1).

Kein Recht, kein Schreiben, kein Server geändert.

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"ma:plan_pastille_n1_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'ma:plan_pastille_n1_1121' where key = 'read_from';
```

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19915` (`PlanPastille`).
