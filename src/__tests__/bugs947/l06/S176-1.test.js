// BUGS-947 · L06 · S176-1 — LE FORMULAIRE QR REPROPOSAIT TOUTE LA QUANTITE.
//
// `geplanteAusgabe` prepose la Menge du formulaire QR : le PLANIFIE moins ce
// qui est deja dehors sur cette Baustelle. Quand il ne reste RIEN, ce calcul
// vaut 0 — et le repli `Math.max(0, …) || geplant` reprenait alors la quantite
// PLANIFIEE ENTIERE. Les 8 pieces etaient toutes sorties, le formulaire
// reproposait 8 : un clic de plus et 8 pieces partaient une seconde fois,
// sans un mot. C'est du materiel qui disparait du Lager.
//
// On compte donc les pieces AVANT (ce qui est dehors) et APRES (ce que le
// formulaire propose d'ajouter).
import { describe, it, expect } from "vitest";
import { geplanteAusgabe, artikelStand } from "../../../modules/material/logic.js";

const ARTIKEL = { id: "a8", name: "Absperrgitter", kategorie: "absperrung", bestand: 20 };
const WOCHEN = [{
  tag: "05.10-11.10", monday: "2026-10-05",
  blocks: [{
    titles: ["Bf Altona", "", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1" }, {}, {}, {}, {}, {}, {}],
    mat: [{ tag: 0, artikelId: ARTIKEL.id, name: ARTIKEL.name, menge: 8 }],
  }],
}];
const NOW = new Date("2026-10-05T09:00:00Z");
const ausgabe = (menge, id) => ({
  id, artikelId: ARTIKEL.id, typ: "ausgabe", baustelle: "Bf Altona", menge,
  empfaenger: "Marek", wer: "Lager", ts: "2026-10-05T06:00:00Z",
});

describe("S176-1 · zero restant ne repropose plus la quantite entiere", () => {
  it("rien de sorti : le formulaire propose les 8 planifiees", () => {
    const v = geplanteAusgabe(ARTIKEL, WOCHEN, [], NOW);
    expect(v).toMatchObject({ baustelle: "Bf Altona", menge: 8 });
  });

  it("3 sur 8 dehors : le formulaire propose les 5 qui restent", () => {
    const bew = [ausgabe(3, "b1")];
    expect(artikelStand(ARTIKEL, bew).jeBaustelle["Bf Altona"]).toBe(3);
    expect(geplanteAusgabe(ARTIKEL, WOCHEN, bew, NOW).menge).toBe(5);
  });

  it("LE COMPTE DES PIECES : les 8 sont dehors, le formulaire propose 0", () => {
    const bew = [ausgabe(8, "b1")];
    // AVANT : les 8 pieces planifiees sont deja sorties sur cette Baustelle.
    const draussen = artikelStand(ARTIKEL, bew).jeBaustelle["Bf Altona"];
    expect(draussen).toBe(8);

    // APRES : le formulaire ne propose plus RIEN — pas une seconde fois 8.
    const v = geplanteAusgabe(ARTIKEL, WOCHEN, bew, NOW);
    expect(v.menge).toBe(0);
    expect(v.menge).not.toBe(8);

    // Et le total qui PARTIRAIT en validant ce formulaire ne depasse pas le plan.
    expect(draussen + v.menge).toBe(8);
  });

  it("plus que planifie dehors (8 + 2 en trop) : le formulaire propose 0, jamais un negatif", () => {
    const bew = [ausgabe(8, "b1"), ausgabe(2, "b2")];
    const v = geplanteAusgabe(ARTIKEL, WOCHEN, bew, NOW);
    expect(v.menge).toBe(0);
  });

  it("une AUTRE Baustelle ne retient rien : le plan reste entier", () => {
    const bew = [{ ...ausgabe(8, "b1"), baustelle: "Bf Harburg" }];
    expect(geplanteAusgabe(ARTIKEL, WOCHEN, bew, NOW).menge).toBe(8);
  });
});
