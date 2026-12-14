# Runbook · Schalter `verwaltung:konten_hotfix_1213` — Konten prüfen (Stammdaten)

13.12.2026, Z1 HOTFIX 5 (Branche `z1/hotfix-konten-1213`). **Geliefert AUS** — AUS = das Stammdaten-Schirm von gestern, aufs Byte.

## Was der Schalter einschaltet (Stammdaten › Mitarbeiter, nur mit dem Recht „Mitarbeiter-Zugang einladen“)
- **Konto ohne Personalakte** : ein aktives Mitarbeiter-Konto, das die App keiner lebenden Akte zuordnet (Regel `eigeneAkte` : `mitarbeiter_id`, sonst E-Mail) → « Mit Akte verknüpfen » : Liste mit Suche der aktiven Akten OHNE Konto, Rückfrage, RPC `konto_akte_verknuepfen` (setzt `mitarbeiter_id` UND `mitarbeiter_uuid`, lehnt eine Akte mit Konto ab, Verlauf).
- **G11** « ⚠ nicht verknüpft » nur noch, wenn die App das Konto wirklich keiner Akte zuordnet (nicht mehr für über `source_key` verknüpfte Konten ohne uuid, nicht für Zweitkonten).
- **Zweites Konto derselben Akte** : Marke auf beiden Konten (Panel und Kontospalte), « Konto deaktivieren » → RPC `konto_zweitkonto_deaktivieren` (aktiv=false, nie das letzte aktive Konto, nie löschen, Verlauf).
- **„N Mitarbeiter ohne App-Zugang“** : aktive Akten ohne Konto, Zahl berechnet, mit dem bestehenden « Einladen ».
- **Testkonten** (Domäne `@josan-test.invalid` UND nie angemeldet) zählen nirgends mit.

## Pose (Reihenfolge)
1. Migration `20261213680000_konten_hotfix_akte_verknuepfen.sql` (nur neue Funktionen, keine Daten geändert).
2. Front ausrollen.
3. Einschalten :
```sql
update public.app_config set value = value || '{"verwaltung:konten_hotfix_1213": "an"}'::jsonb where key = 'read_from';
```
## Rückweg
Schalter aus (`value - 'verwaltung:konten_hotfix_1213'`). Die Funktionen : `supabase/rollback/20261213680000_konten_hotfix_akte_verknuepfen_inverse.sql` (löscht keine Daten ; verknüpfte/deaktivierte Konten bleiben, jeder Schritt steht im Verlauf).

Code : `src/modules/stammdaten/kontenHotfix1213.js`, `KontenPruefung.jsx`, `kontenPruefungStil.js`, `StammdatenSchirm.jsx`.
Bank : `src/modules/stammdaten/__tests__/konten-hotfix-1213*`.
