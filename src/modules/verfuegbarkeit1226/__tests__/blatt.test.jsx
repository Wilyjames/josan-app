import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Blatt from "../Blatt.jsx";
const W = "2026-12-28", P = [{ id: "a", name: "Alba Probe", letzte: "2026-12-22" }, { id: "b", name: "Bruno Lang", letzte: "2026-10-01" }, { id: "c", name: "Cleo Teil", letzte: "2026-12-22" }];
const bild = (x = {}) => renderToStaticMarkup(<Blatt woche={W} setWoche={() => {}} heute="2026-12-26" personen={P} zeilen={[]} darf schreiben={vi.fn()} pruefen={vi.fn()} zu={() => {}} imDokument={false} {...x} />);
describe("Wer ist da? : die Feuille", () => {
  it("nicht geprüft : das Wort steht da, laut Mitarbeiterliste", () => { expect(bild().match(/nicht geprüft<i> · laut Mitarbeiterliste/g)).toHaveLength(3); });
  it("« Arbeitet nicht mehr hier » liegt offen bei wem man sich fragt, sonst hinter dem zweiten Druck", () => { const h = bild(); expect(h.match(/Arbeitet nicht mehr hier/g)).toHaveLength(1); expect(h.indexOf("Bruno Lang")).toBeLessThan(h.indexOf("Alba Probe")); });
  it("einzelne Tage zählen als « teilweise », nicht als verfügbar", () => { const h = bild({ zeilen: [{ ma_id: "c", woche: W, stand: "nicht", tage: [4, 5], grund: null }] }); expect(h).toContain("<b>0</b>verfügbar"); expect(h).toContain("<b>1</b>teilweise"); });
  it("der Mangel : die Zahl, die Funktionen ; null fehlt : ein guter Satz ; nicht gerechnet : nichts", () => {
    expect(bild({ mangel: { summe: 14, jeFunktion: [{ funktion: "Sakra", anzahl: 9 }, { funktion: "SiPo", anzahl: 5 }], noch: "2 da, aber ohne passende Funktion" } })).toContain("<b>14 Schichten ohne Person</b> · 9 Sakra, 5 SiPo · 2 da, aber ohne passende Funktion"); { const h = bild({ mangel: { summe: 0 } }); expect(h).toContain("Alle Schichten besetzbar · 3 noch nicht geprüft"); expect(h).not.toContain("data-gut"); } expect(bild({ mangel: { summe: 0 }, geprueft: { woche: W, von_name: "x", am: "2026-12-26" }, zeilen: P.map((p) => ({ ma_id: p.id, woche: W, stand: "da" })) })).toContain('data-gut="">Alle Schichten besetzbar</p>'); expect(bild()).not.toMatch(/ohne Person|besetzbar/);
  });
  it("nie im Plan, ohne Funktion : auch nach « Nicht verfügbar » steht die Feuille", () => { const h = bild({ personen: [{ id: "n", name: "Nora Neu", letzte: null }], zeilen: [{ ma_id: "n", woche: W, stand: "nicht", tage: null, grund: null }] }); expect(h).toContain("Noch nie im Plan"); });
  it("wer nur lesen darf, drückt nichts", () => { const h = bild({ darf: false }); expect(h).toContain("Eintragen kann die Einsatzleitung"); expect(h).not.toMatch(/Alle verfügbar|wid-ok|wid-weg/); expect(h.match(/disabled=""/g)).toHaveLength(6); });
});
