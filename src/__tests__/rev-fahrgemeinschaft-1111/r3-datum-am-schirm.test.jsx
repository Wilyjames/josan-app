// rev-fahrgemeinschaft 11.11.2026 · R3 — la carte d'un cas nomme sa Fahrt
// « am 07.09.2026 », pas « am 2026-09-07 ». Monde inventé.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setActiveLang } from "../../i18n.js";
import FgProbleme from "../../modules/fahrgemeinschaft/components/FgProbleme.jsx";

describe("R3 · la date d'un cas à l'écran", () => {
  it("FgProbleme : « am 07.09.2026 »", () => {
    setActiveLang("de");
    const html = renderToStaticMarkup(createElement(FgProbleme, {
      probleme: [{ id: "p1", fgId: "fg1", typ: "sonstiges", text: "Bruno fehlt", status: "offen" }],
      fahrgemeinschaften: [{ id: "fg1", datum: "2026-09-07", baustelle: "Worms Hbf" }],
      toast: () => {}, akteur: "EL", drole: "einsatzleiter" }));
    expect(html).toContain("07.09.2026");
    expect(html).not.toContain("2026-09-07");
  });
});
