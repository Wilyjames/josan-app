// BUGS-947 / L03 — S071-1, S071-2, S071-6 et S071-7 (lnwMaterial.js, LOW)
//
// S071-1 et S071-2 : `pauseMinuten` ajoutait un jour entier des que la duree
//   etait nulle OU negative. « 07:00-07:00 », la faute de frappe courante, se
//   lisait comme une garde de VINGT-QUATRE heures et rendait 60 minutes de
//   pause. L en-tete de la fonction promet `null` pour une duree inconnue.
// S071-6 : `Map.set` ecrase. Deux lignes declarees pour le MEME article ne
//   gardaient que la DERNIERE : 4 + 2 devenait 2, et le Nachweis
//   sous-declarait au donneur d ordre.
// S071-7 : un article qui a BIEN une colonne mais dont la quantite est
//   inconnue portait le motif « ohne_spalte » — l ecran accusait le
//   formulaire au lieu de la quantite.
import { describe, it, expect } from "vitest";
import {
  pauseMinuten, gemeldetTabelle, spaltenAmTag, VORLAGE, MATERIAL_MODUS,
} from "../../../lib/lnwMaterial.js";

describe("S071-1 / S071-2 — une fin identique au debut n est pas une garde de 24 h", () => {
  it("07:00-07:00 vaut une duree INCONNUE, pas soixante minutes de pause", () => {
    expect(pauseMinuten("07:00", "07:00")).toBeNull();
    expect(pauseMinuten("00:00", "00:00")).toBeNull();
  });

  it("le franchissement de minuit reste traite comme avant", () => {
    expect(pauseMinuten("22:00", "06:30")).toBe(30);   // 8 h 30
    expect(pauseMinuten("21:00", "09:45")).toBe(60);   // 12 h 45
  });

  it("une journee normale ne bouge pas", () => {
    expect(pauseMinuten("07:00", "15:30")).toBe(30);   // 8 h 30
    expect(pauseMinuten("06:00", "18:30")).toBe(60);   // 12 h 30
    expect(pauseMinuten("07:00", "17:00")).toBe(30);   // 10 h pile
    expect(pauseMinuten("07:00", "17:01")).toBe(60);   // 10 h 01
  });

  it("une heure illisible reste inconnue", () => {
    expect(pauseMinuten("", "15:30")).toBeNull();
    expect(pauseMinuten("25:99", "15:30")).toBeNull();
  });
});

describe("S071-6 — deux lignes du meme article sont deux quantites du meme article", () => {
  it("elles s additionnent au lieu de s ecraser", () => {
    const { mengen } = gemeldetTabelle([{ artikel: "sh2", menge: 4 }, { artikel: "sh2", menge: 2 }]);
    expect(mengen.get("sh2")).toBe(6);
  });

  it("les metres aussi", () => {
    const { meter } = gemeldetTabelle([{ artikel: "fa", meter: 200 }, { artikel: "fa", meter: 150 }]);
    expect(meter.get("fa")).toBe(350);
  });

  it("une ligne sans quantite n entre toujours pas", () => {
    const { mengen } = gemeldetTabelle([{ artikel: "sh2", menge: 4 }, { artikel: "sh2", menge: "" }]);
    expect(mengen.get("sh2")).toBe(4);
  });

  it("deux articles differents restent deux lignes", () => {
    const { mengen } = gemeldetTabelle([{ artikel: "sh2", menge: 4 }, { artikel: "wgh", menge: 2 }]);
    expect(mengen.get("sh2")).toBe(4);
    expect(mengen.get("wgh")).toBe(2);
  });
});

describe("S071-7 — le motif nomme ce qui manque vraiment", () => {
  it("un article AVEC colonne mais SANS quantite dit « ohne_menge »", () => {
    const r = spaltenAmTag({
      vorlage: VORLAGE.FWD, tag: "2026-06-17",
      material: [{ artikel: "sh2", von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT }],
    });
    expect(r.nurBemerkung).toHaveLength(1);
    expect(r.nurBemerkung[0].grund).toBe("ohne_menge");
    expect(r.nurBemerkung[0].spalte).toBe("sh2");
  });

  it("un article SANS colonne dans ce gabarit dit toujours « ohne_spalte »", () => {
    const r = spaltenAmTag({
      vorlage: VORLAGE.FWD, tag: "2026-06-17",
      material: [{ artikel: "eg", menge: 2, von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT }],
    });
    expect(r.nurBemerkung[0].grund).toBe("ohne_spalte");
    expect(r.nurBemerkung[0].spalte).toBeNull();
  });

  it("un article hors catalogue dit toujours « unbekannter_artikel »", () => {
    const r = spaltenAmTag({
      vorlage: VORLAGE.FWD, tag: "2026-06-17",
      material: [{ artikel: "p-nicht-im-katalog", menge: 2, von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT }],
    });
    expect(r.nurBemerkung[0].grund).toBe("unbekannter_artikel");
  });
});
