# `dateien:zeiger_1223` — alte Dateien aus der Datenbank nehmen, ein kleiner Verweis bleibt (23.12.2026, SRV2-SCHNELL)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"dateien:zeiger_1223"`. Nur `"an"` erlaubt das Auslagern; **geliefert: aus** (fehlt).

**Warum**: 148 der 202 MB in `app_state` sind Dateien. Jede liegt seit `dateien_file = dual` auch im Dateispeicher (`kv-dateien`), Zeichen für Zeichen gleich.

| aus (heute) | `"an"` |
|---|---|
| jede Datei steht ganz in `app_state` und im Dateispeicher | `kv_dateien_auslagern` darf Dateien, die älter als 30 Tage sind, durch einen Verweis ersetzen |

Der Schlüssel allein bewegt nichts: ausgelagert wird nur, wenn jemand `scripts/w2-kv/dateien-zeiger.mjs --auslagern <N> --ja` startet. Ausgelagert wird nur, was der Server als gleich beweist (Größe, md5, sha256); alles andere bleibt ganz.
Gelöscht wird nichts: der Inhalt bleibt im Dateispeicher. Rechte ändern sich nicht.

**Reihenfolge**
1. App mit diesem Stand bei allen (ein älterer Stand zeigt eine ausgelagerte Datei nicht an).
2. `dateien_file` auf `storage`, erst im Test, dann in Produktion, einige Tage laufen lassen (Schritte: `docs/EXT-28-STORAGE.md`, 6.5).
3. Migration `20261223637000`.
4. Dieser Schlüssel.
5. Skript ohne `--ja` (zählt nur), dann mit kleiner Zahl.

**Vor Schritt 5 zu wissen**: eine Sicherung der Datenbank enthält diese Inhalte dann nicht mehr. Der Dateispeicher braucht vorher eine eigene Sicherung.

**Platz**: PostgreSQL gibt den frei gewordenen Platz nicht sofort an die Platte zurück; er wird für Neues wieder benutzt.

**Rückweg**: `node scripts/w2-kv/dateien-zeiger.mjs --ref <ref> --zurueck --ja` stellt jeden Inhalt Zeichen für Zeichen zurück und prüft ihn; danach Schlüssel entfernen. Der Rückweg der Migration verweigert, solange ein Verweis übrig ist.

**Empfehlung: aus lassen, bis Schritt 1 und 2 fertig sind und der Dateispeicher gesichert ist.**

**Probe**: `src/__tests__/srv2-schnell2-1223/dateien-zeiger.test.js`.
