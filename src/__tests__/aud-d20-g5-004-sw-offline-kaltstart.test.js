// ============================================================
//  04.11.2026 · AUD-D20-G5-004 (Business-Audit, lot d20-ma) — DER
//  OFFLINE-KALTSTART LIEFERTE KEINE SEITE (net::ERR_FAILED, weißer Schirm).
//
//  Befund (m11, Service Worker aktiv, Cache josan-cockpit-v2) : Kontext offline,
//  neue Seite auf « / » → net::ERR_FAILED, body leer.
//  URSACHE. Cloudflare beantwortet « /index.html » mit 307 → « / »
//  (assets.html_handling = auto-trailing-slash, Standard ; staging geprüft :
//  `curl -sI …/index.html` → 307 location: /). `kernVorladen` holte
//  « /index.html » per fetch (folgt der Umleitung) und legte die Antwort mit
//  `redirected = true` ab ; `ausCache` liefert Seiten aus GENAU dieser Kopie
//  (public/sw.js:345-358). Ein Navigations-Request hat redirect-Modus
//  « manual » : der Browser verwirft eine umgeleitete Antwort aus dem Worker
//  als Netzfehler — ERR_FAILED, also genau der weiße Schirm.
//  Banc auf dem VRAI public/sw.js (wie r355-sw-netzfrist).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SW_QUELLE = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
const HERKUNFT = "https://josan-app-staging.josan-cockpit.workers.dev";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = "josan-cockpit-v2";

/** Eine Antwort wie fetch sie gibt ; `redirected` = nach einer Umleitung. */
function antwort(koerper, { typ = "text/html", redirected = false, status = 200 } = {}) {
  const r = { status, ok: status >= 200 && status < 300, statusText: "OK", redirected, koerper,
    headers: new Headers({ "content-type": typ }),
    blob: async () => new Blob([koerper], { type: typ }), text: async () => koerper };
  r.clone = () => antwort(koerper, { typ, redirected, status });
  return r;
}

function schale(netz) {
  const lager = new Map();
  const schluessel = (req) => (typeof req === "string" ? abs(req) : req.url);
  const cache = { put: async (req, res) => { lager.set(schluessel(req), res); }, keys: async () => [...lager.keys()].map((url) => ({ url })),
    delete: async (req) => lager.delete(schluessel(req)), match: async (req) => lager.get(schluessel(req)) };
  const cachesFeint = { open: async () => cache, keys: async () => [CACHE], delete: async () => true, match: async (req) => cache.match(req) };
  let online = true;
  const fetchFeint = async (req) => { if (!online) throw new TypeError("Failed to fetch"); return netz(typeof req === "string" ? abs(req) : req.url); };
  const hoerer = new Map();
  const selbst = { location: { origin: HERKUNFT }, addEventListener: (n, f) => hoerer.set(n, f), skipWaiting: async () => {},
    clients: { claim: async () => {}, matchAll: async () => [] }, registration: { active: null, showNotification: async () => {} } };
  new Function("self", "caches", "fetch", "Response", SW_QUELLE)(selbst, cachesFeint, fetchFeint, Response);
  async function installieren() { let p; hoerer.get("install")({ waitUntil: (x) => { p = x; } }); await p; let q; hoerer.get("activate")({ waitUntil: (x) => { q = x; } }); await q; }
  async function navigieren(u) {
    let p = null; const warten = [];
    hoerer.get("fetch")({ request: { url: abs(u), method: "GET", mode: "navigate", headers: { get: () => null } }, waitUntil: (x) => warten.push(x), respondWith: (x) => { p = x; } });
    return p;
  }
  return { installieren, navigieren, lager, offline: () => { online = false; } };
}

/** Was der Browser mit der Antwort des Workers auf eine NAVIGATION macht (Fetch-Spez. « redirect mode manual »). */
async function browserZeigt(res) {
  if (!res) return { fehler: "net::ERR_FAILED (keine Antwort)" };
  if (res.redirected) return { fehler: "net::ERR_FAILED (umgeleitete Antwort für eine Navigation)" };
  return { html: await res.text() };
}

const SEITE = "<!doctype html><div id=\"root\"></div><script type=\"module\" src=\"/assets/index-X.js\"></script>";
const netz = (url) => {
  const p = new URL(url).pathname;
  if (p === "/index.html") return antwort(SEITE, { redirected: true });   // Cloudflare : 307 → « / », fetch folgt
  if (p === "/") return antwort(SEITE);
  if (/\.(png|svg|webmanifest)$/.test(p)) return antwort("x", { typ: "image/png" });
  return antwort("", { status: 404, typ: "text/plain" });
};

describe("AUD-D20-G5-004 · Offline-Kaltstart mit aktivem Service Worker", () => {
  it("nur installiert (Seite nie über den Worker geladen), offline « / » : die Schale kommt", async () => {
    const sw = schale(netz);
    await sw.installieren();
    sw.offline();
    const zeigt = await browserZeigt(await sw.navigieren("/"));
    expect(zeigt.fehler).toBeUndefined();
    expect(zeigt.html).toContain("id=\"root\"");
  });

  it("offline auf einer tiefen Adresse (« /ma/plan ») : dieselbe Schale", async () => {
    const sw = schale(netz);
    await sw.installieren();
    sw.offline();
    const zeigt = await browserZeigt(await sw.navigieren("/ma/plan"));
    expect(zeigt.fehler).toBeUndefined();
    expect(zeigt.html).toContain("id=\"root\"");
  });

  it("ein Cache, den ein früherer Worker schon vergiftet hat (umgeleitete Kopie), heilt beim Lesen", async () => {
    const sw = schale(netz);
    await sw.installieren();
    sw.lager.set(abs("/index.html"), antwort(SEITE, { redirected: true }));
    sw.offline();
    const zeigt = await browserZeigt(await sw.navigieren("/"));
    expect(zeigt.fehler).toBeUndefined();
    expect(zeigt.html).toContain("id=\"root\"");
  });
});
