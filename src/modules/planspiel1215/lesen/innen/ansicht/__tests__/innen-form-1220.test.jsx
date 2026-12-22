// fix:planspiel_innen_form_1220 — AUS = octet identique (référence calculée dans le même processus) ; AN = les trois corrections.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { innenCss } from "../stil.js";
import { anzeige1220, INNEN_FORM_1220_SCHALTER, INNEN_FORM_1220_CSS } from "../innenForm1220.js";
import { ProfilTeile } from "../profil.jsx";
import InnenAnsicht from "../InnenAnsicht.jsx";

afterEach(() => schalterLeserSetzen(null));
const an = () => schalterLeserSetzen(() => ({ [INNEN_FORM_1220_SCHALTER]: "an" }));
const profil = { ablaeufe: {}, objekte: { austausch: [{ mit: "system", gibt: 0, bekommt: 2, meldet: 0 }, { mit: "ln", name: "LN-Management", gibt: 0, bekommt: 2, meldet: 0 }] } };
const html = () => renderToStaticMarkup(<ProfilTeile innen={profil} />);

describe("fix:planspiel_innen_form_1220", () => {
  it("AUS : feuille et rendu identiques à l'octet (référence même processus)", () => {
    const css0 = innenCss(), h0 = html();
    for (const v of [undefined, "aus", "ein", "AN", true]) { schalterLeserSetzen(() => ({ [INNEN_FORM_1220_SCHALTER]: v })); expect(innenCss()).toBe(css0); expect(html()).toBe(h0); }
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(innenCss()).toBe(css0); expect(html()).toBe(h0);
    expect(h0).toContain(">system<");
  });
  it("AN : feuille = hier + CSS, « Automatisch (System) », barre non collante", () => {
    const css0 = innenCss(); an();
    expect(innenCss()).toBe(css0 + INNEN_FORM_1220_CSS);
    expect(INNEN_FORM_1220_CSS).toContain("position:static");
    expect(html()).toContain("Automatisch (System)"); expect(html()).not.toContain(">system<"); expect(html()).toContain("LN-Management");
  });
  it("AN : aucun mot de code en secours ; les titres lisibles ne bougent pas", () => {
    expect(anzeige1220("ersatz_schichten_suchen")).toBe("Ersatz schichten suchen");
    expect(anzeige1220("element:kraftstoff")).toBe("Element kraftstoff");
    expect(anzeige1220("gesteId")).toBe("Geste id");
    for (const s of ["Kraftstoff", "LN-Management", "Geschäftsführung", "Tankbeleg prüfen", ""]) expect(anzeige1220(s)).toBe(s);
    an();
    const m = renderToStaticMarkup(<InnenAnsicht titel="Kraftstoff" innen={{ gesten: [{ gesteId: "tank_beleg_pruefen" }] }} />);
    expect(m).not.toContain("tank_beleg_pruefen");
  });
  // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
});
