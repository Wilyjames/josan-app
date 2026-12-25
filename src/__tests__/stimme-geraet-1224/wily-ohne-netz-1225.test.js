// josan:wily_ohne_netz_1225 — la chaîne entière dans un vrai Chromium, politique de sécurité de l'app : AUS, hors réseau, la voix de Wily tombe ; AN, elle parle, et ce sont les mêmes sons.
/* global W */
import { it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { build } from "vite";
import { LISTE } from "../../lib/stimme/lauteLager.js";

const CSP = /Content-Security-Policy: (.*)/.exec(fs.readFileSync("public/_headers", "utf8"))[1].replace("; upgrade-insecure-requests", "");
const MODUL = `export { wilyBauen, ESPEAK_WORKER, WILY_OHNE_NETZ } from ${JSON.stringify(path.resolve("src/modules/assistent/stimmeWily.js"))}; export { schalterLeserSetzen } from ${JSON.stringify(path.resolve("src/lib/schalterKarte.js"))}; export { lauteLagerBauen } from ${JSON.stringify(path.resolve("src/lib/stimme/lauteLager.js"))};`;
let srv, b, basis, js, n = [];
beforeAll(async () => {
  js = [await build({ configFile: false, logLevel: "silent", plugins: [{ name: "m", resolveId: (i) => (i.endsWith("wily-probe") ? "\0m" : null), load: (i) => (i === "\0m" ? MODUL : null) }], build: { write: false, minify: false, lib: { entry: "wily-probe", formats: ["iife"], name: "W" } } })].flat()[0].output[0].code;
  srv = http.createServer((q, a) => {
    const f = path.join("public", q.url); if (q.url.startsWith("/stimme/")) { n.push(q.url); if (fs.existsSync(f)) { a.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".wasm") ? "application/wasm" : "application/octet-stream", "cache-control": "public, max-age=31536000, immutable", "content-security-policy": CSP }); return fs.createReadStream(f).pipe(a); } }
    a.writeHead(200, { "content-type": q.url === "/w.js" ? "text/javascript; charset=utf-8" : "text/html", "content-security-policy": CSP }); a.end(q.url === "/w.js" ? js : "<!doctype html><script src=/w.js></script>");
  }).listen(0); await new Promise((ok) => srv.once("listening", ok)); basis = `http://localhost:${srv.address().port}/`; b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
}, 120000);
afterAll(async () => { await b?.close(); srv?.close(); });

const sprechen = (p, an) => p.evaluate(async (karte) => {
  W.schalterLeserSetzen(() => karte); const s = W.wilyBauen(window); s.da(); while (s.da() === null) await new Promise((ok) => setTimeout(ok, 20));
  if (!s.da()) return "nicht da"; const mb = s.mb();
  return new Promise((ok) => { s.sprich("Guten Tag. Morgen fehlt eine Person.", { onStart: (ms) => { s.stoppen(); s.beenden(); ok({ ms, mb }); }, onFehler: (g) => ok(g) }); });
}, an ? { "josan:wily_ohne_netz_1225": "an" } : {});

it("AUS : sans réseau, Wily se tait ; AN : il parle, sans un seul appel, et rien n'est chargé deux fois", async () => {
  const lauf = async (an) => {
    const c = await b.newContext(), p = await c.newPage(); await p.goto(basis); n = [];
    const f = await p.evaluate(async (karte) => { W.schalterLeserSetzen(() => karte); const s = W.wilyBauen(window), f = []; s.da(); while (s.da() === null) await new Promise((ok) => setTimeout(ok, 20)); const mb = s.mb(); const ok = await s.holen({ onFortschritt: (x) => f.push(x) }); return { ok, mb, letzte: f.at(-1), steigt: f.every((x, i) => !i || x >= f[i - 1]) }; }, an ? { "josan:wily_ohne_netz_1225": "an" } : {});
    const geladen = n.filter((x) => x.includes("espeak")); await c.route("**/stimme/**", (r) => r.abort()); await p.reload(); n = []; const erg = await sprechen(p, an); await c.close(); return { f, geladen, erg, netz: n.length };
  };
  const aus = await lauf(false); expect(aus.f).toEqual({ ok: true, mb: 34, letzte: 1, steigt: true }); expect(aus.geladen).toEqual([]); expect(aus.erg).toBe("wily");
  const an = await lauf(true); expect(an.f).toMatchObject({ ok: true, mb: 53, steigt: true }); expect(an.f.letzte).toBeCloseTo(1, 5); expect(an.geladen.sort()).toEqual([LISTE.motor.datei, LISTE.teile[0].datei].map((x) => LISTE.basis + x).sort());
  expect(an.erg.ms).toBeGreaterThan(0); expect(an.netz).toBe(0);
}, 120000);

it("les mêmes sons que le Worker du réseau, phrase pour phrase", async () => {
  const c = await b.newContext(), p = await c.newPage(); await p.goto(basis);
  const [netz, lager] = await p.evaluate(async () => {
    const L = W.lauteLagerBauen(window); await L.laden(); const texte = ["Deine Schicht beginnt um 6 Uhr 30 in Musterstadt", "Zwölf von vierzehn haben bestätigt", "Übergabe, Größe, Straße", "Willi"];
    const frag = (a) => new Promise((ok, nein) => { a.onmessage = (e) => { a.terminate(); ok(e.data); }; a.onerror = (e) => nein(new Error(e.message)); a.postMessage({ id: 1, texte, stimme: "de" }); });
    return [await frag(new Worker(W.ESPEAK_WORKER, { type: "module" })), await frag(L.arbeiter())];
  });
  expect(netz.laute).toHaveLength(4); expect(lager).toEqual(netz); await c.close();
}, 60000);

//  Reprendre les 18 Mo que le navigateur a déjà : prouvé à part le 25.12. (vrai Chromium, 0 demande de plus). Ici non : la garde des bancs détourne les pages, et le cache du navigateur est alors éteint.
it("« sparsam » sans rien dans le navigateur : les 18 Mo ne sont jamais demandés, et rien ne se casse", async () => {
  const c = await b.newContext(), p = await c.newPage(); await p.goto(basis); n = [];
  expect(await p.evaluate(() => W.lauteLagerBauen(window).laden({ sparsam: true }).then(() => "da", (e) => e.code))).toBe("netz"); expect(n.filter((x) => x.endsWith(".wasm"))).toEqual([]);
  expect(await p.evaluate(async () => { const l = W.lauteLagerBauen(window); await l.laden(); return (await l.stand()).da; })).toBe(true); await c.close();
}, 60000);

it("espeak-ng.js est repris sans changement, sous sa licence", () => {
  const o = path.join("public", LISTE.basis), m = fs.readFileSync(o + LISTE.motor.datei, "utf8"); expect(m.startsWith(fs.readFileSync(o + "espeak-ng.js", "utf8"))).toBe(true); expect(m).toContain("SPDX-License-Identifier: GPL-3.0-or-later");
  expect(m).toContain(fs.readFileSync("scripts/stimme/laute-arbeiter.js", "utf8").replace(/\r\n/g, "\n"));
});
