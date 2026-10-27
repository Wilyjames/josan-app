# Dokumente & Befähigungen — Führerschein und Nachweise an einem Ort

Entscheidung des Inhabers (27.10.2026): Führerschein (Fuhrpark) und Nachweise/Zertifikate
(Stammdaten, „Medizin. Unterlagen“) werden in **„Dokumente & Befähigungen“** zusammengeführt.
Branch `fix/dokumente-zusammen` (Basis `release/3`).

## Was sich ändert

| vorher | nachher |
|---|---|
| `state:fuhrpark.fuehrerscheine` (Fuhrpark-Menü „Führerscheine“ pflegt) | Dokumenttyp **„Führerschein“** (`typ-fuehrerschein`, Kategorie schein, nicht Pflicht, Warnung 60/30/7) in `state:verwaltung`; je Person ein Dokument `dok-fs-<maId>` mit `fuehrerschein {nummer, klasse, privatAuto}`. **Der Fuhrpark pflegt weiter selbst** (Korrektur des Inhabers): sein Menü schreibt über die Server-Funktion `befaehigung_fuehrerschein_setzen` ins Ziel, das alte Feld wird mitgeschrieben. |
| `state:qualis` (Stammdaten „Nachweise & Zertifikate“, Mitarbeiter-Profil) | Dokument `dok-q-<id>` vom Typ gleichen Namens (sonst neuer Typ `typ-nachweis-<name>`, Kategorie sonstiges, nicht Pflicht, keine Funktion, `ausNachweis`), Prüfung „unklar“, Datei in der Personalakte. Stammdaten = Übersicht; Erfassung unter Dokumente & Befähigungen. Mitarbeiter reichen weiter im Profil ein → „Eingereichte Nachweise“ → **übernehmen**. |
| Menü „Dokumente & Scheine“ | Menü „Dokumente & Befähigungen“ |

- **Leser**: Fuhrpark-Sperre (Zuordnung, Periode, QR-Übernahme), Fahrgemeinschaft, Fuhrpark-Übersicht lesen den Führerschein aus dem Ziel (`fuehrerscheineSicht`), altes Feld als Rückfall. Planungswarnungen (Cockpit 30 Tage, `expiredCerts`, Assistent) lesen die Nachweise aus dem Ziel (`nachweisSicht`), noch nicht übernommene Einreichungen wie bisher.
- **Nichts wird gelöscht**: `state:fuhrpark` und `state:qualis` werden vom Skript nicht geschrieben und bleiben lesbar.
- **Rechte**: `state:verwaltung` schreibt weiter nur `verwaltung.write` (RLS `app_state_schreibbar`). Für den Führerschein gibt es das Sonderrecht **`sonder.fuehrerschein_pflegen`** (Name nach W4 „Rechte-Einheit“), gesät auf die Rollen mit `fuhrpark.write`. Migration **`20261028010000_befaehigung_fuehrerschein_setzen.sql`**: SECURITY DEFINER, `search_path` fest, prüft `authorize('sonder.fuehrerschein_pflegen')`, nimmt NUR die Felder des Scheins, ändert genau EIN Dokument (Typ Führerschein dieser Person; Typ wird angelegt, falls er fehlt), Zeilensperre + Versions-CAS (PT409), Journal `event_log` (`quelle_key = 'befaehigung_fuehrerschein'`). Mitarbeiter: nichts.
- **Konflikt** (gleiche Person, gleicher Typ, zwei Ablaufdaten): neueres Datum gewinnt; Prüfung des Dokuments fällt dann auf „noch nicht kontrolliert“; beide Fälle im Journal.
- **Ohne Fiche** (Person nicht in `app:stammdaten`): nicht übernommen, bleibt im alten Feld, Journal „verwaist“.
- **Spiegel** (DB-1, `20261027030400`, Schalter `kv_spiegel.verwaltung_dokumente` AUS): Zusatzfelder landen in `daten`, ids mit Präfix → `kv_madok_id`/`kv_doktyp_id`; abgestimmt.

## Zählung (nur lesend, 27.10.2026)

|  | Produktion | Staging |
|---|---|---|
| Mitarbeiter | 90 | 125 |
| Führerscheine | 12 (1 ohne Fiche) | 14 |
| maDokumente aktiv | 435 | 557 |
| qualis aktiv | 5 (5 Namen, keiner = Typname) | 17 (11 Testdaten; 11 treffen pflichtige Typen) |
| Führerschein doppelt | 0 | 0 |

## Ausführung (nur Deploy-Agent, **Staging zuerst**)

```
node supabase/nur-produktion/20261027_dokumente_zusammen.mjs --ref <ref>                         # Trockenlauf: Zahlen, „Änderungen (für --erwartet): N“
node supabase/nur-produktion/20261027_dokumente_zusammen.mjs --ref <ref> --ja --erwartet <N>     # schreiben (CAS, Sicherung, Journal)
node supabase/nur-produktion/20261027_dokumente_zusammen.mjs --ref <ref>                         # zweiter Trockenlauf: N = 0
```

Reihenfolge: **1.** Migration `20261028010000` (`supabase db push`), **2.** App-Stand dieses Branches
(ohne die Funktion lehnt das Fuhrpark-Menü das Speichern eines Führerscheins ab — nichts wird halb geschrieben),
**3.** das Skript. Ohne Skript zeigt die App alles wie bisher (Rückfall auf die alten Felder).
Rückweg der Migration: siehe ihr Kopf (`drop function …; delete from role_permissions where permission = 'sonder.fuehrerschein_pflegen'`).

**Sicherung**: `befaehigung_sicherung.lauf_<JJJJMMTT_hhmmss>` (die vier Blöcke vorher).
**Journal**: `event_log` mit `quelle_key = 'befaehigung_zusammen'` (neu, konflikt_*, typ_neu, verwaist).

**Rückweg**: `--ref <ref> --rollback` (Trockenlauf), dann `--rollback --ja`. Entfernt die übernommenen
Dokumente (und ihre Akte-Einträge), setzt übernommene Ablaufdaten auf die gesicherte Fassung zurück,
entfernt neue Typen, die nicht mehr benutzt werden; was die App seither geschrieben hat, bleibt.
Hinweis: bei eingeschaltetem Spiegel entfernt dessen Garde nichts, wenn mehr als 20 Stücke auf einmal
verschwinden (Staging: bis zu 31) — der Spiegel ist AUS.

## Bänke

- `src/lib/__tests__/befaehigungen.test.js` — Regel, Sichten, Schreiben der Liste (12)
- `src/__tests__/w2/dokumente-zusammen-pglite.test.js` — Skript auf PGlite: Trockenlauf, --erwartet, CAS, Sicherung, Journal, zweiter Lauf, Rückweg (6)
- `src/__tests__/w2/fuehrerschein-setzen-pglite.test.js` — Server-Funktion: fuhrpark darf den Führerschein, keinen anderen Typ, kein Ganz-Ersetzen; mitarbeiter/verwaltung ohne Sonderrecht nichts; CAS; Recht benannt (6)
- `src/modules/fuhrpark/__tests__/befaehigungen-der-schein-wohnt-in-den-dokumenten.test.js` — echte Türen: Sperre liest das Ziel, Rückfall, Fuhrpark-Pflege schreibt ins Ziel, Übernahme einer Einreichung, Bildschirm (8)
