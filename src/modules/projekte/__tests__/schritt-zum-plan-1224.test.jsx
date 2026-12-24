// Un projet neuf dit le pas suivant et mène au Wochenplan ; un projet Büro sans lettre le dit (P1, 24.12.). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SchrittZumPlan from "../components/SchrittZumPlan.jsx";
import { planMerkmale, schrittText } from "../schrittZumPlan.js";
import ProjektLnModus from "../components/ProjektLnModus.jsx";
import { verbundenHostSetzen } from "../../smart/verbundenHost.js";

const P = { id: "p-1", titel: "Übung", pnr: "P-1", anrs: ["A-1", " "], baustellen: ["Musterstraße"] };
const zeigen = (k, p) => renderToStaticMarkup(h(k, p));
afterEach(() => verbundenHostSetzen(null));
describe("le pas suivant d'un projet", () => {
  it("les numéros du projet, ceux qui rattachent une Schicht", () => {
    expect(planMerkmale(P)).toEqual(["Projekt-Nr. P-1", "A-Nr A-1", "Baustelle Musterstraße"]);
    expect(schrittText(P)).toBe("Nächster Schritt: im Wochenplan eine Schicht anlegen mit Projekt-Nr. P-1 oder A-Nr A-1 oder Baustelle Musterstraße.");
    expect(schrittText({ id: "x", titel: "Neu" })).toContain("Projekt-Nr., A-Nummer oder Baustelle im Projekt eintragen");
  });
  it("le bouton vers le Wochenplan, seulement pour qui a cet écran", () => {
    expect(zeigen(SchrittZumPlan, { projekt: P })).not.toContain("<button");
    verbundenHostSetzen({ allow: ["projekte", "plan"], view: "projekte", oeffne: () => true });
    expect(zeigen(SchrittZumPlan, { projekt: P })).toContain("→ Wochenplan");
  });
  it("mode Büro : la lettre qui manque se dit, la lettre posée ne se réclame plus", () => {
    const B = { ...P, ln_modus: "infrago_buero" }, z = (projekt) => zeigen(ProjektLnModus, { projekt, projekte: [projekt], darf: true, setzen() {} });
    expect(z(B)).toContain("Buchstabe fehlt noch"); expect(z({ ...B, ln_buchstabe: "U" })).not.toContain("Buchstabe fehlt noch"); expect(z(P)).not.toContain("Buchstabe fehlt noch");
  });
});
