// 06.11.2026 · lot lohn-buero (L-M11) — un homme sorti puis RÉEMBAUCHÉ sous le même id a une fiche vivante :
// le Sammel-PDF ne l'imprime qu'une fois. Données inventées.
import { describe, it, expect } from "vitest";
import { normSd } from "../../../../lib/lohn.js";
import { sammelNachweise } from "../../monatsende.js";
import { schicht } from "./_audit-welt.js";

const sd = normSd({ mitarbeiter: [{ id: "ma-zur", name: "Audit Zurueck", vertrag: "vollzeit_168", funktionen: ["100 SI"] }],
  loehne: { "ma-zur": { std: 20 } }, austritte: { "ma-zur": { name: "Audit Zurueck", datum: "2026-09-30", vertrag: "vollzeit_168", satz: { std: 20 } } } });
const E = [schicht(new Date(2026, 9, 5), "06:00", "14:00", { name: "Audit Zurueck" })];

describe("L-M11 : réembauché sous le même id — une seule page", () => {
  it("une fiche vivante + une entrée au registre → une page", () => {
    const l = sammelNachweise({ sd, monat: "2026-10", einsaetze: E, freigaben: { "2026-10|ma-zur": { status: "freigegeben" } } });
    expect(l.map((x) => x.ma.id)).toEqual(["ma-zur"]);
  });
});
