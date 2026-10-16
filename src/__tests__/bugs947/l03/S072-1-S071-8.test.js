// BUGS-947 / L03 — S072-1 et S071-8 (lnwMaterial.js)
//
// LA COLONNE ET LA REMARQUE LISAIENT DEUX REGLES DIFFERENTES.
// `istAmTag` tient le materiel pour PRESENT des qu un statut est pose pour CE
// jour (`statusProTag[t]`), meme sans periode ni mode : `spaltenAmTag`
// remplissait donc la colonne. Mais `bemerkungBefund` posait les gardes
// von/bis/modus AVANT cette question, envoyait la commande dans `offen` et ne
// l ecrivait JAMAIS dans la remarque. Le document partait avec une colonne
// remplie et une remarque qui ignorait le MEME materiel.
import { describe, it, expect } from "vitest";
import {
  bemerkungBefund, spaltenAmTag, VORLAGE, MATERIAL_MODUS, MATERIAL_STATUS,
} from "../../../lib/lnwMaterial.js";

const TAG = "2026-06-17";
/** Une commande SANS periode ni mode, mais avec un statut pose pour le jour. */
const nurStatus = { artikel: "sh2", menge: 2, statusProTag: { [TAG]: MATERIAL_STATUS.AUFBAU } };
/** La meme commande, complete. */
const vollstaendig = { artikel: "sh2", menge: 2, von: "2026-06-15", bis: "2026-06-20", modus: MATERIAL_MODUS.AUFENTHALT };

describe("S072-1 / S071-8 — un statut pose pour le jour repond avant les gardes", () => {
  it("la colonne EST remplie — c est le constat du rapport", () => {
    const r = spaltenAmTag({ vorlage: VORLAGE.FWD, tag: TAG, material: [nurStatus] });
    const remplie = r.spalten.filter((s) => s.wert != null);
    expect(remplie).toHaveLength(1);
    expect(remplie[0].wert).toBe(2);
  });

  it("et la remarque la porte enfin, au lieu de la jeter dans « offen »", () => {
    const r = bemerkungBefund({ vorlage: VORLAGE.FWD, tag: TAG, material: [nurStatus] });
    expect(r.text).toBe("2 x Sh2, Aufbau");
    expect(r.posten).toEqual(["2 x Sh2"]);
    expect(r.offen).toEqual([]);
  });

  it("une commande SANS statut du jour ET sans periode se reclame toujours", () => {
    const r = bemerkungBefund({ vorlage: VORLAGE.FWD, tag: TAG, material: [{ artikel: "eg", menge: 2 }] });
    expect(r.offen.map((o) => o.feld)).toEqual(["material.zeitraum"]);
    expect(r.text).toBe("");
  });

  it("une commande sans MODE seulement se reclame toujours", () => {
    const r = bemerkungBefund({
      vorlage: VORLAGE.FWD, tag: TAG,
      material: [{ artikel: "wgh", menge: 1, von: "2026-06-15", bis: "2026-06-20", modus: "" }],
    });
    expect(r.offen.map((o) => o.feld)).toEqual(["material.modus"]);
  });

  it("une commande complete se comporte comme avant", () => {
    const r = bemerkungBefund({ vorlage: VORLAGE.FWD, tag: TAG, material: [vollstaendig] });
    expect(r.text).toBe("2 x Sh2, Vorhaltung");
    expect(r.offen).toEqual([]);
  });

  it("un statut pose pour un AUTRE jour ne rend pas le materiel present", () => {
    const autre = { artikel: "sh2", menge: 2, statusProTag: { "2026-06-18": MATERIAL_STATUS.AUFBAU } };
    const r = bemerkungBefund({ vorlage: VORLAGE.FWD, tag: TAG, material: [autre] });
    expect(r.text).toBe("");
    // Et la garde de la periode reprend la main : le manque se dit.
    expect(r.offen.map((o) => o.feld)).toEqual(["material.zeitraum"]);
  });
});
