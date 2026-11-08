# Köpfe aus `ausgangsdokumente` — Notiz für die Zeit nach der dokumente-Umschaltung

Stand 28.10.2026 (R3.5, Perf). **Nicht gebaut** (Entscheidung Koordination 05:58Z): Nutzen erst, wenn
`read_from['kvs:dokumente']` auf `tables` geht (nach 3.5, mit Inhaber-OK).

## Messung (PGlite, 550 Fiches / 3,9 MB, Spiegel an, min aus 5)

| Weg | Serverzeit | Antwort |
|---|---|---|
| `dokumente_koepfe_lesen()` heute (jsonb aus app_state) | 71 ms | 134 KB |
| aus `ausgangsdokumente.daten`, Reihenfolge wie im KV | 37 ms | 134 KB (bitgleich, 550/550) |
| aus `ausgangsdokumente.daten`, ohne KV-Reihenfolge | 19 ms | 134 KB |

Gewinn ≈ 35 ms Serverzeit je Lesung, gleiche Bytes übers Netz → am Login unsichtbar.

## Warum nicht über die Tür `kv_tabellen_lesen`

- `kvl_max_bytes()` = 1 MB: state:dokumente (Prod 4,4 MB) fällt dort IMMER auf KV zurück (`grund = 'gross'`).
- `ausgangsdokumente` hat keine Position; `kv_lese_form` (Reihenfolge) wird für > 1 MB nicht geführt.

## Entwurf (eine Migration, nur Lesen)

1. `dokumente_koepfe_lesen()` bleibt die Tür des Clients (kein Client-Wechsel; Client-Fallback bleibt).
2. Lesbarkeit wie heute über die app_state-Zeile (SECURITY INVOKER; nur `version` lesen, kein Detoast).
3. Tabellenweg nur wenn: `read_from['kvs:dokumente'] = 'tables'`, Spiegel an, kein `kv_spiegel_fehler` seit
   Quittung, alle Zeilen `kv_version = app_state.version`. Sonst: der bisherige jsonb-Weg (Prod im kv-Modus
   bitgleich).
4. Köpfe aus `daten` (minus `tabellen`, `felder` auf anr/lnNr/baustelle) über einen SECURITY-DEFINER-Helfer,
   der SELBST `app_state_lesbar('state:dokumente')` prüft (Tabellen-RLS ist `dateien.select` ≠ app_state-RLS).
   Reihenfolge = ids aus der app_state-Zeile per `jsonb_path_query_array(value::jsonb, '$[*].id')`.
5. Die MA-Projektion (`dokumente_wahlkoepfe_lesen` / `dokumente_ketten_lesen`, 20261029160620: nur eigene
   Ketten) muss je Rolle dieselbe Sicht liefern.

## Paritätsbank (Bedingung der Koordination)

Je Rolle (master, lohn, qm, MA mit fremden Dokumenten): Köpfe(Tabelle) == Köpfe(jsonb), bytegleich; dazu
Spiegelfehler und Versionsabweichung → jsonb-Weg; Prod-Modus `kv` → bitgleich zu heute. Bauen nur, wenn der
Servergewinn dann deutlich ist (Koordination: < 30 % → lassen, nur Zahlen berichten).
