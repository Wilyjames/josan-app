// ============================================================
//  LOT G 1 (11.11.2026) — « ce conflit touche-t-il un champ sensible ? »
//  Banc du module PUR lib/offlineSensibel.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { istSensibel, sensibleKonflikte, unterschiede, feldVon, feldName, sensibelZeilen, istSensibelGeparkt, SENSIBEL_MAX_FELDER } from "../../lib/offlineSensibel.js";

describe("LOT G 1 · quels champs sont sensibles", () => {
  it("heures, paie, argent, quantités, statut de validation : sensibles partout", () => {
    for (const pfad of ["x.von", "x.bis", "x.pause", "liste[a].betrag", "inventar[7].menge", "a.b.status", "ma.m1.stundenlohn", "anfragen[q1].liter", "z.freigegeben", "z.genehmigtAm2"])
      expect(istSensibel("state:irgendwas", pfad), pfad).toBe(true);
  });
  it("champs ordinaires : jamais sensibles, même dans un domaine sensible", () => {
    for (const pfad of ["x.notiz", "x.kommentar", "x.ts", "liste[a].bemerkung", "x.geaendertAm", "x.titel"]) {
      expect(istSensibel("state:irgendwas", pfad), pfad).toBe(false);
      expect(istSensibel("state:ist", pfad), "state:ist " + pfad).toBe(false);
      expect(istSensibel("state:fuelreq", pfad), "state:fuelreq " + pfad).toBe(false);
    }
  });
  it("dans un domaine sensible, un champ au nom inconnu est sensible (doute = on demande)", () => {
    for (const k of ["state:ist", "state:anwesen", "state:conf2", "state:lohnfreigabe", "state:lohnsaetze", "state:fuelreq", "state:finanzen", "state:material", "state:antraege", "state:sonstige_antraege", "demo:state:ist"])
      expect(istSensibel(k, "05.10.26_3_1.m1"), k).toBe(true);
    expect(istSensibel("state:projekte", "liste[p1].name")).toBe(false);
    expect(istSensibel("state:fuhrpark", "fahrzeuge[f1].kennzeichen")).toBe(false);
  });
  it("le champ est le dernier segment nommé du chemin", () => {
    expect(feldVon("KW12_0_mo.m1.bis")).toBe("bis");
    expect(feldVon("liste[a7].betrag")).toBe("betrag");
    expect(feldVon("(ganz)")).toBe("");
    expect(feldName("bis")).toBe("Ende");
    expect(feldName("sonderwert")).toBe("sonderwert");
  });
});

describe("LOT G 1 · des conflits de la fusion aux lignes de l'écran", () => {
  it("un enregistrement d'heures pris ENTIER par la fusion (atome von/bis) : seules les feuilles qui diffèrent sont dites", () => {
    const r = sensibleKonflikte("state:ist", [{ pfad: "05.10.26_3_1", meins: { von: "06:00", bis: "14:00", pause: 30, notiz: "a" }, server: { von: "06:00", bis: "13:00", pause: 30, notiz: "b" } }]);
    expect(r.felder).toEqual([{ pfad: "05.10.26_3_1.bis", feld: "bis", meins: "14:00", server: "13:00" }]);
    expect(r.weitere).toBe(0);
  });
  it("seul un champ ordinaire diffère : rien de sensible", () => {
    expect(sensibleKonflikte("state:ist", [{ pfad: "05.10.26_3_1", meins: { von: "06:00", bis: "14:00", notiz: "a", ts: 2 }, server: { von: "06:00", bis: "14:00", notiz: "b", ts: 1 } }]).felder).toEqual([]);
  });
  it("clé entière sans lecture de départ : les feuilles sensibles qui diffèrent sont dites", () => {
    const r = sensibleKonflikte("state:projekte", [{ pfad: "(ganz, ohne Ausgangsstand)", meins: { a: { betrag: 5, name: "x" } }, server: { a: { betrag: 7, name: "y" } } }]);
    expect(r.felder).toEqual([{ pfad: "a.betrag", feld: "betrag", meins: "5", server: "7" }]);
  });
  it("une valeur absente d'un côté est dite (null), jamais devinée", () => {
    const r = sensibleKonflikte("state:ist", [{ pfad: "k", meins: { von: "06:00", bis: "14:00" }, server: undefined }]);
    expect(r.felder.map((f) => [f.feld, f.meins, f.server])).toEqual([["von", "06:00", null], ["bis", "14:00", null]]);
  });
  it("borné : au plus SENSIBEL_MAX_FELDER lignes, le reste compté ; valeurs longues coupées avec « … »", () => {
    const meins = {}, server = {};
    for (let i = 0; i < 30; i++) { meins["k" + i] = { betrag: i }; server["k" + i] = { betrag: i + 1 }; }
    const r = sensibleKonflikte("state:finanzen", [{ pfad: "(ganz)", meins, server }]);
    expect(r.felder.length).toBe(SENSIBEL_MAX_FELDER);
    expect(r.weitere).toBe(30 - SENSIBEL_MAX_FELDER);
    const lang = sensibleKonflikte("state:finanzen", [{ pfad: "a.betrag", meins: "x".repeat(500), server: "y" }]).felder[0];
    expect(lang.meins.length).toBe(161);
    expect(lang.meins.endsWith("…")).toBe(true);
  });
  it("unterschiede : une liste est une feuille", () => {
    expect(unterschiede({ a: [1, 2] }, { a: [1, 3] })).toEqual([{ pfad: "a", meins: [1, 2], server: [1, 3] }]);
    expect(unterschiede({ a: 1 }, { a: 1 })).toEqual([]);
  });
  it("sensibelZeilen : lit l'entrée telle que la file la rend ; tolère l'absence de détail", () => {
    const x = { key: "state:ist", wartetAufBestaetigung: true, geparkt: { ursache: "sensibel", felder: [{ pfad: "k.bis", feld: "bis", meins: "14:00", server: "13:00" }], weitere: 2 } };
    expect(istSensibelGeparkt(x)).toBe(true);
    expect(sensibelZeilen(x)).toEqual({ zeilen: [{ feld: "bis", name: "Ende", pfad: "k.bis", meins: "14:00", server: "13:00" }], weitere: 2 });
    expect(sensibelZeilen({ geparkt: { ursache: "positionell" } })).toEqual({ zeilen: [], weitere: 0 });
    expect(istSensibelGeparkt({ wartetAufBestaetigung: true, geparkt: { ursache: "positionell" } })).toBe(false);
    expect(istSensibelGeparkt(null)).toBe(false);
  });
});
