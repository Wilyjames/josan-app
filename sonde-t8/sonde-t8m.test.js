// ============================================================
//  Sonde T8 du relecteur adverse (H2-bis, 6d095f76b ; portée de la sonde T7 au mode statique). Copiée sous src/__tests__/h2bis/ le temps du passage.
//   T1 · tiroir (App.jsx:3945) : la poignée réelle, extraite du fichier et jouée avec le module `ausstandDatei` doublé (import statique, App.jsx:116).
//   T2 · lib : dateiSichern / dateiSichernUndBehalten / kollegenVersionBehalten / gestenMeldung.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { welt, platte } from "../h2/_fusion-welt.js";

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const FEHLER = "Datei konnte nicht gesichert werden — nichts wurde verworfen";
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

async function laden({ klick = () => {}, blob = true, konto = "konto-a", antwort = { ok: true, text: "behalten" } } = {}) {
  const W = welt(), P = platte(); const K = "state:t7";
  P.ls.setItem("ausstand:schreiben", JSON.stringify({ [K]: { json: "{\"a\":\"MEINS\"}", ts: 9, grund: "kollision", konto: "konto-a", geparkt: { ursache: "spur_zu_gross", am: 1 } } }));
  W.teamSpeicher.kontoId = () => konto;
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
  const frage = async (o) => { gefragt.push(o); return antwort; };
  return { S, D, P, K, geklickt, gefragt, frage };
}
const imKorb = (P, K) => (P.ls.getItem("ausstand:papierkorb") || "").includes(K);
const inFile = (P, K) => !!JSON.parse(P.ls.getItem("ausstand:schreiben") || "{}")[K];

// La poignée du tiroir, telle qu'écrite à App.jsx:3945 (seule réécriture : `return` devant la chaîne, pour l'attendre).
function tiroir() {
  const z = lies("src/legacy/App.jsx").split("\n")[3944];
  const m = z.match(/\)\(\(art\)=>\(\)=>\{([\s\S]*)\}\):\s*$/);
  expect(m, "poignée du tiroir introuvable à App.jsx:3945").toBeTruthy();
  expect(m[1]).not.toContain("import(");
  const corps = m[1].replace("const m=ausstandDatei;", "const m=ausstandDatei;return ");
  expect(corps).toContain("const m=ausstandDatei;return ");
  // eslint-disable-next-line no-new-func
  return new Function("ausstandDatei", "x", "frage", "wer", "neuZaehlen", "sagen", "tt", "return (art)=>()=>{" + corps + "};");
}
const ttId = (s) => s;
async function tiroirSpielen(art, { imp, frage }) {
  const gesagt = []; let gezaehlt = 0;
  const h = tiroir()(await imp(), { key: "state:t7" }, frage, () => "sonde", () => { gezaehlt++; }, (t, a) => gesagt.push([t, a || null]), ttId);
  await h(art)();
  return { gesagt, gezaehlt };
}

describe("T1 · tiroir du bureau (App.jsx:3945), poignée réelle", () => {
  it("T1a · Datei, nominal : 1 clic, boîte, Papierkorb, phrase de succès", async () => {
    const { D, P, K, geklickt, gefragt, frage } = await laden();
    const r = await tiroirSpielen("datei", { imp: async () => D, frage });
    expect(geklickt.length).toBe(1); expect(gefragt.length).toBe(1);
    expect(imKorb(P, K)).toBe(true); expect(inFile(P, K)).toBe(false);
    expect(r.gesagt).toEqual([["Eingabe verworfen — sie liegt im Papierkorb.", null]]);
  });
  it("T1b · Datei, clic qui jette : rien au Papierkorb, l'échec À L'ÉCRAN (err)", async () => {
    const { D, P, K, gefragt, frage } = await laden({ klick: () => { throw new Error("bloqué"); } });
    const r = await tiroirSpielen("datei", { imp: async () => D, frage });
    expect(gefragt.length).toBe(0); expect(imKorb(P, K)).toBe(false); expect(inFile(P, K)).toBe(true);
    expect(r.gesagt).toEqual([[FEHLER, "err"]]);
  });
  it("T1c · Datei, Blob refusé / compte inconnu / autre compte : rien ne part", async () => {
    for (const o of [{ blob: false }, { konto: null }, { konto: "konto-b" }]) {
      const { D, P, K, geklickt, gefragt, frage } = await laden(o);
      const r = await tiroirSpielen("datei", { imp: async () => D, frage });
      expect(gefragt.length, JSON.stringify(o)).toBe(0); expect(imKorb(P, K)).toBe(false);
      if (o.blob === false || o.konto !== "konto-a") expect(r.gesagt[0][1]).toBe("err");
      if (o.konto !== undefined) expect(geklickt.length).toBe(0);
    }
  });
  it("T1d · le module jette (panne après la boîte) : message À L'ÉCRAN, rien n'est verworfen ; « Kollege » ne parle pas de fichier", async () => {
    const attendu = { datei: FEHLER, kollege: "Nichts wurde verworfen" };
    for (const art of ["datei", "kollege"]) {
      const { D, P, K, gefragt, frage } = await laden();
      const kaputt = { ...D, kollegenVersionBehalten: async () => { throw new Error("panne"); }, dateiSichernUndBehalten: async () => { throw new Error("panne"); } };
      const r = await tiroirSpielen(art, { imp: async () => kaputt, frage });
      expect(gefragt.length).toBe(0); expect(imKorb(P, K)).toBe(false); expect(inFile(P, K)).toBe(true);
      expect(r.gesagt).toEqual([[attendu[art], "err"]]);
    }
  });
  it("T1g · mi-c : la boîte qui suit le fichier le rappelle ; la boîte « Kollege » seule, non", async () => {
    const { D, frage, gefragt } = await laden({ antwort: false });
    await tiroirSpielen("datei", { imp: async () => D, frage }); await tiroirSpielen("kollege", { imp: async () => D, frage });
    expect(gefragt[0].details.startsWith("Deine Version ist als Datei gesichert. ")).toBe(true);
    expect(gefragt[1].details).not.toContain("als Datei gesichert");
  });
  it("T1h · mi-T8-3 · fichier parti, puis Papierkorb refusé (quota) ou exception : la phrase dit que la version est sauvée", async () => {
    const G = "Deine Version ist als Datei gesichert — nichts wurde verworfen";
    // (a) refus rendu : le Papierkorb ne s'écrit pas (quota)
    { const { D, P, K, geklickt, frage } = await laden();
      const set = P.ls.setItem.bind(P.ls); P.ls.setItem = (k, v) => { if (/papierkorb/.test(k)) throw new DOMException("quota", "QuotaExceededError"); return set(k, v); };
      const r = await tiroirSpielen("datei", { imp: async () => D, frage });
      expect(geklickt.length).toBe(1); expect(inFile(P, K)).toBe(true); expect(r.gesagt).toEqual([[G, "err"]]); }
    // (b) exception dans ausstandVerwerfen
    { const { D, P, K, geklickt, frage } = await laden();
      const has = Set.prototype.has; vi.spyOn(Set.prototype, "has").mockImplementation(function (v) { if (v === "kollision") throw new Error("panne"); return has.call(this, v); });
      const r = await tiroirSpielen("datei", { imp: async () => D, frage });
      Set.prototype.has.mockRestore?.();
      expect(geklickt.length).toBe(1); expect(inFile(P, K)).toBe(true); expect(r.gesagt).toEqual([[G, "err"]]); }
  });
  it("T1e · Kollege : boîte « Version des Kollegen behalten? », aucun fichier, Papierkorb", async () => {
    const { D, P, K, geklickt, gefragt, frage } = await laden();
    const r = await tiroirSpielen("kollege", { imp: async () => D, frage });
    expect(geklickt.length).toBe(0); expect(gefragt[0].titel).toBe("Version des Kollegen behalten?");
    expect(gefragt[0].okLabel).toBe("Version des Kollegen behalten");
    expect(imKorb(P, K)).toBe(true); expect(r.gesagt[0][0]).toBe("Eingabe verworfen — sie liegt im Papierkorb.");
  });
  it("T1f · boîte refermée : rien au Papierkorb, rien dit", async () => {
    const { D, P, K, frage } = await laden({ antwort: false });
    for (const art of ["datei", "kollege"]) {
      const r = await tiroirSpielen(art, { imp: async () => D, frage });
      expect(imKorb(P, K)).toBe(false); expect(r.gesagt).toEqual([]);
    }
  });
});

describe("T2 · lib ausstandDatei", () => {
  it("T2a · le nom du fichier : haché, jamais la clé", async () => {
    const { S, K } = await laden();
    const d = S.ausstandAlsDatei(K);
    expect(d.ok).toBe(true); expect(d.dateiname).toMatch(/^meine-version-[0-9a-f]{8}-9\.json$/);
  });
  it("T2b · ausstandAlsDatei refusé (ok:false) ⇒ dateiSichern false, sans clic", async () => {
    const { D, geklickt } = await laden({ konto: "" });
    expect(D.dateiSichern("state:t7")).toBe(false); expect(geklickt.length).toBe(0);
  });
  it("T2c · une entrée absente ⇒ false, rien ne part", async () => {
    const { D, geklickt, gefragt, frage } = await laden();
    expect((await D.dateiSichernUndBehalten("state:nichts", { frage })).ok).toBe(false);
    expect(geklickt.length).toBe(0); expect(gefragt.length).toBe(0);
  });
  it("T2d · gestenMeldung", async () => {
    const { D } = await laden();
    expect(D.gestenMeldung(undefined)).toBe("Nichts wurde verworfen");
    expect(D.gestenMeldung({ ok: false })).toBe("Nichts wurde verworfen");
  });
});
