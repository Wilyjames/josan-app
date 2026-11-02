// ============================================================
//  R3.5.5 · K3-WARM · O01 — DIE SEITE WARTET HÖCHSTENS 1,5 s AUF DAS NETZ.
//
//  Entscheid Koordinator (#20 6483262740, Punkt (b)) : NETZ_FRIST_MS 3500 → 1500.
//  Warmstart-Messung (#35 6481696932) : index.html ist network-first ; bei
//  schlechtem Netz wartete der Start bis zu 3,5 s, bevor die Kopie griff.
//  Gegenprobe Deploy-Wechsel : antwortet das Netz innerhalb der Frist, kommt
//  die NEUE index.html (kein alter Stand) ; antwortet es später, wird die
//  Kopie trotzdem auf den neuen Stand gebracht (der nächste Start ist neu).
//  Läuft auf dem VRAI public/sw.js, mit falscher Uhr.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SW_QUELLE = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = "josan-cockpit-v2";

function seite(build) {
  const r = { status: 200, ok: true, koerper: build, headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? "text/html" : null) } };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}

/** public/sw.js in einer Schale ; netz(url) => { nach: ms, res } */
function schale(netz) {
  const lager = new Map();
  const cache = { put: async (req, res) => { lager.set(typeof req === "string" ? abs(req) : req.url, res); }, keys: async () => [...lager.keys()].map((url) => ({ url })), delete: async () => true,
    match: async (req) => lager.get(typeof req === "string" ? abs(req) : req.url) };
  const cachesFeint = { open: async () => cache, keys: async () => [CACHE], delete: async () => true, match: async (req) => cache.match(req) };
  const fetchFeint = (req) => { const { nach, res } = netz(req.url); return new Promise((ok) => setTimeout(() => ok(res), nach)); };
  const hoerer = new Map();
  const selbst = { location: { origin: HERKUNFT }, addEventListener: (n, f) => hoerer.set(n, f), skipWaiting: () => {},
    clients: { claim: async () => {}, matchAll: async () => [] }, registration: { showNotification: async () => {} } };
  new Function("self", "caches", "fetch", SW_QUELLE)(selbst, cachesFeint, fetchFeint);
  const holen = (u) => { let p = null; hoerer.get("fetch")({ request: { url: abs(u), method: "GET", headers: { get: () => null } }, waitUntil: () => {}, respondWith: (x) => { p = x; } });
    let wert; let fertig = false; p.then((r) => { wert = r; fertig = true; }); return { stand: () => (fertig ? wert.koerper : null) }; };
  return { holen, lager, legeAb: (u, res) => lager.set(abs(u), res) };
}

afterEach(() => vi.useRealTimers());

describe("O01 · Netzfrist der Seite (public/sw.js)", () => {
  it("die Frist ist 1500 ms", () => {
    expect(/const NETZ_FRIST_MS = (\d+);/.exec(SW_QUELLE)?.[1]).toBe("1500");
  });

  it("schlechtes Netz : die Kopie kommt nach 1,5 s, nicht erst nach 3,5 s", async () => {
    vi.useFakeTimers();
    const sw = schale(() => ({ nach: 5000, res: seite("B") }));
    sw.legeAb("/", seite("A"));
    const a = sw.holen("/");
    await vi.advanceTimersByTimeAsync(1499);
    expect(a.stand()).toBeNull();
    await vi.advanceTimersByTimeAsync(2);
    expect(a.stand()).toBe("A");
  });

  it("Gegenprobe Deploy-Wechsel : Netz innerhalb der Frist → die NEUE index.html, Kopie neu", async () => {
    vi.useFakeTimers();
    const sw = schale(() => ({ nach: 1200, res: seite("B") }));
    sw.legeAb("/", seite("A"));
    const a = sw.holen("/");
    await vi.advanceTimersByTimeAsync(1300);
    expect(a.stand()).toBe("B");
    expect(sw.lager.get(abs("/")).koerper).toBe("B");
  });

  it("Gegenprobe Deploy-Wechsel : Netz nach der Frist → jetzt die Kopie, aber der nächste Start ist neu", async () => {
    vi.useFakeTimers();
    const sw = schale(() => ({ nach: 2500, res: seite("B") }));
    sw.legeAb("/", seite("A"));
    const a = sw.holen("/");
    await vi.advanceTimersByTimeAsync(1600);
    expect(a.stand()).toBe("A");
    await vi.advanceTimersByTimeAsync(1000);
    expect(sw.lager.get(abs("/")).koerper).toBe("B");
    const b = sw.holen("/");
    await vi.advanceTimersByTimeAsync(2600);
    expect(b.stand()).toBe("B");
  });
});
