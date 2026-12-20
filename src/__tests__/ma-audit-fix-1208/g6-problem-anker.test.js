// ============================================================
//  ma-audit-fix-1208 · G6 (clé ma:audit_fix_1208) — « Problem melden › Fahrzeug / Unterkunft » ouvrait le Profil EN HAUT :
//  le geste était plus bas, ou absent, et rien ne menait à lui. Clé EIN : l'onglet s'ouvre, puis la page défile jusqu'au
//  geste (Panne / Schaden / Unterkunft melden) ou, à défaut, jusqu'à la section qui dit pourquoi il n'existe pas.
//  ROUGE sur c7856fce90, VERT après correctif. DOM simulé.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
const V = await import("../../modules/ma-einreichen/ma-c2-verdrahtung.js");
const { EINREICHEN } = await import("../../modules/chat/einreichen.js");
beforeEach(() => schalter.clear());

const doc = (da) => { const el = { scrollIntoView: vi.fn() }; return { el, querySelector: (sel) => (da.some((a) => sel === `[data-anker="${a}"]`) ? el : null) }; };

describe("G6 — le geste, pas seulement l'onglet", () => {
  it("c2ProblemZiel { anker } : Fahrzeug → Panne puis Schaden ; Unterkunft → le geste puis la section ; sans : hier", () => {
    expect(V.c2ProblemZiel("fahrzeug", EINREICHEN, { anker: true }).formular).toEqual({ tab: "profil", anker: ["fuhrpark-panne-melden-ma", "fuhrpark-schaden-melden-ma"] });
    expect(V.c2ProblemZiel("unterkunft", EINREICHEN, { anker: true }).formular.anker).toEqual(["ma-unterkunft-problem", "mitarbeiter-unterkunft"]);
    expect(V.c2ProblemZiel("fahrzeug", EINREICHEN).formular).toEqual({ tab: "profil" });
  });
  it("ankerAnsteuern : attend que l'onglet peigne, prend la première ancre présente", async () => {
    let n = 0; const d = doc([]); const sp = { querySelector: (s) => (++n > 3 && s === '[data-anker="mitarbeiter-unterkunft"]' ? d.el : null) };
    const r = await V.ankerAnsteuern(["ma-unterkunft-problem", "mitarbeiter-unterkunft"], { doc: sp, warte: async () => {} });
    expect(r).toBe("mitarbeiter-unterkunft"); expect(d.el.scrollIntoView).toHaveBeenCalled();
    expect(await V.ankerAnsteuern(["x"], { doc: doc([]), versuche: 2, warte: async () => {} })).toBeNull();
  });
});
