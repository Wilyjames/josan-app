# Schalter `projekte:premium_1208` — Projekte & Nachträge premium (Liste, Detail, LV, Nachträge)

08.12.2026, M3 (Hotfix). Branche `m3/projekte-premium-1208`. Client-Schalter (`read_from`), Standard AUS.
Keine Migration, keine Tabelle, keine Schreibung: nur Anzeige. Auftrag der Eigentümerin: „die Bildschirme müssen premium,
professionell sein“ (Bildschirmfoto PROJEKTE & NACHTRÄGE (4), vier Projekte mit frisch importiertem LV).

## Was AN tut
- **Liste**: eine Karte je Projekt (`.pjp-karte`), Raster 1 Spalte < 1024 px, 2 ab 1024 px, 3 ab 1600 px. Kopf: Titel
  (umbricht, nie abgeschnitten), Kunde · Projekt-Nr. · LV-Positionen. Vier Kennzahlen: **Auftragswert**, **Abgerufen**
  (LV: LN + Rechnung; ohne LV: Verbraucht = Stunden × Preis), **Nachträge** (genehmigt €, offen Anzahl und €),
  **Stunden Ist / Soll** (%, Rest). Balken Abgerufen / Auftragswert mit Rest. Chips nur wenn etwas zu sagen ist.
- **Detail**: Kacheln Auftragswert · Abgerufen · Nachträge · Stunden (mit Balken), darunter „Verbraucht laut Plan“ und,
  wenn das Budget-Feld vom LV abweicht, „Budget-Feld: … — ersetzt durch den LV-Wert“.
- **LV & Lose / LV einstellen / Nachträge**: Feinschliff über Klassen unter `.pjp` (Tabellenkopf, rechtsbündige
  Tabellenziffern, Karten der Positionen, aufklappbare Blöcke mit Chevron, kompakte Status-Chips); Mengen „30.000“.
- Feile: `src/modules/projekte/projektPremium.js` (`PROJEKT_PREMIUM_CSS`, nur Jetons der Maison, hell und dunkel),
  nur unter AN in die Seite gesetzt. Keine geteilte CSS-Datei, kein styles.js, kein App.jsx berührt.

## Die drei Fehler des Bildschirmfotos (nur unter AN behoben)
1. **„von 732.600,00 €“ bei allen vier**: die Liste las `projekt.budget.gesamt` (Feld „Budget (€, vom Kunden)“, von Hand,
   von Projekt zu Projekt kopiert), nie das LV. AN: hat ein Projekt ein LV, ist sein Rahmen das **Auftragswert** =
   Σ Preis × Menge LV aller Positionen aller Lose (Cent genau); genehmigte Nachträge kommen wie bisher dazu. Ohne LV:
   das Budget-Feld wie bisher. Gilt in Liste, Detail, Budget-Hinweis und Prognose (`mitLvBudget`).
2. **„Abweichung −22500,0 h“ vor jeder Arbeit**: Ist − Soll als Abweichung gelesen. AN: Ist / Soll · % · Rest; ein Signal
   nur wenn Ist > Soll („über Soll +x h“, rot) oder die Prognose (Ist ÷ abgelaufener Anteil des Zeitraums, ab 10 %)
   den Soll übersteigt (ocker).
3. **„22500,0 h“**: AN „22.500,0 h“ (Tausenderpunkt), Mengen im LV „30.000“.

## AUS
Byte-gleich: kein `pjp`, keine Feile, die Liste wie in 4e584ef31b (md5 des Markups im Bank geprüft); die zusätzliche
LV-Abfrage ist `enabled: false`.

## Paie
Nichts: kein Lohnmodul, keine Lohnsumme berührt; reine Anzeige.

## SQL
AN:  `update public.app_config set value = value || '{"projekte:premium_1208":"an"}'::jsonb where key = 'read_from';`
AUS: `update public.app_config set value = value - 'projekte:premium_1208' where key = 'read_from';`

Zählung vor dem Einschalten (nur lesen): Projekte, deren Rahmen sich ändert (LV vorhanden, LV-Summe ≠ Budget-Feld).
```sql
with p as (
  select x->>'id' id, x->>'titel' titel, coalesce((x->'budget'->>'gesamt')::numeric, 0) budget,
         (select round(sum((pos->>'preis')::numeric * (pos->>'mengeLV')::numeric), 2)
            from jsonb_array_elements(coalesce(x->'lose','[]'::jsonb)) l, jsonb_array_elements(coalesce(l->'positionen','[]'::jsonb)) pos) lv
  from public.app_state s, jsonb_array_elements(s.value::jsonb) x
  where s.key = 'state:projekte' and coalesce((x->>'geloescht')::boolean, false) = false)
select count(*) filter (where lv is not null) mit_lv,
       count(*) filter (where lv is not null and lv <> budget) rahmen_aendert_sich
from p;
```

## Bank
`src/modules/projekte/__tests__/m3-projekte-premium-1208.test.jsx` (9 Tests, erfundene Daten: ein LV 732.600,00 €,
eines 732.900,00 €).
