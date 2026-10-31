// ============================================================
//  K1-UMZUG-U5 (31.10.2026, Koordinator #43 6541726201, Deploy « KV-PLAN
//  Étape 6 ») — DOMÄNE tankbelegzuordnung (state:tankbelegzuordnung →
//  kraftstoff_kv_eintraege, eine Zeile je Beleg) : SCHREIB-TÜR JE ZEILE.
//  Schreiber : kraftstoff/repository.js (Leitstand-Zuordnung) und
//  ln/managementRepository.js (LN-Management) — beide über sSet.
//  (a)–(g) wie fuelreq (zwei Geräte, dieselbe Zeile, zwei Domänen, Schalter
//  AUS zeichengleich, Parität, Rechte, Abnahme ①). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { FK, TK, WK, aufbauen, abbauen, objektDomaeneBank } from "./_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const W0 = () => ({ "be-1": { baustelle: "b-1", am: "2026-10-30" }, "be-2": { baustelle: "b-2", am: "2026-10-30", ziele: [{ baustelle: "b-2", anteil: 1 }] } });
const F0 = () => ({ anfragen: [{ id: "an-1", maId: "u5-ma", status: "eingereicht" }], belege: [{ id: "be-1" }, { id: "be-2" }], konten: {} });

beforeAll(async () => { await aufbauen({ [TK]: W0(), [FK]: F0(), [WK]: {} }); }, 300000);
afterAll(abbauen);

describe("K1-UMZUG-U5 · tankbelegzuordnung · Schreib-Tür je Zeile", { timeout: 180000 }, () => {
  objektDomaeneBank({
    it, expect, D: "tankbelegzuordnung", KEY: TK, W0,
    neuId: "be-3", neuWert: { baustelle: "b-3", am: "2026-10-31" },
    aendern: (x, wer) => ({ ...x, baustelle: "b-" + wer, geaendertVon: wer }),
    zeilenSql: "select eintrag_id id, daten from public.kraftstoff_kv_eintraege where quelle = $1 order by 1",
    nachbarKey: FK, nachbarNeu: (w) => ({ ...w, anfragen: [...w.anfragen, { id: "an-2", maId: "u5-ma", status: "eingereicht" }] }),
    migMuster: /umzug_u5_tankbelegzuordnung/, grepMuster: /state:tankbelegzuordnung|TANKBELEG_ZUORDNUNG_KEY|TB_ZUORDNUNG_KEY/,
  });
});
