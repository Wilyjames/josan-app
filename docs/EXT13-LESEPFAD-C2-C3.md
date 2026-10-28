# EXT-13 · Tabellen-Lesepfad C2/C3 (material, conf2/conf, fuelreq, fuhrpark, notation)

Stand 28.10.2026. Migrationen `20261030130000`, `20261030130100` und `20261030130200`. Bänke: `src/__tests__/w4/ext13-lesepfad-*-pglite.test.js`.

## Befund
Gemessen auf Staging im tables-Modus: `kv_tabellen_lesen` braucht für material 75–134 ms (281 Einträge, 250 KB), für fuelreq 33–46 ms und für fuhrpark 22–24 ms. Über KV sind es Ø 7,8 ms. Das Tor für die Umstellung liegt bei < 20 ms Ø und < 100 ms max je Aufruf.

Ursache: `kvl_zusammensetzen` erzeugt mit `kvl_zeilen` alle Zeilen des Schlüssels als ein jsonb-Array. Dieses Array rollt es dann einmal je Teil der Spezifikation wieder aus: bei material 9-mal, bei fuelreq und fuhrpark 10-mal, jedes Mal mit einer Kopie des ganzen Werts.

## Änderung
1. **20261030130000, ein Durchlauf (nur lesend).** `kvl_wert_text` setzt den Wert in einer gruppierten Abfrage zusammen und schreibt dabei direkt den kanonischen jsonb-Text. Das Ergebnis ist byte-gleich zu `kvl_zusammensetzen(...)::text`. Das gilt für alle kv4-Domänen und für fuhrpark; alle anderen Domänen nehmen den alten Weg. Die Tür (`kv_tabellen_lesen`) entspricht 110600 bis auf diese Rekomposition in tables und dual.
2. **20261030130100, gemerkter Text (Variante A).** Für die sechs C2/C3-Schlüssel hält `kv_lese_wert` den zusammengesetzten Text vor. Er gilt für eine KV-Version und einen „Stand“. Der Stand umfasst die Spezifikation, die Zeit der Form sowie Anzahl und md5 über (tableoid, ctid, xmin) der Spiegelzeilen; dafür wird kein Wert detoastet.
   - Der erste Leser einer Version setzt zusammen und legt ab; alle weiteren lesen den Text.
   - In einer read-only-Transaktion wird nichts geschrieben.
   - Es gibt keinen Trigger, keinen Spiegel und keine Realtime-Publikation auf `kv_lese_wert`.
   - Der Schreibpfad bleibt unberührt.
3. **20261030130200, Messung.** `kv_lese_messen` und `kv_lese_erklaeren` messen für den Deploy-Agenten. Sie lesen nur und sind nur für den Eigentümer ausführbar.

Rechte: Die Tür prüft jeden Schlüssel weiterhin mit `app_state_lesbar`, bevor sie etwas liest. Die Part des Mitarbeiters (`app_state_eigen_lesen`) bleibt unverändert und wird nie abgelegt.

## Messung PGlite (Welt in Prod-Größe, 86 MA)
Größen: material 368 Einträge / 307 KB, conf2 528 / 247 KB, conf 80 / 42 KB, fuelreq 498 / 179 KB, fuhrpark 250 / 55 KB, notation 461 / 68 KB.

Ablauf je Domäne: 4 × (ein KV-Schreiben, danach je Konto 3 Lesungen). Gemessen wurde nur der Aufruf der Tür, in ms.

| Domäne / Konto | KV-Lesung Ø | vorher Ø / max | nur 130000 Ø / max | 130000+130100 Ø / max | Folgelesungen Ø |
|---|---|---|---|---|---|
| material / master | 2,5 | 46,2 / 56,2 | 6,9 / 11,0 | 6,2 / 17,9 | 2,6 |
| material / lohn | 2,7 | 45,4 / 50,8 | 6,1 / 6,7 | 2,6 / 3,0 | 2,6 |
| material / MA | 2,5 | 49,2 / 62,0 | 6,1 / 6,6 | 2,6 / 3,7 | 2,6 |
| conf2 / master | 2,0 | 16,4 / 17,6 | 6,4 / 8,4 | 4,8 / 10,6 | 2,6 |
| conf2 / lohn | 2,0 | 16,6 / 22,6 | 5,3 / 6,0 | 2,3 / 3,6 | 2,3 |
| conf2 / MA | 2,3 | 16,1 / 17,3 | 5,2 / 6,7 | 2,7 / 7,5 | 2,7 |
| conf / master | 1,0 | 5,1 / 9,7 | 3,0 / 3,9 | 2,6 / 5,0 | 1,7 |
| conf / lohn | 1,0 | 4,3 / 6,4 | 2,8 / 3,4 | 1,7 / 2,0 | 1,7 |
| conf / MA | 1,1 | 4,1 / 4,5 | 2,8 / 3,3 | 1,6 / 2,0 | 1,6 |
| fuelreq / master | 3,2 | 31,8 / 35,0 | 7,3 / 11,3 | 6,4 / 14,5 | 3,7 |
| fuelreq / lohn | 3,4 | 31,7 / 32,6 | 6,9 / 7,8 | 4,2 / 6,5 | 4,2 |
| fuhrpark / master | 1,9 | 15,3 / 16,5 | 4,8 / 5,9 | 4,7 / 12,1 | 2,9 |
| fuhrpark / lohn | 2,7 | 15,6 / 16,1 | 5,6 / 6,9 | 3,6 / 4,0 | 3,6 |
| notation / master | 1,8 | 17,0 / 18,4 | 5,3 / 5,9 | 4,8 / 8,4 | 3,2 |
| notation / lohn | 2,8 | 17,5 / 18,3 | 6,0 / 7,9 | 4,3 / 7,7 | 4,3 |

Die Ø-Werte der master-Zeilen enthalten je Runde die erste Lesung nach dem Schreiben, also die Zusammensetzung. Die „KV-Lesung“ ist ein `select` auf `app_state` unter der RLS des Kontos (der kv-Modus des Clients).

**Part des Mitarbeiters** (fuelreq, fuhrpark, notation): Hier liest der MA seine Part über die Tür. Das kostet genau so viel wie die Part im kv-Modus (`app_state_eigen_lesen`). Entscheid der Koordination: nicht schlechter als der kv-Modus, nicht < 20 ms.

| Domäne | Part allein (kv-Modus) | vorher (Tür) | nachher (Tür) |
|---|---|---|---|
| fuelreq / MA | 31,9 | 31,7 / 42,2 | 32,8 / 41,5 |
| fuhrpark / MA | 11,1 | 12,3 / 14,8 | 12,7 / 14,5 |
| notation / MA | 7,7 | 9,2 / 10,5 | 8,8 / 9,0 |

## Prod-Messabfrage (Deploy-Agent, vor der Umstellung, nur SELECT)
Voraussetzung: Die drei Migrationen sind eingespielt. Solange die Domänen im kv-Modus stehen, ändert sich dadurch nichts; die Messung rechnet die Form selbst aus, falls keine passende vorliegt. Es wird nichts geschrieben.

```sql
begin read only;
select domaene, schluessel, konto, bytes, eintraege, modus, spiegel_an, spiegel_fehler, form_quelle, form_ms,
       kv_ms, alt_ms, neu_ms, neu_max_ms, stand_ms, gleich_kv, gleich_alt, lesbar, eigen_ms, eigen_bytes
  from public.kv_lese_messen(
         array['material', 'bestaetigungen', 'bestaetigungen_v1', 'fuelreq', 'fuhrpark', 'notation'],
         5,
         array(select distinct on (k) id
                 from (select id, case when role = 'mitarbeiter' then 'ma' else drole end as k from public.profiles) p
                where k in ('master', 'lohn', 'ma')
                order by k, id));
select * from public.kv_lese_erklaeren('material');
select * from public.kv_lese_erklaeren('fuelreq');
rollback;
```

Lesart: Die Zeilen mit `konto` leer gelten je Schlüssel, die mit `konto` je Konto.
- `kv_ms` ist das Lesen des KV-Werts.
- `alt_ms` ist die bisherige Rekomposition.
- `neu_ms` / `neu_max_ms` ist die neue Rekomposition, also die erste Lesung einer Version.
- `stand_ms` ist der Fingerabdruck; ihn zahlt jede Lesung.
- Eine gemerkte Lesung kostet etwa `kv_ms + stand_ms`, dazu den festen Anteil der Tür.

**Tor für jede der sechs Domänen:**
- `spiegel_an` = true und `spiegel_fehler` = 0.
- `gleich_kv` = true und `gleich_alt` = true.
- `neu_max_ms` < 100.
- Eine gemerkte Lesung kostet etwa die heutige Ø der KV-Tür (Staging 7,8 ms) plus `stand_ms`; das muss < 20 sein.
- Für die MA-Zeilen ist `eigen_ms` die Part, gleich wie im kv-Modus.

Danach folgt die Umstellung je Domäne mit `scripts/w4/lese-schalter.mjs` (dual, dann tables). Kontrolle nach der Umstellung:

```sql
select calls, round(mean_exec_time::numeric, 1) as mean_ms, round(max_exec_time::numeric, 1) as max_ms, query
  from pg_stat_statements where query ilike '%kv_tabellen_lesen%' order by calls desc;
select schluessel, kv_version, octet_length(wert) as bytes, am from public.kv_lese_wert order by schluessel;
```

## Rückweg
- **130100**: `kv_tabellen_lesen` aus 130000 erneut einspielen und `kv_lese_wert` entfernen (ROLLBACK im Kopf der Migration).
- **130000**: `kv_tabellen_lesen` aus 20261027110600 erneut einspielen.
- **130200**: die Funktionen per drop entfernen.

Auf Daten wirkt keine der Migrationen: `kv_lese_wert` ist abgeleitet.
