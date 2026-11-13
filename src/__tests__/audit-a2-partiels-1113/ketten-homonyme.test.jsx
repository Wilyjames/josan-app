// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-07 (ketten, homonymes), rouge → vert.
// REVUE-1111 R-2 (gravité haute) : deux homonymes ⇒ aucun identifiant. L'hôte du Wochenplan (App.jsx:12230)
// passait maIdVon = maByName(...)?.id : maByName rend le PREMIER homonyme (lohn.js:1099), et ersatzKennung
// (ErsatzKetteHost.jsx:44) le croit. Le banc joue l'expression RÉELLE d'App.jsx (harnais de lot-c-app-1111,
// comme g3-2-kette-ma-id-vom-plan) avec le VRAI maByName. Monde inventé.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "../lot-c-app-1111/_app.js";
import { maByName } from "../../lib/lohn.js";

const host = async (sd) => (await jsxAusfuehren(jsxElement("ErsatzKetteHost", "kontext={kontext}", { nurKopf: true }),
  { ErsatzKetteHost: "Host", data: { stammdaten: sd }, maByName })).props.maIdVon;

describe("FAUTE-A2-partiels-07 · l'hôte du Wochenplan ne choisit pas un homonyme au hasard", () => {
  it("deux « Adel Muster » : null (l'hôte relit alors les Stammdaten et dit « nicht eindeutig »)", async () => {
    const maIdVon = await host({ mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" },
      { id: "ma-adel-1", name: "Adel Muster" }, { id: "ma-adel-2", name: "Adel  Muster" }] });
    expect(maIdVon("Adel Muster"), "avant la correction : ma-adel-1").toBeNull();
  });
  it("un seul porteur du nom : son identifiant ; un nom inconnu : null ; pas de Stammdaten : null", async () => {
    const maIdVon = await host({ mitarbeiter: [{ id: "ma-adel", name: "Adel Muster" }, { id: "ma-nora", name: "Nora Beispiel" }] });
    expect(maIdVon("Adel Muster")).toBe("ma-adel");
    expect(maIdVon("Niemand")).toBeNull();
    expect((await host(null))("Adel Muster")).toBeNull();
  });
});
