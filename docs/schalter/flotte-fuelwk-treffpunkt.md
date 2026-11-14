# Schalter `flotte:fuelwk_treffpunkt` — die Euro der Woche rechnen wie der Bildschirm FuelSec (F-01, F-02)

12.11.2026 · AUDIT-1111 Flotte, Fauten F-01 und F-02 (`docs/AUDIT-1111/flotte.md` §2).
Client `src/lib/geld.js` (`calcFuelWeek`) et `src/lib/fuelwkTreffpunkt.js` (`FLOTTE_FUELWK_SCHALTER`, `fuelZielMitTreffpunkt`, `fuelVerbrauch`) ; lecture par `lib/schalterKarte.js` (KS-12, écrit par M2.chef-serveur-2, seul écrivain de geld.js au 41).
Keine Migration. Bank: `src/__tests__/a-l-audit-mix-1111/f-01-f-02-fuelwk-schalter.test.js` —
beide Stellungen gemessen, AUS wie heute, EIN wie der Bildschirm.

## Was der Schalter tut

`calcFuelWeek` SCHREIBT die Kraftstoff-Euro einer Woche nach `state:fuelwk`; Statistik und Cockpit lesen sie.
Zwei Stellen wichen vom Bildschirm FuelSec ab:

- **F-01** (MAJEURE). Der Befehl HOTFIX-FLOTTE (11.11, Inhaber §3) sagt: überall ist die Adresse der Baustelle der
  Treffpunkt (`lib/baustellenOrt.js`). FuelSec folgt ihm (`zielVon`); dieses Rechenwerk nahm weiter die
  Basisadresse des Blocks. Derselbe Einsatz ergab zwei verschiedene Entfernungen, also zwei verschiedene Beträge.
- **F-02** (MINEURE). Ein im Parameterbildschirm geleerter Verbrauch (App.jsx schreibt `""`) ergab hier 0 l und
  0 €, während der Bildschirm mit seinem Standard von 8 l/100 rechnete. `normSd` setzt die 8 mit `??`, was die
  leere Zeichenkette nicht auffängt; der Bildschirm liest `verbrauch||8`.

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | genau wie heute: Basisadresse des Blocks, Verbrauch ungeprüft (leer → 0 l, 0 €). |
| `"an"` | Ziel = Treffpunkt des Tages, sonst die Basisadresse; Verbrauch leer oder 0 → 8 l/100, wie am Bildschirm. |

## Warum AUS geliefert

Beide Korrekturen ändern einen BEREITS SICHTBAREN BETRAG: die Kraftstoff-Euro einer schon gerechneten Woche
bewegen sich bei der nächsten Berechnung. Ein Betrag ändert sich nicht, ohne dass jemand es entschieden hat.
Darum AUS; A legt nach Beweis um.

Benannte Folge von EIN: ein eingetragener Verbrauch von 0 zählt dann als 8 — genau wie am Bildschirm. Kein
Fahrzeug verbraucht 0 l/100, und die beiden Zahlen müssen zuerst zusammenfinden.
Ein unleserlicher Treffpunkt (z. B. nur „07:00“) und ein Kurzlink fallen still auf die Basisadresse zurück: eine
Euro-Berechnung hält nicht an. Der NAME der Baustelle geht nie an den Geocoder (R08), in keiner Stellung.

## Einschalten

```sql
update public.app_config set value = value || '{"flotte:fuelwk_treffpunkt": "an"}'::jsonb where key = 'read_from';
```

## Ausschalten

```sql
update public.app_config set value = value - 'flotte:fuelwk_treffpunkt' where key = 'read_from';
```

Nach dem Umlegen eine Woche neu rechnen lassen und den Betrag mit FuelSec vergleichen: sie müssen gleich sein.

## Offen (nicht in diesem Lot)

Die Bank des Audits (`src/__tests__/audit-flotte-1111/calcfuelweek-treffpunkt-und-verbrauch.rouge.test.js`)
beschreibt die Stellung EIN. Sie ist hier NICHT eingetragen, weil sie bei AUS rot wäre. Ihr `vi.mock` von
`lib/geo.js` gibt außerdem nur `distanceKm` zurück und nimmt der Treffpunkt-Regel damit `plzVon`, das sie zum
Erkennen einer Adresse braucht: F-01 bliebe auch bei EIN rot, bis der Mock den Rest von `geo.js` durchlässt
(`vi.mock(..., async (echt) => ({ ...(await echt()), distanceKm }))`). Gemessen, siehe RENDU.
