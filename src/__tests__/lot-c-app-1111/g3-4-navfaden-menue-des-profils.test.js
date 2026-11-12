// Groupe 3 · 4 (navigation H1) — le fil d'Ariane ne recevait pas le menu FILTRÉ du profil : un profil qui
// ne voit de Koordination que « Berichte » lisait « Koordination › Berichte » alors que son menu range
// l'écran ailleurs. Attendu : <NavFaden nav={NAV}> (la pièce côté NavFaden existe : mod-navigation 3).
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

describe("LOT C · groupe 3 n°4 — le fil d'Ariane suit le menu du profil", () => {
  it("NavFaden reçoit le menu filtré (NAV), pas rien", async () => {
    const NAV = [["Protokoll & Archiv", [["berichte", "Berichte"]]]];
    const el = await jsxAusfuehren(jsxElement("NavFaden", "teile={navFaden}"), { NavFaden: "NavFaden", NAV, navFaden: [1, 2] });
    expect(el.props.nav).toBe(NAV);
    expect(el.props.teile).toEqual([1, 2]);
  });
});
