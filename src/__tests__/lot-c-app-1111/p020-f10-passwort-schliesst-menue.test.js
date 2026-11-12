// P020-F10 — au téléphone, ☰ › « Passwort ändern » ouvrait la fenêtre SOUS le menu resté ouvert.
// Attendu : le menu se ferme, puis la fenêtre s'ouvre.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

describe("LOT C · P020-F10 — « Passwort ändern » ferme le menu", () => {
  it("le clic ferme le menu puis ouvre la fenêtre du mot de passe", async () => {
    const rufe = [];
    const el = await jsxAusfuehren(jsxElement("button", 'aria-label={tt("Passwort ändern")}', { nurKopf: true }),
      { tt: (x) => x, setMenuOpen: (x) => rufe.push(["menu", x]), setPwModal: (x) => rufe.push(["pw", x]) });
    el.props.onClick();
    expect(rufe).toEqual([["menu", false], ["pw", true]]);
  });
});
