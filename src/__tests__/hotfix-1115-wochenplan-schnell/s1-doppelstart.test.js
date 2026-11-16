// HOTFIX 15.11 · wochenplan-schnell ① — le double démarrage après un déploiement (M6.PERF).
// Mesure navigateur (service worker actif) : scripts/perf/sw-boot.mjs du banc PERF, base 2 démarrages, branche 1.
// Ce banc-ci garde la décision et son branchement dans main.jsx.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const MAIN = fs.readFileSync(path.resolve(__dirname, "../../main.jsx"), "utf8");

describe("① neue-version : une page qui tourne déjà sur le build annoncé ne redémarre pas", () => {
  it("① clé allumée, même empreinte : pas de rechargement", async () => {
    const { neuladenNoetig } = await import("../../modules/pwa/neueVersion.js");
    expect(neuladenNoetig({ angekuendigt: "AbC123", eigene: "AbC123", an: true })).toBe(false);
  });
  it("② clé allumée, autre empreinte (page d'un ancien build) : rechargement, comme avant", async () => {
    const { neuladenNoetig } = await import("../../modules/pwa/neueVersion.js");
    expect(neuladenNoetig({ angekuendigt: "Neu999", eigene: "Alt111", an: true })).toBe(true);
  });
  it("③ clé éteinte (AUS) ou empreinte inconnue : rechargement, comme avant", async () => {
    const { neuladenNoetig } = await import("../../modules/pwa/neueVersion.js");
    expect(neuladenNoetig({ angekuendigt: "AbC123", eigene: "AbC123", an: false })).toBe(true);
    expect(neuladenNoetig({ angekuendigt: "", eigene: "AbC123", an: true })).toBe(true);
    expect(neuladenNoetig({ angekuendigt: "AbC123", eigene: null, an: true })).toBe(true);
  });
  it("④ l'empreinte de la page se lit comme scripts/sw-version.mjs la pose", async () => {
    const { eigeneMarke } = await import("../../modules/pwa/neueVersion.js");
    const doc = { querySelectorAll: () => [{ getAttribute: () => "/vendor-x.js" }, { getAttribute: () => "/assets/index-Dqgk32tU.js" }] };
    expect(eigeneMarke(doc)).toBe("Dqgk32tU");
    expect(eigeneMarke(null)).toBe(null);
  });
  it("⑤ main.jsx consulte la décision sur l'annonce neue-version, sous la clé", () => {
    const zeile = MAIN.split("\n").find((l) => l.includes('e.data.typ !== "neue-version"'));
    expect(zeile).toBeTruthy();
    expect(zeile).toMatch(/neuladenNoetig\(/);
    expect(zeile).toMatch(/SCHALTER_NUR_FREMDER_BUILD/);
    // l'import ne doit pas finir dans un commentaire de fin de ligne (piège vécu à l'écriture de ce correctif)
    const imp = MAIN.split("\n").find((l) => l.includes('from "./modules/pwa/neueVersion.js"'));
    expect(imp).toBeTruthy();
    const kom = imp.indexOf("//");
    expect(kom === -1 || imp.indexOf('from "./modules/pwa/neueVersion.js"') < kom).toBe(true);
  });
});
