// JUMEAU-2 25.12.2026 : ohne das Recht zu schließen kein toter Knopf ; alles geprüft → ein Druck gibt den Fall der Geschäftsführung. Daten erfunden.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SchliessenLassen from "../components/SchliessenLassen.jsx";
import { folgenVorGesteSetzen } from "../../zwillingFolgen/schalter.js";
import { nkFehlendeSchritte } from "../../../lib/audit/nichtkonformitaeten.js";
import { loesungMit } from "../../../lib/zwilling/loesen/register.js";
const offen = { id: "e1", titel: "Übung", massnahmen: [] };
const fertig = { ...offen, bewertung: { schwere: "leicht", wesentlich: false }, sofortmassnahme: { text: "x" }, ursache: { warum: ["a", "b", "c", "d", "e"], ergebnis: "e" }, massnahmen: [{ id: "m", text: "x", gemeldetAm: "2026-12-25" }], wirksamkeit: { wirksam: true, nachweis: "x" } };
const zeig = (n, darf) => renderToStaticMarkup(<SchliessenLassen n={n} darf={darf}><b>alt</b></SchliessenLassen>);
afterEach(() => folgenVorGesteSetzen(null));
describe("Dossier schließen ohne das Recht", () => {
  it("Schlüssel aus, oder mit dem Recht : wie gestern", () => { folgenVorGesteSetzen(false); expect(zeig(offen, false)).toBe("<b>alt</b>"); folgenVorGesteSetzen(true); expect(zeig(offen, true)).toBe("<b>alt</b>"); });
  it("fehlt ein Schritt : nichts ; alles geprüft : die Geschäftsführung", () => {
    folgenVorGesteSetzen(true); expect(zeig(offen, false)).toBe(""); expect(nkFehlendeSchritte(fertig).filter((s) => s !== "abschluss")).toEqual([]); expect(zeig(fertig, false)).toContain("Geschäftsführung schließen lassen");
  });
  it("die Lösung gibt es für QM, und sie sagt « schließen », nicht « bewerten »", () => { expect(loesungMit("weiter-leitung-abweichung", "abweichung", [{ id: "abweichung:e1", name: "Übung, alles geprüft" }], { drole: "qm" }).loesung.wirkung()).toContain("Abweichung schließen"); expect(loesungMit("weiter-leitung-abweichung", "abweichung", [{ id: "abweichung:e1", name: "Übung" }], { drole: "qm" }).loesung.porte).toBe("hinweisGeben"); });
});
