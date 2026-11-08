// MA-DESIGN-2b · Plan der Palette : nur Klassen der Konvertierung oder der
// Palette (mx-, keine md-), keine Farbe in dem JSX, der Status der Karte wie
// der Bestätigungsstand, MaPlan bleibt als Rückfall, die geliehene Ansicht
// liest kein Konto.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { kartenStatus, kuerzel, MQ2_MANQUE_PLAN } from "../plan/Plan.jsx";
import { MQ2 } from "../index.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const mx = (src) => new Set([...src.matchAll(/\bmx-[a-z0-9-]+/g)].map((m) => m[0]));
const PALETTE = new URL("../../../styles/ma-app.js", import.meta.url);
const e = (x = {}) => ({ id: "s1", tag: 0, block: 0, baustelle: "BS-014", wirk: { zaehlt: true, label: "" }, ...x });

describe("MA-DESIGN-2b · Plan", () => {
  it("keine md-Klasse und keine Farbe von Hand in Plan, Gesten, Blatt", () => {
    for (const f of ["../plan/Plan.jsx", "../plan/planGesten.js", "../plan/PlanBrut.jsx"]) {
      const s = lies(f);
      expect(s).not.toMatch(/\bmd-[a-z]/);
      expect(s).not.toMatch(/#[0-9a-fA-F]{3,6}\b(?![^"]*\.ics)|rgba?\(/);
    }
  });
  it.skipIf(!existsSync(PALETTE))("jede mx-Klasse des Plans steht in der Rohkonvertierung oder in der Palette", () => {
    const erlaubt = new Set([...mx(lies("../plan/PlanBrut.jsx")), ...mx(readFileSync(PALETTE, "utf8"))]);
    const fremd = [...mx(lies("../plan/Plan.jsx"))].filter((k) => !erlaubt.has(k));
    expect(fremd).toEqual([]);
  });
  it("Kartenstatus : storniert > vorbei > Antwort (bestätigt / neu / offen / unsicher / abgelehnt)", () => {
    expect(kartenStatus(e({ wirk: { zaehlt: false, label: "Storniert" } }), { st: "offen" })).toEqual(["x", "r", "Storniert"]);
    expect(kartenStatus(e(), { st: "bestaetigt" }, { vorbei: true })).toEqual(["p", "p", "vorbei"]);
    expect(kartenStatus(e(), { st: "bestaetigt" }, { heute: true })).toEqual(["g", "g", "heute · bestätigt"]);
    expect(kartenStatus(e(), { st: "geaendert" })[0]).toBe("b");
    expect(kartenStatus(e(), { st: "offen" })[0]).toBe("o");
    expect(kartenStatus(e(), { st: "pendeln" })[2]).toBe("unsicher");
    expect(kartenStatus(e(), { st: "abgelehnt" })[1]).toBe("r");
  });
  it("Avatar-Kürzel : Nummer am Ende, sonst Initialen", () => {
    expect(kuerzel("MA-14")).toBe("14");
    expect(kuerzel("Marek Nowak")).toBe("MN");
  });
  it("Schalter an, Lücken benannt, MaPlan als Rückfall in App.jsx (nur das Rendu kippt)", () => {
    expect(MQ2.plan).toBe(true);
    expect(MQ2_MANQUE_PLAN.length).toBeGreaterThan(0);
    const app = lies("../../../legacy/App.jsx");
    expect(app).toContain("import { MQ2, Stunden, Plan } from \"../modules/maDesign2/index.js\";");
    expect(app).toMatch(/\n {2}return\(MQ2\.plan\?<Plan k=\{\{[^\n]*antworte,wocheOk,[^\n]*saveIst,[^\n]*\}\}\/>:\(<>/);
    expect(app).toContain("\n  </>));\n}");
    expect(app.split("\n").length).toBe(22521);
  });
  it("kein Konto, kein auth.uid() (geliehene Ansicht)", () => {
    for (const f of ["../plan/Plan.jsx", "../plan/planGesten.js"]) expect(lies(f)).not.toMatch(/auth\.uid|supabase\.auth|getSession\(|getUser\(|useAuth\(|useAccount\(/);
  });
});
