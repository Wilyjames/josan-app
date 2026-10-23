// ============================================================
//  BUGS-947 · L13 · S199-2 (HIGH) — UNE LECTURE RATEE EFFACAIT LA LISTE.
//
//  `tragfaehig` ne pese que le plan et les regles. Le carnet d'adresses,
//  les Mitarbeiter et la matrice des distances decident, eux, de
//  l'ORIENTATION : sans eux chaque dossier tombe sur « angaben_fehlen »,
//  donc aucun cas n'est choisi — et la boucle ② retirait alors TOUS les
//  candidats automatiques avec le motif « Nicht mehr im Plan: der Einsatz
//  ist weg ». Le chantier etait toujours la ; c'est la lecture qui avait
//  rate. Et un retrait ne revient pas tout seul (regle ①).
// ============================================================
import { describe, it, expect } from "vitest";
import { kandidatenAuswahl, praemissenLesen } from "../../../modules/unterkunft/pruefung.js";

const PORTANT = { tragfaehig: true, vollstaendig: true, fehlt: [] };
// Le plan et les regles ont ete lus ; les adresses et les distances, non.
const PARTIEL = { tragfaehig: true, vollstaendig: false,
  fehlt: ["baustellen-adressen", "distanz-matrix"] };

const fall = (o = {}) => ({
  mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  tage: ["2026-09-28", "2026-09-29", "2026-09-30"],
  orientierung: "unterkunft_pruefen", motiv: ["450,00 € Tank für 3 Tage"],
  stand: "kandidat", plzStufe: "fern", signalFamilien: ["kosten"], ...o });

const kand = (o = {}) => ({ id: "k1", mitarbeiterName: "Anton Muster",
  baustelle: "Musterstadt", von: "2026-09-28", bis: "2026-09-30",
  quelle: "automatisch", entfernt: false, ...o });

describe("S199-2 — une lecture incomplete ne retire plus rien", () => {
  it("prémisses partielles : aucun retrait, et le compte rendu le dit", () => {
    const r = kandidatenAuswahl({ faelle: [fall({ orientierung: "angaben_fehlen" })],
      kandidaten: [kand()], praemissen: PARTIEL });
    expect(r.entfernen).toEqual([]);
    expect(r.grund).toBe("unvollstaendig gelesen");
  });

  it("le tour peut encore INSCRIRE ce qu'il a trouve", () => {
    const r = kandidatenAuswahl({ faelle: [fall()], kandidaten: [],
      praemissen: PARTIEL });
    expect(r.anlegen).toHaveLength(1);
    expect(r.anlegen[0].mitarbeiterName).toBe("Anton Muster");
  });

  it("lecture COMPLETE : le retrait legitime a toujours lieu", () => {
    const r = kandidatenAuswahl({ faelle: [], kandidaten: [kand()],
      praemissen: PORTANT });
    expect(r.entfernen).toHaveLength(1);
    expect(r.entfernen[0].grund).toContain("Nicht mehr im Plan");
    expect(r.grund).toBe("");
  });

  it("sans `praemissen`, le comportement d'avant tient mot pour mot", () => {
    const r = kandidatenAuswahl({ faelle: [], kandidaten: [kand()] });
    expect(r.entfernen).toHaveLength(1);
  });

  it("le plan jamais lu reste « nicht gelesen », rien n'est touche", () => {
    const r = kandidatenAuswahl({ faelle: [], kandidaten: [kand()],
      praemissen: praemissenLesen({}) });
    expect(r.grund).toBe("nicht gelesen");
    expect(r.entfernen).toEqual([]);
  });

  it("`praemissenLesen` signale bien l'incomplétude qui declenche la garde", () => {
    const p = praemissenLesen({ weeks: [], regeln: {}, mitarbeiter: [],
      unterkuenfte: [], tankAnfragen: [] });
    expect(p.tragfaehig).toBe(true);
    expect(p.vollstaendig).toBe(false);
    expect(p.fehlt).toContain("baustellen-adressen");
    expect(p.fehlt).toContain("distanz-matrix");
  });
});
