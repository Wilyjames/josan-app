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


describe("Démo MA : visibilité des Schichten", () => {
  for (const iso of ["2026-11-07T13:00:00+01:00", "2026-11-10T09:30:00+01:00", "2026-11-13T18:00:00+01:00", "2026-11-09T00:20:00+01:00", "2026-11-08T23:40:00+01:00"]) {
    it("demoStates.wa envoie le plan à Dorian ; les trois Schichten Demo sont visibles via weltFuerMa — " + iso, () => {
      vi.useFakeTimers(); vi.setSystemTime(new Date(iso));
      const d = demoData();
      const wa = d.demoStates.wa;
      expect(wa).toBeTruthy();
      for (const w of d.weeks) expect(wa[wKey(w.tag, MA)], w.tag).toBeTruthy();
      const welt = weltFuerMa({ weeks: d.weeks }, MA, wa, heuteIso());
      const dem = welt.weeks.flatMap((w) => w.blocks.filter((b) => /^Demo · /.test(b.titles.find(Boolean) || "")).map((b) => ({ b, w })));
      expect(dem.length).toBe(3);
      for (const { b } of dem) expect(b.pers.some((r) => r.perDay.some((z) => z && z.gemeldet === MA)), b.titles.find(Boolean)).toBe(true);
    });
  }
  it("sans waState (état d'avant) les Schichten de Dorian sont cachées : le défaut est réel", () => {
    const d = demoData();
    const welt = weltFuerMa({ weeks: d.weeks }, MA, {}, heuteIso());
    const dem = welt.weeks.flatMap((w) => w.blocks.filter((b) => /^Demo · /.test(b.titles.find(Boolean) || "")));
    const cellen = dem.flatMap((b) => b.pers.flatMap((r) => r.perDay.filter((z) => z && z.gemeldet === MA)));
    expect(cellen.length).toBeLessThan(3);   // la semaine courante est cachée ; seule une semaine PASSÉE reste lisible
  });
  it("le harnais de démo (App.jsx) verse S.wa dans waState", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const d=demoData();");
    expect(i).toBeGreaterThan(0);
    expect(src.slice(i, i + 4000)).toContain("setWaStateS(S.wa");
  });
});
