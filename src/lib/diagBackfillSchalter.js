// ============================================================
//  30.10.2026 · K3-DIAG-BACKFILL — DER SCHALTER `diag_backfill_tables`
//  (Prod AUS, Staging AN). AN : der Diagnose-Knopf „Tables aus KV befüllen“
//  spielt unter read_from.planung ≠ "kv" die Phasen 2–6 (Phase 1 nie).
//  AUS : er ruft dort gar nichts auf und sagt es. Build-Wert
//  VITE_DIAG_BACKFILL_TABLES (`an` / `aus`) vor allem ; sonst AN genau auf
//  einem Staging-Host. Bank : src/__tests__/k3-diag-backfill-tables.test.js
// ============================================================
import { umgebungVonHost } from "./umgebung.js";
import { diagBackfillTablesEntscheid } from "../modules/diagnose/backfill.js";

// dieselbe Weltwahl wie supabase.js (UMGEBUNG), ohne dessen Seiteneffekte
const UMGEBUNG = umgebungVonHost(typeof location !== "undefined" ? location.hostname : "", { dev: !!import.meta.env.DEV, lokal: import.meta.env.VITE_UMGEBUNG });
export const DIAG_BACKFILL_TABLES_AN = diagBackfillTablesEntscheid({ env: import.meta.env.VITE_DIAG_BACKFILL_TABLES, umgebung: UMGEBUNG });
