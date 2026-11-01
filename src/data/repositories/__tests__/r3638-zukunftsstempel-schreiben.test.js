// ============================================================
//  R3638 · DELTA R70 (01.11.2026) — DIE TÜR DES WOCHENPLANS STEMPELT DIE
//  ECHTE ZEIT, AUCH MIT ABGELAUFENEM TOKEN.
//
//  R70 B1 (#20 6552108654) : die Schreib-Grenze `exp` (serverUhr.js, 6c016d618)
//  datierte bei RICHTIGER Uhr und altem Token (Gerät über Nacht im Hintergrund)
//  eine echte Plan-Änderung um Stunden zurück — die Fassung von davor galt dann
//  nicht mehr als überholt, der MA unterschrieb still. ENTSCHIEDEN (Koordinator,
//  Auflage a) : die Schreib-Grenze ist heraus, die Tür stempelt wie vor dem
//  Zweig. Der Lese-Fix (lnwStand.js#standInDerZukunft) bleibt.
//  Harness wie wortlaut-410-der-plan-datiert-seine-schichten (KV-Magazin mit
//  Versionen). Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { letzterStand } from "../../../lib/lnwStand.js";
import { planStaendeDesKastens } from "../../../lib/dokument/nachfuehrung.js";

const TAG = "2026-KW41";
const KEY = "plan:week:" + TAG;
const TAG_MS = 24 * 3600_000;

function magazin() {
  const tisch = new Map();
  return {
    tisch,
    speicher: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da && (!r || r.version !== erwartung.v)) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}
function stubLocalStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; },
  };
}
const b64url = (o) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (payload) => `${b64url({ alg: "HS256", typ: "JWT" })}.${b64url(payload)}.signatur`;

const leerTag = (s) => [null, null, null, null, null, null, null, null, "", "", "", "", "", s];
const block = (nr, titel) => ({ a: "", rn: "", t: Array(7).fill(titel), d: Array.from({ length: 7 }, (_, d) => leerTag(`szk-${nr}-${d}`)), p: [], m: [] });
const SAAT = { tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: [block("A", "Musterstrecke ZK")] };

let w; let SERVER;
beforeEach(() => {
  w = magazin();
  SERVER = Date.now();
  vi.stubGlobal("window", {});
  const ls = stubLocalStorage();
  ls.setItem("v2:read_from", "kv");
  // die Sitzung, wie supabase-js sie ablegt — seit 12 h abgelaufen (Gerät über Nacht im Hintergrund)
  const alt = Math.floor((SERVER - 13 * 3600_000) / 1000);
  ls.setItem("sb-musterref-auth-token", JSON.stringify({
    access_token: jwt({ iat: alt, exp: alt + 3600, sub: "u-muster" }), refresh_token: "rt", expires_at: alt + 3600,
  }));
  vi.stubGlobal("localStorage", ls);
  vi.resetModules();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });

async function sitzung(name) {
  vi.resetModules();
  window.storage = w.speicher;
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  const V = await import("../../../lib/verlauf.js");
  V.setVerlaufAkteur({ name, rolle: "Einsatzleitung", drole: "einsatzleiter" });
  const P = await import("../planung.js");
  return { repo: P.planungRepository };
}

describe("R3638 DELTA R70 — Uhr richtig, Token abgelaufen", () => {
  it("der Stempel ist die echte Zeit des Schreibens, und die Fassung von vor einer Stunde gilt als überholt", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const wa = await A.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    const vorher = Date.now();
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const st = w.lies(KEY).blocks[0].d[1][16];
    expect(Date.parse(st.am), `gespeichert : ${st.am}`).toBeGreaterThanOrEqual(vorher - 1000);
    expect(Date.parse(st.am)).toBeLessThanOrEqual(Date.now() + 1000);
    // die Fassung, eine Stunde VOR der Änderung abgelegt : überholt (410/448)
    const fassung = { erstelltAm: new Date(vorher - 3600_000).toISOString(), erstelltVon: "P-Manager" };
    const stand = letzterStand({ planStaende: planStaendeDesKastens(r.woche, 0), dokument: fassung, jetzt: Date.now() });
    expect(stand.veraltet).toBe(true);
    expect(stand.am).toBe(st.am);
  });

  it("Gerät mit vorgehender Uhr : die Tür stempelt wie vor dem Zweig (keine Schreib-Grenze) — der Leser macht den Stempel unschädlich", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Uhr vor");
    const wa = await A.repo.readWeek(TAG);
    vi.useFakeTimers({ now: SERVER + 25 * TAG_MS, toFake: ["Date"] });
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    vi.useRealTimers();
    const st = w.lies(KEY).blocks[0].d[1][16];
    expect(Date.parse(st.am)).toBeGreaterThan(SERVER + 24 * TAG_MS);
    const fassung = { erstelltAm: new Date(Date.now()).toISOString() };
    const stand = letzterStand({ planStaende: planStaendeDesKastens(r.woche, 0), dokument: fassung, jetzt: Date.now() });
    expect(stand.veraltet, "Zukunftsstempel = Zeit unbekannt, keine Datums-Sperre").not.toBe(true);
    expect(stand.plan.zukunft).toBeGreaterThan(0);
  });
});
