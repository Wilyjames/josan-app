// ============================================================
//  A.l-perf · C4 · 11.11.2026 — RIEN D'OPTIONNEL NE PART AU MILIEU DU DÉMARRAGE.
//
//  MESURÉ (scripts/l-perf/mesures, les 5 cas) : `index.html` est demandé DEUX
//  fois au démarrage. Le second est `fetch("/index.html?frisch=…")` de la veille
//  de version (src/lib/versionsWache.js), partie en s'installant depuis
//  src/main.jsx, à ~640 ms — pendant qu'App (436 Ko gz), geteilt (1126 Ko gz) et
//  stil (299 Ko gz) occupent la ligne.
//  La page vient d'arriver : si elle est périmée, elle l'est depuis son
//  chargement, et la veille garde son intervalle et son contrôle au retour de
//  visibilité. Son premier contrôle part donc APRÈS le chargement, au premier
//  vrai repos. Rien n'est retiré.
//
//  Le banc tient DEUX règles, sans aucune borne de durée :
//   ① `nachDemStart` (src/lib/imLeerlauf.js) n'appelle ni pendant le chargement
//      du document, ni sans un vrai repos, et ne force jamais par un délai ;
//   ② src/main.jsx installe la veille de version à travers elle.
//  Pas de DOM dans cette suite : on pose un `window` et un `document` de banc.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { nachDemStart, nachDemLaden, imLeerlauf } from "../../lib/imLeerlauf.js";

const tick = () => new Promise((r) => setTimeout(r, 0));
let urWindow, urDocument, lauscher;
function navigator({ bereit, ruhe }) {
  lauscher = [];
  globalThis.window = { addEventListener: (n, cb) => lauscher.push([n, cb]) };
  if (ruhe) globalThis.window.requestIdleCallback = ruhe;
  globalThis.document = { readyState: bereit };
}
const laden = () => { for (const [n, cb] of lauscher) if (n === "load") cb(); };

beforeEach(() => { urWindow = globalThis.window; urDocument = globalThis.document; });
afterEach(() => { globalThis.window = urWindow; globalThis.document = urDocument; });

describe("C4 · nachDemStart : après le chargement, au premier vrai repos", () => {
  it("① pendant le chargement du document, rien ne part ; après « load » et un repos, oui", async () => {
    navigator({ bereit: "loading", ruhe: (cb) => { cb(); return 1; } });
    const fn = vi.fn();
    nachDemStart(fn);
    await tick(); await tick();
    expect(fn, "pendant le chargement, rien").not.toHaveBeenCalled();
    laden();
    await tick();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("② aucun délai forcé : sans repos, rien ne part (c'est là que `imLeerlauf` diffère)", async () => {
    const rufe = vi.fn(() => 1);
    navigator({ bereit: "complete", ruhe: rufe });
    const fn = vi.fn();
    nachDemStart(fn);
    await tick();
    expect(rufe).toHaveBeenCalledTimes(1);
    expect(rufe.mock.calls[0][1], "nachDemStart ne passe aucune option de délai").toBeUndefined();
    expect(fn).not.toHaveBeenCalled();
    rufe.mock.calls[0][0]();
    await tick();
    expect(fn).toHaveBeenCalledTimes(1);
    // `imLeerlauf`, lui, FORCE par une frist : les deux règles doivent rester distinctes.
    const rufe2 = vi.fn(() => 2); globalThis.window.requestIdleCallback = rufe2;
    imLeerlauf(() => {}, 4000);
    expect(rufe2.mock.calls[0][1], "imLeerlauf garde sa frist").toEqual({ timeout: 4000 });
  });

  it("③ une VEILLE ne doit jamais être perdue : nachDemLaden attend le chargement, puis garde la frist", async () => {
    // pendant le chargement : rien
    navigator({ bereit: "loading", ruhe: (cb) => { cb(); return 1; } });
    const fn = vi.fn();
    nachDemLaden(fn, 1500);
    await tick();
    expect(fn, "pendant le chargement, rien").not.toHaveBeenCalled();
    laden();
    await tick();
    expect(fn, "après « load », le creux arrive et la veille s'installe").toHaveBeenCalledTimes(1);
    // et le repos EST forcé : sans frist, une page jamais au repos n'aurait jamais de veille
    const rufe = vi.fn(() => 1);
    navigator({ bereit: "complete", ruhe: rufe });
    nachDemLaden(() => {}, 1500);
    await tick();
    expect(rufe.mock.calls[0][1], "nachDemLaden garde la frist (la veille finit par s'installer)").toEqual({ timeout: 1500 });
  });

  it("④ src/main.jsx installe la veille de version à travers nachDemLaden, pas en partant", () => {
    const MAIN = fs.readFileSync(path.join(process.cwd(), "src/main.jsx"), "utf8");
    expect(MAIN, "la veille de version passe par nachDemLaden").toContain("nachDemLaden(() => installiereVersionswache())");
    expect(MAIN).toContain('import { nachDemLaden } from "./lib/imLeerlauf.js"');
    // et plus jamais l'appel nu au milieu du démarrage (le mot dans un commentaire ne compte pas)
    const code = MAIN.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code, "aucun appel nu : « if (…PROD) installiereVersionswache() »").not.toMatch(/PROD\)\s*installiereVersionswache\(\)/);
  });
});
