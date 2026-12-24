// ============================================================
//  LA RECONNAISSANCE VOCALE SUR L'APPAREIL (SRV2, 24.12.2026) · src/lib/stimme/geraet.js, public/stimme, vrai Chromium.
//   ① les fichiers : chacun sous la limite de Cloudflare (25 Mio), l'empreinte de la liste, aucun code fabriqué, licence présente, une seule version ;
//   ② importer ne charge rien ; une coupure ne fait reprendre que le morceau manquant ; une page HTML à la place d'un morceau n'est jamais gardée ;
//   ③ avec la politique de sécurité de l'app, le moteur démarre et écoute, SANS RÉSEAU ; ce qui est dit pendant le démarrage n'est pas perdu ;
//   ④ pas assez de place, pas assez de mémoire, modèle enlevé : une erreur claire, jamais une attente sans fin ; ⑤ le service worker n'en garde pas de double.
//  Le son est un silence et un bourdonnement fabriqués : la justesse des mots se mesure ailleurs (FONCTIONS-2). Aucune donnée réelle.
// ============================================================
/* global G */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import { build } from "vite";
import { LISTE } from "../../lib/stimme/geraet-liste.js";
import { LISTE as SPRECHER } from "../../lib/stimme/sprecher-liste.js";

const O = path.join("public", "stimme", LISTE.version), stuecke = [LISTE.motor, ...LISTE.teile], KOPF = fs.readFileSync("public/_headers", "utf8");
const CSP = /Content-Security-Policy: (.*)/.exec(KOPF)[1].replace("; upgrade-insecure-requests", "");
let srv, b, basis, js, html = null, n = [];
const seite = async (vor) => { const c = await b.newContext(), p = await c.newPage(); if (vor) await p.addInitScript(vor); await p.goto(basis); n = []; return { c, p }; };

beforeAll(async () => {
  const r = await build({ configFile: false, logLevel: "silent", build: { write: false, minify: false, lib: { entry: path.resolve("src/lib/stimme/geraet.js"), formats: ["iife"], name: "G" } } });
  js = [r].flat()[0].output[0].code;
  srv = http.createServer((q, a) => {
    if (q.url.startsWith("/stimme/")) n.push(q.url);
    if (q.url.startsWith("/stimme/") && html && q.url.includes(html)) { a.writeHead(200, { "content-type": "text/html" }); return a.end("<!doctype html>"); }   // le repli de l'app pour une adresse inconnue
    const f = path.join("public", q.url); if (q.url.startsWith("/stimme/") && fs.existsSync(f)) { a.writeHead(200, { "content-security-policy": CSP }); return fs.createReadStream(f).pipe(a); }
    a.writeHead(200, { "content-type": q.url === "/g.js" ? "text/javascript; charset=utf-8" : "text/html", "content-security-policy": CSP }); a.end(q.url === "/g.js" ? js : "<!doctype html><script src=/g.js></script>");
  }).listen(0); await new Promise((ok) => srv.once("listening", ok)); basis = `http://localhost:${srv.address().port}/`; b = await chromium.launch();
}, 120000);
afterAll(async () => { await b?.close(); srv?.close(); });

describe("la reconnaissance vocale sur l'appareil", () => {
  it("① les fichiers servis", () => {
    for (const s of stuecke) { const x = fs.readFileSync(path.join(O, s.datei)); expect(x.length).toBe(s.bytes); expect(x.length).toBeLessThan(25 * 1024 * 1024); expect(createHash("sha256").update(x).digest("hex")).toBe(s.sha); expect(s.datei).toContain(s.sha.slice(0, 12)); }
    expect(fs.readdirSync(path.join("public", "stimme"))).toEqual(expect.arrayContaining([SPRECHER.version, LISTE.version])); expect(fs.readdirSync(O).sort()).toEqual(["LIZENZ.txt", ...stuecke.map((s) => s.datei)].sort());
    expect(fs.readFileSync(path.join(O, LISTE.motor.datei), "latin1")).not.toMatch(/new Function|https?:\/\/(?!www\.w3|localhost)[a-z0-9.-]+\/[^\s"']*\.(js|wasm|zip|gz)/);
    expect(fs.readFileSync(path.join(O, "LIZENZ.txt"), "utf8")).toMatch(/Apache License/); expect(KOPF).toMatch(/\/stimme\/\*\n {2}Cache-Control: public, max-age=31536000, immutable/);
  });
  it("② une fois, repris après une coupure, contrôlé", async () => {
    const { c, p } = await seite(); expect(n).toEqual([]);
    expect(await p.evaluate(() => G.stand())).toMatchObject({ kann: true, da: false }); expect(n).toEqual([]);
    html = "teil-05"; expect(await p.evaluate(() => G.laden().catch((e) => e.code))).toBe("beschaedigt"); html = null; expect(n.filter((x) => x.includes("teil-05")).length).toBe(3);
    expect((await p.evaluate(() => G.stand())).da).toBe(false); await p.waitForTimeout(500); n = [];
    const f = await p.evaluate(async () => { const f = []; await Promise.all([G.laden({ onFortschritt: (x) => f.push(x) }), G.laden()]); return f; });
    expect(n.filter((x) => x.includes("teil-05")).length).toBe(1); expect(new Set(n).size).toBe(n.length); expect(n.length).toBeLessThan(4); expect(f.at(-1)).toBe(1); expect([...f].sort((x, y) => x - y)).toEqual(f);
    n = []; await p.evaluate(() => G.laden()); expect(n).toEqual([]); expect(await p.evaluate(() => G.stand())).toMatchObject({ da: true, fehltMb: 0 });
    // ③ sans réseau : une nouvelle page, le moteur, deux écoutes à la suite
    await c.route("**/stimme/**", (r) => r.abort()); await p.reload();
    const h = await p.evaluate(async () => {
      const an = G.hoerer({ woerter: ["bin", "angekommen"] }), brumm = Float32Array.from({ length: 4000 }, (_, i) => 0.2 * Math.sin(i / 9)); const sofort = an.ton(brumm, 16000);   // le moteur n'est pas encore prêt
      const eins = await an.fertig(), zwei = G.hoerer(); for (let i = 0; i < 4; i++) zwei.ton(new Float32Array(4000), 16000); const z = await zwei.fertig(), t = performance.now(); await G.bereit();
      return { sofort, eins, z, danach: an.ton(brumm, 16000), warm: performance.now() - t };
    });
    expect(h).toMatchObject({ sofort: true, danach: false }); expect(typeof h.eins).toBe("string"); expect(h.z).toBe(""); expect(h.warm).toBeLessThan(200); expect(n).toEqual([]);
    // ④ enlevé
    expect(await p.evaluate(async () => { await G.loeschen(); return [(await G.stand()).da, await G.bereit().catch((e) => e.code), await (async () => { const x = G.hoerer(); x.ton(new Float32Array(10), 16000); return x.fertig().catch((e) => e.code); })()]; })).toEqual([false, "fehlt", "fehlt"]);
    await c.close();
  }, 180000);
  it("④ pas de place, pas assez de mémoire : une erreur claire, rien n'est chargé", async () => {
    const eng = await seite(() => { navigator.storage.estimate = async () => ({ quota: 60e6, usage: 30e6 }); }); expect(await eng.p.evaluate(() => G.laden().catch((e) => [e.code, e.message]))).toEqual(["platz", "Auf diesem Gerät ist nicht genug Platz frei."]); expect(n).toEqual([]); await eng.c.close();
    const klein = await seite(() => { Object.defineProperty(navigator, "deviceMemory", { get: () => 2 }); }); expect(await klein.p.evaluate(() => G.stand())).toMatchObject({ kann: false, grund: "speicher" }); expect(await klein.p.evaluate(() => G.laden().catch((e) => e.code))).toBe("speicher"); expect(n).toEqual([]); await klein.c.close();
  }, 60000);
  it("⑤ le service worker n'en garde pas de double, « neu laden » n'y touche pas", () => {
    expect(fs.readFileSync("public/sw.js", "utf8")).toMatch(/if \(url\.pathname\.startsWith\("\/stimme\/"\)\) return;/);
    expect(fs.readFileSync("src/lib/stimme/geraet.js", "utf8")).toMatch(/LAGER = "josan-stimme-geraet"/); expect(fs.readFileSync("src/lib/hartNeuLaden.js", "utf8")).toMatch(/PRAEFIX = "josan-cockpit-"/);
  });
});
