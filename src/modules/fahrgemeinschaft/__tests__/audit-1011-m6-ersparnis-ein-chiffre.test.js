// Audit métier 10.11.2026 · tank-fuhrpark m6 — la carte Vorschläge disait « −38 km · 3 L · 6,00 € » (valeurs figées à la
// création) et la Statistik « 5,76 € · 38 km · 3,2 L » (recomposée avec la règle affichée). Un seul chiffre partout.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path"; import { fileURLToPath } from "node:url";
import * as logic from "../logic.js";

const quelle = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../components/FgVorschlaege.jsx"), "utf8");
const regeln = { verbrauchL100: 8.5, kraftstoffPreis: 1.8 };

describe("audit 10.11 tank m6 — l'économie d'une FG a le même chiffre partout", () => {
  it("la carte et la Statistik donnent les mêmes litres et euros", () => {
    expect(typeof logic.ersparnisAnzeige).toBe("function");
    const fg = { id: "fg1", status: "Bestätigt", baustelle: "B", kmErsparnis: 38, liter: 3, betrag: 6, mitfahrer: ["x"], plaetze: 3 };
    const karte = logic.ersparnisAnzeige(fg, regeln);
    const st = logic.fgStatistik([fg], [], regeln);
    expect(karte.liter).toBe(st.geschaetzt.liter);
    expect(karte.betrag).toBe(st.geschaetzt.betrag);
    expect(karte).toEqual({ km: 38, liter: 3.2, betrag: 5.76 });
  });
  it("sans km : rien d'inventé", () => {
    expect(logic.ersparnisAnzeige({ kmErsparnis: null }, regeln)).toEqual({ km: null, liter: null, betrag: null });
  });
  it("les cartes Vorschläge et FG lisent ersparnisAnzeige, plus les valeurs figées", () => {
    expect(quelle).not.toMatch(/zahl\(v\.liter\)|euro\(v\.betrag\)|zahl\(f\.liter\)|euro\(f\.betrag\)/);
    expect((quelle.match(/ersparnisAnzeige\([vf], regeln\)/g) || []).length).toBe(4);
  });
});
