// PROFILS 1111 · off-f — la coquille feinte qui exécute le fichier LIVRÉ public/sw.js
// (même montage que src/modules/pwa/__tests__/o01-assets-cache-zuerst-seite-mit-frist.test.js).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

export const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
export const HERKUNFT = "https://josan-cockpit.de";
export const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
export const CACHE = "josan-cockpit-v2";

export function antwort({ status = 200, typ = "text/html", koerper = "" } = {}) {
  const r = { status, ok: status >= 200 && status < 300, koerper, redirected: false,
    headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? typ : null) } };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}

export function coquille(netz, quelle = SW) {
  const lager = new Map();
  const aufrufe = [];
  const oeffne = (n) => {
    if (!lager.has(n)) lager.set(n, new Map());
    const m = lager.get(n);
    return {
      keys: async () => [...m.keys()].map((u) => ({ url: u })),
      delete: async (r) => m.delete(typeof r === "string" ? abs(r) : r.url),
      put: async (req, res) => { m.set(typeof req === "string" ? abs(req) : req.url, res); },
      match: async (req) => m.get(typeof req === "string" ? abs(req) : req.url),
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
    registration: { active: null }, skipWaiting: async () => {}, clients: { claim: async () => {}, matchAll: async () => [] } };
  new Function("self", "caches", "fetch", quelle)(selbst, cachesFeint, fetchFeint);
  const warte = [];
  const holen = (anfrage) => {
    let p;
    hoerer.get("fetch")({ request: anfrage, waitUntil: (x) => warte.push(x), respondWith: (x) => { p = x; } });
    return p;
  };
  const installieren = async () => { let p; hoerer.get("install")({ waitUntil: (x) => { p = x; } }); await p; };
  const ruhe = async () => { await Promise.all(warte.map((x) => Promise.resolve(x).catch(() => {}))); await new Promise((r) => setTimeout(r, 0)); };
  return { holen, installieren, ruhe, aufrufe, warte,
    setze: (u, r) => { if (!lager.has(CACHE)) lager.set(CACHE, new Map()); lager.get(CACHE).set(abs(u), r); },
    lies: (u) => (lager.get(CACHE) || new Map()).get(abs(u)),
    hat: (u) => (lager.get(CACHE) || new Map()).has(abs(u)) };
}
export const anfrage = (u, extra = {}) => ({ url: abs(u), method: "GET", mode: "navigate", headers: { get: () => null }, ...extra });
