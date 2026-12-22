import { describe, it, expect } from "vitest";
import { modell } from "../berichte.js";
import { opt, ohne, vertragPruefen, obj, bed, gesten, ohneQuelle, GELESEN, MO } from "./_welt.js";
const M = modell(opt());
describe("Berichte et LN-Management : chaque heure est-elle prouvée ?", () => {
  it("le trajet de la preuve ; les semaines passées restent visibles", () => {
    const t = vertragPruefen(M);
    expect(obj(M, `ln:${MO}:0-0`)).toMatchObject({ stufe: "pruefung", verantwortlich: "LN-Management", stunden: 16 }); expect(gesten(obj(M, `ln:${MO}:0-0`))).toEqual(["ln_pruefen"]);
    expect(obj(M, `ln:${MO}:0-1`)).toMatchObject({ stufe: "offen", verantwortlich: "Anna Muster", grund: "Leistungsnachweis fehlt." }); expect(gesten(obj(M, `ln:${MO}:0-1`))).toEqual(["ln_anfordern"]);
    const alt = obj(M, "ln-woche:2026-12-07:0:nord"); expect(alt).toMatchObject({ stufe: "korrektur", zustand: "blockiert", stunden: 32 }); expect(alt.grund).toBe("1 Tag fehlt, 1 Tag abgelehnt: Unterschrift unleserlich."); expect(gesten(alt)).toEqual(["ln_anfordern", "ln_nachfassen"]);
    expect(t).not.toMatch(/2 Tag /); expect(obj(M, `ln:${MO}:0-2`)).toMatchObject({ stufe: "kommt", zustand: "ohne", gesten: [] });   // la Schicht d'aujourd'hui n'est pas encore due
  });
  it("un refus dit la raison du LN-Management", () => {
    const lnStaende = [{ montag: MO, bi: 0, d: 0, st: "abgelehnt", motiv: "Unterschrift unleserlich" }], o = obj(modell(opt({ gelesen: { ...GELESEN, lnStaende } })), `ln:${MO}:0-0`);
    expect(o).toMatchObject({ stufe: "korrektur", zustand: "blockiert", grund: "Abgelehnt: Unterschrift unleserlich" }); expect(gesten(o)).toEqual(["ln_nachfassen"]);
  });
  it("une pièce qui couvre plusieurs jours, une signature dans l'app et la croix du plan comptent", () => {
    const lnStaende = [{ montag: MO, bi: 0, d: 0, st: "geprueft", von: "2026-12-14", bis: "2026-12-15" }], A = modell(opt({ gelesen: { ...GELESEN, lnStaende } }));
    expect(obj(A, `ln:${MO}:0-1`)).toMatchObject({ stufe: "fertig", zustand: "ok", gesten: [] }); expect(bed(obj(A, `ln:${MO}:0-1`), "eingereicht").name).toMatch(/für mehrere Tage/);
    const B = modell(opt({ gelesen: { ...GELESEN, lnStaende: [], lnDigital: [{ montag: MO, bi: 0, d: 0, st: "unterschrieben" }, { montag: MO, bi: 0, d: 1, st: "abgeleitet" }] } }));
    expect(obj(B, `ln:${MO}:0-0`).stufe).toBe("fertig"); expect(gesten(obj(B, `ln:${MO}:0-1`))).toEqual(["ln_unterschrift"]);
    const weeks = structuredClone(GELESEN.weeks); weeks[1].blocks[0].days[1].ln = "X"; expect(obj(modell(opt({ gelesen: { ...GELESEN, weeks } })), `ln:${MO}:0-1`).stufe).toBe("fertig");
  });
  it("registre ou signatures non lus : jamais « fehlt », une place à part", () => {
    for (const q of ["lnStaende", "lnDigital"]) { const o = obj(modell(opt({ gelesen: ohne(q) })), `ln:${MO}:0-1`); expect(o).toMatchObject({ zustand: "ohne", stufe: "offen", grund: "Leistungsnachweis: nicht gelesen.", gesten: [] }); }
    ohneQuelle(modell, ["lnStaende", "lnDigital", "tbStand", "bestaetigungen"]);
  });
  it("Tagesberichte : le nom par le compte relié, sinon « Konto n » ; aucun rang", () => {
    expect(obj(M, "tagesbericht:k1")).toMatchObject({ titel: "Tagesberichte Dora Demo", zustand: "offen", grund: "Offen am 15.12.2026." }); expect(gesten(obj(M, "tagesbericht:k1"))).toEqual(["erinnern"]);
    expect(obj(M, "tagesbericht:k2")).toMatchObject({ titel: "Tagesberichte Konto 2", zustand: "ok", gesten: [] });
  });
  it("chaque partie selon son écran", () => {
    expect(modell(opt({ rechte: ["ln"] })).objekte.every((o) => o.art === "beleg")).toBe(true); expect(modell(opt({ rechte: ["berichte"] })).objekte.every((o) => o.art === "dokument")).toBe(true);
  });
});
