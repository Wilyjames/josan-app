// ============================================================
//  H2-bis · TOUR 7 (06.11.2026) — rejet de 8587f0f62.
//   B-1  · OfflineLeiste appelait `useRef` APRÈS deux retours anticipés : au passage hors ligne, l'app
//          entière tombait (« Rendered more hooks than during the previous render »), la saisie en cours
//          perdue. Banc de RENDU sur le vrai composant, dans le vrai navigateur (vite + Chromium) :
//          en ligne → hors ligne (« Kein Netz ») → en ligne, sans erreur.
//   mi-1 · « Verwerfen attend le fichier » : sans fichier parti, rien ne va au Papierkorb.
//   mi-2 · ausstandDatei.js n'est chargé QUE par import dynamique (un seul mode).
//   mi-3 · un échec du fichier se dit à l'écran, pas dans la console.
//   mi-5 · « Version des Kollegen behalten » ouvre une boîte au même libellé, sans « Verwerfen » ni ✕.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { welt, platte } from "../h2/_fusion-welt.js";

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const DATEI_FEHLER = "Datei konnte nicht gesichert werden — nichts wurde verworfen";

// ------------------------------------------------------------
//  B-1 · le rendu, dans le vrai navigateur
// ------------------------------------------------------------
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let server = null, browser = null, basis = "", grund = "";
beforeAll(async () => {
  try {
    const { createServer } = await import("vite");
    server = await createServer({ logLevel: "silent", server: { port: 0, strictPort: false, hmr: false } });
    await server.listen();
    basis = server.resolvedUrls.local[0].replace(/\/$/, "");
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("B-1 · en ligne → hors ligne → en ligne, sur le vrai composant", () => {
  it("aucun plantage, « Kein Netz » dit hors ligne, l'app reste debout au retour", async () => {
    expect(browser, "Chromium et vite doivent démarrer : " + grund).toBeTruthy();
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const p = await ctx.newPage();
    const fehler = [];
    p.on("pageerror", (e) => fehler.push(String(e.message)));
    p.on("console", (m) => { if (m.type() === "error" && /Rendered (more|fewer) hooks|change in the order of Hooks/.test(m.text())) fehler.push(m.text()); });
    const kaputt = () => p.evaluate(() => /Rendered (more|fewer) hooks|Dieser Bereich konnte nicht geladen werden/.test(document.body.innerText));
    await p.goto(basis + "/?dev=dispo", { waitUntil: "networkidle" });
    await p.getByText("Administrator", { exact: true }).first().click({ timeout: 30000 });
    await p.waitForFunction(() => document.querySelector(".side-grp-h, .fuss-halt, nav"), null, { timeout: 30000 });
    await p.waitForTimeout(1500);
    expect(await kaputt(), "en ligne").toBe(false);
    await ctx.setOffline(true);
    await p.waitForFunction(() => /Kein Netz/.test(document.body.innerText) || /Rendered (more|fewer) hooks|Dieser Bereich konnte nicht geladen werden/.test(document.body.innerText), null, { timeout: 15000 });
    expect(await kaputt(), "hors ligne : " + fehler.join(" | ")).toBe(false);
    expect(await p.evaluate(() => document.body.innerText.includes("Kein Netz"))).toBe(true);
    await ctx.setOffline(false);
    await p.waitForTimeout(2500);
    expect(await kaputt(), "de retour en ligne").toBe(false);
    expect(await p.evaluate(() => document.body.innerText.includes("Kein Netz")), "le bandeau s'efface en ligne").toBe(false);
    expect(fehler.filter((f) => /hooks/i.test(f)), fehler.join(" | ")).toEqual([]);
    await ctx.close();
  }, 120000);
  it("les hooks d'OfflineLeiste sont tous déclarés avant le premier retour anticipé", () => {
    const src = lies("src/components/OfflineLeiste.jsx");
    const erstesReturn = src.indexOf('if (modus() !== "team") return null;');
    expect(erstesReturn).toBeGreaterThan(0);
    const nach = src.slice(erstesReturn);
    expect(nach, "aucun hook après le premier retour").not.toMatch(/\buse(State|Ref|Effect|Memo|Callback|RechteStand)\s*\(/);
  });
});

// ------------------------------------------------------------
//  mi-1 · le fichier d'abord ; sans lui, rien ne va au Papierkorb
// ------------------------------------------------------------
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
async function laden({ klick = () => {}, blob = true } = {}) {
  const W = welt(), P = platte(); const K = "state:t7";
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":\"MEINS\"}", ts: 9, grund: "kollision", konto: "konto-a", geparkt: { ursache: "spur_zu_gross", am: 1 } } }));
  W.teamSpeicher.kontoId = () => "konto-a";
  const geklickt = [];
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { storage: W.teamSpeicher }); vi.stubGlobal("localStorage", P.ls);
  vi.stubGlobal("document", { createElement: () => ({ click: () => { klick(); geklickt.push(1); }, remove: () => {} }), body: { appendChild: () => {} } });
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:x"); vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  if (!blob) vi.stubGlobal("Blob", function () { throw new Error("kein Blob"); });
  vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async () => {} }));
  const S = await import("../../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
  const D = await import("../../lib/ausstandDatei.js");
  const gefragt = [];
  const frage = async (o) => { gefragt.push(o); return { ok: true, text: "behalten" }; };
  return { S, D, P, K, geklickt, gefragt, frage };
}
const imKorb = (P, K) => (P.ls.getItem("ausstand:papierkorb") || "").includes(K);

describe("mi-1 · « Verwerfen » attend le fichier", () => {
  it("le fichier part : un clic, puis la boîte, puis le Papierkorb", async () => {
    const { D, P, K, geklickt, gefragt, frage } = await laden();
    const r = await D.dateiSichernUndBehalten(K, { frage, wer: () => "x" });
    expect(geklickt.length, "le téléchargement est réellement lancé").toBe(1);
    expect(gefragt.length).toBe(1);
    expect(r.ok).toBe(true);
    expect(imKorb(P, K)).toBe(true);
  });
  it("le clic échoue : false, aucune boîte, rien au Papierkorb, la saisie reste", async () => {
    const { D, P, K, gefragt, frage } = await laden({ klick: () => { throw new Error("bloqué"); } });
    expect(D.dateiSichern(K)).toBe(false);
    const r = await D.dateiSichernUndBehalten(K, { frage });
    expect(r).toEqual({ ok: false, fehler: DATEI_FEHLER });
    expect(gefragt.length).toBe(0);
    expect(imKorb(P, K)).toBe(false);
    expect(JSON.parse(P.ls.getItem("ausstand:schreiben"))[K]).toBeTruthy();
  });
  it("le fichier est refusé (compte inconnu) : rien n'est cliqué, rien au Papierkorb", async () => {
    const { D, P, K, geklickt, gefragt, frage } = await laden();
    window.storage.kontoId = () => null;
    expect(D.dateiSichern(K)).toBe(false);
    expect(geklickt.length).toBe(0);
    expect((await D.dateiSichernUndBehalten(K, { frage })).fehler).toBe(DATEI_FEHLER);
    expect(gefragt.length).toBe(0);
    expect(imKorb(P, K)).toBe(false);
  });
  it("le tiroir et le bandeau passent par dateiSichernUndBehalten, jamais par Verwerfen seul", () => {
    const APP = lies("src/legacy/App.jsx").split("\n");
    expect(APP[3944]).toContain('(art==="datei"?m.dateiSichernUndBehalten:m.kollegenVersionBehalten)(x.key,{frage,wer})');
    expect(APP[3944]).toContain('onClick={g("datei")}>{tt("Meine Version als Datei sichern")}');
    const LEISTE = lies("src/components/OfflineLeiste.jsx");
    expect(LEISTE).toContain('art === "datei" ? await m.dateiSichernUndBehalten(key, { frage, wer }) : await m.kollegenVersionBehalten(key, { frage, wer })');
    expect(LEISTE).toContain('zuGrossGeste(x.key, "datei")');
  });
});

// ------------------------------------------------------------
//  mi-2 · un seul mode : import dynamique partout
// ------------------------------------------------------------
describe("mi-2 · ausstandDatei.js, dynamique partout", () => {
  it("aucun import statique dans l'application", () => {
    const statisch = [];
    const gehe = (d) => { for (const n of readdirSync(d)) { const p = path.join(d, n); if (statSync(p).isDirectory()) { if (n !== "__tests__") gehe(p); } else if (/\.(jsx?|mjs)$/.test(n) && /(?:^|[;}])\s*import\s+(?:[^;()'"]*\sfrom\s*)?["'][^"']*ausstandDatei\.js["']/m.test(readFileSync(p, "utf8"))) statisch.push(p); } };
    gehe(path.resolve(process.cwd(), "src"));
    expect(statisch).toEqual([]);
    expect(lies("src/legacy/App.jsx")).toContain('import("../lib/ausstandDatei.js")');
    expect(lies("src/components/OfflineLeiste.jsx")).toContain('await import("../lib/ausstandDatei.js")');
  });
});

// ------------------------------------------------------------
//  mi-3 · l'échec se dit à l'écran ; mi-5 · la boîte dit le geste
// ------------------------------------------------------------
describe("mi-3 et mi-5", () => {
  it("mi-3 · la phrase de l'échec, à l'écran (sagen / setMeldung)", async () => {
    const { D } = await laden();
    expect(D.gestenMeldung({ ok: false, fehler: DATEI_FEHLER })).toBe(DATEI_FEHLER);
    expect(D.gestenMeldung({ ok: false, abgebrochen: true })).toBeNull();
    expect(D.gestenMeldung({ ok: true })).toBe("Eingabe verworfen — sie liegt im Papierkorb.");
    const APP = lies("src/legacy/App.jsx").split("\n");
    expect(APP[3944]).toContain('const t=m.gestenMeldung(r);if(t)sagen(t,r&&r.ok?undefined:"err");');
    expect(lies("src/components/OfflineLeiste.jsx")).toContain("const t = m.gestenMeldung(r); if (t) setMeldung(t);");
  });
  it("mi-5 · « Version des Kollegen behalten? », sans « Verwerfen » ni ✕", async () => {
    const { D, K, gefragt, frage } = await laden();
    await D.kollegenVersionBehalten(K, { frage });
    expect(gefragt[0].titel).toBe("Version des Kollegen behalten?");
    expect(gefragt[0].okLabel).toBe("Version des Kollegen behalten");
    expect(JSON.stringify(gefragt[0])).not.toMatch(/Verwerfen|verwerfen\?/);
    const APP = lies("src/legacy/App.jsx").split("\n");
    expect(APP[3944]).toContain('onClick={g("kollege")}>{tt("Version des Kollegen behalten")}</button>');
    expect(APP[3944]).not.toContain("✕");
    const LEISTE = lies("src/components/OfflineLeiste.jsx");
    expect(LEISTE).toMatch(/zuGrossGeste\(x\.key, "kollege"\)[^\n]*\n\s*\{tt\("Version des Kollegen behalten"\)\}<\/button>\}/);
  });
});
