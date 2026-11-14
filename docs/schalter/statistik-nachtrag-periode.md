# Schalter `read_from["statistik:nachtrag_periode"]` — Nachträge der gewählten Periode

PN-18 (PJ-03), train 42. Korridor C2a, Zweig `m5/t42-pn18-1114`. Keine Migration.
Bank : `src/__tests__/t42-c2a/pn18-nachtrag-periode.test.js`.

## Was heute passiert

Statistik › Rentabilität, Streifen « ⚖ Nachträge (genehmigt) » : er zählt ALLE genehmigten und
abgerechneten Nachträge, egal welche Periode oben gewählt ist (Fußzeile « alle Zeiträume, nicht auf
die gewählte Periode begrenzt »). Wer « Juni » wählt, sieht trotzdem die Summe aller Jahre.

## Mit `"an"`

- Ein Nachtrag zählt in der Periode, in der er **genehmigt** wurde (Verlauf, Schritt « genehmigt » ;
  fehlt der, der Schritt « abgerechnet »). Logik : `statistik/nachtragPeriode.js`.
- Ein Nachtrag ohne diesen Tag liegt in keiner Periode : nicht in der Summe, aber in der Fußzeile
  gezählt (« N ohne Genehmigungstag, nicht gezählt »). Nichts verschwindet still.
- Fußzeile : « nur die gewählte Periode (Tag der Genehmigung) ».
- Die Spalten der Baustellen bleiben unberührt (n°97) ; es wird nichts geschrieben.

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute : alle Zeiträume. |
| `"an"` | nur die gewählte Periode. |

Leser : `nachtragPeriodeAn()` (`lib/schalterKarte`, `=== "an"`), Fehler → AUS.

## Umlegen / Zurück (Geste von A, nach Zustimmung des Inhabers ; Staging vor Prod)

```sql
update public.app_config set value = value || '{"statistik:nachtrag_periode": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'statistik:nachtrag_periode' where key = 'read_from';
```
