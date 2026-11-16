// P011-1 (MAJEUR) — Kasten « Nur lesen » : neuf champs acceptaient la frappe, rien n'était enregistré,
// tout disparaissait à la fermeture. Attendu : champs fermés (readOnly), comme le champ Hinweise.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

const FELDER = ["kasten-adresse", "kasten-rechnr", "kasten-uhrzeit", "kasten-anr", "kasten-pnr", "kasten-shareid", "kasten-sap",
  "kasten-treffpunkt", "kasten-ansprechpartner"];

describe("LOT C · P011-1 — les champs du Kasten en lecture seule", () => {
  for (const anker of FELDER) {
    it(`${anker} : fermé en lecture seule, ouvert sinon`, async () => {
      const jsx = jsxElement("GeduldigesFeld", `ankerName="${anker}"`);
      const zu = await jsxAusfuehren(jsx, { nurLesen: true, GeduldigesFeld: "GeduldigesFeld" });
      const offen = await jsxAusfuehren(jsx, { nurLesen: false, GeduldigesFeld: "GeduldigesFeld" });
      expect(zu.props.ankerName).toBe(anker);
      expect(zu.props.readOnly, "en lecture seule, le champ ne prend pas la frappe").toBe(true);
      expect(offen.props.readOnly, "avec le droit d'écrire, rien ne change").toBe(false);
    });
  }
});
