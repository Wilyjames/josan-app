// AUDIT-1111 Flotte — Fahrgemeinschaft G-07b (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
import { it, expect } from "vitest";
import { fgStatistik, ersparnisAnzeige, FG_REGELN_STANDARD } from "../../modules/fahrgemeinschaft/logic.js";
it("Statistik (tuile) = somme des cartes ?", () => {
  const fgs = [1, 2].map((i) => ({ id: "f" + i, status: "Bestätigt", datum: "2026-11-20", baustelle: "B", kmErsparnis: 38, liter: 3.2, betrag: 5.76, plaetze: 4, mitfahrer: [{ name: "x" }] }));
  const st = fgStatistik(fgs, [], FG_REGELN_STANDARD);
  const karten = fgs.map((f) => ersparnisAnzeige(f, FG_REGELN_STANDARD));
  const summe = Math.round(karten.reduce((s, k) => s + k.betrag, 0) * 100) / 100;
  console.log("RUND", JSON.stringify({ tile: st.geschaetzt, karten, summe }));
  expect(st.geschaetzt.betrag).toBe(summe);
});
