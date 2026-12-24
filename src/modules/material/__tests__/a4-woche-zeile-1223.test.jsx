// A4 · 23.12.2026 — ressourcen:platz_1223 : Material, « Woche (bearbeiten) ». Le titre fermé dit combien et ce qui manque ; jamais « alles da » sans preuve.
import { describe, it, expect } from "vitest";
import { blockZeile, engpassImBlock, wochenTitel } from "../wocheZeile1223.js";

const week = { monday: "2026-12-21" }, o = { week, heute: "2026-12-23" };
const b = (titel, ...namen) => ({ titles: [titel, "", "", "", "", "", ""], mat: namen.map((name) => ({ name, tag: 0 })) });
const fehlt = { name: "SH2 Scheibe", planNamen: ["Sh2 Scheiben"], baustelle: "Testdorf BÜ", imBestand: true, fehlt: 8 }, fremd = { name: "Kegel", planNamen: ["Kegel"], baustelle: "Probeheim", imBestand: false, fehlt: 3 };
const A = b("Testdorf BÜ", "Sh2 Scheiben", "Kegel"), B = b("Probeheim", "Kegel"), C = b("Musterstadt", "Kegel"), D = b("Leer");
const alle = [A, B, C, D].map((x) => ({ b: x })), E = [fehlt, fremd];

describe("Material je Woche, une ligne par Baustelle", () => {
  it("la ligne : ce qui manque d'abord, sinon ce qu'il faut vérifier, sinon le nombre", () => {
    expect([A, B, C, D].map((x) => { const z = blockZeile(x, x.titles[0], E, o); return [z.was, z.wert, z.ton]; })).toEqual([
      ["Testdorf BÜ", "Material fehlt", "rot"], ["Probeheim", "Material prüfen", "orange"], ["Musterstadt", "1 Position", ""], ["Leer", "kein Material geplant", ""]]);
  });
  it("le titre de la semaine", () => {
    expect(wochenTitel(alle, E, o)).toEqual({ art: "bereich", ton: "rot", was: "4 Baustellen diese Woche", wert: "bei 1 fehlt Material · bei 1 prüfen" });
    expect(wochenTitel(alle, [], o)).toMatchObject({ ton: "", wert: "" }); expect(wochenTitel([], E, o).was).toBe("");
    expect(wochenTitel([{ b: A }], E, { week, heute: "2026-12-18" }).was).toBe("1 Baustelle in dieser Woche");
  });
  it("une semaine passée ne signale rien ; un article absent du bloc non plus", () => {
    expect(wochenTitel(alle, E, { week, heute: "2026-12-28" })).toMatchObject({ ton: "", wert: "" }); expect(blockZeile(A, "x", E, { week, heute: "2026-12-28" }).wert).toBe("2 Positionen");
    expect(engpassImBlock(b("Testdorf BÜ", "Kegel"), E)).toEqual([]);
  });
});
