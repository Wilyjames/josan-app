// R3.3 · F1 (Inhaber via Koordinator, 27.10.2026) — Lohn sah in „Anträge“ jede
// Gruppe mit (0), obwohl er Urlaub standardmäßig entscheidet. Jetzt: Urlaub
// und Krank sichtbar, in der Liste (sees) wie im Cockpit-Zähler (seesAntrag).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { siehtAltAntrag } from "../../antraege/logic.js";   // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ geht vor) : seesAntrag und sees rufen beide siehtAltAntrag (antraege/logic.js), abgeleitet aus sonder.antrag_urlaub/_krank/_sonstige ; Standard wie vorher.

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const regel = (kopf, drole) => {
  const i = APP.indexOf(kopf);
  const body = APP.slice(i, APP.indexOf("};", i) + 2).replace(/^const \w+=/, "return ");
  return new Function("drole", "limited", "siehtAltAntrag", body)(drole, drole === "einsatzleiter", siehtAltAntrag);
};

describe("R3.3 F1 Lohn sieht Urlaub und Krank in den Anträgen", () => {
  for (const kopf of ["const sees=(a)=>{", "const seesAntrag=(a)=>{"]) {
    it(`${kopf} — Lohn: Urlaub/Krank ja, Sonstiges/Tausch/Vorschuss nein`, () => {
      const f = regel(kopf, "lohn");
      expect(f({ typ: "urlaub" })).toBe(true);
      expect(f({ typ: "krank" })).toBe(true);
      expect(f({ typ: "sonstige" })).toBe(false);
      expect(f({ typ: "tausch" })).toBe(false);
      expect(f({ typ: "vorschuss" })).toBe(false);
    });
    it(`${kopf} — andere Profile unverändert`, () => {
      expect(regel(kopf, "chefin")({ typ: "sonstige" })).toBe(true);
      expect(regel(kopf, "einsatzleiter")({ typ: "sonstige" })).toBe(false);
      expect(regel(kopf, "einsatzleiter")({ typ: "krank" })).toBe(true);
    });
  }
});
