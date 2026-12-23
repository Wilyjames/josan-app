// A6-LEITUNG · 23.12.2026 · Los 2 : die Karte im Radar sagt, wer verantwortlich ist, auch wenn der Fakt vom Server kommt.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EntscheidungsSicht from "../../modules/koordination/components/EntscheidungsSicht.jsx";
import { faktAlsEintrag } from "../../modules/zwillingZustand/zustand.js";
const text = (f) => renderToStaticMarkup(createElement(EntscheidungsSicht, { fakten: [f], gelesen: true, istErreichbar: () => true, onOeffnen: () => {} })).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");

describe("Radar : ein Fakt des Servers", () => {
  it("LN fehlt, 16 Fälle : Verantwortlicher und Auswirkung aus der Regel, Baustelle « mehrere »", () => {
    const t = text(faktAlsEintrag({ id: "a", regel: "ln_fehlt", schwere: "rot", titel: "LN fehlt", quelle: "kompass", daten: { anzahl: 16 } }, null));
    expect(t).toMatch(/Verantwortlich\|[^|]*LN-Management\|/);
    expect(t).toContain("Auswirkung|Geld · Ohne Leistungsnachweis kann keine Rechnung raus|");
    expect(t).toContain("Baustelle|mehrere, siehe Liste|");
    expect(t).toContain("|Kritisch|");
  });
  it("ein Hinweis ist kein « nicht gemessen », und kein Zeichenname steht im Titel", () => {
    const t = text(faktAlsEintrag({ id: "b", regel: "unbekannt_x", schwere: "info", titel: "LV fast verbraucht", quelle: "x", daten: {} }, null));
    expect(t).toContain("|Zur Info|");
    expect(t).not.toContain("nicht gemessen");
    expect(t).not.toMatch(/\|info\|/);
    expect(t).toContain("Verantwortlich|noch niemand|");
  });
});
