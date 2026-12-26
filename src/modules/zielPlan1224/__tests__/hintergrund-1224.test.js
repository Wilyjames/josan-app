// ZWILLING-SMART-4 · 24.12 — les trois plans dans un Worker : même résultat que la page, montants masqués avant de sortir, arrêt, panne. DONNÉES INVENTÉES.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import zlib from "node:zlib";
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest"; import { build } from "vite"; import react from "@vitejs/plugin-react";
import { workerOhneNetz } from "../../../../scripts/lib/worker-ohne-netz.mjs";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { dreiPlaene, dreiPlaeneSchritte } from "../dreiPlaene.js";
import { schritteImHintergrund, wegeAus, dreiPlaeneHinten, _workerFabrik } from "../hintergrund.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from "../../verwaltung/medizinUrteil.js"; 

const W = welt4Wochen({ wochen: 2 }), STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };
const O = { heute: W.von, ziel: { baustelle: "Baustelle X", anzahl: 3, montag: "2026-11-30" }, rolle: "chefin", anfahrt: (id) => (Number(String(id).slice(-1)) % 2 ? { km: 40 + Number(String(id).slice(-1)) } : { km: null, grund: "Adresse fehlt." }) };
let zurueck = null, CODE = null;
afterEach(() => { if (zurueck) zurueck(); zurueck = null; delete globalThis.Worker; schalterLeserSetzen(null); });

/** Le vrai fichier du Worker, dans ce processus ; les messages passent par structuredClone, comme entre deux fils. */
async function echt() {
  globalThis.Worker = function () {}; const sache = {}; globalThis.self = globalThis.self || globalThis; 
  if (!CODE) { const alt = self.onmessage; await import("../dreiPlaene.worker.js"); CODE = self.onmessage; self.onmessage = alt; } const code = CODE;
  zurueck = _workerFabrik(() => { const w = { beendet: false, terminate() { w.beendet = true; }, postMessage(m) { const d = structuredClone(m); sache.bekam = d; const pm = globalThis.postMessage; setTimeout(() => { self.postMessage = (x) => { if (!w.beendet) w.onmessage({ data: structuredClone(x) }); }; try { code({ data: d }); } finally { self.postMessage = pm; } }, 0); } }; sache.w = w; return w; });
  return sache;
}
const lauf = (stand, o) => new Promise((f) => { const l = []; schritteImHintergrund(stand, o, (x) => { l.push(x); if (x.fertig) f({ l }); }, () => f({ l, ausfall: true })); });
const flach = (x) => JSON.parse(JSON.stringify(x));

describe("les trois plans dans un Worker", () => {
  it("le même résultat, plan après plan, que dans la page ; le Worker est fermé à la fin", async () => {
    const s = await echt(), r = await lauf(STAND, O); expect(r.ausfall).toBeUndefined();
    expect(flach(r.l)).toEqual(flach([...dreiPlaeneSchritte(STAND, O)])); expect(r.l.length).toBeGreaterThan(2); expect(s.w.beendet).toBe(true);
    expect(r.l.at(-1).plaene[0].anfahrt.gelesen).toBe(true);
  }, 60000);
  it("sans le droit des montants : le Worker masque lui-même, comme la page", async () => {
    const s = await echt(), o = { ...O, rolle: "einsatzleiter" }, r = await lauf(STAND, o); expect(s.bekam.betraege).toBe(false);
    expect(flach(r.l.at(-1))).toEqual(flach([...dreiPlaeneSchritte(STAND, o)].at(-1))); expect(r.l.at(-1).plaene.every((p) => p.betraegeVerborgen)).toBe(true);
  }, 60000);
  it("un but changé : le Worker est fermé tout de suite, plus rien n'arrive", async () => {
    const s = await echt(), l = []; const halt = schritteImHintergrund(STAND, O, (x) => l.push(x), () => l.push("ausfall")); halt();
    expect(s.w.beendet).toBe(true); await new Promise((f) => setTimeout(f, 30)); expect(l).toEqual([]);
  });
  it("pas de Worker, panne, entrée qui ne se copie pas : la page reprend, une seule fois", async () => {
    expect(await lauf(STAND, O)).toEqual({ l: [], ausfall: true });
    globalThis.Worker = function () {}; let n = 0;
    zurueck = _workerFabrik(() => { const w = { terminate() {}, postMessage() { setTimeout(() => { w.onmessage({ data: { fehler: "kaputt" } }); w.onerror && w.onerror({}); }, 0); } }; return w; });
    schritteImHintergrund(STAND, O, () => {}, () => { n += 1; }); await new Promise((f) => setTimeout(f, 30)); expect(n).toBe(1);
    zurueck(); zurueck = _workerFabrik(() => ({ terminate() {}, postMessage(m) { structuredClone(m); } }));
    expect(await lauf({ ...STAND, f: () => {} }, O)).toEqual({ l: [], ausfall: true });
  });
  it("pour Wily : le dernier résultat seulement, le même avec ou sans Worker", async () => {
    const soll = flach(dreiPlaene(STAND, O)); expect(flach(await dreiPlaeneHinten(STAND, O))).toEqual(soll);
    const s = await echt(); expect(flach(await dreiPlaeneHinten(STAND, O))).toEqual(soll); expect(s.w.beendet).toBe(true);
  }, 60000);
  //  26.12 (zwilling:ziel_nachweise_1226)
  it("Nachweise : le profil qui ne lit pas la part médicale demande le oui / non, le Worker le reçoit ; sans le droit de demander, la part manque et c'est dit", async () => {
    const s = await echt(), wer = dreiPlaene(STAND, O).plaene[0].zuteilungen.find((z) => !z.ressourceId.startsWith("extern:")).ressourceId;
    const stand = { ...STAND, antraege: [], qualis: [], schulungen: [], maDokumente: [], dokumentTypen: [{ id: "M", name: "Probe", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["100", "150", "200", "300"] }] };
    const da = (r) => r.plaene.some((p) => p.zuteilungen.some((z) => z.ressourceId === wer)); schalterLeserSetzen(() => ({ "zwilling:ziel_nachweise_1226": "an" }));
    try {
      medizinProfilSetzen("einsatzleiter"); medizinRpcSetzen(async (l) => l.map((x) => (JSON.stringify(x).includes(`"${wer}"`) ? { planbar: false, gruende: [{ motiv: "abgelaufen", funktionen: ["100", "150", "200", "300"] }] } : { planbar: true, gruende: [] })));
      const r = await dreiPlaeneHinten(stand, { ...O, rolle: "einsatzleiter" }); expect(s.bekam.o.nachweise.medizin.every((x) => x.startsWith(`${wer}|`))).toBe(true); expect(s.bekam.stand.dokumentTypen).toEqual([]); expect(da(r)).toBe(false); expect(r.nachweis).toBe("Nachweise geprüft: Eine Person ist wegen einer eingeschalteten Sperre an mindestens einem Tag nicht eingeplant.");
      medizinZuruecksetzen(); medizinProfilSetzen("fuhrpark"); medizinRpcSetzen(async () => { throw Object.assign(new Error("nein"), { code: "42501" }); });
      const f = await dreiPlaeneHinten(stand, { ...O, rolle: "fuhrpark" }); expect(s.bekam.o.nachweise.medizin).toEqual([]); expect(f.nachweis).toBe("Nachweise geprüft: keine eingeschaltete Sperre nimmt jemanden heraus. Medizinische Nachweise sind nicht geprüft.");
    } finally { medizinZuruecksetzen(); medizinProfilSetzen(null); medizinRpcSetzen(null); }
  }, 90000);
  it("les distances : une liste, sans fonction ; matrice pas lue : null", () => {
    expect(wegeAus(null, STAND)).toBe(null); expect(wegeAus(O.anfahrt, { sd: { mitarbeiter: [{ id: "a1" }, { id: "a2" }, null] } })).toEqual([["a1", { km: 41, grund: "" }], ["a2", { km: null, grund: "Adresse fehlt." }]]);
  });
});

describe("un vrai Worker dans Chromium", () => {
  let c = null, seite = "", arbeiter = "", module = [], stuecke = 0;
  beforeAll(async () => { c = await chromiumOeffnen(); if (!c.browser) return;
    //  le Worker tel que la production le construit (vite, scripts/lib/worker-ohne-netz.mjs)
    const aus = fs.mkdtempSync(path.join(os.tmpdir(), "zp-worker-")), ein = path.join(aus, "ein.js"), vorher = process.env.NODE_ENV; process.env.NODE_ENV = "production";
    try { fs.writeFileSync(ein, `window.W = () => new Worker(new URL(${JSON.stringify(path.resolve("src/modules/zielPlan1224/dreiPlaene.worker.js"))}, import.meta.url), { type: "module" })`);
      const liste = { name: "liste", generateBundle(_o, b) { for (const x of Object.values(b)) if (x.type === "chunk") { stuecke += 1; module.push(...Object.keys(x.modules)); if (x.isEntry) arbeiter = x.code; } } };
      await build({ configFile: false, logLevel: "silent", mode: "production", root: path.resolve("."), plugins: [react()], worker: { format: "es", plugins: () => [workerOhneNetz(), liste] }, build: { outDir: path.join(aus, "d"), rollupOptions: { input: ein } } });
    } finally { process.env.NODE_ENV = vorher; fs.rmSync(aus, { recursive: true, force: true }); }
    seite = await buendeln(`import { schritteImHintergrund, _workerFabrik } from "src/modules/zielPlan1224/hintergrund.js"; import { dreiPlaeneSchritte } from "src/modules/zielPlan1224/dreiPlaene.js"; import { welt4Wochen } from "src/modules/v2/ziel/__tests__/_welt4wochen.js";
      const W = welt4Wochen({ wochen: 2 }), S = { weeks: W.wochen, sd: W.stammdaten, verf: null }, O = { heute: W.von, ziel: { baustelle: "Baustelle X", anzahl: 3, montag: "2026-11-30" }, rolle: "chefin" };
      const takt = async (f) => { let max = 0, t = performance.now(), an = true; const tick = () => { const n = performance.now(); max = Math.max(max, n - t); t = n; if (an) setTimeout(tick, 0); }; tick(); const r = await f(); await new Promise((x) => setTimeout(x, 0)); an = false; return [r, Math.round(max)]; };
      window.__lauf = async () => { _workerFabrik(() => new Worker(new URL("/w.js", location.href), { type: "module" }));
        const [hinten, blockHinten] = await takt(() => new Promise((f) => { let l = null, aus = 0; schritteImHintergrund(S, O, (x) => { l = x; if (x.fertig) f({ l, aus }); }, () => f({ l: null, aus: 1 })); }));
        const [vorn, blockVorn] = await takt(async () => { let l = null; for (const x of dreiPlaeneSchritte(S, O)) { l = x; await new Promise((f) => setTimeout(f, 0)); } return l; });
        return { gleich: JSON.stringify(hinten.l) === JSON.stringify(vorn), aus: hinten.aus, n: vorn.plaene.length, blockHinten, blockVorn }; };`);
  }, 240000);
  afterAll(async () => { if (c && c.browser) await c.browser.close(); });
  it("le Worker construit : un seul fichier, sans magasin, sans session, sans paie ni écran", (t) => {
    if (!c.browser) return t.skip(c.grund);
    expect(arbeiter.length).toBeGreaterThan(1000); expect(stuecke).toBe(1); expect(module.length).toBeLessThan(400);   // jamais l'app entière : le bâti ne tiendrait plus en mémoire
    expect(module.filter((m) => /src\/supabase\.js|data\/backendFlag\.js|src\/lib\/storage\.js|modules\/lohn\/|legacy\/App\.jsx|\.jsx$/.test(m))).toEqual([]);
    console.log("[Worker] KB gz", Math.round(zlib.gzipSync(arbeiter).length / 1024), "Module", module.length);
  });
  it("même résultat à l'octet, et l'écran n'est plus tenu pendant la recherche", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const p = await c.browser.newPage(); await p.route("**/*", (r) => r.fulfill(r.request().url().endsWith("/w.js") ? { contentType: "text/javascript", body: arbeiter } : { contentType: "text/html", body: "<p></p>" })); await p.goto("http://127.0.0.1:1/"); await p.addScriptTag({ content: seite });
    const r = await p.evaluate(() => window.__lauf()); console.log("[Worker]", JSON.stringify(r)); await p.close();
    expect(r).toMatchObject({ gleich: true, aus: 0, n: 3 }); expect(r.blockHinten).toBeLessThan(r.blockVorn);
  }, 120000);
});
