// Z3 24.12.2026 — Mangel aus dem Kontrollbogen : lesbar, ohne Kennungen ; und die Bitte um den Bogen.
import { it, expect } from "vitest"; import { createElement as h } from "react"; import { renderToStaticMarkup } from "react-dom/server";
import { nkBeschreibungLesen, bitteId } from "../../../lib/audit/nkBeschreibung1224.js"; import NkBeschreibung from "../components/NkBeschreibung.jsx"; import BogenBitte from "../../projekte/components/BogenBitte.jsx";
const ROH = "Zaun fehlt\nAbschnitt 8\nBogen dok-ab12 (Version 1)\nFotos: kontrolle-1-a, kontrolle-2-b";
it("la phrase, l'Abschnitt, les photos ; jamais une Kennung à l'écran", () => {
  expect(nkBeschreibungLesen(ROH)).toEqual({ text: "Zaun fehlt", abschnitt: "8", fotos: ["kontrolle-1-a", "kontrolle-2-b"] }); expect(nkBeschreibungLesen(ROH, "Kontrolle: Zaun fehlt").text).toBe("");
  expect(nkBeschreibungLesen(ROH.replace(/\n/g, " "))).toEqual(nkBeschreibungLesen(ROH)); expect(nkBeschreibungLesen("Abschnitt 3 der Strecke ist nass")).toEqual({ text: "Abschnitt 3 der Strecke ist nass", abschnitt: "", fotos: [] });
  const t = renderToStaticMarkup(h(NkBeschreibung, { text: ROH, titel: "Kontrolle: Zaun fehlt" })); expect(t).toContain("Aus dem Kontrollbogen, Abschnitt 8"); expect(t).not.toMatch(/dok-ab12|kontrolle-1-a/);
});
it("wer den Bogen nicht anlegen darf, bekommt einen Knopf statt einer Absage", () => {
  const t = renderToStaticMarkup(h(BogenBitte, { kennung: "KW52|1|3", wo: "Hanau, 24.12.2026" })); expect(t).toContain("Einsatzleitung um den Bogen bitten"); expect(bitteId("KW52|1|3")).toBe("kontrollbogen-bitte:KW52|1|3");
});
