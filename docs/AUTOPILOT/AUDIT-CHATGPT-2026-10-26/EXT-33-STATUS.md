# EXT-33 — Audit 26.10 · Sicherheit / Quellen / Migration / DB · Status auf 8b5fefa15

Quelle: `ext/audit-abgleich` @ `c4baaf673`, `BEFUNDE-39.txt`. Die Datei trägt nur
die Kennung „A01“ ausdrücklich; die übrigen Kennungen sind nach der Reihenfolge
der Blöcke zugeordnet (A = die ersten vier Blöcke, S/M/D = die letzten elf). Wo
der Code Welle-2-Kennungen trägt (A01, A02, A03, D01, D03, M01, M02, M04), stimmen
sie mit dieser Zuordnung überein.

Lokal gemessen (PGlite, ohne Staging/Produktion):
- `npm run test:db`: **791 Zusicherungen, 791 grün, EXIT=0**
- `node scripts/db-manifest.mjs vergleich` (ohne `--live`): **0 Abweichungen, EXIT=0** (1554 akzeptiert)

| Befund | Kern | Status auf 8b5fefa15 | Beleg | in 3.5.5 machbar |
|---|---|---|---|---|
| A01 | interne SQL-Helfer für `authenticated` ausführbar | **erledigt** (Kern) | Migration 20261026100000 · Bank „A01 — helpers internes fermés“ (9 negative, 7 positive Zusicherungen, 0 Trigger-Funktionen offen) | Rest: siehe A01-Inventar, **kein REVOKE vorgeschlagen** |
| A02 | konfig/backfill prüfen `aktiv` nicht | **erledigt im Code** (Deploy außerhalb dieses Loses) | `supabase/functions/konfig/index.ts:37-44`, `backfill/index.ts:98-105` | Rest (Auth-Token bei Deaktivierung widerrufen) = Autorisierungsänderung → nicht in 3.5.5 |
| A03 | Mehrrollen-Vertrag uneinheitlich | **erledigt** | Migration 20261026200600 · Bank „A03 — rôles additionnés“ | — |
| A04 | QueryClient-Cache nicht nach Identität getrennt | **erledigt**; Rest „Backend-Wechsel“ **gebaut** (28.10) | `cacheIdentitaet` (W2) + `cacheQuelle` in `src/data/queryClient.js`, gerufen bei jeder neuen `read_from`-Karte (`src/data/backendFlag.js` `konfigSetzen`) · Bank `src/__tests__/ext33-a04-backend-wechsel.test.js` (ohne Fix 2 rot, mit Fix 5/5) | — (`a2f5b3775`) |
| S01 | Quellenmatrix KV ↔ Tabellen je Operation | **erledigt** (nach EXT-29, #38) | `23e20cbad`, `02e2fad98` (Register `src/data/quellenRegister.js`) | — |
| S02 | Lesen löst Schreiben aus (Stammdaten, Lohn) | **gebaut** (28.10) | `quellenRegister.js` `abgleichBeimLesen.aktiv:false, explizit` für verwaltung/lohn; `lohnsaetze.js` `stammdatenAbgleichen()`; Knopf in Diagnose › Lesequelle · Bank `src/lib/__tests__/ext33-s02-lesen-schreibt-nie.test.js` (ohne Fix 4/4 rot, mit Fix 4/4) | — (`01715c608`) |
| S03 | Schreib-Intention mit Quittung | **gebaut, Schalter `v2:schreib_quittung` AUS** (28.10) | Migration 20261030400100 (`schreib_quittungen`, `trg_97_schreib_quittung`, `schreib_quittung()`), Client `storage.js`/`supabase.js`/`schreibIntent.js` · Bänke: db-test „EXT-33 S03“ (ohne 803/815, mit 815/815), `src/lib/__tests__/ext33-s03-schreib-quittung.test.js` (ohne ①② rot, mit 4/4) · konfliktfrei mit P06 `a98481f48`, gemeinsam grün | Retest auf Staging mit Schalter an (CORS des Headers prüfen) (`705497cad`, `bd607a933`) |
| S04 | 14 aktive Tabellenzeilen ohne KV-Fiche | **erledigt** (nach EXT-29, #38) | `ca84e4c5d`, `62a927360`, `8732ddcbd` (Datenkorrektur Inhaber 27.10.) | — |
| M01 | Migrationsreihenfolge / Rekonstruktion | **erledigt** | `scripts/lib/migrations-bootstrap.mjs`, `docs/DB-BOOTSTRAP.md` | — |
| M02 | Manifest der effektiven Rechte | **erledigt** | `scripts/db-manifest.mjs`, vergleich 0 Abweichungen | — |
| M03 | 4 rote Kraftstoff-Zusicherungen (5 % Toleranz) | **erledigt** | `scripts/db-test.mjs:1310` (9.41), Suite 791/791 | — |
| M04 | Fixture ≠ Produktions-Grundlage | **angeglichen** (30.10, `fix/m04-fixture-angleich`) an die Staging-Messung 6523842960 | Dekor `SUPABASE_STANDARDRECHTE` + Rolle `supabase_auth_admin` → `profiles` 3/3 Policies; Ausnahme `policy:profiles.auth_admin_liest_profile` gestrichen (2115 → 2114, Vergleich 0) · Bank `src/__tests__/ext33/m04-fixture-wie-staging.test.js` (ohne Fix 1 rot, mit Fix 4/4) | Rest benannt: NOT NULL/CHECK `profiles.email/role` (66 Bankdateien mit `role='dispo'`), PG 18 ↔ 17.6, Extensions der Plattform |
| D01 | Advisors (FK-Indizes, Policies) | **teilweise**; Messung vorbereitet | dasselbe Skript: 297 FK ohne Index (wie Audit), EXPLAIN ohne ANALYZE der FK-Prüfsuche, mehrfach permissive Policies | Index nur bei gemessenem Gewinn (`bf2ebb0bc`) |
| D02 | n_live_tup vs. reltuples | **keine Maßnahme** | vom Audit selbst zurückgezogen | — |
| D03 | Views ohne Filter (urlaub_stand) | **erledigt** | Migration 20261026200000 · Bank „D03 — vues“ (AVANT rot / APRÈS grün) | — |
| E01 | Backfill: halber Stand nach Abbruch | **gebaut** (28.10) | Migration 20261030400000 `backfill_woche_ersetzen` (eine Woche = eine Transaktion, nur service_role), `supabase/functions/backfill/index.ts` (nur Code, kein Deploy) · Bank db-test „EXT-33 E01“ (ohne 794/801, mit 801/801) | — (`587cbf34d`) |

## A01-Inventar (Rest)

Im lokalen Manifest sind 36 SECURITY-DEFINER-Funktionen für `authenticated`
ausführbar, ohne Treffer in der ersten (zu engen) Client-Suche und ohne direkte
Policy in `public`. Nachprüfung:

- **8 sind durch `authorize(...)` geschützte RPCs**, also keine A01-Helfer:
  `dsgvo_export`, `ln_erfassen`, `ln_neu_zuordnen`, `ln_zeitraum_vorschlag`,
  `ln_zeitraum_zuordnen`, `tankbeleg_baustelle_zuordnen`,
  `whatsapp_rueckmeldung_erfassen`, `whatsapp_rueckmeldung_validieren`.
  Drei davon ruft `src/modules/ln/` auf (dynamischer Name, Wortsuche).
- **27 sind Prädikate/Urteile der RLS-Kette** (`app_state_*`, `ist_kollege`,
  `kv_dateien_schreibbar`, `realtime_thema_lesbar`, `verlauf_lesbare_domaenen`,
  `dokument_*`, `divergenz_*`, `tankbeleg_doppel_sha`, `archiv_marken_kandidaten`,
  `kv_spiegel_an`): Sie werden aus Policies, auch auf `storage`/`realtime`, oder aus
  anderen Funktionen aufgerufen. Ein REVOKE kann RLS-Auswertungen unter
  `authenticated` brechen, ohne nachgewiesenen Gewinn.
- `papierkorb_leeren` gehört EXT-21: nicht angefasst.

Schluss: **kein REVOKE in 3.5.5.** Die Rechte bleiben, wie sie sind.
