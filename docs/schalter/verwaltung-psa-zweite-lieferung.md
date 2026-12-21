# Schalter `read_from["verwaltung:psa_zweite_lieferung"]` — die zweite Lieferung sagt es, statt zu buchen

M1.ba-18, 14.11.2026. VW-02 / AV-20 (Audit M2 fix-verw-2). Keine Migration.
Bank : `src/modules/verwaltung/__tests__/vw02-das-restliche-fix-verw-2.test.js` ⑥.
Ort der Regel : `src/modules/verwaltung/psaZweiteLieferung.js`.

## Was der Schalter tut

`psaBestellungLiefern` steigt bei einer schon « geliefert »-Bestellung stumm aus (`return b`).
Der Schirm sieht keinen Unterschied und meldet « Geliefert — Bestand & Kosten gebucht » : der
Mensch glaubt, er habe ein zweites Mal Bestand und Kosten gebucht. Auf dem dualen Weg ging
ausserdem ein zweites `upsert` auf dieselbe `kostenId`.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | die Rückgabe ist das empfangene Objekt, Byte für Byte, und der Schirm behält seinen Text. |
| `"an"` | die Rückgabe trägt `schonGeliefert: true`, der Schirm sagt « Schon geliefert — nichts erneut gebucht », und der duale Weg schreibt die Kostenposition nicht. |

Gebucht wird in BEIDEN Fällen nichts zweites : geändert ist, was GESAGT wird — und der eine
`upsert` auf dem dualen Weg, der doppelt lief.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'verwaltung:psa_zweite_lieferung' from public.app_config where key = 'read_from';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"verwaltung:psa_zweite_lieferung": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : eine PSA-Bestellung zweimal auf « geliefert » setzen — beim
zweiten Mal muss « Schon geliefert — nichts erneut gebucht » kommen, und der Bestand darf sich
nicht bewegen.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'verwaltung:psa_zweite_lieferung' where key = 'read_from';
```
