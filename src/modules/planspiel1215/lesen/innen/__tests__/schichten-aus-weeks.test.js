// PLANSPIEL-3 · 18.12.2026 — banc de _schichten.js#schichtenAusWeeks (weeks de l'app → schichten à plat).
import { describe, it, expect } from "vitest";
import { schichtenAusWeeks } from "../_schichten.js";
import { lesenInnenBaustelle } from "../baustelle.js";
import { lesenInnenMitarbeiter } from "../mitarbeiter.js";
import { quellePur, wocheKw51 } from "./_domaenen-hilfe.js";

const BAU = [{ id: "bs1", name: "BS Nord" }, { id: "bs2", name: "BS Süd" }];
const MA = [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }];
const SP = [{ maId: "m1", datum: "2026-12-14", grund: "Krankheit" }];

describe("schichtenAusWeeks", () => {
  it("pur ; forme ; liste blanche ; storniert sorti ; gemeldet résolu par le nom ; sperren → abwesend sans grund", () => {
    quellePur("_schichten.js");
    const s = schichtenAusWeeks(wocheKw51(), { sperren: SP, baustellen: BAU, mitarbeiter: MA });
    expect(s).toEqual([
      { baustelle: "bs1", baustelleName: "BS Nord", datum: "2026-12-14", von: "07:00", bis: null, kasten: 0, ma: "m1", abwesend: true },
      { baustelle: "bs1", baustelleName: "BS Nord", datum: "2026-12-15", von: "07:00", bis: null, kasten: 0, ma: "m2", abwesend: false },
      { baustelle: "bs1", baustelleName: "BS Nord", datum: "2026-12-16", von: "07:00", bis: null, kasten: 0, ma: null, abwesend: false },
      { baustelle: "bs1", baustelleName: "BS Nord", datum: "2026-12-18", von: "07:00", bis: null, kasten: 2, ma: null, abwesend: false },
    ]);
    const roh = JSON.stringify(s);
    for (const p of ["Krankheit", "SiPo", "Nachtarbeit", "Hauptstraße", "eingereicht", "A-100", "\"X\""]) expect(roh, p).not.toContain(p);
  });
  it("sans sources annexes : baustelle null, gemeldet sans id ignoré ; weeks absent → null", () => {
    const s = schichtenAusWeeks(wocheKw51());
    expect(s.every((z) => z.baustelle === null)).toBe(true);
    expect(s.filter((z) => z.ma)).toEqual([expect.objectContaining({ ma: "m1", abwesend: null })]);
    expect(s.every((z) => z.abwesend === null)).toBe(true);   // sperren non lu : jamais « pas absent » inventé
    expect(schichtenAusWeeks(undefined)).toBeNull();
  });
  it("branché dans lesenInnenBaustelle et lesenInnenMitarbeiter", () => {
    const schichten = schichtenAusWeeks(wocheKw51(), { sperren: SP, baustellen: BAU, mitarbeiter: MA });
    const b = lesenInnenBaustelle({ baustellen: BAU, mitarbeiter: MA, schichten }, { profil: "chefin", heute: "2026-12-16", ziel: "bs1" });
    expect(b.objekte.schichten.map((x) => [x.datum, x.kasten, x.mitarbeiter])).toEqual([
      ["2026-12-14", 0, [{ anzeige: "Anna Muster", abwesend: true, text: "abwesend" }]],
      ["2026-12-15", 0, [{ anzeige: "Bert Beispiel" }]],
      ["2026-12-16", 0, []],
      ["2026-12-18", 2, []],
    ]);
    const m = lesenInnenMitarbeiter({ mitarbeiter: MA, schichten }, { profil: "chefin", heute: "2026-12-16", ma: "m2" });
    expect(m.objekte[0].schichten).toEqual([{ datum: "2026-12-15", baustelle: "BS Nord" }]);
    expect(m.objekte[0].baustellen).toEqual(["BS Nord"]);
  });
  it("sans sperren : abwesendTage « nicht gelesen » chez Mitarbeiter, jamais 0 ; la Baustelle n'affiche pas « abwesend »", () => {
    const schichten = schichtenAusWeeks(wocheKw51(), { baustellen: BAU, mitarbeiter: MA });
    const m = lesenInnenMitarbeiter({ mitarbeiter: MA, schichten }, { profil: "chefin", heute: "2026-12-16", ma: "m1" });
    expect(m.stand.abwesendTage).toBe("nicht gelesen");
    expect(m.objekte[0].schichten).toEqual([{ datum: "2026-12-14", baustelle: "BS Nord" }]);
    const b = lesenInnenBaustelle({ baustellen: BAU, mitarbeiter: MA, schichten }, { profil: "chefin", heute: "2026-12-16", ziel: "bs1" });
    expect(JSON.stringify(b.objekte.schichten)).not.toContain("abwesend");
    const mit = lesenInnenMitarbeiter({ mitarbeiter: MA, schichten: schichtenAusWeeks(wocheKw51(), { sperren: [], baustellen: BAU, mitarbeiter: MA }) }, { profil: "chefin", heute: "2026-12-16", ma: "m1" });
    expect(mit.stand.abwesendTage).toBe(0);                    // sperren lu et vide : 0 mesuré
  });
});
