// l-woche 7 (11.11.2026) — revue : `aktiveBaustellenNamen` tombait sur une semaine nulle (`w.blocks` de null)
// ou un Kasten nul (`blockHatEinsatz(null)`) — une liste de semaines trouée (chargement partiel, hors ligne)
// faisait tomber l'écran qui demande les Baustellen actives. Attendu : les trous sont ignorés.
import { describe, it, expect } from "vitest";
import { emptyBlock, aktiveBaustellenNamen } from "../../lib/woche.js";

const kasten = (titel) => { const b = emptyBlock(); b.titles[0] = titel; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[0] = { funktion: "100 SI", gemeldet: "Ali Arbeiter", abgerechnet: "", auto: "" }; b.pers = [{ perDay }]; return b; };

describe("aktiveBaustellenNamen — une liste trouée ne fait pas tomber", () => {
  it("témoin : une semaine, une Baustelle", () => {
    expect(aktiveBaustellenNamen([{ blocks: [kasten("P-A")] }])).toEqual(["P-A"]);
  });
  it("semaine nulle et Kasten nul : ignorés", () => {
    expect(aktiveBaustellenNamen([null, { blocks: [null, kasten("P-B")] }, undefined])).toEqual(["P-B"]);
  });
});
