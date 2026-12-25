// ============================================================
//  START-DIFFERENZ 24.12.2026 — après une mise en ligne, le téléphone ne recharge que la différence.
//  Sur le VRAI public/sw.js, le VRAI Worker (workers/assets-tor.js), la VRAIE reprise (scripts/deploy-alte-assets.mjs).
//  25.12.2026 : la différence sort du service de fichiers (/delta/), jamais du Worker (100 000 appels par jour, puis 429).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import tor from "../../../workers/assets-tor.js";
import { deltaName, deltaStaemme, deltaSchreiben, deltaDatei } from "../../../scripts/lib/asset-delta.mjs";
import { uebernehmen, zuUebernehmen, deltaStaemmeAusSw, deltaAusConfig, aufraeumen, DELTA_GENERATIONEN } from "../../../scripts/deploy-alte-assets.mjs";
import { maVorrat, MARKE, MARKE_BUILD, MARKE_DELTA } from "../../../scripts/lib/ma-vorrat.mjs";
import { hartNeuLaden } from "../../lib/hartNeuLaden.js";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const SW = fs.readFileSync(path.join(RACINE, "public/sw.js"), "utf8");
const BASIS = "https://josan-cockpit.de";

/** Un gros fichier inventé : mille fonctions ; `namen` change tous les noms courts, `neu` change une fonction. */
function paket(namen, neu = "") {
  const t = []; for (let i = 0; i < 3000; i++) t.push(`function ${namen}${(i * 7).toString(36)}(e,t){return e.betrag${i}*t+${i * 31}+${namen}${((i + 1) * 7).toString(36)}(t,"Zeile ${i} · Größe")}`);
  if (neu) t.splice(1500, 1, neu);
  return Buffer.from(t.join("\n"));
}
const abdruck = (b) => crypto.createHash("sha256").update(b).digest("base64url").slice(0, 8);

/** Le vrai sw.js, chargé avec un cache et un réseau à nous. */
function worker({ staemme, bau = [], da = {}, netz }) {
  const quelle = SW.replace("[] /*__DELTA_STAEMME__*/", JSON.stringify(staemme)).replace("[] /*__BUILD_ASSETS__*/", JSON.stringify(bau));
  const lager = new Map(Object.entries(da).map(([k, v]) => [BASIS + k, v]));
  const url = (r) => new URL(typeof r === "string" ? r : r.url, BASIS).href;
  const cache = { keys: async () => [...lager.keys()].map((u) => ({ url: u })), match: async (r) => (lager.has(url(r)) ? new Response(lager.get(url(r)), { headers: { "content-type": "text/javascript" } }) : undefined),
    put: async (r, res) => { lager.set(url(r), Buffer.from(await res.arrayBuffer())); }, delete: async (r) => lager.delete(url(r)) };
  const caches = { open: async () => cache, match: (r) => cache.match(r), keys: async () => ["josan-cockpit-v2"], delete: async () => true };
  const hoerer = {};
  const self = { location: new URL(BASIS), navigator: { onLine: true }, crypto: globalThis.crypto, registration: {}, clients: {}, addEventListener: (n, f) => { hoerer[n] = f; }, skipWaiting: async () => {} };
  const fetch = vi.fn(netz);
  const f = new Function("self", "caches", "fetch", "console", quelle + "\n;return { assetHolen, deltaBauen, deltaVorlagen, zuVielAssets, beschneideCache, MAX_ASSETS };");
  return { ...f(self, caches, fetch, { warn: vi.fn(), info: vi.fn(), log: vi.fn(), error: vi.fn() }), fetch, lager, hoerer };
}

let tmp, dist, live;
beforeEach(() => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), "diff-")); dist = path.join(tmp, "dist"); live = path.join(tmp, "live"); });
afterEach(() => { fs.rmSync(tmp, { recursive: true, force: true }); });
function bauen(gross, nr) {
  fs.rmSync(dist, { recursive: true, force: true }); fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
  const f = { [`/assets/geteilt-${abdruck(gross)}.js`]: gross, [`/assets/klein-k${String(nr).padStart(7, "0")}.js`]: Buffer.from("// " + nr) };
  for (const [n, b] of Object.entries(f)) fs.writeFileSync(path.join(dist, n), b);
  fs.writeFileSync(path.join(dist, "index.html"), "<!doctype html>");
  fs.writeFileSync(path.join(dist, "sw.js"), `const BUILD_ASSETS = ${JSON.stringify(Object.keys(f))} /*x*/;\nconst DELTA_STAEMME = ["geteilt.js"] /*x*/;\n`);
  return Object.keys(f)[0];
}
const ASSETS = (dir) => ({ async fetch(r) { const f = path.join(dir, new URL(typeof r === "string" ? r : r.url).pathname); return fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f), { status: 200 }) : new Response("<!doctype html>", { status: 200, headers: { "content-type": "text/html" } }); } });
/** Le site publié, comme Cloudflare le sert : un fichier qui existe sort directement ; seul un fichier ABSENT réveille le Worker (compté). */
const site = (dir, zaehler = { worker: 0 }) => async (u) => {
  const url = new URL(typeof u === "string" ? u : u.url, BASIS), env = { ASSETS: ASSETS(dir), ASSETS_OHNE_LUECKE: "an", ASSETS_BROTLI_1221: "an" };
  const f = path.join(dir, url.pathname); if (fs.existsSync(f) && fs.statSync(f).isFile()) return env.ASSETS.fetch(new Request(url));
  zaehler.worker++; return tor.fetch(new Request(url, { headers: { "accept-encoding": "gzip, br" } }), env);
};
async function pose(gross, nr, delta = true) {
  const name = bauen(gross, nr); let r = null;
  if (fs.existsSync(live)) r = await uebernehmen({ dist, basis: BASIS, holen: site(live), delta });
  fs.rmSync(live, { recursive: true, force: true }); fs.cpSync(dist, live, { recursive: true });
  return { name, r };
}

describe("① les noms", () => {
  it("empreinte de 8 signes, tiret compris ; le reste n'est pas un gros fichier", () => {
    expect(deltaName("/assets/geteilt-ma-spaet-C-9UzEhd.js")).toEqual({ stamm: "geteilt-ma-spaet.js", marke: "C-9UzEhd" });
    expect(deltaName("app-stil-KKqoU377.css")).toEqual({ stamm: "app-stil.css", marke: "KKqoU377" });
    for (const x of ["logo.png", "/assets/a/b-12345678.js", "x-1234567.js", "", null]) expect(deltaName(x)).toBe(null);
    expect(deltaStaemme([{ name: "a-12345678.js", bytes: 50000 }, { name: "b-12345678.js", bytes: 100 }, { name: "a-87654321.css", bytes: 50000 }, { name: "teil-12345678.js", bytes: 50000 }, { name: "teil-87654321.js", bytes: 60000 }])).toEqual(["a.css", "a.js"]);   // « teil » deux fois : dehors
  });
  it("le build écrit la liste des gros fichiers dans sw.js, et le vrai sw.js porte la marque", () => {
    expect(SW).toContain("const DELTA_STAEMME = " + MARKE_DELTA + ";");
    const d = path.join(tmp, "b"); fs.mkdirSync(d); fs.writeFileSync(path.join(d, "sw.js"), `const MA_VORRAT = ${MARKE};\nconst BUILD_ASSETS = ${MARKE_BUILD};\nconst DELTA_STAEMME = ${MARKE_DELTA};`);
    const p = maVorrat(["src/a.jsx"]); const ctx = { error: (m) => { throw new Error(m); } };
    p.generateBundle.call(ctx, {}, { x: { type: "chunk", fileName: "assets/gross-12345678.js", code: "x".repeat(50000), moduleIds: ["/r/src/a.jsx"], imports: [] }, y: { type: "asset", fileName: "assets/klein-12345678.css", source: "a" } });
    p.writeBundle.call(ctx, { dir: d });
    expect(deltaStaemmeAusSw(fs.readFileSync(path.join(d, "sw.js"), "utf8"))).toEqual(["gross.js"]);
  });
});

describe("② de la publication au téléphone", () => {
  it("tous les noms courts changent et une fonction change : le fichier refait est le bon, à l'octet près, pour une fraction du poids", async () => {
    const a = paket("q"), b = paket("Zz", "function neu(){return 'Überstunden'}");
    const A = await pose(a, 1), B = await pose(b, 2);
    expect(B.r.deltas).toEqual([deltaDatei(B.name, abdruck(a))]);
    const klein = fs.statSync(path.join(live, B.r.deltas[0])).size;
    expect(klein).toBeLessThan(zlib.brotliCompressSync(b).length / 2); const n = { worker: 0 };
    const w = worker({ staemme: ["geteilt.js"], da: { [A.name]: a }, netz: site(live, n) });
    const res = await w.assetHolen(BASIS + B.name);
    expect(Buffer.from(await res.arrayBuffer()).equals(b)).toBe(true);
    expect(res.headers.get("content-type")).toMatch(/javascript/);
    expect(res.headers.get("x-josan-delta")).toBe(null);
    expect(res.headers.get("cache-control")).toContain("immutable");
    expect(w.fetch.mock.calls.map((c) => c[0])).toEqual(["/delta/liste.json", B.r.deltas[0]]);   // la liste, puis la différence ; jamais le fichier entier
    expect(n.worker).toBe(0);
  });
  it("trois versions de retard : la différence depuis SA version", async () => {
    const p = [paket("a"), paket("bb", "function x1(){}"), paket("c", "function x2(){}"), paket("dd", "function x3(){}")]; const n = [];
    for (let i = 0; i < 4; i++) n.push((await pose(p[i], i)).name);
    const w = worker({ staemme: ["geteilt.js"], da: { [n[0]]: p[0] }, netz: site(live) });
    expect(Buffer.from(await (await w.assetHolen(n[3])).arrayBuffer()).equals(p[3])).toBe(true);
    expect(w.fetch.mock.calls.length).toBe(2);
  });
  it("une copie abîmée sur l'appareil : l'empreinte ne va pas, le fichier entier est demandé", async () => {
    const a = paket("q"), b = paket("Zz", "function neu(){}"); const A = await pose(a, 1), B = await pose(b, 2);
    const kaputt = Buffer.from(a); kaputt[5000] ^= 1;
    const w = worker({ staemme: ["geteilt.js"], da: { [A.name]: kaputt }, netz: site(live) });
    expect(Buffer.from(await (await w.assetHolen(B.name)).arrayBuffer()).equals(b)).toBe(true);
    expect(w.fetch.mock.calls.map((c) => new URL(c[0], BASIS).search)).toEqual(["", "", ""]); expect(w.fetch.mock.calls.at(-1)[0]).toBe(B.name);
  });
  it("version inconnue du serveur, ou clé ASSETS_DELTA_1224 sur « aus » à la publication : la liste le dit, le fichier entier", async () => {
    const a = paket("q"), b = paket("Zz"), n = { worker: 0 }; await pose(a, 1); let B = await pose(b, 2);
    const fragen = async (da) => { const w = worker({ staemme: ["geteilt.js"], da, netz: site(live, n) }); expect(Buffer.from(await (await w.assetHolen(B.name)).arrayBuffer()).equals(b)).toBe(true); return w.fetch.mock.calls.map((c) => c[0]); };
    expect(await fragen({ "/assets/geteilt-FREMD000.js": a })).toEqual(["/delta/liste.json", B.name]);
    fs.rmSync(live, { recursive: true, force: true }); const A = await pose(a, 1); B = await pose(b, 2, false);
    expect(B.r.deltas).toEqual([]); expect(await fragen({ [A.name]: a })).toEqual(["/delta/liste.json", B.name]); expect(n.worker).toBe(0);
  });
  it.each([429, 404, 500, "html", "tot", "haengt"])("/delta/ répond %s : l'app s'ouvre avec le fichier entier", async (was) => {
    const a = paket("q"), b = paket("Zz"); const A = await pose(a, 1), B = await pose(b, 2), echt = site(live);
    for (const wo of ["/delta/", "/delta/geteilt"]) {   // tout /delta/ refusé, puis la liste lue et la différence refusée
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      try {
        const w = worker({ staemme: ["geteilt.js"], da: { [A.name]: a }, netz: async (u) => { if (!String(u).startsWith(wo)) return echt(u); if (was === "tot") throw new TypeError("Failed to fetch"); if (was === "haengt" && wo === "/delta/") return new Promise(() => {}); return was === "html" ? new Response("<!doctype html>", { headers: { "content-type": "text/html" } }) : new Response("Too many requests", { status: typeof was === "number" ? was : 503 }); } });
        const r = w.assetHolen(B.name); await vi.advanceTimersByTimeAsync(3100);
        expect(Buffer.from(await (await r).arrayBuffer()).equals(b)).toBe(true); expect(w.fetch.mock.calls.at(-1)[0]).toBe(B.name);
      } finally { vi.useRealTimers(); }
    }
  });
  it("trente gros fichiers d'un coup : la liste une seule fois, et le Worker jamais", async () => {
    const a = paket("q"), b = paket("Zz"); const A = await pose(a, 1), B = await pose(b, 2), n = { worker: 0 };
    const w = worker({ staemme: ["geteilt.js"], da: { [A.name]: a }, netz: site(live, n) });
    await Promise.all(Array.from({ length: 30 }, () => w.assetHolen(B.name)));
    expect(w.fetch.mock.calls.filter((c) => c[0] === "/delta/liste.json")).toHaveLength(1); expect(n.worker).toBe(0);
  });
  it("un téléphone qui ne sait pas ouvrir gzip : la demande d'avant, rien de plus", async () => {
    const a = paket("q"), b = paket("Zz"); const A = await pose(a, 1), B = await pose(b, 2); vi.stubGlobal("DecompressionStream", undefined);
    try { const w = worker({ staemme: ["geteilt.js"], da: { [A.name]: a }, netz: site(live) }); await w.assetHolen(B.name); expect(w.fetch.mock.calls.map((c) => c[0])).toEqual([B.name]); } finally { vi.unstubAllGlobals(); }
  });
  it("rien en cache, ou petit fichier : la demande d'hier, sans la liste", async () => {
    const w = worker({ staemme: ["geteilt.js"], da: { "/assets/klein-AAAAAAAA.js": Buffer.from("1") }, netz: async () => new Response("ok") });
    await w.assetHolen("/assets/geteilt-BBBBBBBB.js"); await w.assetHolen("/assets/klein-BBBBBBBB.js");
    expect(w.fetch.mock.calls.map((c) => c[0])).toEqual(["/assets/geteilt-BBBBBBBB.js", "/assets/klein-BBBBBBBB.js"]);
  });
  it("réseau tombé : l'erreur remonte comme avant (le repli du cache décide)", async () => {
    const w = worker({ staemme: ["geteilt.js"], da: { "/assets/geteilt-AAAAAAAA.js": Buffer.from("1") }, netz: async () => { throw new TypeError("Failed to fetch"); } });
    await expect(w.assetHolen("/assets/geteilt-BBBBBBBB.js")).rejects.toThrow("Failed to fetch");
  });
  it("changement au début, à la fin, fichier plus court, fichier vide : toujours le bon fichier", async () => {
    const a = paket("q"), w = worker({ staemme: ["geteilt.js"], netz: async () => new Response("") });
    for (const b of [Buffer.concat([Buffer.from("/*neu*/"), a]), Buffer.concat([a, Buffer.from("\nende('ü')")]), a.subarray(100, 60000), Buffer.alloc(0), Buffer.from("ganz anders"), a])
      expect(Buffer.from(await w.deltaBauen(a, deltaSchreiben(a, b))).equals(b)).toBe(true);
  });
  it("une différence tronquée ou fausse lève toujours, jamais un fichier faux", async () => {
    const a = paket("q"), b = paket("Zz", "function neu(){}"), d = deltaSchreiben(a, b);
    const w = worker({ staemme: ["geteilt.js"], netz: async () => new Response("") });
    expect(Buffer.from(await w.deltaBauen(a, d)).equals(b)).toBe(true);
    await expect(w.deltaBauen(a, d.subarray(0, d.length - 10))).rejects.toThrow();
    for (const stelle of [0, 6, 20, 60, 5000, d.length - 5]) { const x = Buffer.from(d); x[stelle] ^= 3; await expect(w.deltaBauen(a, x), String(stelle)).rejects.toThrow(); }
  });
});

describe("③ rien ne passe par le Worker", () => {
  it.each(["wrangler.jsonc", "wrangler.staging.jsonc"])("%s : clé « an », et aucun fichier devant lequel le Worker tourne", (f) => {
    const w = fs.readFileSync(path.join(RACINE, f), "utf8"); expect(deltaAusConfig(w)).toBe(true); expect(deltaAusConfig(w.replace('"ASSETS_DELTA_1224": "an"', '"ASSETS_DELTA_1224": "aus"'))).toBe(false); expect(w).not.toMatch(/"run_worker_first"/);
  });
  it("la liste existe toujours, même sans publication préparée, et n'est jamais gardée en copie", () => {
    expect(JSON.parse(fs.readFileSync(path.join(RACINE, "public/delta/liste.json"), "utf8"))).toEqual({});
    expect(fs.readFileSync(path.join(RACINE, "public/_headers"), "utf8")).toMatch(/^\/delta\/liste\.json\n\s+Cache-Control: no-store/m);
    bauen(paket("q"), 1); aufraeumen(dist); expect(fs.readFileSync(path.join(dist, "delta/liste.json"), "utf8")).toBe("{}");
  });
});

describe("④ la reprise à la publication", () => {
  it(`les gros fichiers restent ${DELTA_GENERATIONEN} versions, les petits 2`, () => {
    const geerbtVorher = { "/assets/geteilt-AAAAAAAA.js": DELTA_GENERATIONEN - 1, "/assets/geteilt-BBBBBBBB.js": DELTA_GENERATIONEN, "/assets/klein-AAAAAAAA.js": 2 };
    expect(zuUebernehmen({ geerbtVorher, gross: ["geteilt.js"] })).toEqual({ "/assets/geteilt-AAAAAAAA.js": DELTA_GENERATIONEN });
  });
  it("un même dist pour deux cibles : les différences de la première partent avant la deuxième", async () => {
    await pose(paket("q"), 1); const andere = path.join(tmp, "andere"); fs.cpSync(live, andere, { recursive: true });
    fs.rmSync(live, { recursive: true, force: true }); await pose(paket("r"), 5);
    bauen(paket("s", "function n(){}"), 9);
    const eins = await uebernehmen({ dist, basis: BASIS, holen: site(andere) }), zwei = await uebernehmen({ dist, basis: BASIS, holen: site(live) });
    expect(eins.deltas.length).toBe(1); expect(zwei.deltas.length).toBe(1);
    expect(fs.existsSync(path.join(dist, eins.deltas[0]))).toBe(false); expect(fs.existsSync(path.join(dist, zwei.deltas[0]))).toBe(true);
  });
});

describe("⑤ l'ancien fichier est encore là quand on en a besoin", () => {
  it("le ménage du cache retire le modèle d'un gros fichier après les autres anciens, tant que le neuf manque", () => {
    const w = worker({ staemme: ["geteilt.js"], bau: ["/assets/geteilt-NEUNEUNE.js", "/assets/x-NEUNEUNE.js"], netz: async () => new Response("") });
    const u = ["/assets/geteilt-ALT1ALT1.js", "/assets/geteilt-ALT2ALT2.js", "/assets/k1.js", "/assets/k2.js", "/assets/x-NEUNEUNE.js"].map((x) => BASIS + x);
    expect(w.zuVielAssets(u, 2, ["/assets/x-NEUNEUNE.js"], w.deltaVorlagen(u))).toEqual([u[0], u[2], u[3]]);
    const mitNeu = [...u, BASIS + "/assets/geteilt-NEUNEUNE.js"];
    expect(w.deltaVorlagen(mitNeu).size).toBe(0);   // arrivé : l'ancien part à son rang
  });
  it("« neu laden » après une mise en ligne : les pages partent, les fichiers à empreinte restent", async () => {
    const lager = new Set([BASIS + "/", BASIS + "/index.html", BASIS + "/logo.png", BASIS + "/assets/geteilt-AAAAAAAA.js"]); const weg = [];
    const c = { keys: async () => [...lager].map((url) => ({ url })), delete: async (r) => lager.delete(r.url) };
    const caches = { keys: async () => ["josan-cockpit-v2", "josan-cockpit-update", "fremd"], open: async (n) => (n === "josan-cockpit-v2" ? c : { keys: async () => [{ url: BASIS + "/marke" }] }), delete: async (n) => { weg.push(n); return true; } };
    await new Promise((fertig) => { hartNeuLaden({ fenster: { navigator: { onLine: true }, caches, setTimeout: () => 0, location: { reload: fertig } } }); });
    expect([...lager]).toEqual([BASIS + "/assets/geteilt-AAAAAAAA.js"]); expect(weg).toEqual(["josan-cockpit-update"]);
  });
});
