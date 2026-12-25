// SRV2 24.12.2026 · src/lib/stimme/lauteLager.js, vrai Chromium : importer ne charge rien ; chargé une fois ; hors réseau, les mêmes octets ; un fichier abîmé n'est jamais gardé.
/* global G */
import { it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import { build } from "vite";
import { LISTE } from "../../lib/stimme/lauteLager.js";

let srv, b, basis, js, kaputt = false, n = [];
beforeAll(async () => {
  js = [await build({ configFile: false, logLevel: "silent", build: { write: false, minify: false, lib: { entry: path.resolve("src/lib/stimme/lauteLager.js"), formats: ["iife"], name: "G" } } })].flat()[0].output[0].code;
  srv = http.createServer((q, a) => {
    if (q.url.startsWith("/stimme/")) { n.push(q.url); if (kaputt) return a.end("<!doctype html>"); return fs.createReadStream(path.join("public", q.url)).pipe(a); }
    a.writeHead(200, { "content-type": q.url === "/g.js" ? "text/javascript; charset=utf-8" : "text/html" }); a.end(q.url === "/g.js" ? js : "<!doctype html><script src=/g.js></script>");
  }).listen(0); await new Promise((ok) => srv.once("listening", ok)); basis = `http://localhost:${srv.address().port}/`; b = await chromium.launch();
}, 120000);
afterAll(async () => { await b?.close(); srv?.close(); });

it("la liste dit les fichiers servis ; gardés une fois, contrôlés, rendus hors réseau", async () => {
  for (const s of [LISTE.motor, ...LISTE.teile]) { const x = fs.readFileSync(path.join("public", LISTE.basis, s.datei)); expect(x.length).toBe(s.bytes); expect(x.length).toBeLessThan(25 * 1024 * 1024); expect(createHash("sha256").update(x).digest("hex")).toBe(s.sha); }
  const c = await b.newContext(), p = await c.newPage(); await p.goto(basis); expect(await p.evaluate(() => G.stand())).toMatchObject({ kann: true, da: false }); expect(n).toEqual([]);
  expect(await p.evaluate(() => G.datei("espeak-ng.wasm").catch((e) => e.code))).toBe("fehlt");
  kaputt = true; expect(await p.evaluate(() => G.laden().catch((e) => e.code))).toBe("beschaedigt"); kaputt = false; expect((await p.evaluate(() => G.stand())).da).toBe(false); await p.waitForTimeout(3000); await p.evaluate(() => G.loeschen());   // l'autre fichier a pu arriver au dernier essai, après la panne
  n = []; await p.evaluate(() => G.laden()); expect(n.length).toBe(2); await c.route("**/stimme/**", (r) => r.abort()); await p.reload();
  expect(await p.evaluate(async (d) => Promise.all(d.map(async (x) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", await (await G.datei(x)).arrayBuffer()))].map((y) => y.toString(16).padStart(2, "0")).join(""))), [LISTE.motor.datei, "espeak-ng.wasm"])).toEqual([LISTE.motor.sha, LISTE.teile[0].sha]);
  expect(n.length).toBe(2); expect(await p.evaluate(async () => { await G.loeschen(); return (await G.stand()).da; })).toBe(false); await c.close();
}, 60000);
