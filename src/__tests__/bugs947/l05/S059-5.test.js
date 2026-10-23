//  S059-5 (MEDIUM) — une plage ne portait que ses deux bornes.
//
//  `tageDerPiece` rendait `[von, bis]` et sautait tout ce qu'il y a entre : un
//  Kasten qui tombe AU MILIEU de la periode d'une piece ne trouvait aucun jour
//  commun, et la clause 19 ne proposait rien. Pire, la plage comptait toujours
//  pour exactement DEUX jours, ce qui eteignait le controle `tage.length === 1`
//  de la Schicht du jour — meme quand `von` et `bis` nommaient le MEME jour.
import { describe, it, expect } from "vitest";
import { vorschlaegeFuer, INDIZ } from "../../../lib/dokument/vorschlaege.js";

//  Le Kasten ne travaille que le 03.10, au milieu de la periode de la piece.
const KASTEN = { key: "k-1", anr: "A-MUSTER-40", tage: { 5: "2026-10-03" } };
const piece = (leistung, over = {}) => ({
  wurzel: "p1", name: "LN A-MUSTER-40.pdf", kategorie: "ln", zeiger: [], anzeige: {}, leistung, ...over,
});
const indizien = (e, opt = {}) => vorschlaegeFuer([e], { kaesten: [KASTEN], ...opt })
  .flatMap((v) => v.indizien.map((i) => i.art));

describe("S059-5 — une plage porte tous ses jours", () => {
  it("un Kasten au MILIEU de la periode est propose", () => {
    expect(indizien(piece({ von: "2026-10-01", bis: "2026-10-05" }))).toContain(INDIZ.KLAUSEL19);
  });

  it("et les jours communs nommes sont les vrais", () => {
    const v = vorschlaegeFuer([piece({ von: "2026-10-01", bis: "2026-10-05" })], { kaesten: [KASTEN] });
    const k = v[0].indizien.find((i) => i.art === INDIZ.KLAUSEL19);
    expect(k.werte.tage).toEqual(["2026-10-03"]);
  });

  it("un Kasten HORS de la periode n'est pas propose", () => {
    expect(indizien(piece({ von: "2026-10-06", bis: "2026-10-09" }))).not.toContain(INDIZ.KLAUSEL19);
  });

  it("von === bis fait UN jour, et la Schicht du jour se rallume", () => {
    const einsaetze = [{ tag: "2026-10-03", name: "Alain Nguemnang", baustelleKey: "k-1" }];
    const e = piece({ von: "2026-10-03", bis: "2026-10-03" }, { anzeige: { wer: "Alain Nguemnang" } });
    expect(indizien(e, { einsaetze })).toContain(INDIZ.SCHICHT_DES_TAGES);
  });

  it("une liste de jours explicite reste maitresse", () => {
    const v = vorschlaegeFuer([piece({ tage: ["2026-10-03"], von: "2026-10-01", bis: "2026-10-09" })], { kaesten: [KASTEN] });
    expect(v[0].indizien.find((i) => i.art === INDIZ.KLAUSEL19).werte.tage).toEqual(["2026-10-03"]);
  });

  it("une plage absurde ne deroule pas mille jours : seules ses bornes comptent", () => {
    //  Plus de six mois : la plage est tenue pour une erreur de saisie.
    const v = vorschlaegeFuer([piece({ von: "2026-01-01", bis: "2026-12-31" })], { kaesten: [KASTEN] });
    expect(v.flatMap((x) => x.indizien.map((i) => i.art))).not.toContain(INDIZ.KLAUSEL19);
  });

  it("une plage a l'envers ne deroule rien non plus", () => {
    const v = vorschlaegeFuer([piece({ von: "2026-10-09", bis: "2026-10-01" })], { kaesten: [KASTEN] });
    expect(v.flatMap((x) => x.indizien.map((i) => i.art))).not.toContain(INDIZ.KLAUSEL19);
  });
});
