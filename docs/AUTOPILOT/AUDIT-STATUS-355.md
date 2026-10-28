# AUDIT-STATUS-355 — Audit 26.10. gegen Prod 3.5.4 (`8b5fefa15`)

EXT-29 · nur gelesen (git log, grep, Code-Stellen), nichts gebaut, keine Suite gelaufen, nichts gegen Staging/Prod.
Quelle: `c4baaf673:docs/AUTOPILOT/AUDIT-CHATGPT-2026-10-26/BEFUNDE-39.txt`.

**Hinweis zur Quelle:** Die Datei enthält **36** Befunde (36 × „Preuve“), nicht 39: A01–A04, P01–P21, S01–S04, M01–M04, D01–D03 = 36.
Titel und Prio fehlen in der Textfassung (nur A01 = P0 ist erhalten); die IDs sind der Reihenfolge nach zugeordnet und durch die W2-Commits bestätigt (z. B. „W2 P03 refresh“, „W2 P14 cloche“, „M03 db-test“, „D03 Views“).
**Prio ist daher geschätzt** (P0 = Sicherheit/Integrität oder großer Perf-Gewinn, P1 = spürbar, P2 = klein/Methode). Gewinn ebenfalls geschätzt, nicht gemessen.

## Bilanz

erledigt **23** · teilweise **13** · offen **0** (auf Codeebene; „teilweise“ = Kern umgesetzt, Rest laut Korrekturkonzept fehlt).

Für die Lose: **EXT-33 (Sicherheit/Quellen/Migration/DB)** ist bis auf S02/S03 erledigt → kleiner Rest. **EXT-27 (Boot/Bundle)** hat die größten offenen Gewinne (P18, P20, P17).

## Tabelle (Prio → Gewinn)

| ID | Prio (gesch.) | Kurz | Status | Beleg / fehlt | Gewinn (gesch.) | Los |
|---|---|---|---|---|---|---|
| A01 | P0 | Interne SQL-Helper mit EXECUTE authenticated | erledigt | Migration `20261026100000_a01_interne_funktionen_ohne_authenticated.sql` (Merge `f0e2903a6`), Nachträge `f85d4f9d9`, `7f871a032` (db-test 783/783) | — (Sicherheit) | EXT-33 |
| D03 | P0 | Views mit Owner-Rechten (urlaub_stand liest fremde Zeilen) | erledigt | `411670f7e`, Migration `20261026200000_d03_views_rechte.sql` (security_invoker) | — | EXT-33 |
| A02 | P0 | konfig/backfill prüfen `aktiv` nicht | erledigt | `d26c57a48`; `supabase/functions/konfig/index.ts:39-44` liest `aktiv` | — | EXT-33 |
| A03 | P0 | Mehrrollen-Vertrag uneinheitlich (authorize nur user_role) | erledigt | `1836712c3`, Migration `20261026200600_a03_rollen_vereinigt.sql`, `645bf456e` (Fichen-Garde UNION) | — | EXT-33 |
| A04 | P0 | QueryClient-Cache nicht nach Identität getrennt | erledigt | W2-datenschicht: `src/data/queryClient.js:37-50` `cacheIdentitaet` (cancelQueries + clear bei Kontowechsel), `AuthGate.jsx:377,387,425`. Rest: Welt-/Backend-Wechsel nicht eigens belegt | — | EXT-33 |
| P18 | P0 | CSS-String 1,45 MB (578 KB Kommentare) im Eingangs-Bundle | **teilweise** | `b23396254`: nur Palette nach `src/styles/tokens.js`. **Fehlt:** `src/styles.js` ist weiter 1 474 093 B mit ~1 859 Kommentarblöcken, nicht minifiziert, nicht je Domäne geladen | ~250 KB gzip / ~1,4 MB Parse; ~100–300 ms Erstanzeige auf Handy | EXT-27 |
| P20 | P0 | App-Graph schwer; registerNachfuehrung sofort im Bootstrap | **teilweise** | App lazy, Screens lazy (vorher schon). **Fehlt:** `src/main.jsx:164` importiert `registerNachfuehrung` weiterhin sofort beim Start; Produzenten nicht an Nutzungsorte verlegt | Chunk + Quellen-Kette aus dem Boot-Pfad; ~50–200 ms, 1–2 Requests | EXT-27 |
| P17 | P0 | Boot wartet auf Kette von Barrieren (25 States, Fenster −240/+420 d, Archive) | **teilweise** | `f4ece9234` (Vorab-Lesungen parallel), `ee7761049`/`fc84600a2`/`e64f79af9` (R3.4 Boot), `c326abc31` „gemessen, nicht umgebaut“. **Fehlt:** Kern je Profil/Schirm, Archive auf Abruf | größter Hebel für 1. Schirm; ~0,3–1 s je Profil (nicht gemessen) | EXT-27 |
| P03 | P1 | refresh/120-s-Netz liest Wochen seriell, ohne Lauf-Sperre | erledigt | `src/lib/refreshLauf.js` (einzelLauf, leseBuendel, wochenGleich), App.jsx:114; `5cbcf29a6` | war ~100 Requests / 120 s (MESSUNG) | EXT-31 |
| P01 | P1 | planFolger liest je Auftrag den ganzen Katalog (P×B) | erledigt | R3.4/R3.5: `af9fd08f6` (Gerät überspringt bei unverändertem Plan+Katalog), `bd0aa6167` (nur plan.write), `698f84af8`/`1fd2766b0` (geteilte Lesung, Köpfe), `nachfuehrenUnveraendert` auf einem Schnappschuss (`ablage.js:2067`) | ~6 MB logisch je Pass entfällt | EXT-30 |
| P05 | P1 | Dispo-Badge liest/parst alle Dokumente, setItem auch bei gleicher Version | erledigt | `93c58d5fe` + Bank `src/lib/__tests__/w2-dokumente-p05-p09.test.js` (Zähler per Empreinte, Spiegel nicht identisch neu geschrieben); `c32b044f5` LN-Zähler auf Dokumentköpfen | ~6 MB setItem/parse je Lesung | EXT-30 |
| P13 | P1 | useQuellenSynchron lädt 16 Quellen je Änderung | erledigt | W2-SAMMLER `540415b60`: `src/modules/datencenter/quellenTeil.js`, Bänke `w2-p02-p13-…`, `w2-p13-eine-quelle-liest-sich-allein` | 15 von 16 Quellen-Lesungen je Signal | EXT-30 |
| P02 | P1 | Nachführung Tankbelege sammelt 16 Quellen | erledigt | gleicher Commit; `registerNachfuehrung.js` übergibt `quellen: d.lesen` (nur Domänen-Quellen) | wie P13 | EXT-31 |
| P04 | P1 | Unbekannte Echtzeit-Schlüssel → globale Invalidierung | **teilweise** | W2-datenschicht: `src/lib/echtzeitKarte.js`, `scripts/echtzeit-karte.mjs`, `23be8f019`; Diagnose `unbekannteSchluessel()`. **Fehlt:** unbekannter Schlüssel löst weiter `alle: true` aus (gedrosselt, `echtzeitAbgleich.js:230`), keine Revision je Entität | Rafales von Voll-Invalidierungen; je Signal n Queries | EXT-31 |
| P14 | P1 | Notifications lesen ganze Sammlung in 1000er-Seiten | **teilweise** | `fdd819f51` Glocke inkrementell (`glockeZeilen`, `updated_at`), Migration `20261026210500_w2_p14_notifications_updated_at.sql`. **Fehlt:** Listenansicht sammelt weiter alle Seiten (`notifications/repository.js:1118,1187`) | ~1 800 Zeilen nur beim Öffnen der Liste | EXT-32 |
| P10 | P1 | Chat-Posteingang: Abteilungen × MA seriell (870 Paare) | **teilweise** | `4480a9f33` chatindex serverseitig (Öffnen schreibt nicht), W2-SAMMLER Bank `…p11-posteingang-und-badge-lesen-weniger`. **Fehlt:** paginierte Inbox-RPC; Kandidaten weiter über `state:chatindex` + sGet | bis ~100 Requests beim Öffnen (Dir.) | EXT-32 |
| P11 | P1 | Unread-Badge liest Fäden je Konversation | **teilweise** | gleiche Bank, `chat/hooks.js` geändert. **Fehlt:** Zähler-Projektion/Cursor je Leser serverseitig | je Konversation 1–3 Requests | EXT-32 |
| P15 | P1 | Journal: eventlog lesen+umschreiben je Log | **teilweise** | `facbf3e46` append-only (`verlauf_anhaengen/verlauf_seite`), Migration `20261026200700_p15_verlauf_append_only.sql`, Schalter kv→dual→tables. **Fehlt:** Nachweis, dass Prod auf `tables` steht (Schalter `verlaufModus()`, nicht geprüft) | je Log 2 Lese- + 2 Schreib-Requests | EXT-32 |
| P09 | P1 | saveFile: Binär zurücklesen, fileindex lesen/schreiben, Data-URL im KV | **teilweise** | `93c58d5fe` (Ablage bestätigt ohne Binär-Relektüre, Index gebündelt); `df524471c` Storage-Bucket `kv-dateien` **standardmäßig AUS**. **Fehlt:** Objekt-Storage aktiv, Migration der 22 file:-Schlüssel (8,9 MB) | 1 Binär-Roundtrip je Upload | EXT-32 |
| P06 | P2 | Outbox als globales JSON in localStorage | **teilweise** | Bank P05–P09: „eine Schreibung der Datei je Eingabe“. **Fehlt:** IndexedDB-Outbox je Intention | CPU/Quota bei großen Werten | EXT-31 |
| P07 | P2 | sSeriell: 10 Versuche wiederholen Uid/Dateiablage | erledigt | Bank P05–P09 „Kollision des Katalogs legt den Scan nicht neu ab“. Rest (Server-Quittung) optional | Doppelablagen | EXT-31 |
| P08 | P2 | dateiNamenFuer liest ganze Blobs für den Namen | **teilweise** | Bank P05–P09 „Namen in gebündelten Lesungen“ (`dokumentation/repository.js`, `files.js`). **Fehlt (nicht belegt):** Metadaten-Katalog ohne Blob | n Blob-Lesungen → 1 Bündel | EXT-32 |
| P12 | P2 | Statistik liest Verwaltung/Fuhrpark/Material doppelt | erledigt | `5f7516042` (kanonische Queries) | Doppel-Lesungen je Invalidierung | EXT-30 |
| P16 | P2 | Verlauf-Aufrufer ohne Zeitraum lesen Familie/Archiv ganz | erledigt | `a5d11f685`, `f89fd11ff` (Marke, Erfahrung gezielt; Seiten nach max_rows; Lücke sichtbar) | bis 32 MB logisch bei Altaufrufern | EXT-30 |
| P19 | P2 | i18n: Fremdsprach-Dictionary 5,6 MB | erledigt | Merge `15552a9bc` WP4 „App nur noch Deutsch“ (`bbff0284e` i18n.js reduziert) | ~1,7 MB Brotli für Nicht-DE-Pfade | EXT-27 |
| P21 | P2 | PlanEdit/Suche rechnen bei jeder Eingabe alles | erledigt | `f4ece9234` (Gesamtrechnungen + Suchindex je Datenversion) | CPU ms je Tastendruck | EXT-27 |
| S02 | P1 | Lesen löst Schreiben aus (readWeek → plan_woche_schreiben, Fichen-Abgleich) | **teilweise** | `23e20cbad` Lese-Abgleich benannt, gezählt, je Domäne abschaltbar; `3140f73c3` „Öffnen schreibt nie“. **Fehlt:** Trennung Anzeige-Lesung / explizite Reconciliation vollständig | Schreib-Requests bei Öffnen | EXT-33 |
| S03 | P1 | Timeouts ohne AbortSignal; RPC Planung unbegrenzt | **teilweise** | W2 S03: `storage.js:2401-2410` und `planung.js:1215-1224` brechen Fetch per AbortSignal ab. **Fehlt:** Schreib-Intention mit Quittung/Prüfung nach Timeout | hängende Lesungen (bis 30 s) | EXT-33 |
| S01 | P2 | Backend-Flags je Domäne/Operation uneinheitlich | erledigt | `23e20cbad`, `02e2fad98` Quellenregister je Domäne und Operation (KV_SPIEGEL) | — | EXT-33 |
| S04 | P2 | Mitarbeiter KV 87 vs. Tabelle 97 aktiv | erledigt | `ca84e4c5d`, `62a927360`, Migration `20261026231000_s04_…`, Datenkorrektur `8732ddcbd`/`9f86df201` (Inhaber 27.10.) | — | EXT-33 |
| M01 | P2 | Migrationsreihenfolge nicht chronologisch reproduzierbar | erledigt | `842f2579e` offizielle Bootstrap-Prozedur + Rekonstruktionstest; `20261026200100_m01_profiles_wie_die_plattform.sql` | — | EXT-33 |
| M02 | P2 | 62 Funktions-/349 Tabellen-Grants mehr als Quellen | erledigt | `842f2579e` Rechte-Manifest, `20261026200500_m02_event_log_partition_anlegen_zu.sql` | — | EXT-33 |
| M03 | P2 | db-test: 4 rote Kraftstoff-Assertions (5 %-Toleranz) | erledigt | `e0048aab1` | — | EXT-33 |
| M04 | P2 | Baseline-Fixture ≠ Prod (profiles RLS, PG 18 vs 17) | erledigt | `842f2579e`, `20261026200100_m01_profiles_wie_die_plattform.sql` | — | EXT-33 |
| D01 | P2 | 297 FK ohne Index, Mehrfach-Policies | erledigt (belegte Fälle) | `9fa695d49`, Migrationen `20261026200300_d01_app_state_praefix_ueber_index.sql`, `20261026200400_d01_advisor_belegte_befunde.sql`; Audit selbst: nur belegte Kandidaten | — | EXT-33 |
| D02 | P2 | n_live_tup vs COUNT | erledigt (kein Handlungsbedarf) | Audit zieht Aussage selbst zurück („avertissement de méthode“) | — | EXT-33 |

## Empfehlung an den Koordinator (aus der Tabelle, nicht gemessen)

- **EXT-33:** nur S02, S03 offen (Teilreste) → klein; A01–A04, M01–M04, D01–D03, S01, S04 erledigt.
- **EXT-30:** P01, P05, P12, P13, P16 erledigt → Los kann entfallen bzw. archiviert werden.
- **EXT-31:** P02, P03, P07 erledigt; Rest P04 (unbekannte Schlüssel), P06 (IndexedDB-Outbox).
- **EXT-32:** P08–P11, P14, P15 alle teilweise → größtes Restlos bei Requests.
- **EXT-27:** P18, P20, P17 teilweise → größter Rest beim ersten Schirm; P19, P21 erledigt.
