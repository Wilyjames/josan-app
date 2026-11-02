// O01 (26.10.2026) — le secours du Service Worker n'attend plus l'échec du réseau.
//  · /assets/* (nom haché, immuable) : le cache répond d'abord, sans toucher au réseau.
//  · une page : réseau d'abord, mais passé NETZ_FRIST_MS la copie en cache est servie
//    (le réseau lent continue en arrière-plan et rafraîchit la copie).
//  · les gardes d'avant restent : pas de HTML sous une URL de script, 504 honnête, 206/refus jamais gardés.
// Le fichier LIVRÉ public/sw.js est exécuté dans une coquille feinte (comme les bancs R24).
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
// 29.10.2026 · K4 (Shard 7, r356) : l'échéance est LUE dans le sw.js livré (3500 → 1500, K3-WARM) — les instants restent relatifs à elle.
const FRIST = Number((SW.match(/const NETZ_FRIST_MS\s*=\s*(\d+)/) || [])[1]);
const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = "josan-cockpit-v2";

function antwort({ status = 200, typ = "text/html", koerper = "" } = {}) {
  const r = { status, ok: status >= 200 && status < 300, koerper,
    headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? typ : null) } };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}

function coquille(netz) {
  const lager = new Map();
  const aufrufe = [];
  const oeffne = (n) => {
    if (!lager.has(n)) lager.set(n, new Map());
    const m = lager.get(n);
    return {
      keys: async () => [...m.keys()].map((u) => ({ url: u })),
      delete: async (r) => m.delete(typeof r === "string" ? abs(r) : r.url),
      put: async (req, res) => { m.set(typeof req === "string" ? abs(req) : req.url, res); },
    };
  };
  const cachesFeint = {
    open: async (n) => oeffne(n),
    keys: async () => [...lager.keys()],
    delete: async (n) => lager.delete(n),
    match: async (req) => {
      const u = typeof req === "string" ? abs(req) : req.url;
      for (const m of lager.values()) if (m.has(u)) return m.get(u);
      return undefined;
    },
  };
  const fetchFeint = (req) => { const u = typeof req === "string" ? abs(req) : req.url; aufrufe.push(u); return netz(u); };
  const hoerer = new Map();
  const selbst = { location: { origin: HERKUNFT }, addEventListener: (n, f) => { hoerer.set(n, f); },
    skipWaiting: () => {}, clients: { claim: async () => {}, matchAll: async () => [] } };
  new Function("self", "caches", "fetch", SW)(selbst, cachesFeint, fetchFeint);
  const warte = [];
  const holen = (anfrage) => {
    let p;
    hoerer.get("fetch")({ request: anfrage, waitUntil: (x) => warte.push(x), respondWith: (x) => { p = x; } });
    return p;
  };
  return { holen, aufrufe, warte,
    setze: (u, r) => { if (!lager.has(CACHE)) lager.set(CACHE, new Map()); lager.get(CACHE).set(abs(u), r); },
    hat: (u) => (lager.get(CACHE) || new Map()).has(abs(u)) };
}
const anfrage = (u, extra = {}) => ({ url: abs(u), method: "GET", ...extra });

afterEach(() => { vi.useRealTimers(); });

describe("O01 · /assets/* : cache d'abord", () => {
  it("une copie saine est rendue SANS appel réseau", async () => {
    const sw = coquille(async () => { throw new Error("le réseau ne doit pas être touché"); });
    sw.setze("/assets/index-AbCd1234.js", antwort({ typ: "text/javascript", koerper: "export default 1" }));
    const r = await sw.holen(anfrage("/assets/index-AbCd1234.js"));
    expect(r.koerper).toBe("export default 1");
    expect(sw.aufrufe).toEqual([]);
  });

  it("absente : le réseau répond, la copie est gardée ; le second appel n'ouvre plus le réseau", async () => {
    const sw = coquille(async () => antwort({ typ: "text/javascript", koerper: "x" }));
    await sw.holen(anfrage("/assets/App-ZZZZ9999.js"));
    await Promise.all(sw.warte);
    await new Promise((r) => setTimeout(r, 0));
    expect(sw.hat("/assets/App-ZZZZ9999.js")).toBe(true);
    await sw.holen(anfrage("/assets/App-ZZZZ9999.js"));
    expect(sw.aufrufe).toHaveLength(1);
  });

  it("une copie du MAUVAIS type (HTML sous une URL de script) est contournée", async () => {
    const sw = coquille(async () => antwort({ typ: "text/javascript", koerper: "vrai" }));
    sw.setze("/assets/alt-AAAA1111.js", antwort({ typ: "text/html", koerper: "<html>" }));
    const r = await sw.holen(anfrage("/assets/alt-AAAA1111.js"));
    expect(r.koerper).toBe("vrai");
  });

  it("une requête Range (fragment) ne passe PAS par le cache", async () => {
    const sw = coquille(async () => antwort({ status: 206, typ: "video/mp4", koerper: "frag" }));
    sw.setze("/assets/clip-AAAA1111.mp4", antwort({ typ: "video/mp4", koerper: "ganz" }));
    const r = await sw.holen(anfrage("/assets/clip-AAAA1111.mp4", { headers: { get: (k) => (k === "range" ? "bytes=0-9" : null) } }));
    expect(r.status).toBe(206);
    expect(sw.hat("/assets/clip-AAAA1111.mp4")).toBe(true); // l'ancienne entrée n'est pas écrasée par un 206
  });

  it("hors ligne et sans copie : 504 honnête, jamais du HTML", async () => {
    const sw = coquille(async () => { throw new TypeError("Failed to fetch"); });
    sw.setze("/index.html", antwort({ koerper: "<html>app</html>" }));
    const r = await sw.holen(anfrage("/assets/weg-AAAA1111.js"));
    expect(r.status).toBe(504);
  });
});

describe("O01 · page : réseau d'abord avec échéance", () => {
  it("réseau rapide : la page fraîche, pas la copie", async () => {
    const sw = coquille(async () => antwort({ koerper: "neu" }));
    sw.setze("/index.html", antwort({ koerper: "alt" }));
    const r = await sw.holen(anfrage("/loehne"));
    expect(r.koerper).toBe("neu");
  });

  it("réseau LENT : passé l'échéance, la copie est servie sans attendre l'échec", async () => {
    vi.useFakeTimers();
    let freigeben;
    const sw = coquille(() => new Promise((res) => { freigeben = () => res(antwort({ koerper: "spaet" })); }));
    sw.setze("/index.html", antwort({ koerper: "alt" }));
    const p = sw.holen(anfrage("/"));
    let fertig = null;
    p.then((r) => { fertig = r; });
    expect(FRIST, "échéance lue dans sw.js").toBeGreaterThan(500);
    await vi.advanceTimersByTimeAsync(FRIST - 500);
    expect(fertig, "avant l'échéance on attend encore le réseau").toBeNull();
    await vi.advanceTimersByTimeAsync(600);
    expect(fertig && fertig.koerper, "après l'échéance : la copie").toBe("alt");
    freigeben(); // le réseau finit en arrière-plan et rafraîchit la copie
    await vi.advanceTimersByTimeAsync(10);
    await Promise.all(sw.warte);
  });

  it("réseau lent et AUCUNE copie : on continue d'attendre le réseau", async () => {
    vi.useFakeTimers();
    let freigeben;
    const sw = coquille(() => new Promise((res) => { freigeben = () => res(antwort({ koerper: "spaet" })); }));
    const p = sw.holen(anfrage("/"));
    let fertig = null;
    p.then((r) => { fertig = r; });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fertig).toBeNull();
    freigeben();
    await vi.advanceTimersByTimeAsync(10);
    expect(fertig && fertig.koerper).toBe("spaet");
  });

  it("réseau en panne : la coquille index.html, comme avant ; sans elle, rien d'inventé", async () => {
    const sw = coquille(async () => { throw new TypeError("Failed to fetch"); });
    sw.setze("/index.html", antwort({ koerper: "<html>app</html>" }));
    expect((await sw.holen(anfrage("/planung"))).koerper).toBe("<html>app</html>");
    const leer = coquille(async () => { throw new TypeError("Failed to fetch"); });
    expect(await leer.holen(anfrage("/planung"))).toBeUndefined();
  });

  it("le source garde l'échéance nommée et les deux jumelles de garde", () => {
    expect(SW).toMatch(/const NETZ_FRIST_MS\s*=\s*\d+/);
    expect(SW).toContain("const fehlgeleitet = istSkript && /text\\/html/i.test(typ);");
    expect(SW).toContain('url.pathname.startsWith("/assets/")');
  });
});
