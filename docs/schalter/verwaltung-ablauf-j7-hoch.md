# Schalter `read_from["verwaltung:ablauf_j7_hoch"]` — sieben Tage sind nicht dreissig

M1.ba-18, 14.11.2026. VW-02 / AV-23 (Audit M2 fix-verw-2, TF-185). Keine Migration.
Bank : `src/modules/verwaltung/__tests__/vw02-die-vier-freien-gesten.test.js` ④.
Ort der Regel : `src/modules/verwaltung/ablaufPrioritaet.js`.

## Was der Schalter tut

`dokumentAblaufMelden` setzt auf jede noch nicht abgelaufene Fristglocke « wichtig » : J-30
und J-7 haben dieselbe Priorität, obwohl das SOLL J-7 heraushebt. Die Stufe steht in der
deterministischen id (`…:<stufe>`), die die Tür setzt.

Regel : eine numerische Stufe ≤ 7 steigt von « wichtig » auf « hoch ». Sonst nichts :
abgelaufen ist schon « hoch », J-30 und J-14 bleiben « wichtig », Glocken anderen Typs oder
anderer Priorität werden nicht angefasst. Gesetzt wird am SENDEPUNKT des Loses, nicht an jeder
einzelnen Glocke — damit die Zeilen von M1.ba-06 in `repository.js` nicht angestossen werden.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | das Los kommt Byte für Byte zurück. |
| `"an"` | `dokument_ablauf` + `wichtig` + Stufe ≤ 7 wird `hoch`. |

Eine id ohne numerische Stufe (`ablauf:d1:spaet`) bewegt sich nicht.

> Die eine Zeile in `repository.js` (das Los durch `ablaufPrioritaetSetzen` schicken) ist in
> diesem Zug NOCH NICHT gesetzt : die Datei hat bereits andere Schreiber auf `m5/*`. Ohne sie
> ändert AN nichts.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'verwaltung:ablauf_j7_hoch' from public.app_config where key = 'read_from';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"verwaltung:ablauf_j7_hoch": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : ein Dokument mit Ablauf in weniger als 7 Tagen anlegen — die
Glocke muss « hoch » sein, die eines Dokuments mit 30 Tagen « wichtig ».

## Zurück (sofort)

```sql
update public.app_config set value = value - 'verwaltung:ablauf_j7_hoch' where key = 'read_from';
```
