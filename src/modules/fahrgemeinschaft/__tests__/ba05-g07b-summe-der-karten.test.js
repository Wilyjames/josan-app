// BA-05 · AUDIT-1111 Flotte G-07b — RÈGLE (décision M1, 12.11.2026) : la tuile
// Statistik est la SOMME DES CARTES affichées. Chaque carte est arrondie comme
// elle s'affiche (`ersparnisAnzeige` : litres à 0,1, euros à 0,01), puis on
// additionne. C'est ce que la GF et le Büro vérifient à la main. Cas inventés.
import { it, expect } from "vitest";
import { fgStatistik, ersparnisAnzeige, FG_REGELN_STANDARD } from "../logic.js";

const fg = (i, x = {}) => ({ id: "f" + i, status: "Bestätigt", datum: "2026-11-20", baustelle: "B", kmErsparnis: 38,
  liter: 3.2, betrag: 5.76, plaetze: 4, mitfahrer: [{ name: "x" }], ...x });
const summe = (karten, feld, d) => Math.round(karten.reduce((s, k) => s + k[feld], 0) * d) / d;

it("geschätzt : la tuile égale la somme des cartes, au centime", () => {
  const fgs = [fg(1), fg(2), fg(3, { kmErsparnis: 17 })];
  const st = fgStatistik(fgs, [], FG_REGELN_STANDARD);
  const karten = fgs.map((f) => ersparnisAnzeige(f, FG_REGELN_STANDARD));
  expect(st.geschaetzt.betrag).toBe(summe(karten, "betrag", 100));
  expect(st.geschaetzt.liter).toBe(summe(karten, "liter", 10));
});
it("bestätigt real : seulement les cartes durchgeführt, même règle", () => {
  const fgs = [fg(1, { durchgefuehrt: true }), fg(2)];
  const st = fgStatistik(fgs, [], FG_REGELN_STANDARD);
  expect(st.bestaetigtReal.betrag).toBe(ersparnisAnzeige(fgs[0], FG_REGELN_STANDARD).betrag);
});
it("sans règle : la lecture d'avant (valeurs figées) ne change pas", () => {
  const st = fgStatistik([fg(1), fg(2)], [], null);
  expect(st.geschaetzt.betrag).toBe(11.52);
});
