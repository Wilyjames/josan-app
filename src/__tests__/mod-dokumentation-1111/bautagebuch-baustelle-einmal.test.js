// ============================================================
//  mod-dokumentation 3 (11.11.2026) — UNE BAUSTELLE ÉCRITE AUTREMENT DANS UN
//  FAIT DEVENAIT UNE SECONDE BAUSTELLE « OHNE PLAN ».
//
//  Les faits (Material, Kraftstoff, Fahrten, Stellungnahmen) nomment leur
//  Baustelle en texte. Le livre les rattache sans casse (`gleich`), mais la
//  liste des Baustellen « que les faits nomment » se comparait À LA LETTRE :
//  « musterbahnhof » pour « Musterbahnhof » ouvrait une seconde page qui
//  disait « keine Schicht geplant », et la même Ausgabe paraissait sous les
//  deux pages — comptée deux fois dans les Kennzahlen (« Baustellen 2 »).
// ============================================================
import { describe, it, expect } from "vitest";
import { bautagebuch } from "../../modules/dokumentation/buecher/einsatzleitung.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";
import { KW37, elWelt, kz } from "./_welt.js";

const TAG = periodeSpanne({ art: "tag", datum: "2026-09-11" });
const JETZT = new Date(2026, 8, 25, 12);
const bew = (baustelle) => ({ id: "b-" + baustelle, ts: "2026-09-11T08:00:00", typ: "ausgabe", menge: 2, artikelName: "Signalfahne", empfaenger: "Mia Muster", baustelle });
const welt = (bewegungen) => elWelt([KW37([{ titel: "Musterbahnhof", schichten: [{ d: 4, name: "Mia Muster" }] }])], { materialStore: { bewegungen } });

describe("Bautagebuch — une Baustelle, une page, quelle que soit la casse du fait", () => {
  it("« musterbahnhof » dans une Ausgabe : toujours UNE Baustelle, avec son plan", () => {
    const { buch } = bautagebuch(welt([bew("musterbahnhof")]), { spanne: TAG, jetzt: JETZT });
    expect(buch.objekte.map((o) => o.titel)).toEqual(["Musterbahnhof"]);
    expect(kz(buch)["Baustellen"]).toBe(1);
    expect(JSON.stringify(buch.objekte)).not.toContain("keine Schicht geplant");
    const mat = buch.objekte[0].bloecke.find((b) => b.titel === "Material auf dieser Baustelle");
    expect(mat.zeilen.length).toBe(1);
  });

  it("deux faits, deux casses, aucune Schicht : UNE page « ohne Plan », pas deux", () => {
    const { buch } = bautagebuch(welt([bew("Lagerplatz Süd"), bew("LAGERPLATZ SÜD")]), { spanne: TAG, jetzt: JETZT });
    expect(buch.objekte.map((o) => o.titel)).toEqual(["Lagerplatz Süd", "Musterbahnhof"]);
  });

  it("une Baustelle que seul un fait nomme garde sa page « ohne Plan » (rien n'est retiré)", () => {
    const { buch } = bautagebuch(welt([bew("Depot West")]), { spanne: TAG, jetzt: JETZT });
    expect(buch.objekte.map((o) => o.titel)).toEqual(["Depot West", "Musterbahnhof"]);
    expect(JSON.stringify(buch.objekte[0])).toContain("keine Schicht geplant");
  });
});
