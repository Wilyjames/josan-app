// A2-TERRAIN · 23.12.2026 — lot 9 : le texte tapé libère « Abrechnen » sans quitter le champ, et le manque se lit sous le bouton.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { entwurfSichern } from "../../../hooks/useEntwurfSicherung.js";
import { feldSchritt, feldStart } from "../../../lib/geduldigesFeld.js";
const Z = readFileSync("src/modules/zeitbefund/components/Zeiterfassung.jsx", "utf8"), M = readFileSync("src/modules/zeitbefund/components/MindestGrundFeld.jsx", "utf8");
describe("Stunden abrechnen", () => {
  it("die drei Pflichttexte gehen nach einer kurzen Pause hinaus", () => {
    for (const [s, a] of [[Z, "ze-abr-eingabe-text"], [Z, "ze-abr-eingabe-nachtrag-grund"], [M, "ze-abr-eingabe-mindest-grund"]]) expect(s).toContain(`ankerName="${a}" mehrzeilig sichern pauseMs={300}`);
  });
  it("die Pause nimmt das Leerzeichen nicht weg : man schreibt weiter", () => {
    const r = entwurfSichern(feldSchritt(feldStart(""), { art: "tippen", text: "Erst " })); expect([r.wert, r.zustand.text]).toEqual(["Erst ", "Erst "]);
  });
  it("was fehlt, steht sichtbar da", () => expect(Z).toMatch(/formFehler \? <p className="fns" data-anker="ze-abr-fehlt" role="status">/));
});
