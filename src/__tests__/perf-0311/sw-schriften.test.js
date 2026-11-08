// ============================================================
//  PERF 03.11.2026 — public/sw.js : les polices (/fonts/*, nom non haché mais
//  `immutable` dans _headers) passent en CACHE D'ABORD avec revalidation en
//  fond. Ce banc prouve : la copie part sans attendre le réseau, le réseau
//  la remplace en fond (avec les gardes d'`ablegen`), sans copie on attend le
//  réseau, et les pages / l'index (hartNeuLaden, copie /index.html) ne
//  changent pas de chemin.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = (SW.match(/const CACHE\s*=\s*"([^"]+)"/) || [])[1] || "josan-cockpit-v2";

function antwort({ status = 200, typ = "text/css", koerper = "" } = {}) {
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
    return { keys: async () => [...m.keys()].map((u) => ({ url: u })),
      delete: async (r) => m.delete(typeof r === "string" ? abs(r) : r.url),
      put: async (req, res) => { m.set(typeof req === "string" ? abs(req) : req.url, res); } };
  };
  const cachesFeint = { open: async (n) => oeffne(n), keys: async () => [...lager.keys()], delete: async (n) => lager.delete(n),
    match: async (req) => { const u = typeof req === "string" ? abs(req) : req.url; for (const m of lager.values()) if (m.has(u)) return m.get(u); return undefined; } };
  const fetchFeint = (req) => { const u = typeof req === "string" ? abs(req) : req.url; aufrufe.push(u); return netz(u); };
  const hoerer = new Map();
  const selbst = { location: { origin: HERKUNFT }, addEventListener: (n, f) => { hoerer.set(n, f); },
    skipWaiting: () => {}, clients: { claim: async () => {}, matchAll: async () => [] } };
  new Function("self", "caches", "fetch", SW)(selbst, cachesFeint, fetchFeint);
  const warte = [];
  const holen = (anfrage) => { let p; hoerer.get("fetch")({ request: anfrage, waitUntil: (x) => warte.push(x), respondWith: (x) => { p = x; } }); return p; };
  const lies = (u) => (lager.get(CACHE) || new Map()).get(abs(u));
  return { holen, aufrufe, warte, lies,
    setze: (u, r) => { if (!lager.has(CACHE)) lager.set(CACHE, new Map()); lager.get(CACHE).set(abs(u), r); } };
}
const anfrage = (u, extra = {}) => ({ url: abs(u), method: "GET", ...extra });
const ruhe = async (sw) => { await Promise.all(sw.warte); await new Promise((r) => setTimeout(r, 0)); };

describe("perf-0311 · sw.js — polices en cache d'abord, revalidées en fond", () => {
  it("la copie part tout de suite, même si le réseau ne répond jamais", async () => {
    let netzRuf = 0;
    const sw = coquille(() => { netzRuf++; return new Promise(() => {}); });
    sw.setze("/fonts/inter.css", antwort({ koerper: "alt" }));
    const r = await sw.holen(anfrage("/fonts/inter.css"));
    expect(r.koerper).toBe("alt");
    expect(netzRuf, "la revalidation part en fond").toBe(1);
  });

  it("le réseau remplace la copie pour le démarrage suivant", async () => {
    const sw = coquille(async () => antwort({ koerper: "neu" }));
    sw.setze("/fonts/inter.css", antwort({ koerper: "alt" }));
    expect((await sw.holen(anfrage("/fonts/inter.css"))).koerper).toBe("alt");
    await ruhe(sw);
    expect(sw.lies("/fonts/inter.css").koerper).toBe("neu");
    expect((await sw.holen(anfrage("/fonts/inter.css"))).koerper).toBe("neu");
  });

  it("un refus du serveur (503) n'écrase pas la copie saine", async () => {
    const sw = coquille(async () => antwort({ status: 503, typ: "text/html", koerper: "panne" }));
    sw.setze("/fonts/inter-latin.woff2", antwort({ typ: "font/woff2", koerper: "police" }));
    expect((await sw.holen(anfrage("/fonts/inter-latin.woff2"))).koerper).toBe("police");
    await ruhe(sw);
    expect(sw.lies("/fonts/inter-latin.woff2").koerper).toBe("police");
  });

  it("sans copie : on attend le réseau, et on garde ; hors ligne : 504 honnête", async () => {
    const sw = coquille(async () => antwort({ typ: "font/woff2", koerper: "frisch" }));
    expect((await sw.holen(anfrage("/fonts/inter-latin-ext.woff2"))).koerper).toBe("frisch");
    await ruhe(sw);
    expect(sw.lies("/fonts/inter-latin-ext.woff2").koerper).toBe("frisch");
    const aus = coquille(async () => { throw new TypeError("Failed to fetch"); });
    expect((await aus.holen(anfrage("/fonts/inter.css"))).status).toBe(504);
  });

  it("une copie HTML sous l'URL de la feuille (.css) est contournée", async () => {
    const sw = coquille(async () => antwort({ koerper: "vraie" }));
    sw.setze("/fonts/inter.css", antwort({ typ: "text/html", koerper: "<html>" }));
    expect((await sw.holen(anfrage("/fonts/inter.css"))).koerper).toBe("vraie");
  });

  it("les pages ne passent pas par ce chemin : réseau d'abord, copie /index.html posée", async () => {
    const sw = coquille(async () => antwort({ typ: "text/html", koerper: "<html>neu</html>" }));
    sw.setze("/index.html", antwort({ typ: "text/html", koerper: "<html>alt</html>" }));
    const r = await sw.holen(anfrage("/ma/plan"));
    expect(r.koerper).toBe("<html>neu</html>");
    await ruhe(sw);
    expect(sw.lies("/index.html").koerper).toBe("<html>neu</html>");
    expect(SW).toMatch(/url\.pathname\.startsWith\("\/fonts\/"\) && !teilAnfrage/);
  });
});
