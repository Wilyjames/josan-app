# Runbook · Schalter `ln_ma_digital` — « digital erfasst ✓ » des Mitarbeiters (REV-LN 1111 · P002-4)

11.11.2026. Migration `20261111306000_ln_ma_digital_schalter.sql` (NEU, **nicht eingespielt**), Client
`src/modules/ln/maDigital.js` (`lnMaDigitalErlaubt()`). Bank: `src/__tests__/rev-ln-1111/ln-digital-ma-pglite.test.js`.

## Befund

Der Plan des Mitarbeiters bietet « digital erfasst ✓ » an (maDesign2 `planGesten.lnDigital`, `Plan.jsx` l. 454-455
und 727 ; altes MaPlan `App.jsx` l. 21082). Der Knopf schreibt `st: "digital"` in `state:ln`. Die Inhaltswache
`app_state_ln_ma_inhalt_garde` (20261107192500) lässt für eine Mitarbeiter-Sitzung nur `hochgeladen` durch →
42501 bei **jedem** Tipp.

## Entscheidung Nr. 5 (Koordinator auf Anweisung von le propriétaire, 11.11): « digital » ist ZUGELASSEN

Migration `20261111306100_ln_ma_digital_admis.sql`: ohne Eintrag ist `digital` erlaubt; `read_from["ln_ma_digital"] = "aus"` ist die Notbremse. Der Abschnitt darunter beschreibt den ersten Stand (Schalter AUS), den 306100 ablöst.

## Erster Stand (TRANCHÉ, Delegation von le propriétaire vom 10.11)

Die vorsichtigste, umkehrbare Lösung: die Wache **kann** `digital` zulassen (ein Einreichen, keine Prüfung — das
LN-Management prüft danach), aber nur bei Schalter EIN. Standard AUS: der Server bleibt wie heute, und der Client
bietet den Knopf **nicht** an (`lnMaDigitalErlaubt()` = false, auch wenn die Migration fehlt).

Offen bei den Fenstern von maDesign2 und App.jsx (außerhalb des Bereichs ln): den Knopf nur zeigen, wenn
`await lnMaDigitalErlaubt()` true ist.

## Reihenfolge (POUR LE PROPRIÉTAIRE)

Code (maDesign2 + App.jsx lesen `lnMaDigitalErlaubt`) in Produktion → Migration Staging → Migration Produktion →
Schalter EIN → Beobachtung. Jeder Zwischenstand ist sicher: ohne Migration oder bei AUS ist der Knopf weg.

```sql
-- EIN
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"ln_ma_digital": "ein"}'::jsonb where key = 'read_from';
-- AUS (Rücksprung)
update public.app_config set value = value - 'ln_ma_digital' where key = 'read_from';
```

Der Schalter wird bei jedem Schreiben gelesen ; der Client merkt sich ein `true` 10 Minuten.

## Was gleich bleibt (auch bei EIN)

Ein akzeptierter LN bleibt für den Mitarbeiter lesend ; ein abgelehnter wird nicht entfernt ; `pruefer` / `pruefTs`
setzt nur das LN-Management ; `anzahlAblehnungen` bleibt Geschichte. Keine Daten werden gelöscht.

## Stand nach Entscheidung Nr. 5

Reihenfolge: Code (Plan.jsx / App.jsx lesen `lnMaDigitalErlaubt()`) → 20261111306000 + 20261111306100 auf Staging (Koordinator) → Produktion (le propriétaire). Kein Schalter zu setzen. Notbremse:

```sql
update public.app_config set value = value || '{"ln_ma_digital": "aus"}'::jsonb where key = 'read_from';
```
