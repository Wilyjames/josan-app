// ============================================================
//  BUGS-947 / L10 · S130-1 — UN BIAIS DE KILOMETRES S'ANNONCAIT COMME UN
//  BIAIS D'HEURES.
//
//  Le fait : aucun des objets rendus par `systematischeFehler` ne portait
//  `achse`. `systematikText` lit `ACHSE_LABEL[b.achse] || ACHSE_LABEL[STUNDEN]`
//  et retombait donc TOUJOURS sur « Stunden ». Un biais de kilometres ou de
//  couts se lisait « Frankfurt : temps sous-estime de 12 % » : le bon chiffre
//  sous le mauvais nom — et c'est le pire des deux mondes, parce que la
//  phrase a l'air juste.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  systematischeFehler, systematikText, ACHSE, ACHSE_LABEL, LAGE,
} from "../../../modules/einsatzsteuerung/logic.js";

// Six Schichten d'un meme chantier, toutes sous-estimees d'environ 20 %.
const zeile = (achse, prozent) => ({
  ref: { baustelle: "Baustelle Nord" },
  achsen: { [achse]: { prozent, vergleichbar: true, lage: LAGE.GEMESSEN } },
});
const ZEILEN = (achse) => [18, 19, 20, 21, 22, 23].map((p) => zeile(achse, p));

describe("S130-1 · le constat porte son axe", () => {
  it("chaque axe est nomme par SON nom, jamais par celui des heures", () => {
    for (const achse of [ACHSE.KILOMETER, ACHSE.KRAFTSTOFF, ACHSE.KOSTEN, ACHSE.ANWESENHEIT]) {
      const [b] = systematischeFehler(ZEILEN(achse), { achse });
      expect(b.systematisch, achse).toBe(true);
      expect(b.achse, achse).toBe(achse);
      const text = systematikText(b);
      expect(text, achse).toContain(ACHSE_LABEL[achse]);
      expect(text, achse).not.toContain(ACHSE_LABEL[ACHSE.STUNDEN]);
    }
  });

  it("l'axe des heures continue de se nommer correctement", () => {
    const [b] = systematischeFehler(ZEILEN(ACHSE.STUNDEN), { achse: ACHSE.STUNDEN });
    expect(b.achse).toBe(ACHSE.STUNDEN);
    expect(systematikText(b)).toContain(ACHSE_LABEL[ACHSE.STUNDEN]);
  });

  it("l'axe par defaut reste celui des heures", () => {
    const [b] = systematischeFehler(ZEILEN(ACHSE.STUNDEN));
    expect(b.achse).toBe(ACHSE.STUNDEN);
  });

  it("un constat NON systematique porte aussi son axe", () => {
    const peu = [20, 21].map((p) => ({ ref: { baustelle: "Baustelle Nord" }, achsen: { [ACHSE.KILOMETER]: { prozent: p, vergleichbar: false, lage: LAGE.GEMESSEN } } }));   // aucune mesure comparable (24.12 : deux suffiraient)
    const [b] = systematischeFehler(peu, { achse: ACHSE.KILOMETER });
    expect(b.systematisch).toBe(false);
    expect(b.grund).toBe("zu_wenige_proben");
    expect(b.achse).toBe(ACHSE.KILOMETER);
  });

  it("les trois autres motifs de refus le portent egalement", () => {
    const sansSens = [10, -11, 12, -13, 14, -15].map((p) => zeile(ACHSE.KOSTEN, p));
    const [a] = systematischeFehler(sansSens, { achse: ACHSE.KOSTEN });
    expect(a.grund).toBe("kein_gemeinsamer_sinn");
    expect(a.achse).toBe(ACHSE.KOSTEN);

    const klein = [1, 1, 1, 1, 1, 1].map((p) => zeile(ACHSE.KRAFTSTOFF, p));
    const [b] = systematischeFehler(klein, { achse: ACHSE.KRAFTSTOFF });
    expect(b.grund).toBe("unter_schwelle");
    expect(b.achse).toBe(ACHSE.KRAFTSTOFF);
  });

  it("le reste de la phrase ne bouge pas : groupe, sens, chiffre, nombre", () => {
    const [b] = systematischeFehler(ZEILEN(ACHSE.KILOMETER), { achse: ACHSE.KILOMETER });
    const text = systematikText(b);
    expect(text).toContain("Baustelle Nord");
    expect(text).toContain("unterschätzt");
    expect(text).toContain(String(Math.abs(b.medianProzent)));
    expect(text).toContain("6");
  });
});
