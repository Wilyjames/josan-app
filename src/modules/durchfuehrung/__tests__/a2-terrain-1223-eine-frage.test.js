// A2-TERRAIN · 23.12.2026 — clôturer : une seule boîte (clé AUS), sans rien perdre de ce que les deux disaient.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { abschlussEineFrageAn, pruefungText, ABSCHLUSS_EINE_FRAGE_SCHALTER } from "../bestaetigenPruefung.js";

const Q = readFileSync("src/modules/durchfuehrung/components/PraesenzKontrolle.jsx", "utf8");
describe("Kontrolle abschließen fragt einmal", () => {
  afterEach(() => _readFromFuerBank({}));
  it("ausgeliefert AUS ; nur « an » schaltet", () => {
    _readFromFuerBank({}); expect(abschlussEineFrageAn()).toBe(false);
    _readFromFuerBank({ [ABSCHLUSS_EINE_FRAGE_SCHALTER]: "an" }); expect(abschlussEineFrageAn()).toBe(true);
  });
  it("die Namen stehen in der Frage, wer immer sie stellt", () => {
    expect(pruefungText({ ungeprueft: ["Alba Testmann"], widerspruch: [{ name: "Bruno Probe", typ: "Urlaub" }] }, (x) => x))
      .toBe("noch nicht geprüft: Alba Testmann\nBruno Probe: vor Ort — genehmigt Urlaub");
  });
  it("die eine Frage trägt den Hinweis und den Satz zum Lohn ; ein geschlossener Monat behält seinen Weg", () => {
    expect(Q).toContain('status === "abgeschlossen" && !imAbschluss(g) && abschlussEineFrageAn()');
    expect(Q).toContain('details: vorab + "\\n\\n" + tt("Die Ist-Zeiten und die Anwesenheiten dieser Schicht werden gesperrt');
  });
});
