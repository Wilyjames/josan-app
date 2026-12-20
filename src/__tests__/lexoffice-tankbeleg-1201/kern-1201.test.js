// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — banc du NOYAU (supabase/functions/lexoffice-tankbeleg/kern.js), fetch simulé.
//  Aucun réseau : chaque appel passe par un faux fetch qui note URL, méthode, en-têtes et corps.
//  Données inventées seulement (aucune personne réelle, aucune clé réelle).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  LEXWARE_BASIS, STANDARD_KATEGORIE, DATEI_MAX_BYTES, modus, kategorie, inCent, steuerCent, voucherDaten, voucherJson,
  fehlerText, fehlerKlasse, verarbeiten, voucherFuerProtokoll, neuerTakt, lauf, PAUSE_MS, ZEITLIMIT_MS, LAUF_BUDGET_MS,
} from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const KEY = "test-schluessel-ABC123xyz";
const ENV = { LEXOFFICE_API_KEY: KEY };
const VID = "0a739052-ce80-4ae6-a276-34524eec43b1";
const pdf = (n = 12) => ({ name: "x.pdf", type: "application/pdf",
  data: "data:application/pdf;base64," + Buffer.from("%PDF-" + "a".repeat(n)).toString("base64") });
// `dateien` (banc seulement) : les pièces que le faux chargeur rend, par id ; `datei_ids` en est déduit.
const auftrag = (x = {}) => {
  const dateien = x.dateien || [pdf()];
  const a = { beleg_id: "kfb-test-1", voucher_nummer: "TB-0a1b2c3d4e", betrag: "50.00", beleg_datum: "2026-11-30",
    kontakt_name: "Erika Beispiel", lexoffice_voucher_id: null, hochgeladen: {}, versuche: 1,
    datei_ids: dateien.map((_, i) => "d" + (i + 1)), ...x };
  delete a.dateien;
  return a;
};
const ladenFuer = (x = {}) => { const ds = x.dateien || [pdf()]; return async (id) => ds[Number(String(id).slice(1)) - 1] || null; };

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
// une horloge factice : `warte` avance l'horloge, rien n'attend vraiment
function uhr() { let t = 1_000_000; return { jetzt: () => t, warte: async (ms) => { t += ms; }, lies: () => t }; }
const ohneWarten = { takt: neuerTakt(uhr()) };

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
    const r = await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: {}, fetch: f, protokoll: (x) => log.push(JSON.stringify(x)), ...ohneWarten });
    expect(r.ergebnis).toBe("trocken");
    expect(rufe).toHaveLength(0);
    expect(log.join("\n")).not.toContain("Erika");
    expect(log.join("\n")).toContain("<name>");
  });
  it("clé vide / blanche", async () => {
    const { f, rufe } = fauxFetch([]);
    expect((await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: { LEXOFFICE_API_KEY: "  " }, fetch: f, ...ohneWarten })).ergebnis).toBe("trocken");
    expect(rufe).toHaveLength(0);
  });
  it("LEXOFFICE_MODUS=trocken AVEC clé", async () => {
    const { f, rufe } = fauxFetch([]);
    const log = [];
    const r = await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: { LEXOFFICE_API_KEY: KEY, LEXOFFICE_MODUS: "trocken" }, fetch: f,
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
    const r = await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: ENV, fetch: f, ...ohneWarten });
    expect(r).toEqual({ ergebnis: "gesendet", voucher_id: VID, hochgeladen: { d1: true } });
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
    const r = await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: VID, dateien: [jpg] }), laden: ladenFuer({ lexoffice_voucher_id: VID, dateien: [jpg] }), env: ENV, fetch: f, ...ohneWarten });
    expect(r.ergebnis).toBe("gesendet");
    expect(rufe[0].body.get("file").type).toBe("image/jpeg");
    const gross = { name: "g.pdf", type: "application/pdf",
      data: "data:application/pdf;base64," + Buffer.alloc(DATEI_MAX_BYTES + 1, 65).toString("base64") };
    const z = fauxFetch([]);
    const r2 = await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: VID, dateien: [gross] }), laden: ladenFuer({ lexoffice_voucher_id: VID, dateien: [gross] }), env: ENV, fetch: z.f, ...ohneWarten });
    expect(r2).toMatchObject({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:zu_gross", voucher_id: VID });
    expect(z.rufe).toHaveLength(0);
    const gif = { name: "g.gif", type: "image/gif", data: "data:image/gif;base64,R0lG" };
    const y = fauxFetch([]);
    expect((await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: VID, dateien: [gif] }), laden: ladenFuer({ lexoffice_voucher_id: VID, dateien: [gif] }), env: ENV, fetch: y.f, ...ohneWarten })).fehler).toBe("datei:typ");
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
    const r = await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: ENV, fetch: f, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "schluessel", fehler: "voucher:401:", voucher_id: null });
  });
  it("429 et 5xx et réseau → voruebergehend", async () => {
    for (const s of [429, 500, 503, 504]) {
      const { f } = fauxFetch([{ status: s, body: {} }]);
      expect((await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: ENV, fetch: f, ...ohneWarten })).klasse, String(s)).toBe("voruebergehend");
    }
    const { f } = fauxFetch(["netz"]);
    expect(await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: ENV, fetch: f, ...ohneWarten })).toMatchObject({ klasse: "voruebergehend", fehler: "voucher:netz:" });
  });
  it("406 → dauerhaft, erreur assainie (clé i18n, pas de nom)", async () => {
    const { f } = fauxFetch([{ status: 406, body: issue("missing_entity") }]);
    const r = await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: ENV, fetch: f, ...ohneWarten });
    expect(r).toMatchObject({ klasse: "dauerhaft", fehler: "voucher:406:missing_entity" });
    for (const s of [400, 404, 409, 415]) expect(fehlerKlasse(s)).toBe("dauerhaft");
  });
  it("voucher créé, upload raté → le tour suivant n'envoie QUE le fichier", async () => {
    const a = fauxFetch([{ status: 201, body: { id: VID } }, { status: 503, body: {} }]);
    const r1 = await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r1).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", voucher_id: VID, hochgeladen: {} });
    const b = fauxFetch([{ status: 202, body: {} }]);
    const r2 = await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: r1.voucher_id, versuche: 2 }), laden: ladenFuer({ lexoffice_voucher_id: r1.voucher_id, versuche: 2 }), env: ENV, fetch: b.f, ...ohneWarten });
    expect(r2.ergebnis).toBe("gesendet");
    expect(b.rufe.map((x) => x.url)).toEqual([`https://api.lexware.io/v1/vouchers/${VID}/files`]);
  });
  it("réponse perdue → le tour suivant cherche par voucherNumber AVANT tout POST", async () => {
    const a = fauxFetch([{ status: 200, body: { content: [{ id: VID, voucherType: "purchaseinvoice", voucherNumber: "TB-0a1b2c3d4e" }] } }, { status: 202, body: {} }]);
    const r = await verarbeiten({ auftrag: auftrag({ versuche: 2 }), laden: ladenFuer({ versuche: 2 }), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "gesendet", voucher_id: VID });
    expect(a.rufe[0].method).toBe("GET");
    expect(a.rufe[0].url).toBe("https://api.lexware.io/v1/voucherlist?voucherType=purchaseinvoice&voucherStatus=any&voucherNumber=TB-0a1b2c3d4e");
    expect(a.rufe.some((x) => x.url.endsWith("/v1/vouchers") && x.method === "POST")).toBe(false);
    const b = fauxFetch([{ status: 200, body: { content: [] } }, { status: 201, body: { id: VID } }, { status: 202, body: {} }]);
    expect((await verarbeiten({ auftrag: auftrag({ versuche: 3 }), laden: ladenFuer({ versuche: 3 }), env: ENV, fetch: b.f, ...ohneWarten })).ergebnis).toBe("gesendet");
    expect(b.rufe.map((x) => x.method)).toEqual(["GET", "POST", "POST"]);
    const c = fauxFetch([{ status: 503, body: {} }]);
    expect(await verarbeiten({ auftrag: auftrag({ versuche: 2 }), laden: ladenFuer({ versuche: 2 }), env: ENV, fetch: c.f, ...ohneWarten })).toMatchObject({ klasse: "voruebergehend" });
    expect(c.rufe).toHaveLength(1);
  });
  it("la clé n'apparaît jamais dans une erreur ni une ligne de journal", async () => {
    const log = [];
    const { f } = fauxFetch([{ status: 406, body: { IssueList: [{ i18nKey: KEY }] } }]);
    const r = await verarbeiten({ auftrag: auftrag(), laden: ladenFuer(), env: ENV, fetch: f, protokoll: (x) => log.push(JSON.stringify(x)), ...ohneWarten });
    expect(JSON.stringify(r)).not.toContain(KEY);
    expect(log.join("\n")).not.toContain(KEY);
    expect(log.join("\n")).not.toContain("Erika");
    expect(fehlerText(500, "<html>" + KEY + "</html>", KEY)).toBe("500:");
    expect(voucherFuerProtokoll(voucherDaten({ voucherNummer: "TB-abcd", datum: "2026-01-02", betrag: 1, kontaktName: "Max", kategorieId: STANDARD_KATEGORIE }))).not.toContain("Max");
  });
  it("données invalides → dauerhaft sans appel", async () => {
    const { f, rufe } = fauxFetch([]);
    expect((await verarbeiten({ auftrag: auftrag({ betrag: "0" }), laden: ladenFuer({ betrag: "0" }), env: ENV, fetch: f, ...ohneWarten })).klasse).toBe("dauerhaft");
    expect((await verarbeiten({ auftrag: auftrag({ beleg_datum: "30.11.2026" }), laden: ladenFuer({ beleg_datum: "30.11.2026" }), env: ENV, fetch: f, ...ohneWarten })).klasse).toBe("dauerhaft");
    expect(rufe).toHaveLength(0);
    expect(voucherJson(voucherDaten({ voucherNummer: "TB-abcd", datum: "2026-01-02", betrag: "0.01", kontaktName: "x", kategorieId: STANDARD_KATEGORIE }))).toContain('"totalTaxAmount":0.00');
  });
});

describe("Plusieurs pièces, une par une, sur le MÊME voucher ; 2 req/s", () => {
  it("toutes les pièces sur le même voucher, chacune une fois ; une pièce déjà montée ne repart pas", async () => {
    const ds = [pdf(1), pdf(2), { name: "c.png", type: "image/png", data: "data:image/png;base64," + Buffer.from([137, 80]).toString("base64") }];
    const a = fauxFetch([{ status: 201, body: { id: VID } }, { status: 202, body: { id: "11111111-1111-4111-8111-111111111111" } }, "netz"]);
    const r1 = await verarbeiten({ auftrag: auftrag({ dateien: ds }), laden: ladenFuer({ dateien: ds }), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r1).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", voucher_id: VID, hochgeladen: { d1: "11111111-1111-4111-8111-111111111111" } });
    // le tour suivant : la ligne porte le voucher et d1 ; seules d2 et d3 partent, sur CE voucher
    const b = fauxFetch([{ status: 202, body: {} }, { status: 202, body: {} }]);
    const r2 = await verarbeiten({ auftrag: auftrag({ dateien: ds, lexoffice_voucher_id: VID, hochgeladen: r1.hochgeladen, versuche: 2 }),
      laden: ladenFuer({ dateien: ds }), env: ENV, fetch: b.f, ...ohneWarten });
    expect(r2).toEqual({ ergebnis: "gesendet", voucher_id: VID, hochgeladen: { d2: true, d3: true } });
    expect(b.rufe.map((x) => x.url)).toEqual([2, 3].map(() => `https://api.lexware.io/v1/vouchers/${VID}/files`));
    expect(b.rufe.map((x) => x.body.get("file").name)).toEqual(["TB-0a1b2c3d4e-2.pdf", "TB-0a1b2c3d4e-3.png"]);
    expect(b.rufe[1].body.get("file").type).toBe("image/png");
  });
  it("chaque pièce a sa garde de 5 Mo : TOUTES jugées avant le 1er appel — une trop grosse, aucun appel (revue M3, D3)", async () => {
    const gross = { name: "g.pdf", type: "application/pdf",
      data: "data:application/pdf;base64," + Buffer.alloc(DATEI_MAX_BYTES + 1, 65).toString("base64") };
    const genau = { name: "h.pdf", type: "application/pdf",
      data: "data:application/pdf;base64," + Buffer.alloc(DATEI_MAX_BYTES, 65).toString("base64") };
    const ds = [genau, gross];
    const a = fauxFetch([]);
    const r = await verarbeiten({ auftrag: auftrag({ dateien: ds, lexoffice_voucher_id: VID }), laden: ladenFuer({ dateien: ds }), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:zu_gross", hochgeladen: {} });
    expect(a.rufe).toHaveLength(0);
  });
  it("pièce illisible → voruebergehend (rejouée plus tard), voucher gardé", async () => {
    const a = fauxFetch([]);
    const r = await verarbeiten({ auftrag: auftrag({ lexoffice_voucher_id: VID }), laden: async () => null, env: ENV, fetch: a.f, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", fehler: "datei:nicht_lesbar", voucher_id: VID });
  });
  it("horloge injectée : deux appels toujours espacés d'au moins 500 ms, à travers tout un passage", async () => {
    const u = uhr();
    const takt = neuerTakt(u);
    const zeiten = [];
    const f = async (url, init) => { zeiten.push(u.lies()); return new Response(JSON.stringify(init.method === "POST" && url.endsWith("/v1/vouchers") ? { id: VID } : {}), { status: url.endsWith("/v1/vouchers") ? 201 : 202 }); };
    const ds = [pdf(1), pdf(2), pdf(3)];
    const ergebnisse = [];
    const z = await lauf({ menge: 5, env: ENV, fetch: f, takt, laden: ladenFuer({ dateien: ds }),
      holen: async () => [auftrag({ dateien: ds }), { ...auftrag({ dateien: ds }), beleg_id: "kfb-test-2", voucher_nummer: "TB-ffffffffff" }],
      ergebnis: async (id, r) => { ergebnisse.push([id, r.ergebnis]); } });
    expect(z).toMatchObject({ geholt: 2, gesendet: 2, modus: "echt" });
    expect(ergebnisse).toEqual([["kfb-test-1", "gesendet"], ["kfb-test-2", "gesendet"]]);
    expect(zeiten).toHaveLength(8);
    for (let i = 1; i < zeiten.length; i++) expect(zeiten[i] - zeiten[i - 1], "Abstand " + i).toBeGreaterThanOrEqual(500);
    expect(PAUSE_MS).toBeGreaterThanOrEqual(500);
  });
  it("lauf en trocken : zéro appel, chaque auftrag rendu « trocken »", async () => {
    const { f, rufe } = fauxFetch([]);
    const erg = [];
    const z = await lauf({ env: {}, fetch: f, holen: async () => [auftrag()], ergebnis: async (id, r) => erg.push(r.ergebnis), laden: ladenFuer() });
    expect(z).toMatchObject({ geholt: 1, trocken: 1, gesendet: 0, modus: "trocken" });
    expect(erg).toEqual(["trocken"]);
    expect(rufe).toHaveLength(0);
  });
});

describe("index.ts : la colle mince", () => {
  it("se transpile ; une seule porte Deno.serve ; clé service exigée ; pas de CORS ; la clé Lexware lue de l'env, jamais journalisée", async () => {
    const { readFileSync } = await import("node:fs");
    const { transformWithOxc } = await import("vite");
    const src = readFileSync(new URL("../../../supabase/functions/lexoffice-tankbeleg/index.ts", import.meta.url), "utf8");
    await expect(transformWithOxc(src, "index.ts", { lang: "ts" })).resolves.toBeTruthy();
    expect(src.match(/Deno\.serve\(/g)).toHaveLength(1);
    expect(src).toContain('import { lauf, modus, schluesselAufloesen } from "./kern.js";');   // M9 (02.12) lexoffice-schluessel-app (hier : { lauf, modus })
    expect(src).toContain('sb.rpc("lexoffice_api_schluessel_lesen")');   // M9 (02.12) : la clé de l'app, client service_role (hier : —)
    expect(src).toContain('p_modus: modus(env)');
    expect(src).toContain("p_adoption: e.adoption ?? null");
    expect(src).toContain("functions deploy lexoffice-tankbeleg --project-ref <ref du monde> --no-verify-jwt --use-api");
    expect(src).toContain('Deno.env.get("LEXOFFICE_API_KEY")');
    expect(src).toMatch(/gleich\(req\.headers\.get\("authorization"\) \|\| "", `Bearer \$\{key\}`\)/);
    // M3 08.12 kraftstoff:lexoffice_streng_1208 : CORS pour la seule action « pruefen » sous la clé AN (banc
    // src/__tests__/lexoffice-streng-1208/edge-streng-1208.test.js : AUS = 401 / 405 sans CORS) ; hier : aucun
    expect(src.match(/Access-Control-Allow-Origin/g)).toHaveLength(1);
    expect(src).toContain('return new Response("Unauthorized", { status: 401 });');
    expect(src).toMatch(/npx supabase functions deploy lexoffice-tankbeleg --project-ref .* --use-api/);
    for (const l of src.split("\n").filter((x) => /console\.log/.test(x))) expect(l).not.toMatch(/LEXOFFICE_API_KEY|env\.|kontakt|name/i);
    expect(src).not.toMatch(/api\.lexoffice\.io/);
  });
});

describe("kern · revue M3 — D3 : aucune pièce manquante ou invalide ne laisse partir un voucher", () => {
  const POSTS = (a) => a.rufe.filter((x) => x.method === "POST" && x.url.endsWith("/v1/vouchers")).length;
  for (const [fall, ds, laden, fehler, klasse] of [
    ["2e pièce introuvable", [pdf(), pdf()], async (id) => (id === "d2" ? null : pdf()), "datei:nicht_lesbar", "voruebergehend"],
    ["2e pièce d'un type refusé", [pdf(), { name: "x.exe", type: "application/x-msdownload", data: "data:application/x-msdownload;base64,TVo=" }], null, "datei:typ", "dauerhaft"],
    ["2e pièce de plus de 5 Mo", [pdf(), { name: "g.pdf", type: "application/pdf", data: "data:application/pdf;base64," + Buffer.alloc(DATEI_MAX_BYTES + 1, 65).toString("base64") }], null, "datei:zu_gross", "dauerhaft"],
    ["aucune pièce", [], null, "datei:fehlt", "dauerhaft"],
  ]) {
    it(`${fall} → ${fehler}, AUCUN appel (ni recherche ni POST du voucher)`, async () => {
      const a = fauxFetch([]);
      const r = await verarbeiten({ auftrag: auftrag({ dateien: ds, versuche: 3, suchen: true }), laden: laden || ladenFuer({ dateien: ds }), env: ENV, fetch: a.f, ...ohneWarten });
      expect(r).toMatchObject({ ergebnis: "fehler", klasse, fehler, voucher_id: null });
      expect(a.rufe).toHaveLength(0);
      expect(POSTS(a)).toBe(0);
    });
  }
});

describe("kern · revue M3 — D1 : un POST a pu partir (suchen) → recherche par numéro OBLIGATOIRE avant tout POST", () => {
  const liste = (content) => ({ status: 200, body: { content } });
  it("suchen, 1er essai de la ligne (versuche 1, remis à 0 par une re-Prüfung) : GET voucherlist d'abord ; un voucher trouvé est ADOPTÉ, aucun POST", async () => {
    const a = fauxFetch([liste([{ id: VID, voucherNumber: "TB-0a1b2c3d4e", voucherType: "purchaseinvoice" }]), { status: 202, body: {} }]);
    const r = await verarbeiten({ auftrag: auftrag({ versuche: 1, suchen: true }), laden: ladenFuer(), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "gesendet", voucher_id: VID });
    expect(a.rufe.map((x) => x.method + " " + x.url.replace(/\?.*/, ""))).toEqual(["GET https://api.lexware.io/v1/voucherlist", "POST https://api.lexware.io/v1/vouchers/" + VID + "/files"]);
  });
  it("suchen, rien trouvé → UN POST ; sans suchen au 1er essai → pas de recherche (le cas d'aujourd'hui)", async () => {
    const a = fauxFetch([liste([]), { status: 201, body: { id: VID } }, { status: 202, body: {} }]);
    expect(await verarbeiten({ auftrag: auftrag({ versuche: 1, suchen: true }), laden: ladenFuer(), env: ENV, fetch: a.f, ...ohneWarten })).toMatchObject({ ergebnis: "gesendet" });
    expect(a.rufe.map((x) => x.method)).toEqual(["GET", "POST", "POST"]);
    const b = fauxFetch([{ status: 201, body: { id: VID } }, { status: 202, body: {} }]);
    expect(await verarbeiten({ auftrag: auftrag({ versuche: 1, suchen: false }), laden: ladenFuer(), env: ENV, fetch: b.f, ...ohneWarten })).toMatchObject({ ergebnis: "gesendet" });
    expect(b.rufe.map((x) => x.method)).toEqual(["POST", "POST"]);
  });
  it("suchen, recherche en échec → aucun POST (erreur passagère, on recommence plus tard)", async () => {
    const a = fauxFetch([{ status: 503, body: {} }]);
    expect(await verarbeiten({ auftrag: auftrag({ versuche: 1, suchen: true }), laden: ladenFuer(), env: ENV, fetch: a.f, ...ohneWarten })).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend" });
    expect(a.rufe.map((x) => x.method)).toEqual(["GET"]);
  });
});

describe("kern · seconde revue M3 — N1 : un voucher TROUVÉ est comparé et toujours signalé", () => {
  const liste = (v) => ({ status: 200, body: { content: [{ id: VID, voucherNumber: "TB-0a1b2c3d4e", voucherType: "purchaseinvoice", ...v }] } });
  const lauf1 = async (v) => {
    const a = fauxFetch([liste(v), { status: 202, body: {} }]);
    return verarbeiten({ auftrag: auftrag({ betrag: "45.00", suchen: true }), laden: ladenFuer(), env: ENV, fetch: a.f, ...ohneWarten });
  };
  it("montant différent (Lexware porte 50 €, on enverrait 45 €)", async () => {
    expect((await lauf1({ totalAmount: 50, contactName: "Erika Beispiel" })).adoption).toEqual({ betrag: "50.00", name_abweichend: false, grund: "uebernommen_betrag" });
  });
  it("nom différent (jamais le nom lui-même dans le résultat)", async () => {
    const r = await lauf1({ totalAmount: 45, contactName: "Andere Person" });
    expect(r.adoption).toEqual({ betrag: "45.00", name_abweichend: true, grund: "uebernommen_name" });
    expect(JSON.stringify(r)).not.toContain("Andere Person");
    expect(JSON.stringify(r)).not.toContain("Erika");
  });
  it("adoption identique : signalée quand même (grund uebernommen) ; champs absents → montant inconnu, nom abweichend", async () => {
    expect((await lauf1({ totalAmount: 45, contactName: " Erika Beispiel " })).adoption).toEqual({ betrag: "45.00", name_abweichend: false, grund: "uebernommen" });
    expect((await lauf1({})).adoption).toEqual({ betrag: null, name_abweichend: true, grund: "uebernommen_betrag_unbekannt_name" });
  });
  it("un voucher CRÉÉ par ce passage n'est pas une adoption", async () => {
    const a = fauxFetch([{ status: 201, body: { id: VID } }, { status: 202, body: {} }]);
    const r = await verarbeiten({ auftrag: auftrag({ versuche: 1 }), laden: ladenFuer(), env: ENV, fetch: a.f, ...ohneWarten });
    expect(r.ergebnis).toBe("gesendet");
    expect(r.adoption).toBeUndefined();
  });
});

describe("kern · seconde revue M3 — N7 : un appel bloqué est coupé ; un passage ne lance plus d'appel au-delà de son budget", () => {
  it("fetch qui ne répond jamais : coupé après zeitlimitMs (AbortController), erreur passagère, rien d'autre", async () => {
    let signal = null;
    const f = (url, init) => new Promise((_, rej) => { signal = init.signal; init.signal.addEventListener("abort", () => rej(new Error("abgebrochen"))); });
    const t0 = Date.now();
    const r = await verarbeiten({ auftrag: auftrag({ versuche: 1 }), laden: ladenFuer(), env: ENV, fetch: f, zeitlimitMs: 50, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", voucher_id: null });
    expect(r.fehler).toMatch(/^voucher:netz:/);
    expect(signal.aborted).toBe(true);
    expect(Date.now() - t0).toBeLessThan(5000);
  });
  it("budget épuisé : aucun appel lancé (ni recherche ni POST) — fehler voucher:zeit, passager", async () => {
    let t = 0;
    const takt = neuerTakt({ jetzt: () => t, warte: async (ms) => { t += ms; }, budgetMs: 1000 });
    t = 990;   // il reste 10 ms, un appel en demande 20 s
    const a = fauxFetch([]);
    const r = await verarbeiten({ auftrag: auftrag({ versuche: 1 }), laden: ladenFuer(), env: ENV, fetch: a.f, takt });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", fehler: "voucher:zeit" });
    expect(a.rufe).toHaveLength(0);
  });
  it("les bornes (R3) : 90 s TOUT compris — sous le délai pg_net du tic (120 s), la limite Edge (150 s), le bail (10 min) ; 20 s par appel", () => {
    expect(LAUF_BUDGET_MS).toBe(90_000);
    expect(ZEITLIMIT_MS).toBe(20_000);
    expect(LAUF_BUDGET_MS).toBeLessThan(120_000);
  });
});

describe("kern · troisième revue M3 — R3 : le corps aussi est borné ; un passage ne dépasse jamais 90 s", () => {
  it("réponse arrivée mais corps qui ne vient jamais (json() pendu, signal ignoré) : abandonné après zeitlimitMs, comme une réponse perdue", async () => {
    let signal = null;
    const f = async (url, init) => { signal = init.signal; return { status: 201, ok: true, json: () => new Promise(() => {}) }; };
    const t0 = Date.now();
    const r = await verarbeiten({ auftrag: auftrag({ versuche: 1 }), laden: ladenFuer(), env: ENV, fetch: f, zeitlimitMs: 50, ...ohneWarten });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", voucher_id: null });
    expect(r.fehler).toMatch(/^voucher:netz:/);
    expect(signal.aborted).toBe(true);
    expect(Date.now() - t0).toBeLessThan(5000);
  });
  it("temps simulé : 30 unités, chaque appel prend 19 s (réponse + corps) — aucun appel ne finit après 90 s ; le reste rend « voucher:zeit »", async () => {
    let t = 0;
    const ende = [];
    let n = 0;
    const f = async (url) => {
      t += 19_000;   // la réponse ET le corps, sous les 20 s du plafond par appel
      ende.push(t);
      n += 1;
      return new Response(JSON.stringify(url.endsWith("/v1/vouchers") ? { id: "00000000-0000-4000-8000-" + String(n).padStart(12, "0") } : {}), { status: url.endsWith("/v1/vouchers") ? 201 : 202 });
    };
    const takt = neuerTakt({ jetzt: () => t, warte: async (ms) => { t += ms; } });
    const auftraege = Array.from({ length: 30 }, (_, i) => ({ ...auftrag({ versuche: 1 }), id: i + 1, voucher_nummer: "TB-" + String(i).padStart(10, "0") }));
    const erg = [];
    const z = await lauf({ menge: 50, holen: async () => auftraege, ergebnis: async (id, r) => { erg.push(r); }, laden: ladenFuer(), env: ENV, fetch: f, takt });
    expect(Math.max(...ende), "plafond dur, en dur : 90 s").toBeLessThanOrEqual(90_000);
    expect(t).toBeLessThanOrEqual(90_000);
    expect(z.gesendet).toBeGreaterThan(0);
    expect(erg.filter((r) => r.ergebnis === "fehler").every((r) => r.fehler === "voucher:zeit" && r.klasse === "voruebergehend")).toBe(true);
    expect(z.gesendet + z.fehler).toBe(30);
  });
});
