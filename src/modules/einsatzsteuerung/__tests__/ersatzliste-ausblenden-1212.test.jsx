// 12.12.2026 · propriétaire : la liste « Ersatz in dieser Woche » n'est plus voulue.
// Clé plan:ersatzliste_ausblenden_1212 — AN : rien n'est rendu ; AUS : l'écran d'avant, à l'octet.
import { describe, it, expect, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ErsatzListe, { ERSATZLISTE_AUSBLENDEN } from "../components/ErsatzListe.jsx";
import { ersatzListe } from "../ersatzListe.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
afterAll(() => schalterLeserSetzen(null));

const tag = (gemeldet, abgerechnet) => ({ gemeldet, abgerechnet, funktion: "SIPO" });
const woche = () => ({
  tag: "14.12-20.12.37",
  blocks: [{ titles: ["Baustelle X", "", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00 - 18:00" }, {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [tag("Person A", "Person B"), {}, {}, {}, {}, {}, {}] }] }],
});

describe("plan:ersatzliste_ausblenden_1212", () => {
  it("la semaine de test a bien un Ersatz (sinon le banc ne prouve rien)", () => {
    expect(ersatzListe(woche()).anzahl).toBeGreaterThan(0);
  });
  it("AUS (absente, « aus », carte illisible) : la liste est rendue comme avant", () => {
    schalterLeserSetzen(null);
    const vorher = renderToStaticMarkup(createElement(ErsatzListe, { woche: woche() }));
    expect(vorher).toContain("plan-ersatz");
    schalterLeserSetzen(() => ({ [ERSATZLISTE_AUSBLENDEN]: "aus" }));
    expect(renderToStaticMarkup(createElement(ErsatzListe, { woche: woche() }))).toBe(vorher);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(renderToStaticMarkup(createElement(ErsatzListe, { woche: woche() }))).toBe(vorher);
  });
  it("AN : rien n'est rendu", () => {
    schalterLeserSetzen(() => ({ [ERSATZLISTE_AUSBLENDEN]: "an" }));
    expect(renderToStaticMarkup(createElement(ErsatzListe, { woche: woche() }))).toBe("");
  });
});
