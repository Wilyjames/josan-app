// C4 23.12 — « – » statt 0, wenn nichts gelesen wurde ; ein gelesenes 0 bleibt 0.
import { afterEach, describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import GeleseneZahl, { LeereListeStattZahl } from "../GeleseneZahl.jsx";
import PlanNichtGelesen from "../PlanNichtGelesen.jsx";

const faellt = (k) => leseFehlerMelden(k, new Error("Störung (Bank)"));
afterEach(() => _leseFehlerVergessen());
describe("GeleseneZahl", () => {
  it("alles gelesen : die Zahl, auch 0", () => { expect(r(h(GeleseneZahl, { n: 0, quelle: "state:antraege" }))).toBe("0"); expect(r(h(GeleseneZahl, { n: 0, wochen: [] }))).toBe("0"); });
  it("die Quelle gefallen : 0 wird –, 3 bleibt 3 ; eine andere Quelle : 0 bleibt 0", () => {
    faellt("state:antraege"); expect(r(h(GeleseneZahl, { n: 0, quelle: "state:antraege" }))).toBe("–"); expect(r(h(GeleseneZahl, { n: 3, quelle: "state:antraege" }))).toBe("3"); expect(r(h(GeleseneZahl, { n: 0, quelle: "state:msgs" }))).toBe("0");
  });
  it("Summe über den Plan : ohne Plan keine Zahl", () => { faellt("plan:index"); expect(r(h(GeleseneZahl, { n: 0, wochen: [] }))).toBe("–"); });
});
describe("Leer oder nicht gelesen", () => {
  it("gelesen : der Inhalt ; gefallen : der Hinweis mit « Erneut laden »", () => {
    const liste = () => r(h(LeereListeStattZahl, { quelle: "app:stammdaten", leer: true }, "Keine Mitarbeiter.")), plan = () => r(h(PlanNichtGelesen, { weeks: [] }, "Noch keine Baustellen"));
    expect(liste()).toBe("Keine Mitarbeiter."); expect(plan()).toBe("Noch keine Baustellen");
    faellt("app:stammdaten"); faellt("plan:index");
    expect(liste()).toContain("Erneut laden"); expect(liste()).not.toContain("Keine Mitarbeiter"); expect(plan()).toContain("Erneut laden"); expect(plan()).not.toContain("Noch keine Baustellen");
  });
});
