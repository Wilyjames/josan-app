// BUGS-947 / L03 — S072-2, S072-3 et S072-4 (lnwMaterial.js)
//
// UN STATUT ECRIT EN FIN DE REMARQUE SE LIT COMME COMMUN A TOUS.
// `statusse` n enregistre que les statuts NON VIDES. Un « Aufbau » melange a
// des postes decides SANS statut (OHNE_STATUS) donnait donc
// `statusse.length === 1`, et le mot s imprimait UNE fois a la fin :
// « 1 x Sh2, 4 x WGH Vorhaltung » se lit comme si LES DEUX etaient en
// Vorhaltung. La regle des manuels dit l inverse : « un statut commun a tous
// s ecrit UNE fois, en fin ; des statuts qui diffèrent s ecrivent chacun
// JUSTE APRES la quantite de son materiel ». Il n est commun a tous que si
// TOUS les postes en portent un.
import { describe, it, expect } from "vitest";
import {
  bemerkungBefund, VORLAGE, MATERIAL_MODUS, MATERIAL_STATUS, OHNE_STATUS,
} from "../../../lib/lnwMaterial.js";

const TAG = "2026-06-17";
const b = (o) => ({ von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT, ...o });
const texte = (material, freitext) => bemerkungBefund({ vorlage: VORLAGE.FWD, tag: TAG, material, freitext }).text;

describe("S072-2 / S072-3 / S072-4 — un statut ne vaut pour tous que si tous l ont", () => {
  it("un statut melange a un poste SANS statut s ecrit apres SA quantite", () => {
    const t = texte([
      b({ artikel: "sh2", menge: 1 }),
      b({ artikel: "wgh", menge: 4, statusProTag: { [TAG]: OHNE_STATUS } }),
    ]);
    expect(t).toBe("1 x Sh2 Vorhaltung, 4 x WGH");
    // Et surtout PAS la forme d avant, qui attribuait le statut aux deux.
    expect(t).not.toBe("1 x Sh2, 4 x WGH, Vorhaltung");
  });

  it("le meme cas avec Aufbau — S072-2 et S072-3 sont la meme faute", () => {
    const t = texte([
      b({ artikel: "sh2", menge: 1, statusProTag: { [TAG]: MATERIAL_STATUS.AUFBAU } }),
      b({ artikel: "wgh", menge: 4, statusProTag: { [TAG]: OHNE_STATUS } }),
    ]);
    expect(t).toBe("1 x Sh2 Aufbau, 4 x WGH");
  });

  it("le meme cas avec Vorhaltung — S072-4", () => {
    const t = texte([
      b({ artikel: "sh2", menge: 1, statusProTag: { [TAG]: MATERIAL_STATUS.VORHALTUNG } }),
      b({ artikel: "wgh", menge: 4, statusProTag: { [TAG]: OHNE_STATUS } }),
    ]);
    expect(t).toBe("1 x Sh2 Vorhaltung, 4 x WGH");
  });

  it("UN STATUT VRAIMENT COMMUN s ecrit toujours UNE fois, en fin", () => {
    const t = texte([b({ artikel: "sh2", menge: 1 }), b({ artikel: "wgh", menge: 4 })]);
    expect(t).toBe("1 x Sh2, 4 x WGH, Vorhaltung");
  });

  it("deux statuts DIFFERENTS s ecrivent chacun apres sa quantite, comme avant", () => {
    const t = texte([
      b({ artikel: "sh2", menge: 1, statusProTag: { [TAG]: MATERIAL_STATUS.AUFBAU } }),
      b({ artikel: "wgh", menge: 4, statusProTag: { [TAG]: MATERIAL_STATUS.ABBAU } }),
    ]);
    expect(t).toBe("1 x Sh2 Aufbau, 4 x WGH Abbau");
  });

  it("aucun statut du tout : les quantites seules, et jamais deux virgules vides", () => {
    const t = texte([
      b({ artikel: "sh2", menge: 1, statusProTag: { [TAG]: OHNE_STATUS } }),
      b({ artikel: "wgh", menge: 4, statusProTag: { [TAG]: OHNE_STATUS } }),
    ]);
    expect(t).toBe("1 x Sh2, 4 x WGH");
  });

  it("le texte libre reste en queue dans les deux formes", () => {
    expect(texte([b({ artikel: "sh2", menge: 1 }), b({ artikel: "wgh", menge: 4 })], "P-Hinweis"))
      .toBe("1 x Sh2, 4 x WGH, P-Hinweis, Vorhaltung");
    expect(texte([
      b({ artikel: "sh2", menge: 1 }),
      b({ artikel: "wgh", menge: 4, statusProTag: { [TAG]: OHNE_STATUS } }),
    ], "P-Hinweis")).toBe("1 x Sh2 Vorhaltung, 4 x WGH, P-Hinweis");
  });
});
