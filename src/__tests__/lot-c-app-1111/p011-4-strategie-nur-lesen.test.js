// P011-4 (mineur) — « Reihenfolge der Vorschläge » : en lecture seule, le choix était accepté puis
// retombait en silence. Attendu : la liste est grisée.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

describe("LOT C · P011-4 — un choix qu'on ne peut pas poser n'est pas offert", () => {
  it("JosanWahl de la stratégie : disabled en lecture seule, ouvert sinon", async () => {
    const jsx = jsxElement("JosanWahl", "strategieWaehlen(e.target.value)", { nurKopf: true });
    const zu = await jsxAusfuehren(jsx, { nurLesen: true, JosanWahl: "JosanWahl", strategie: "ausgewogen", tt: (x) => x });
    const offen = await jsxAusfuehren(jsx, { nurLesen: false, JosanWahl: "JosanWahl", strategie: "ausgewogen", tt: (x) => x });
    expect(zu.props.disabled).toBe(true);
    expect(offen.props.disabled).toBe(false);
    expect(zu.props.value).toBe("ausgewogen");
  });
});
