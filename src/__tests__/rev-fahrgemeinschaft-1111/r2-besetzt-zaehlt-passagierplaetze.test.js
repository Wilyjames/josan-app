// rev-fahrgemeinschaft 11.11.2026 · R2 — `plaetze` d'un groupe sont les places
// PASSAGERS (logic.js en tête, l'analyse remplit jusqu'à `mitfahrer.length >=
// plaetze`, la Statistik compte besetzt = passagers). Le scénario comptait le
// conducteur en plus : une voiture pleine (4 passagers, 4 places) disait 125 %.
import { describe, it, expect } from "vitest";
import { szenarioFakten } from "../../modules/fahrgemeinschaft/szenarien.js";

const g = (n, plaetze) => ({ fahrer: { name: "F" }, mitfahrer: Array.from({ length: n }, (_, i) => ({ name: "M" + i })),
  plaetze, kmErsparnis: 1, liter: 1, betrag: 1, umwegGesamt: 1 });

describe("R2 · « besetzt » sur les places passagers", () => {
  it("4 passagers sur 4 places = 100 %, jamais plus", () => {
    expect(szenarioFakten({ vorschlaege: [g(4, 4)], alleine: [], ohneFahrer: [] }).auslastung).toBe(100);
  });
  it("1 passager sur 4 = 25 % ; moyenne de deux voitures 25 % et 75 % = 50 %", () => {
    expect(szenarioFakten({ vorschlaege: [g(1, 4)], alleine: [], ohneFahrer: [] }).auslastung).toBe(25);
    expect(szenarioFakten({ vorschlaege: [g(1, 4), g(3, 4)], alleine: [], ohneFahrer: [] }).auslastung).toBe(50);
  });
  it("sans places connues : pas de taux", () => {
    expect(szenarioFakten({ vorschlaege: [g(1, 0)], alleine: [], ohneFahrer: [] }).auslastung).toBe(null);
  });
});
