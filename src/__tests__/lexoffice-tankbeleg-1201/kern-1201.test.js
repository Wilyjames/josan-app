// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — banc du NOYAU (supabase/functions/lexoffice-tankbeleg/kern.js), fetch simulé.
//  Aucun réseau : chaque appel passe par un faux fetch qui note URL, méthode, en-têtes et corps.
//  Données inventées seulement (aucune personne réelle, aucune clé réelle).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  LEXWARE_BASIS, STANDARD_KATEGORIE, DATEI_MAX_BYTES, modus, kategorie, inCent, steuerCent, voucherDaten, voucherJson,
  fehlerText, fehlerKlasse, verarbeiten, voucherFuerProtokoll,
} from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const KEY = "test-schluessel-ABC123xyz";
const ENV = { LEXOFFICE_API_KEY: KEY };
const VID = "0a739052-ce80-4ae6-a276-34524eec43b1";
const pdf = (n = 12) => ({ name: "x.pdf", type: "application/pdf",
  data: "data:application/pdf;base64," + Buffer.from("%PDF-" + "a".repeat(n)).toString("base64") });
const auftrag = (x = {}) => ({ voucher_nummer: "TB-0a1b2c3d4e", betrag: "50.00", beleg_datum: "2026-11-30",
  kontakt_name: "Erika Beispiel", lexoffice_voucher_id: null, datei_hochgeladen: false, versuche: 1, dateien: [pdf()], ...x });

function fauxFetch(antworten) {
  const rufe = [];
  const f = async (url, init = {}) => {
    rufe.push({ url, method: init.method, headers: init.headers, body: init.body });
    const a = antworten.shift();
    if (!a) throw new Error("unerwarteter Aufruf " + url);
    if (a === "netz") throw new TypeError("fetch failed");
    return new Response(a.body == null ? null : JSON.stringify(a.body), { status: a.status, headers: { "Content-Type": "application/json" } });
  };
  return { f, rufe };
}
const ohneWarten = { warte: async () => {} };

describe("Beträge : brut, TVA 19 % incluse, 2 décimales", () => {
  it("arrondis", () => {
    expect(steuerCent(inCent("50.00"))).toBe(798);
    expect(steuerCent(inCent(0.01))).toBe(0);
    expect(steuerCent(inCent("119.00"))).toBe(1900);
    expect(steuerCent(inCent("33.33"))).toBe(532);
    expect(steuerCent(inCent("1.00"))).toBe(16);
    expect(inCent("0")).toBe(null);
    expect(inCent("-3")).toBe(null);
    expect(inCent("1.005")).toBe(null);
    expect(inCent("abc")).toBe(null);
    // la règle demandée mot pour mot : round(gross − gross/1.19, 2), sur une plage de centimes
    for (let ct = 1; ct <= 30000; ct += 7) {
      const g = ct / 100;
      expect(steuerCent(ct), String(g)).toBe(Math.round((g - g / 1.19) * 100 + 1e-9));
    }
  });
  it("totaux cohérents : totalGross = Σ amount, totalTax = Σ taxAmount", () => {
    const d = voucherDaten({ voucherNummer: "TB-abc123", datum: "2026-12-01", betrag: 33.33, kontaktName: "A B", kategorieId: STANDARD_KATEGORIE });
    expect(d.totalGrossAmount).toBe(d.voucherItems[0].amount);
    expect(d.totalTaxAmount).toBe(d.voucherItems[0].taxAmount);
    expect(d.totalTaxAmount).toBe("5.32");
  });
});

describe("Mode TROCKEN : zéro appel réseau", () => {
  it("sans clé", async () => {
    const { f, rufe } = fauxFetch([]);
    const log = [];
    const r = await verarbeiten({ auftrag: auftrag(), env: {}, fetch: f, protokoll: (x) => log.push(JSON.stringify(x)), ...ohneWarten });
    expect(r.ergebnis).toBe("trocken");
    expect(rufe).toHaveLength(0);
    expect(log.join("\n")).not.toContain("Erika");
    expect(log.join("\n")).toContain("<name>");
  });
  it("clé vide / blanche", async () => {
    const { f, rufe } = fauxFetch([]);
    expect((await verarbeiten({ auftrag: auftrag(), env: { LEXOFFICE_API_KEY: "  " }, fetch: f, ...ohneWarten })).ergebnis).toBe("trocken");
    expect(rufe).toHaveLength(0);
  });
  it("LEXOFFICE_MODUS=trocken AVEC clé", async () => {
    const { f, rufe } = fauxFetch([]);
    const log = [];
    const r = await verarbeiten({ auftrag: auftrag(), env: { LEXOFFICE_API_KEY: KEY, LEXOFFICE_MODUS: "trocken" }, fetch: f,
      protokoll: (x) => log.push(JSON.stringify(x)), ...ohneWarten });
    expect(r.ergebnis).toBe("trocken");
    expect(rufe).toHaveLength(0);
    expect(log.join("\n")).not.toContain(KEY);
    expect(modus({ LEXOFFICE_API_KEY: KEY })).toBe("echt");
  });
});

describe("Mode ECHT : forme exacte des requêtes", () => {
  it("POST /v1/vouchers puis POST /v1/vouchers/{id}/files", async () => {
    const { f, rufe } = fauxFetch([{ status: 201, body: { id: VID, resourceUri: "x", version: 1 } }, { status: 202, body: { id: "f1" } }]);
    const r = await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: f, ...ohneWarten });
    expect(r).toEqual({ ergebnis: "gesendet", voucher_id: VID, datei_hochgeladen: true });
    expect(rufe).toHaveLength(2);
    expect(rufe[0].url).toBe("https://api.lexware.io/v1/vouchers");
    expect(LEXWARE_BASIS).toBe("https://api.lexware.io");
    expect(rufe[0].method).toBe("POST");
    expect(rufe[0].headers).toEqual({ Authorization: "Bearer " + KEY, Accept: "application/json", "Content-Type": "application/json" });
    expect(rufe[0].body).toBe(
      '{"type":"purchaseinvoice","voucherStatus":"open","voucherNumber":"TB-0a1b2c3d4e","voucherDate":"2026-11-30",'
      + '"totalGrossAmount":50.00,"totalTaxAmount":7.98,"taxType":"gross","useCollectiveContact":true,'
      + '"contactName":"Erika Beispiel","remark":"Tankbeleg TB-0a1b2c3d4e",'
      + '"voucherItems":[{"amount":50.00,"taxAmount":7.98,"taxRatePercent":19,"categoryId":"3620798f-ae06-4492-b775-1c87eb99247c"}]}');
    const body = JSON.parse(rufe[0].body);
    expect(body).not.toHaveProperty("version");
    expect(body).not.toHaveProperty("shippingDate");
    expect(body).not.toHaveProperty("contactId");
    expect(rufe[1].url).toBe(`https://api.lexware.io/v1/vouchers/${VID}/files`);
    expect(rufe[1].method).toBe("POST");
    expect(rufe[1].headers).toEqual({ Authorization: "Bearer " + KEY, Accept: "application/json" });
    expect(rufe[1].body).toBeInstanceOf(FormData);
    const datei = rufe[1].body.get("file");
    expect(datei.type).toBe("application/pdf");
    expect(datei.name).toBe("TB-0a1b2c3d4e-1.pdf");
    expect(new TextDecoder().decode(new Uint8Array(await datei.arrayBuffer())).startsWith("%PDF-")).toBe(true);
  });
  it("jpg/png : type juste ; 5 Mo : garde, voucher gardé, rien envoyé de plus", async () => {
    const jpg = { name: "a.jpg", type: "image/jpeg", data: "data:image/jpeg;base64," + Buffer.from([0xff, 0xd8, 0xff]).toString("base64") };
    const { f, rufe } = fauxFetch([{ status: 202, body: {} }]);
    const r = await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: VID, dateien: [jpg] }), env: ENV, fetch: f, ...ohneWarten });
    expect(r.ergebnis).toBe("gesendet");
    expect(rufe[0].body.get("file").type).toBe("image/jpeg");
    const gross = { name: "g.pdf", type: "application/pdf",
      data: "data:application/pdf;base64," + Buffer.alloc(DATEI_MAX_BYTES + 1, 65).toString("base64") };
    const z = fauxFetch([]);
    const r2 = await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: VID, dateien: [gross] }), env: ENV, fetch: z.f, ...ohneWarten });
    expect(r2).toMatchObject({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:zu_gross", voucher_id: VID });
    expect(z.rufe).toHaveLength(0);
    const gif = { name: "g.gif", type: "image/gif", data: "data:image/gif;base64,R0lG" };
    const y = fauxFetch([]);
    expect((await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: VID, dateien: [gif] }), env: ENV, fetch: y.f, ...ohneWarten })).fehler).toBe("datei:typ");
  });
  it("catégorie réglable par LEXOFFICE_CATEGORY_ID (uuid seulement)", () => {
    expect(kategorie({})).toBe(STANDARD_KATEGORIE);
    expect(kategorie({ LEXOFFICE_CATEGORY_ID: "nicht-uuid" })).toBe(STANDARD_KATEGORIE);
    expect(kategorie({ LEXOFFICE_CATEGORY_ID: "8f8664a0-fd86-11e1-a21f-0800200c9a66" })).toBe("8f8664a0-fd86-11e1-a21f-0800200c9a66");
  });
});

describe("Erreurs", () => {
  const issue = (k) => ({ IssueList: [{ i18nKey: k, source: "contactName", type: "validation_failure" }] });
  it("401 → schluessel (pas de reprise rapide), 403 idem", async () => {
    expect(fehlerKlasse(401)).toBe("schluessel");
    expect(fehlerKlasse(403)).toBe("schluessel");
    const { f } = fauxFetch([{ status: 401, body: { message: "Unauthorized" } }]);
    const r = await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: f, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "schluessel", fehler: "voucher:401:", voucher_id: null });
  });
  it("429 et 5xx et réseau → voruebergehend", async () => {
    for (const s of [429, 500, 503, 504]) {
      const { f } = fauxFetch([{ status: s, body: {} }]);
      expect((await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: f, ...ohneWarten })).klasse, String(s)).toBe("voruebergehend");
    }
    const { f } = fauxFetch(["netz"]);
    expect(await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: f, ...ohneWarten })).toMatchObject({ klasse: "voruebergehend", fehler: "voucher:netz:" });
  });
  it("406 → dauerhaft, erreur assainie (clé i18n, pas de nom)", async () => {
    const { f } = fauxFetch([{ status: 406, body: issue("missing_entity") }]);
    const r = await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: f, ...ohneWarten });
    expect(r).toMatchObject({ klasse: "dauerhaft", fehler: "voucher:406:missing_entity" });
    for (const s of [400, 404, 409, 415]) expect(fehlerKlasse(s)).toBe("dauerhaft");
  });
  it("voucher créé, upload raté → le tour suivant n'envoie QUE le fichier", async () => {
    const a = fauxFetch([{ status: 201, body: { id: VID } }, { status: 503, body: {} }]);
    const r1 = await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r1).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", voucher_id: VID, datei_hochgeladen: false });
    const b = fauxFetch([{ status: 202, body: {} }]);
    const r2 = await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: r1.voucher_id, versuche: 2 }), env: ENV, fetch: b.f, ...ohneWarten });
    expect(r2.ergebnis).toBe("gesendet");
    expect(b.rufe.map((x) => x.url)).toEqual([`https://api.lexware.io/v1/vouchers/${VID}/files`]);
  });
  it("réponse perdue → le tour suivant cherche par voucherNumber AVANT tout POST", async () => {
    const a = fauxFetch([{ status: 200, body: { content: [{ id: VID, voucherType: "purchaseinvoice", voucherNumber: "TB-0a1b2c3d4e" }] } }, { status: 202, body: {} }]);
    const r = await verarbeiten({ auftrag: auftrag({ versuche: 2 }), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "gesendet", voucher_id: VID });
    expect(a.rufe[0].method).toBe("GET");
    expect(a.rufe[0].url).toBe("https://api.lexware.io/v1/voucherlist?voucherType=purchaseinvoice&voucherStatus=any&voucherNumber=TB-0a1b2c3d4e");
    expect(a.rufe.some((x) => x.url.endsWith("/v1/vouchers") && x.method === "POST")).toBe(false);
    const b = fauxFetch([{ status: 200, body: { content: [] } }, { status: 201, body: { id: VID } }, { status: 202, body: {} }]);
    expect((await verarbeiten({ auftrag: auftrag({ versuche: 3 }), env: ENV, fetch: b.f, ...ohneWarten })).ergebnis).toBe("gesendet");
    expect(b.rufe.map((x) => x.method)).toEqual(["GET", "POST", "POST"]);
    const c = fauxFetch([{ status: 503, body: {} }]);
    expect(await verarbeiten({ auftrag: auftrag({ versuche: 2 }), env: ENV, fetch: c.f, ...ohneWarten })).toMatchObject({ klasse: "voruebergehend" });
    expect(c.rufe).toHaveLength(1);
  });
  it("la clé n'apparaît jamais dans une erreur ni une ligne de journal", async () => {
    const log = [];
    const { f } = fauxFetch([{ status: 406, body: { IssueList: [{ i18nKey: KEY }] } }]);
    const r = await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: f, protokoll: (x) => log.push(JSON.stringify(x)), ...ohneWarten });
    expect(JSON.stringify(r)).not.toContain(KEY);
    expect(log.join("\n")).not.toContain(KEY);
    expect(log.join("\n")).not.toContain("Erika");
    expect(fehlerText(500, "<html>" + KEY + "</html>", KEY)).toBe("500:");
    expect(voucherFuerProtokoll(voucherDaten({ voucherNummer: "TB-abcd", datum: "2026-01-02", betrag: 1, kontaktName: "Max", kategorieId: STANDARD_KATEGORIE }))).not.toContain("Max");
  });
  it("données invalides → dauerhaft sans appel", async () => {
    const { f, rufe } = fauxFetch([]);
    expect((await verarbeiten({ auftrag: auftrag({ betrag: "0" }), env: ENV, fetch: f, ...ohneWarten })).klasse).toBe("dauerhaft");
    expect((await verarbeiten({ auftrag: auftrag({ beleg_datum: "30.11.2026" }), env: ENV, fetch: f, ...ohneWarten })).klasse).toBe("dauerhaft");
    expect(rufe).toHaveLength(0);
    expect(voucherJson(voucherDaten({ voucherNummer: "TB-abcd", datum: "2026-01-02", betrag: "0.01", kontaktName: "x", kategorieId: STANDARD_KATEGORIE }))).toContain('"totalTaxAmount":0.00');
  });
});
