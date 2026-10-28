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
| A04 | QueryClient-Cache nicht nach Identität getrennt | **erledigt** (Korrektur 19:58Z: zuerst falsch als offen gemeldet, Grep zu eng) | `src/data/queryClient.js:37-50` `cacheIdentitaet` (cancelQueries + clear nur bei Kontowechsel), `src/AuthGate.jsx:377,387,425` | — (FRAGE F1 zurückgezogen) |
| S01 | Quellenmatrix KV ↔ Tabellen je Operation | **erledigt** (nach EXT-29, #38) | `23e20cbad`, `02e2fad98` (Register `src/data/quellenRegister.js`) | — |
| S02 | Lesen löst Schreiben aus (readWeek, stammdatenLesen) | **teilweise** | `23e20cbad` Lese-Abgleich benannt/abschaltbar, `3140f73c3` „Öffnen schreibt nie“; EXT-25 #34 `d13069b99`/`de90d9f75` | FRAGE F2: `quellenRegister.js:177,214` (Stammdaten, Lohn) noch `aktiv:true` |
| S03 | KV-Timeout per Promise.race ohne AbortSignal | **teilweise** | Abbruch per AbortSignal: `src/lib/storage.js:2401-2410`, `src/data/repositories/planung.js:1215-1224`; fehlt: Schreib-Intention mit Quittung | FRAGE F3: nicht sicher bis zum Train, Vorschlag 3.5.6 |
| S04 | 14 aktive Tabellenzeilen ohne KV-Fiche | **erledigt** (nach EXT-29, #38) | `ca84e4c5d`, `62a927360`, `8732ddcbd` (Datenkorrektur Inhaber 27.10.) | — |
| M01 | Migrationsreihenfolge / Rekonstruktion | **erledigt** | `scripts/lib/migrations-bootstrap.mjs`, `docs/DB-BOOTSTRAP.md` | — |
| M02 | Manifest der effektiven Rechte | **erledigt** | `scripts/db-manifest.mjs`, vergleich 0 Abweichungen | — |
| M03 | 4 rote Kraftstoff-Zusicherungen (5 % Toleranz) | **erledigt** | `scripts/db-test.mjs:1310` (9.41), Suite 791/791 | — |
| M04 | Fixture ≠ Produktions-Grundlage | **teilweise** | Supabase-Standardrechte im Bootstrap; Rekonstruktion auf echtem PG17 fehlt | nein (braucht echtes Postgres 17) |
| D01 | Advisors (FK-Indizes, Policies) | **teilweise** | 20261026200300 (app_state-Präfix über Index) | nein: Audit lehnt Index-Massenanlage ohne Messung ab |
| D02 | n_live_tup vs. reltuples | **keine Maßnahme** | vom Audit selbst zurückgezogen | — |
| D03 | Views ohne Filter (urlaub_stand) | **erledigt** | Migration 20261026200000 · Bank „D03 — vues“ (AVANT rot / APRÈS grün) | — |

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
