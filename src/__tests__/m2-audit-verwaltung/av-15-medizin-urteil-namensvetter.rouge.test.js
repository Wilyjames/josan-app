// M2.audit-verwaltung · AV-15 — BANC .ROUGE. Faute : src/modules/verwaltung/medizinUrteil.js:33 (maIdVonName) :
// prend la PREMIÈRE fiche au même nom, sans garde d'homonyme. La règle de la maison (schulungPose.js :
// « un nom porté par deux fiches ne désigne personne ») n'y est pas : le oui/non médical du serveur pour le
// premier homme juge le second (appelants : lib/smart/verbunden.js:173, beifahrerPlan.js:211).
// ATTENDU APRÈS CORRECTION : null (fail-closed, « Prüfung nicht möglich »).
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { maIdVonName } from "../../modules/verwaltung/medizinUrteil.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-15 .rouge — deux fiches au même nom", () => {
  it("témoin : un nom unique désigne sa fiche", () => {
    expect(maIdVonName({ mitarbeiter: [{ id: "a1", name: "Erfunden Milo" }] }, "Erfunden Milo")).toBe("a1");
  });
  it("un nom porté par deux fiches ne désigne personne", () => {
    const sd = { mitarbeiter: [{ id: "a1", name: "Erfunden Milo" }, { id: "a2", name: "erfunden  milo" }] };
    expect(maIdVonName(sd, "Erfunden Milo")).toBe(null);   // ROUGE aujourd'hui : "a1"
  });
});
