// T32 reste (M3.css37b, 13.11, train 38) — le kopf du Fuhrpark, sous ui:zentrale_kopf (AUS : null), posé dans
// FuhrparkSuche.jsx : la ligne épinglée de FuhrparkBereich (lauf4-fuhrpark-suche ⑤) ne bouge pas.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
describe("T32 reste · Fuhrpark-Kopf", () => {
  it("① FuhrparkSuche rend ZentraleKopf « Fuhrpark », titre seul", () => {
    const s = src("../../fuhrpark/suche/FuhrparkSuche.jsx");
    expect(s).toContain('<ZentraleKopf anker="fuhrpark-zentrale" titel="Fuhrpark" />');
    expect(s).toContain('import ZentraleKopf from "../../gemeinsam/ZentraleKopf.jsx";');
  });
  it("② la ligne épinglée de FuhrparkBereich est intacte", () => {
    expect(src("../../fuhrpark/components/FuhrparkBereich.jsx"))
      .toMatch(/const kopf = <FuhrparkSuche fp=\{fp\} mitarbeiter=\{ma\} view=\{view\} dokArtLabel=\{dokArtLabel\} \/>; if \(!nurLesen \|\| view === "fzfahrten"\) return <>\{kopf\}\{inhalt\}<\/>;/);
  });
});
