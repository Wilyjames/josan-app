// ============================================================
//  AUTO-GELD (14.12.2026) HOTFIX — la fonction de bord (kern.js) : ce qui a été réglé avant l'envoi part TEL QUEL ; sans
//  surcharge, le payload d'hier À L'OCTET. Aucun appel réseau (fetch simulé, mode trocken : jamais un POST). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { voucherDaten, voucherJson, vorschauLesen, vorschauAn, mitVorschau, lauf, kategorienLesen, kategorienLauf } from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const BASIS = { voucherNummer: "TB-0a1b2c3d4e", datum: "2026-12-10", betrag: 41.7, kontaktName: "Tankstelle Süd", kategorieId: "kat-1" };
const HEUTE = '{"type":"purchaseinvoice","voucherStatus":"open","voucherNumber":"TB-0a1b2c3d4e","voucherDate":"2026-12-10","totalGrossAmount":41.70,"totalTaxAmount":6.66,"taxType":"gross","useCollectiveContact":true,"contactName":"Tankstelle Süd","remark":"Tankbeleg TB-0a1b2c3d4e","voucherItems":[{"amount":41.70,"taxAmount":6.66,"taxRatePercent":19,"categoryId":"kat-1"}]}';

describe("HOTFIX · kern.js · la surcharge « Vor dem Senden prüfen »", () => {
  it("sans surcharge (absente, null, {}) : le payload d'hier, à l'octet", () => {
    expect(voucherJson(voucherDaten(BASIS))).toBe(HEUTE);
    expect(voucherJson(voucherDaten({ ...BASIS, vorschau: null }))).toBe(HEUTE);
    expect(voucherJson(voucherDaten({ ...BASIS, vorschau: {} }))).toBe(HEUTE);
  });

  it("avec surcharge : date, Leistungsdatum (shippingDate), taux, TVA, Bemerkung — exactement", () => {
    const d = voucherDaten({ ...BASIS, vorschau: { datum: "2026-12-09", leistung_datum: "2026-12-08", mwst_satz: 7, steuer: 2.6, bemerkung: "Diesel Baustelle Ost" } });
    expect(d).toMatchObject({ voucherDate: "2026-12-09", shippingDate: "2026-12-08", totalGrossAmount: "41.70", totalTaxAmount: "2.60",
      remark: "Diesel Baustelle Ost", voucherNumber: "TB-0a1b2c3d4e", contactName: "Tankstelle Süd" });
    expect(d.voucherItems).toEqual([{ amount: "41.70", taxAmount: "2.60", taxRatePercent: 7, categoryId: "kat-1" }]);
    // taux seul : la TVA du taux (même arrondi que le serveur)
    expect(voucherDaten({ ...BASIS, vorschau: { mwst_satz: 7 } }).totalTaxAmount).toBe("2.73");
    expect(voucherDaten({ ...BASIS, vorschau: { mwst_satz: 0 } }).totalTaxAmount).toBe("0.00");
    expect(voucherJson(voucherDaten({ ...BASIS, vorschau: { bemerkung: "X" } }))).toBe(HEUTE.replace('"remark":"Tankbeleg TB-0a1b2c3d4e"', '"remark":"X"'));
  });

  it("Fälligkeit (dueDate) et Kategorie (une catégorie lue) partent telles quelles", () => {
    const d = voucherDaten({ ...BASIS, vorschau: { faellig: "2026-12-24", kategorie_id: "0a1b2c3d-1111-4222-8333-444455556666" } });
    expect(d.dueDate).toBe("2026-12-24");
    expect(d.voucherItems[0].categoryId).toBe("0a1b2c3d-1111-4222-8333-444455556666");
    expect(() => voucherDaten({ ...BASIS, vorschau: { kategorie_id: "erfunden" } })).toThrow();
  });

  it("catégories : GET seul, une fois par jour, mode réel seulement ; achats (outgo) seulement ; jamais un id inventé", async () => {
    const roh = [{ id: "0a1b2c3d-1111-4222-8333-444455556666", name: "Kraftstoff", type: "outgo", groupName: "Kfz" },
      { id: "9f8e7d6c-5555-4666-8777-888899990000", name: "Umsatz", type: "income" }, { id: "x", name: "Erfunden", type: "outgo" }];
    expect(kategorienLesen(roh)).toEqual([{ id: "0a1b2c3d-1111-4222-8333-444455556666", name: "Kraftstoff", gruppe: "Kfz" }]);
    const rufe = [];
    const f = async (url, init) => { rufe.push([url, init.method]); return { ok: true, json: async () => roh }; };
    const gemeldet = [];
    const env = { LEXOFFICE_API_KEY: "banc-ohne-echten-schluessel", LEXOFFICE_MODUS: "", LEXOFFICE_CATEGORY_ID: "" };
    expect(await kategorienLauf({ env, fetch: f, alter: null, melden: async (l) => gemeldet.push(l) })).toEqual({ kategorien: 1 });
    expect(rufe).toEqual([["https://api.lexware.io/v1/posting-categories", "GET"]]);
    expect(gemeldet[0]).toHaveLength(1);
    expect(await kategorienLauf({ env, fetch: f, alter: 3, melden: async () => {} })).toEqual({ kategorien: "frisch" });
    expect(await kategorienLauf({ env: { ...env, LEXOFFICE_MODUS: "trocken" }, fetch: f, alter: null, melden: async () => {} })).toEqual({ kategorien: "trocken" });
    expect(rufe).toHaveLength(1);
    expect(await kategorienLauf({ env, fetch: async () => ({ ok: false }), alter: null, melden: async () => {} })).toEqual({ kategorien: "fehler" });
  });

  it("une surcharge illisible LÈVE (rien ne part autrement que réglé)", () => {
    for (const v of [[], "x", { datum: "10.12.2026" }, { mwst_satz: 16 }, { steuer: -1 }, { bemerkung: "a\nb" }, { mwst_satz: 0, steuer: 1 }, { steuer: 41.7 }]) {
      expect(() => voucherDaten({ ...BASIS, vorschau: v }), JSON.stringify(v)).toThrow();
    }
    expect(vorschauLesen(null)).toEqual({});
  });

  it("clé et jonction : AUS = rien joint ; AN = la surcharge de chaque ligne", () => {
    expect(vorschauAn(null)).toBe(false);
    expect(vorschauAn({ "hotfix:lexoffice_vorschau_1214": "aus" })).toBe(false);
    expect(vorschauAn('{"hotfix:lexoffice_vorschau_1214":"an"}')).toBe(true);
    expect(mitVorschau([{ id: 1 }, { id: 2 }], { 2: { mwst_satz: 7 } })).toEqual([{ id: 1 }, { id: 2, vorschau: { mwst_satz: 7 } }]);
  });

  it("le passage (mode trocken, aucun POST) écrit au journal la forme réglée", async () => {
    const journal = [];
    const ergebnisse = [];
    const f = async () => { throw new Error("aucun appel réseau dans ce banc"); };
    await lauf({ menge: 1, env: { LEXOFFICE_API_KEY: "", LEXOFFICE_MODUS: "trocken", LEXOFFICE_CATEGORY_ID: "" }, fetch: f,
      holen: async () => [{ id: 7, beleg_id: "b", teil_id: null, voucher_nummer: "TB-0a1b2c3d4e", betrag: 41.7, beleg_datum: "2026-12-10",
        kontakt_name: "Tankstelle Süd", datei_ids: [], hochgeladen: {}, versuche: 1, vorschau: { mwst_satz: 7, bemerkung: "Diesel Ost" } }],
      ergebnis: async (id, e) => { ergebnisse.push([id, e.ergebnis]); },
      laden: async () => null, protokoll: (e) => journal.push(e) });
    expect(ergebnisse).toEqual([[7, "trocken"]]);
    const p = journal.find((e) => e.payload);
    expect(p.payload).toContain('"remark":"Diesel Ost"');
    expect(p.payload).toContain('"taxRatePercent":7');
    expect(p.payload).not.toContain("Tankstelle Süd");
  });
});
