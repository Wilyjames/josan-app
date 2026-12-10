// A.u-app2 · FAUTE A.l-woche App.jsx:7636 — la réconciliation A2 lit l'absence par isAbsent (même clé que
// tous les autres lecteurs de buildAbsences : nom nettoyé, et la clé normalisée n°321 quand a/l-woche-1111 arrive),
// plus par une clé écrite à la main sensible aux espaces/casse.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { isAbsent } from "../../lib/woche.js";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
describe("A.u-app2 · App.jsx:7636 — istAbwesend passe par isAbsent", () => {
  it("plus de lecture directe abs.get(`${name}|${isoTag}`)", () => {
    expect(APP).not.toMatch(/const a=abs\.get\(`\$\{name\}\|\$\{isoTag\}`\);/);
    // 10.12 — fb5a30d51f (M3-PLAN, B2) : la lecture par isAbsent reste la PREMIÈRE ; un repli relit au nom de la
    // fiche (id), lui aussi par isAbsent — aucune clé écrite à la main ne revient.
    expect(APP).toMatch(/const a=isAbsent\(abs,name,new Date\(isoTag\+"T12:00:00"\)\)(;|\|\|\(\(\)=>\{const m=id&&[^\n]*isAbsent\(abs,m\.name,new Date\(isoTag\+"T12:00:00"\)\))/);
  });
  it("isAbsent retrouve le jour ISO depuis midi local, et un nom à espaces en trop", () => {
    const abs = new Map([["Max Muster|2026-11-12", "Urlaub"]]);
    expect(isAbsent(abs, "Max Muster", new Date("2026-11-12T12:00:00"))).toBe("Urlaub");
    expect(isAbsent(abs, " Max  Muster ", new Date("2026-11-12T12:00:00"))).toBe("Urlaub");
  });
});
