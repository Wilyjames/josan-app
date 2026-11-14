# Schalter `read_from["verwaltung:entfernen_tor_folgt_recht"]` — der « × »-Knopf folgt der Tür

M1.ba-18, 14.11.2026. VW-02 / AV-16 (Audit M2 fix-verw-2). Keine Migration.
Bank : `src/modules/verwaltung/__tests__/vw02-die-vier-freien-gesten.test.js` ②.
Ort der Regel : `src/modules/verwaltung/mitarbeiterEntfernenDarf.js`.

## Was der Schalter tut

Die Kaskade `mitarbeiterEntfernt` (repository.js, Karte `torWache`) wird am Bereich
« verwaltung » geprüft : Standard-Schreibrollen `master`, `chefin`, `verwaltung`. Der
« × »-Knopf der Stammdaten folgte `stammGruppeDarf("mitarbeiter")`, das auch dem Teamleiter
offensteht : Knopf offen, Tür zu, Fehler-Toast.

Entschieden (M2.fix-verw-2) : die TÜR bleibt, wie sie ist. Der Austritt eines Menschen ist
eine Verwaltungshandlung (Austritt, Personalakte, Urlaubskonto), keine des Teamleiters ; die
Kaskade dem Teamleiter zu öffnen, würde sein Schreiben auf `state:verwaltung` ausweiten
(AV-01 geht in die Gegenrichtung). Also folgt der KNOPF der Tür.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | `entfernenKnopfSichtbar` gibt den Wert zurück, den der Bildschirm heute schon rechnet — ungesehen. Nichts ändert sich. |
| `"an"` | der Knopf zeigt genau die Tür : Verwaltung ja, Teamleiter nein. |

`darfMitarbeiterEntfernen` ist die Tür, Wort für Wort — der Bildschirm liest sie, statt sie
abzuschreiben. Eine leere Überschreibung fällt auf den Standard zurück ; `master` bleibt immer
dabei.

> Die eine Zeile in `App.jsx`, die den Knopf an dieses Modul hängt, liegt in
> `travail/M4/lignes/T41/VW-02-AppJsx.txt` : ohne sie ändert AN nichts.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'verwaltung:entfernen_tor_folgt_recht' from public.app_config where key = 'read_from';
select value::jsonb -> 'schreibrechte' -> 'verwaltung' from public.app_state where key = 'state:stammdaten';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"verwaltung:entfernen_tor_folgt_recht": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : als Teamleiter in die Stammdaten — der « × » muss weg sein ;
als Verwaltung muss er da sein und die Kaskade muss durchlaufen.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'verwaltung:entfernen_tor_folgt_recht' where key = 'read_from';
```
