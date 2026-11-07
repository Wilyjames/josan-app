// Les Schichten de démo doivent être VISIBLES dans la vue du Mitarbeiter (?dev=ma) :
// le monde qu'il lit passe par weltFuerMa, qui cache toute case jamais envoyée (state:wa).
// Le harnais de démo doit donc poser waState — sinon « Keine Schicht geplant ».
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { demoData } from "../demoData.js";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { heuteIso } from "../dates.js";

const MA = "Dorian Hellmann";
afterEach(() => vi.useRealTimers());

const sichtbar = (b, d) => b.pers.some((r) => { const z = r.perDay[d]; return z && z.gemeldet === MA; });
const tagIdx = (w) => (new Date().getDay() + 6) % 7;

describe("Démo MA : visibilité des Schichten", () => {
  for (const iso of ["2026-11-07T13:00:00+01:00", "2026-11-10T09:30:00+01:00", "2026-11-13T18:00:00+01:00"]) {
    it("demoStates.wa envoie le plan à Dorian ; les trois Schichten Demo sont visibles via weltFuerMa — " + iso, () => {
      vi.useFakeTimers(); vi.setSystemTime(new Date(iso));
      const d = demoData();
      const wa = d.demoStates.wa;
      expect(wa).toBeTruthy();
      for (const w of d.weeks) expect(wa[wKey(w.tag, MA)], w.tag).toBeTruthy();
      const welt = weltFuerMa({ weeks: d.weeks }, MA, wa, heuteIso());
      const aktuell = welt.weeks[1];
      const dem = aktuell.blocks.filter((b) => /^Demo · /.test(b.titles.find(Boolean) || ""));
      expect(dem.length).toBe(3);
      const heute = tagIdx();
      for (const b of dem) expect(sichtbar(b, heute), b.titles.find(Boolean)).toBe(true);
    });
  }
  it("sans waState (état d'avant) les Schichten de Dorian sont cachées : le défaut est réel", () => {
    const d = demoData();
    const welt = weltFuerMa({ weeks: d.weeks }, MA, {}, heuteIso());
    const dem = welt.weeks[1].blocks.filter((b) => /^Demo · /.test(b.titles.find(Boolean) || ""));
    expect(dem.some((b) => sichtbar(b, tagIdx()))).toBe(false);
  });
  it("le harnais de démo (App.jsx) verse S.wa dans waState", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const d=demoData();");
    expect(i).toBeGreaterThan(0);
    expect(src.slice(i, i + 4000)).toContain("setWaStateS(S.wa");
  });
});
