// C4 (23.12.) — repris de fix/luecken-statistik (1f5e5075155, 30.10., G15) : le cockpit de la direction dit que des personnes sans Lohnsatz comptent 0 €.
// Le nombre vient de firmenErgebnis, sous la clé statistik.lohn_unbekannt_export ; clé éteinte : pas de champ, donc pas de puce.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { lohnOhneSatz } from "../../modules/statistik/firmenkosten.js";

const Q = fs.readFileSync("src/modules/koordination/components/GfCockpit.jsx", "utf8"), F = fs.readFileSync("src/modules/statistik/firmenkosten.js", "utf8");
describe("Mitarbeiter ohne Lohnsatz im Cockpit", () => {
  it("zählt Personen, nicht Schichten", () => {
    const tag = new Date(2030, 0, 9), e = (id, name) => ({ id, name, date: tag });
    expect(lohnOhneSatz({ all: [e("a", "Alba Test"), e("b", "Alba Test"), e("c", "Zoe Muster"), e("d", "Kim Probe")], netBy: { a: 60, b: 60, c: 60, d: 60 }, rateBy: { c: 20 } }, { periode: "jahr", anker: tag })).toBe(2);
  });
  it("die Zahl geht durch, der Hinweis steht nur bei mehr als null und nie ohne Lohn", () => {
    expect(F).toContain("lohnUnbekanntExportAn() ? { ohneSatz:"); expect(Q).toContain("ohneSatz: +(jahr && jahr.ohneSatz) || 0"); expect(Q).toContain('!ohneLohn && !geldStumm && zahlen.ohneSatz > 0 && <span className="kf-chip orange" style={{ margin: ".375rem 0 .375rem auto" }} data-anker="koordination.gf.ohne-lohnsatz"');
  });
});
