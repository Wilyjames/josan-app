/**
 * R35 · 27.10.2026 — « Meter » EST « m ».
 *
 * Mesuré en production (session Tagesbericht, LNW-Vorbereitung « ( FSG )
 * Mannheim Bf · FWD », 20.10–01.11.2026) : la Pflichtangabe « Material FA —
 * material.meter » restait ouverte les 13 jours alors que les mètres étaient
 * saisis. Le sélecteur d'unité du plan propose « Meter » (legacy App.jsx) ;
 * `faMengen` exigeait `einheit === "m"` à la lettre. Pire, le document
 * imprimait « 100 x FA » — cent barrières au lieu de cent mètres.
 *
 * La maison a déjà la table des familles d'unités
 * (modules/material/materialName.js#einheitFamilie) : `bestellungLesen` la
 * consulte, et toute la famille mètre se lit « m ».
 */
import { describe, it, expect } from "vitest";
import { bestellungLesen, bemerkungBefund, postenText, faMengen, unterschreitungenAmTag } from "../lnwMaterial.js";
import { verbrauchAlsGemeldet } from "../../modules/material/bewegung.js";

const zeile = (einheit, extra = {}) => ({ artikel: "fa", name: "FA Normal", menge: 100, einheit,
  von: "2026-10-20", bis: "2026-11-01", modus: "aufenthalt", ...extra });
const METER_FORMEN = ["Meter", "meter", " Meter ", "Mtr", "lfm", "Laufmeter", "m"];

describe("R35 — l'unité « Meter » du plan se lit comme « m »", () => {
  it("bestellungLesen ramène toute la famille mètre à « m »", () => {
    for (const e of METER_FORMEN) expect(bestellungLesen(zeile(e)).einheit, e).toBe("m");
  });

  it("les autres unités restent telles qu'écrites, et le catalogue reste le repli", () => {
    expect(bestellungLesen(zeile("Stück")).einheit).toBe("Stück");
    expect(bestellungLesen(zeile("Rolle")).einheit).toBe("Rolle");
    expect(bestellungLesen(zeile("")).einheit).toBe("st");      // catalogue : FA = st
  });

  it("faMengen : 100 Meter donnent 100 mètres et un nombre de FA inconnu", () => {
    const z = bestellungLesen(zeile("Meter"));
    const r = faMengen(z, {});
    expect(r.meter && r.meter.menge).toBe(100);
    expect(r.stueck).toBe(null);
  });

  it("la Pflichtangabe material.meter ne s'ouvre pas, et le document dit « 100 m FA »", () => {
    for (const e of METER_FORMEN) {
      const b = bemerkungBefund({ vorlage: "FWD", material: [zeile(e)], tag: "2026-10-21", gemeldet: null });
      expect(b.offen, e).toEqual([]);
      expect(b.text, e).toBe("100 m FA, Vorhaltung");
      expect(postenText(zeile(e), { vorlage: "FWD" }), e).toBe("100 m FA");
    }
  });

  it("témoin : une FA en pièces sans mètres garde son point ouvert", () => {
    const b = bemerkungBefund({ vorlage: "FWD", material: [zeile("Stück")], tag: "2026-10-21", gemeldet: null });
    expect(b.offen.map((o) => o.feld)).toEqual(["material.meter"]);
  });

  it("l'écart du jour compare les mètres déclarés aux mètres commandés", () => {
    const u = unterschreitungenAmTag({ material: [zeile("Meter")], tag: "2026-10-21",
      gemeldet: [{ artikel: "fa", meter: 80 }] });
    const metre = u.filter((x) => x.feld === "meter");
    const piece = u.filter((x) => x.feld === "menge");
    expect(piece).toEqual([]);
    expect(metre.length).toBe(1);
    expect(metre[0].einheit).toBe("m");
  });

  it("côté déclaration : un Verbrauch du Lager en « Meter » se déclare en mètres", () => {
    for (const e of ["Meter", "lfm", "m"]) {
      const r = verbrauchAlsGemeldet({ zeilen: [{ schluessel: "k1", name: "FA Normal", einheit: e, bestaetigterVerbrauch: 100 }] },
        { zuordnung: { k1: "fa" } });
      expect(r.gemeldet, e).toEqual([{ artikel: "fa", meter: 100 }]);
    }
    const st = verbrauchAlsGemeldet({ zeilen: [{ schluessel: "k1", name: "FA", einheit: "Stück", bestaetigterVerbrauch: 4 }] },
      { zuordnung: { k1: "fa" } });
    expect(st.gemeldet).toEqual([{ artikel: "fa", menge: 4 }]);
  });

  it("bout à bout : 100 Meter commandés, 100 Meter déclarés → rien d'ouvert, « 100 m FA »", () => {
    const { gemeldet } = verbrauchAlsGemeldet({ zeilen: [{ schluessel: "k1", name: "FA Normal", einheit: "Meter", bestaetigterVerbrauch: 100 }] },
      { zuordnung: { k1: "fa" } });
    const b = bemerkungBefund({ vorlage: "FWD", material: [zeile("Meter")], tag: "2026-10-21", gemeldet });
    expect(b.offen).toEqual([]);
    expect(b.text).toBe("100 m FA, Vorhaltung");
  });
});
