// ============================================================
//  LA VOIX D'HOMME DE WILY SUR L'APPAREIL (SRV2, 24.12.2026) · src/lib/stimme/sprecher.js, public/stimme, vrai Chromium, politique de sécurité de l'app.
//   ① les fichiers : taille, empreinte, aucun code fabriqué, licences ; ② importer ne charge rien ; une fois, repris après une coupure ; SANS RÉSEAU ensuite ;
//   ③ une phrase rend un vrai son, à la bonne vitesse, deux phrases à la suite dans l'ordre ; une phrase annulée ne rend rien et n'arrête pas les autres ;
//   ④ enlevée, pas assez de mémoire, phrase vide ou trop longue : une erreur claire ; ⑤ la voix et l'oreille ne se vident pas l'une l'autre.
//  La beauté de la voix s'écoute ; ici se mesurent la durée, la force et le silence. Phrases inventées.
// ============================================================
/* global G, OHR */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import { build } from "vite";
import { LISTE, LAUTE, PLAN } from "../../lib/stimme/sprecher-liste.js";

const O = path.join("public", "stimme", LISTE.version), stuecke = [LISTE.motor, ...LISTE.teile], KOPF = fs.readFileSync("public/_headers", "utf8");
const CSP = /Content-Security-Policy: (.*)/.exec(KOPF)[1].replace("; upgrade-insecure-requests", "");
/** Comme Piper : début, un vide entre deux sons, fin. */
const ids = (laute) => [...LAUTE["^"], ...LAUTE._, ...[...laute.normalize("NFD")].flatMap((c) => (LAUTE[c] ? [...LAUTE[c], ...LAUTE._] : [])), ...LAUTE.$];
const LANG = ids("ɡuːtən tˈaːk, ɪç bɪn vˈɪli. mˈɔʁɡən ʊm zˈɛks ˈuːɐ fˈɛlt dɪɾ ˈaɪnə pɛʁzˈoːn ˈaʊf deːɾ bˈaʊʃtɛlə."), KURZ = ids("ɡuːtən tˈaːk.");
let srv, b, basis, js, bruch = false, n = [];
const buendeln = async (datei, name) => [await build({ configFile: false, logLevel: "silent", build: { write: false, minify: false, lib: { entry: path.resolve(datei), formats: ["iife"], name } } })].flat()[0].output[0].code;
const seite = async (vor) => { const c = await b.newContext(), p = await c.newPage(); if (vor) await p.addInitScript(vor); await p.goto(basis); return { c, p }; };

beforeAll(async () => {
  js = `${await buendeln("src/lib/stimme/sprecher.js", "G")}\n${await buendeln("src/lib/stimme/geraet.js", "OHR")}`;
  srv = http.createServer((q, a) => {
    if (q.url.startsWith("/stimme/")) { n.push(q.url); if (bruch && q.url.includes("teil-03")) return q.socket.destroy(); }
    const f = path.join("public", q.url); if (q.url.startsWith("/stimme/") && fs.existsSync(f)) { a.writeHead(200, { "content-security-policy": CSP }); return fs.createReadStream(f).pipe(a); }
    a.writeHead(200, { "content-type": q.url === "/g.js" ? "text/javascript; charset=utf-8" : "text/html", "content-security-policy": CSP }); a.end(q.url === "/g.js" ? js : "<!doctype html><script src=/g.js></script>");
  }).listen(0); await new Promise((ok) => srv.once("listening", ok)); basis = `http://localhost:${srv.address().port}/`; b = await chromium.launch();
}, 120000);
afterAll(async () => { await b?.close(); srv?.close(); });

describe("la voix d'homme de Wily sur l'appareil", () => {
  it("① les fichiers servis", () => {
    for (const s of stuecke) { const x = fs.readFileSync(path.join(O, s.datei)); expect(x.length).toBe(s.bytes); expect(x.length).toBeLessThan(25 * 1024 * 1024); expect(createHash("sha256").update(x).digest("hex")).toBe(s.sha); expect(s.datei).toContain(s.sha.slice(0, 12)); }
    expect(fs.readdirSync(O).sort()).toEqual(["LIZENZ.txt", ...stuecke.map((s) => s.datei)].sort()); expect(stuecke.reduce((x, s) => x + s.bytes, 0)).toBeLessThan(34e6);
    const m = fs.readFileSync(path.join(O, LISTE.motor.datei), "utf8"); expect(m).not.toMatch(/new Function\(|\beval\(/); expect(m).toContain(fs.readFileSync("scripts/stimme/sprecher-arbeiter.js", "utf8").replace(/\r\n/g, "\n"));
    const lz = fs.readFileSync(path.join(O, "LIZENZ.txt"), "utf8"); expect(lz).toMatch(/Thorsten Müller, CC0/); expect(lz).toMatch(/MIT License/);
    expect(PLAN.reduce((x, y) => x + y, 0)).toBe(LISTE.gross); expect(LISTE.takt).toBe(22050); expect(LISTE.reglages.length).toBe(3);
  });
  it("②③④ une fois, sans réseau ensuite, un vrai son, dans l'ordre", async () => {
    const { c, p } = await seite(); expect(n).toEqual([]);
    expect(await p.evaluate(() => G.stand())).toMatchObject({ kann: true, da: false, mb: 34 }); expect(n).toEqual([]); expect(await p.evaluate((i) => G.sprich({ ids: i }).catch((e) => e.code), KURZ)).toBe("fehlt");
    bruch = true; expect(await p.evaluate(() => G.laden().catch((e) => e.code))).toBe("netz"); bruch = false; await p.waitForTimeout(500); n = [];
    expect(await p.evaluate(async () => { const f = []; await G.laden({ onFortschritt: (x) => f.push(x) }); return f.at(-1); })).toBe(1); expect(n.length).toBeLessThan(6); expect(new Set(n).size).toBe(n.length); expect(await p.evaluate(() => G.stand())).toMatchObject({ da: true, fehltMb: 0 });
    n = []; await c.route("**/stimme/**", (r) => r.abort()); await p.reload();
    const h = await p.evaluate(async ({ lang, kurz }) => {
      const bild = ({ ton, takt }) => { let s = 0; for (const x of ton) s += x * x; const rest = ton.slice(-800); return { sek: ton.length / takt, kraft: Math.sqrt(s / ton.length), spitze: ton.reduce((a, x) => Math.max(a, Math.abs(x)), 0), ende: Math.sqrt(rest.reduce((a, x) => a + x * x, 0) / rest.length), art: ton instanceof Float32Array }; };
      const weg = new AbortController(), fertig = [], ruf = (name, o) => G.sprich(o).then((r) => { fertig.push(name); return bild(r); }, (e) => { fertig.push(name + ":" + e.code); return null; });
      const alle = [ruf("eins", { ids: lang }), ruf("weg", { ids: lang, signal: weg.signal }), ruf("zwei", { ids: kurz }), ruf("gleich", { ids: kurz, reglages: [0, 1, 0] }), ruf("gleich2", { ids: kurz, reglages: [0, 1, 0] }), ruf("langsam", { ids: kurz, reglages: [0, 1.5, 0] })]; weg.abort();
      return { l: await Promise.all(alle), fertig };
    }, { lang: LANG, kurz: KURZ });
    expect(h.fertig).toEqual(["eins", "weg:abgebrochen", "zwei", "gleich", "gleich2", "langsam"]); const [eins, , zwei, gleich, gleich2, langsam] = h.l;
    expect(eins.sek).toBeGreaterThan(3.5); expect(eins.sek).toBeLessThan(7); for (const x of [eins, zwei]) { expect(x.art).toBe(true); expect(x.kraft).toBeGreaterThan(0.02); expect(x.spitze).toBeLessThanOrEqual(1.2); expect(x.ende).toBeLessThan(x.kraft / 2); }
    expect(gleich).toEqual(gleich2); expect(langsam.sek / gleich.sek).toBeGreaterThan(1.3); expect(n).toEqual([]);
    expect(await p.evaluate(async (i) => [await G.sprich({ ids: [] }).catch((e) => e.code), await G.sprich({ ids: Array(1201).fill(0) }).catch((e) => e.code), await (async () => { const q = G.sprich({ ids: i }); G.beenden(); return q.catch((e) => e.code); })(), (await G.sprich({ ids: i })).ton.length > 10000], KURZ)).toEqual(["laenge", "laenge", "abgebrochen", true]);
    // ⑤ l'oreille s'en va, la voix reste ; puis la voix s'en va
    expect(await p.evaluate(async () => { await OHR.loeschen(); const da = (await G.stand()).da; await G.loeschen(); return [da, (await G.stand()).da, await G.bereit().catch((e) => e.code)]; })).toEqual([true, false, "fehlt"]); await c.close();
  }, 180000);
  it("④ trop peu de mémoire ou de place : dit avant de charger", async () => {
    n = []; const klein = await seite(() => { Object.defineProperty(navigator, "deviceMemory", { get: () => 2 }); }); expect(await klein.p.evaluate(() => G.laden().catch((e) => [e.code, e.message]))).toEqual(["speicher", "Dieses Gerät hat zu wenig Speicher für die Stimme."]); await klein.c.close();
    const eng = await seite(() => { navigator.storage.estimate = async () => ({ quota: 60e6, usage: 40e6 }); }); expect(await eng.p.evaluate(() => G.laden().catch((e) => e.code))).toBe("platz"); await eng.c.close(); expect(n).toEqual([]);
  }, 60000);
});
