# Schalter `read_from["verwaltung:medizin_name_bewahren"]` — der maskierte Name wird nicht zurückgeschrieben

M1.ba-18, 14.11.2026. VW-02 / AV-08 (Audit M2 fix-verw-2). Keine Migration.
Bank : `src/modules/verwaltung/__tests__/vw02-die-vier-freien-gesten.test.js` ①.
Ort der Regel : `src/modules/verwaltung/medizinOriginal.js`.

## Was der Schalter tut

`medizinSicht` ersetzt den Namen eines medizinischen Dokumenttyps durch
« Pflichtuntersuchung », wenn das Profil `personal.gesundheit_lesen` nicht hat. Dasselbe
Profil darf aber die Verwaltung SCHREIBEN (Plansperre je Funktion, ✎ am Typ) : die maskierte
Kopie ging unverändert an `dokumentTypSpeichern` zurück — und der echte Name war für alle
verloren.

`medizinOriginal.js` merkt sich das Original in einer `WeakMap` : nichts Aufzählbares, nichts
Gerendertes, nichts Serialisiertes. Nur der Schreibweg (`entmaskiert`) liest es zurück. Das
Profil hatte das Original ohnehin im Speicher (die Maske wird clientseitig gesetzt) : kein
neues Leck.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : `entmaskiert` gibt das EMPFANGENE Objekt zurück, Byte für Byte, maskierter Name eingeschlossen. |
| `"an"` | der echte Name kommt zurück, das Merkmal `maskiert` fällt weg. Ohne bekanntes Original bleibt der maskierte Name stehen — es wird nichts erfunden. |

> ACHTUNG, dieser Schalter wirkt erst HALB. Die zwei Zeilen in
> `src/modules/verwaltung/medizinSicht.js` (Import `merkeOriginal`, Aufruf beim Maskieren)
> gehören dem Fenster a2-droits und sind hier NICHT gesetzt. Ohne sie kennt die `WeakMap` kein
> Original, und `entmaskiert` lässt den maskierten Namen stehen : AN ändert dann nichts.
> Die zwei Zeilen liegen in `travail/M4/lignes/T41/VW-02-medizinSicht.txt`.

## Vor dem Umlegen (nur lesend)

```sql
select value ->> 'verwaltung:medizin_name_bewahren' from public.app_config where key = 'read_from';
```

## Umlegen (Geste von A, nach Zustimmung des Inhabers)

```sql
update public.app_config set value = value || '{"verwaltung:medizin_name_bewahren": "an"}'::jsonb where key = 'read_from';
```
Danach in der App (Staging) : mit einem Profil OHNE `personal.gesundheit_lesen` anmelden,
einen medizinischen Dokumenttyp über die Plansperre-Maske speichern, dann mit einem Profil MIT
dem Recht nachsehen — der echte Name muss noch dastehen.

## Zurück (sofort)

```sql
update public.app_config set value = value - 'verwaltung:medizin_name_bewahren' where key = 'read_from';
```
