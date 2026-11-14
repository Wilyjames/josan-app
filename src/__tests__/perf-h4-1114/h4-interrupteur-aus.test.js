// ============================================================
//  H4 · L'INTERRUPTEUR `perf:start_nach_laden` EST AUS, ET AUS = LE DÉMARRAGE D'AVANT.
//  PERF, train 41 (14.11.2026).
//
//  Le décalage du préchargement Kraftstoff (C1b) et du premier contrôle de la veille
//  de version (C4) est un comportement NEUF. Il attend donc un interrupteur, et cette
//  suite tient la promesse du programme : tant que personne ne l'allume, le démarrage
//  est mot pour mot celui d'avant. L'état EIN a ses propres suites
//  (src/__tests__/l-perf-1111/c1b-… et c4-…), dont aucune assertion n'a été retirée.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { perfStartAn, perfStartLeserSetzen, PERF_START_SCHALTER } from "../../lib/imLeerlauf.js";
import { kraftstoffLeitstandVorladen, _kraftstoffVergessen } from "../../lib/kraftstoffVorladen.js";

const tick = () => new Promise((r) => setTimeout(r, 0));
let urWindow, urDocument, lauscher;
function navigator({ bereit, ruhe }) {
  lauscher = [];
  globalThis.window = { addEventListener: (n, cb) => lauscher.push([n, cb]) };
  if (ruhe) globalThis.window.requestIdleCallback = ruhe;
  globalThis.document = { readyState: bereit };
}

beforeEach(() => { urWindow = globalThis.window; urDocument = globalThis.document; _kraftstoffVergessen(); perfStartLeserSetzen(null); });
afterEach(() => { globalThis.window = urWindow; globalThis.document = urDocument; perfStartLeserSetzen(null); });

describe("H4 · l'interrupteur", () => {
  it("① sans lecteur posé : AUS", () => {
    expect(PERF_START_SCHALTER).toBe("perf:start_nach_laden");
    expect(perfStartAn()).toBe(false);
  });

  it("② seul « vrai » allume : une carte qui dit autre chose, ou un lecteur qui lève, laissent AUS", () => {
    perfStartLeserSetzen(() => "an");            // une valeur de carte, pas un booléen
    expect(perfStartAn(), "seul === true allume").toBe(false);
    perfStartLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(perfStartAn(), "un lecteur qui lève laisse AUS").toBe(false);
    perfStartLeserSetzen(null);
    expect(perfStartAn()).toBe(false);
    perfStartLeserSetzen(() => true);
    expect(perfStartAn()).toBe(true);
  });

  it("③ le lecteur reçoit le nom de l'interrupteur, et rien d'autre", () => {
    const leser = vi.fn(() => true);
    perfStartLeserSetzen(leser);
    perfStartAn();
    expect(leser).toHaveBeenCalledWith("perf:start_nach_laden");
  });
});

describe("H4 · AUS : le préchargement Kraftstoff part comme avant", () => {
  it("④ document EN COURS de chargement, aucun repos : le préchargement part quand même (ligne d'avant)", async () => {
    navigator({ bereit: "loading", ruhe: vi.fn(() => 1) });   // le repos n'arrive jamais
    const lade = vi.fn(() => Promise.resolve({ default: () => null }));
    expect(kraftstoffLeitstandVorladen(lade)).toBe(true);
    await tick();
    expect(lade, "sous AUS, rien n'attend : c'est le comportement d'avant").toHaveBeenCalledTimes(1);
    expect(lauscher.filter(([n]) => n === "load"), "sous AUS, on n'écoute même pas « load »").toEqual([]);
  });

  it("⑤ témoin EIN, même scène : là, rien ne part", async () => {
    perfStartLeserSetzen(() => true);
    navigator({ bereit: "loading", ruhe: vi.fn(() => 1) });
    const lade = vi.fn(() => Promise.resolve({ default: () => null }));
    expect(kraftstoffLeitstandVorladen(lade)).toBe(true);
    await tick();
    expect(lade, "sous EIN, le préchargement attend le chargement puis un vrai repos").not.toHaveBeenCalled();
  });

  it("⑥ AUS comme EIN : une seule fois, et une erreur de chunk reste muette", async () => {
    navigator({ bereit: "complete", ruhe: (cb) => { cb(); return 1; } });
    const lade = vi.fn(() => Promise.reject(new Error("chunk")));
    expect(kraftstoffLeitstandVorladen(lade)).toBe(true);
    expect(kraftstoffLeitstandVorladen(lade)).toBe(false);
    await tick();
    expect(lade).toHaveBeenCalledTimes(1);
  });
});

describe("H4 · AUS : la veille de version s'installe en partant, comme avant", () => {
  const MAIN = fs.readFileSync(path.join(process.cwd(), "src/main.jsx"), "utf8");
  const code = MAIN.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  it("⑦ les DEUX chemins sont dans src/main.jsx : AUS l'appel d'avant, EIN par nachDemLaden", () => {
    expect(code, "EIN").toContain("if (perfStartAn()) nachDemLaden(() => installiereVersionswache());");
    expect(code, "AUS : l'appel d'avant, mot pour mot").toContain("else installiereVersionswache();");
    expect(code, "l'interrupteur est bien lu dans main.jsx").toContain('import { perfStartAn } from "./lib/imLeerlauf.js"');
  });

  it("⑧ la veille n'est jamais RETIRÉE : main.jsx l'installe toujours, dans les deux cas", () => {
    const n = (code.match(/installiereVersionswache\(\)/g) || []).length;
    expect(n, "deux appels : un par chemin").toBe(2);
    expect(code, "et toujours seulement en PROD").toContain("if (import.meta.env.PROD) {");
  });
});
