// ============================================================
//  Z1 · Q6 — LE SIMULATEUR « ET SI ? » (lignes 87, 136, 143, 148, 166 du tableau de C), clé zwilling:q6_konzept_1213.
//   ① l.87 « Et si ? » depuis n'importe quel écran : chaque écran à bande (hors vues du Zwilling et écrans de paie) renvoie
//      au simulateur commun quand le profil atteint le Regler ; le simulateur propre du module garde la priorité ;
//      le clic ouvre l'onglet « Szenarien » (une fois) ; AUS : la bande d'hier, à l'octet
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const Q6 = "zwilling:q6_konzept_1213";
const MB = "zwilling:modul_band_1213";

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  const ss = new Map();
  const speicher = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, clear: () => m.clear() });
  vi.stubGlobal("localStorage", speicher(ls));
  vi.stubGlobal("sessionStorage", speicher(ss));
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return ss;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("① l.87 — « Et si ? » depuis n'importe quel écran", () => {
  it("AN : chaque écran à bande (hors paie) a un renvoi ; le simulateur du module d'abord ; sans accès au Regler : rien", async () => {
    await lade({ [Q6]: "an", [MB]: "an" });
    const { MODUL_KARTE } = await import("../etape5/modulKarte.js");
    const { simulatorFuer } = await import("../etape5/gesten.js");
    const alle = Object.keys(MODUL_KARTE);
    const ansichten = [...alle, "zwilling_regler"];
    const mitBand = alle.filter((v) => !MODUL_KARTE[v].ohneBand);
    const lohn = mitBand.filter((v) => MODUL_KARTE[v].schutz === "lohn");
    const mit = mitBand.filter((v) => simulatorFuer(v, ansichten));
    expect(mit.length).toBe(mitBand.length - lohn.length);
    expect(mitBand.length - lohn.length).toBeGreaterThanOrEqual(59);   // 59 écrans au 13.12 (hier : 10 avec un renvoi)
    for (const v of lohn) expect(simulatorFuer(v, ansichten), v).toBeNull();
    expect(simulatorFuer("plan", ["plan", "unbest", "zwilling_regler"]).view).toBe("zwilling_regler");   // plan : son simulateur EST le plan lui-même → le commun
    expect(simulatorFuer("unbest", ansichten).view).toBe("plan");   // le simulateur propre d'abord
    expect(simulatorFuer("material", ansichten)).toMatchObject({ view: "zwilling_regler", tab: "szenarien" });
    expect(simulatorFuer("material", alle)).toBeNull();   // le profil n'atteint pas le Regler
    for (const v of ["lage", "assistent"]) expect(simulatorFuer(v, ansichten), v).toBeNull();
  });
  it("le clic note « Szenarien », le Regler l'ouvre une fois ; AUS : rien noté, rien lu", async () => {
    const ss = await lade({ [Q6]: "an" });
    const A = await import("../q6/simAbsicht.js");
    A.simAbsichtSetzen(A.SIM_GEMEINSAM);
    expect(ss.get("zwilling:sim_absicht")).toBe("szenarien");
    expect(A.simAbsichtNehmen()).toEqual({ tabStart: "szenarien" });
    expect(A.simAbsichtNehmen()).toEqual({});
    A.simAbsichtSetzen({ view: "plan", text: "x" });   // le simulateur d'un module : rien noté
    expect(ss.size).toBe(0);
    const ss2 = await lade({});
    const B = await import("../q6/simAbsicht.js");
    ss2.set("zwilling:sim_absicht", "szenarien");
    expect(B.simAbsichtNehmen()).toEqual({});
    expect(ss2.get("zwilling:sim_absicht")).toBe("szenarien");
  });
  it("AUS (absente, « aus », « AN ») : simulatorFuer d'hier, la bande d'hier à l'octet", async () => {
    const lauf = async (karte) => {
      await lade(karte);
      const { MODUL_KARTE } = await import("../etape5/modulKarte.js");
      const { simulatorFuer } = await import("../etape5/gesten.js");
      const ansichten = [...Object.keys(MODUL_KARTE), "zwilling_regler"];
      return JSON.stringify(Object.keys(MODUL_KARTE).map((v) => simulatorFuer(v, ansichten)));
    };
    const ohne = await lauf({ [MB]: "an" });
    expect(ohne).not.toContain("zwilling_regler");
    for (const v of ["aus", "AN"]) expect(await lauf({ [MB]: "an", [Q6]: v })).toBe(ohne);
    await lade({ [MB]: "an" });
    const Band = (await import("../etape5/ZwillingModulBand.jsx")).default;
    const html = r(h(Band, { view: "material", profil: "chefin", faelle: [], ansichten: ["material", "zwilling_regler"], go: () => {} }));
    expect(html).not.toContain("— Simulator");
  });
  it("AN : la bande montre le bouton, ni <select> ni date", async () => {
    await lade({ [Q6]: "an", [MB]: "an" });
    const Band = (await import("../etape5/ZwillingModulBand.jsx")).default;
    const html = r(h(Band, { view: "material", profil: "chefin", faelle: [], ansichten: ["material", "zwilling_regler"], go: () => {} }));
    expect(html).toContain("Was wäre, wenn? — Simulator");
    expect(html).not.toMatch(/<select|type="date"/);
  });
});
