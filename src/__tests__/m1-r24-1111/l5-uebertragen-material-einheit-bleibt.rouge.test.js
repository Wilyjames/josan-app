// ============================================================
//  M1.r24 · lot 5 — ÜBERTRAGEN « ÜBERSCHREIBEN » D'UNE LIGNE DE MATÉRIEL NE
//  REND PAS LA CIBLE ÉGALE À LA SOURCE.
//
//  Une ligne de matériel naît sans champ `einheit` (legacy/App.jsx `addMat` :
//  {tag, artikelId, name, menge, status, standort}) ; l'unité ne s'ajoute que
//  quand on la choisit. `aenderungUebertragen` ne recopie que les champs que la
//  SOURCE porte (`Object.keys(kopie)`) : l'unité de la cible survit à
//  l'écrasement (seul `boxen` est retiré). `postenWert` compare pourtant
//  l'unité : le poste reste « abweichend » après le report.
//  Wortlaut 549 : « chaque poste dit sur combien des jours choisis il diffère
//  ENCORE, de sorte qu'un report déjà fait ne se redemande pas » ; mode
//  « écraser » : la cible prend la valeur de la source.
// ============================================================
import { describe, it, expect } from "vitest";
import { aenderungUebertragen, zielStand, UEB_MODUS } from "../../lib/aenderungUebertragen.js";

describe("lot 5 · Übertragen « Überschreiben » d'une ligne de matériel", () => {
  it("après le report, la ligne cible vaut la source (5, sans unité) et le poste est « gleich »", () => {
    const b = {
      titles: ["BU Teststadt", "BU Teststadt", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}, {}],
      pers: [],
      mat: [
        { tag: 0, artikelId: "", name: "Absperrband", menge: "5", status: "", standort: "" },             // source : 5 (rouleaux), sans unité
        { tag: 1, artikelId: "", name: "Absperrband", menge: "300", einheit: "m", status: "", standort: "" }, // cible : 300 m
      ],
    };
    expect(zielStand(b, 0, 1, "material:0")).toBe("abweichend");
    const r = aenderungUebertragen(b, 0, 1, { posten: ["material:0"], modus: UEB_MODUS.UEBERSCHREIBEN });
    const ziel = r.block.mat.find((m) => m.tag === 1 && m.name === "Absperrband");
    expect(ziel.menge).toBe("5");
    expect(ziel.einheit || "", "« 5 » ne devient pas « 5 m »").toBe("");
    expect(zielStand(r.block, 0, 1, "material:0"), "un report fait ne se redemande pas").toBe("gleich");
  });
});
