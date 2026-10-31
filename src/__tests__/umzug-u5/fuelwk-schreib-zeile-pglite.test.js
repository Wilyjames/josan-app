// ============================================================
//  K1-UMZUG-U5 (31.10.2026, Koordinator #43 6541726201, Deploy « KV-PLAN
//  Étape 6 ») — DOMÄNE fuelwk (state:fuelwk → kraftstoff_wochen, eine Zeile
//  je Woche) : SCHREIB-TÜR JE ZEILE. Schreiber : legacy/App.jsx
//  (spiegelSchreiben nach calcFuelWeek) über sSet.
//  (a)–(g) wie fuelreq (zwei Geräte, dieselbe Zeile, zwei Domänen, Schalter
//  AUS zeichengleich, Parität, Rechte, Abnahme ①). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { FK, TK, WK, aufbauen, abbauen, objektDomaeneBank } from "./_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const wo = (km, n) => ({ km, l: km / 14, eur: km / 8, n, fails: 0, proTag: {}, proTagVollstaendig: true, undatiert: 0, ts: "2026-10-30T10:00:00.000Z" });
const W0 = () => ({ "2026-W43": wo(120, 3), "2026-W44": wo(80, 2) });

beforeAll(async () => { await aufbauen({ [WK]: W0(), [FK]: { anfragen: [], belege: [] }, [TK]: { "be-1": { baustelle: "b-1" } } }); }, 300000);
afterAll(abbauen);

describe("K1-UMZUG-U5 · fuelwk · Schreib-Tür je Zeile", { timeout: 180000 }, () => {
  objektDomaeneBank({
    it, expect, D: "fuelwk", KEY: WK, W0,
    neuId: "2026-W45", neuWert: wo(40, 1),
    aendern: (x, wer) => ({ ...x, km: x.km + 1, n: x.n + 1, ts: "2026-10-31T0" + (wer.length % 10) + ":00:00.000Z", von: wer }),
    zeilenSql: "select woche_tag id, daten from public.kraftstoff_wochen where daten is not null and $1::text is not null order by 1",
    nachbarKey: TK, nachbarNeu: (w) => ({ ...w, "be-2": { baustelle: "b-2" } }),
    migMuster: /umzug_u5_fuelwk/, grepMuster: /state:fuelwk|FUELWK_KEY/,
  });
});
