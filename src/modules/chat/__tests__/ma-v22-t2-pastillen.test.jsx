// MA v22 · t-2 — pastille à initiales colorée devant chaque message d'un autre membre,
// comme mav(id) dans la maquette. Aucune donnée neuve, aucune écriture.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import MitgliedPastille from "../components/MitgliedPastille.jsx";
import { pastilleFarbe, pastilleInitialen } from "../components/mitgliedPastille.js";

const lies = (f) => readFileSync(new URL("../components/" + f, import.meta.url), "utf8");

describe("MitgliedPastille", () => {
  it("initiales : deux lettres au plus, majuscules", () => {
    expect(pastilleInitialen("anna maria berg")).toBe("AM");
    expect(pastilleInitialen("")).toBe("?");
  });
  it("couleur stable pour un même nom, tirée de la palette de la maquette", () => {
    expect(pastilleFarbe("Anna Berg")).toBe(pastilleFarbe("Anna Berg"));
    expect(["#5b6bd6", "#00897b", "#9c4fb0", "#3d7a9c", "#8d6e63", "#1B324E", "#7b5cd6", "#a36a1f"]).toContain(pastilleFarbe("Anna Berg"));
  });
  it("rendu : aria-hidden, classe csk-ini, fond coloré, texte blanc", () => {
    const h = renderToStaticMarkup(<MitgliedPastille name="Anna Berg" size={24} />);
    expect(h).toContain("csk-ini");
    expect(h).toContain("aria-hidden");
    expect(h).toContain("AB");
    expect(h).toContain("color:#fff");
  });
  it("les deux fils MA l'emploient devant le message d'un autre", () => {
    for (const f of ["MaChatSchichten.jsx", "AlleMitarbeiterKanal.jsx"])
      expect(lies(f)).toContain("MitgliedPastille");
  });
});
