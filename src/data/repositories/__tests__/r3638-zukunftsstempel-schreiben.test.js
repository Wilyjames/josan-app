// ============================================================
//  R3638 · 01.11.2026 — (e) EIN PLAN-SCHREIBEN MIT VORGEHENDER UHR SPEICHERT
//  KEINEN ZUKUNFTSSTEMPEL.
//
//  Staging, LN VT2609-B01 KW43 : « geändert am 26.11.2026 06:02 », ~25 Tage
//  vor der echten Zeit, gesetzt von der Tür des Wochenplans mit der Uhr des
//  Geräts. Die Tür bornt die Uhr jetzt an der einzigen Server-Zeit, die der
//  Client schon hat : `exp` des Sitzungs-Tokens (serverUhr.js).
//  Harness wie wortlaut-410-der-plan-datiert-seine-schichten (KV-Magazin mit
//  Versionen). Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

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
const b64url = (o) => Buffer.from(JSON.stringify(o)).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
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
  // die Sitzung, wie supabase-js sie ablegt : der Server hat das Token gerade ausgestellt
  ls.setItem("sb-musterref-auth-token", JSON.stringify({
    access_token: jwt({ iat: Math.floor(SERVER / 1000), exp: Math.floor(SERVER / 1000) + 3600, sub: "u-muster" }),
    refresh_token: "rt", expires_at: Math.floor(SERVER / 1000) + 3600,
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

describe("R3638 (e) — die Tür des Wochenplans speichert keinen Zukunftsstempel", () => {
  it("Geräteuhr +25 Tage : der gespeicherte Stempel liegt nicht nach der Server-Grenze (Token exp)", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Uhr vor");
    const wa = await A.repo.readWeek(TAG);
    vi.useFakeTimers({ now: SERVER + 25 * TAG_MS, toFake: ["Date"] });
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    vi.useRealTimers();
    const st = w.lies(KEY).blocks[0].d[1][16];
    expect(st && st.von).toBe("Planer Uhr vor");
    expect(Date.parse(st.am), `gespeichert : ${st.am}`).toBeLessThanOrEqual(SERVER + 3600_000);
    expect(Date.parse(st.am)).toBeGreaterThanOrEqual(SERVER - 1000);
  });

  it("richtige Uhr : der Stempel ist die Zeit des Schreibens, wie bisher", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const wa = await A.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    const vorher = Date.now();
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const st = w.lies(KEY).blocks[0].d[1][16];
    expect(Date.parse(st.am)).toBeGreaterThanOrEqual(vorher - 1000);
    expect(Date.parse(st.am)).toBeLessThanOrEqual(Date.now() + 1000);
  });

  it("ohne lesbares Token (Demo, abgemeldet) : nichts wird begrenzt — das Verhalten von vorher", async () => {
    localStorage.removeItem("sb-musterref-auth-token");
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const wa = await A.repo.readWeek(TAG);
    vi.useFakeTimers({ now: SERVER + 25 * TAG_MS, toFake: ["Date"] });
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    vi.useRealTimers();
    expect(Date.parse(w.lies(KEY).blocks[0].d[1][16].am)).toBeGreaterThan(SERVER + 24 * TAG_MS);
  });
});
