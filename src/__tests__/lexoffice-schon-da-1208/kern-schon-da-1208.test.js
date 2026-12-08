// ============================================================
//  M3 (08.12.2026) — « les Tankbeleg qui sont déjà dans Lexoffice doivent être signalés dans l'app ».
//  Banc du NOYAU (supabase/functions/lexoffice-tankbeleg/kern.js), clé kraftstoff:lexoffice_schon_da_1208 :
//   ① rapprochement PUR : montant au cent, date ±1 jour, aucun faux positif sur un autre montant, voided exclu, un AUTRE
//      Tankbeleg de l'app (TB-…) exclu, le sien gardé, nom = indice seulement, ordre ;
//   ② passage d'envoi contre un FAUX Lexware (routé par URL, aucun réseau) : treffer → aucun POST, « bereits_in_lexoffice » ;
//      pas de treffer → POST ; « Doch senden » → aucune recherche ; liste en cache pour le passage (UN appel pour
//      plusieurs Belege) ; 2 req/s tenues ; erreur de recherche → rien n'est créé (passagère) ; pagination ; TROCKEN : rien ;
//   ③ AUS (schonDaPruefen absent / false) : les appels et le résultat d'hier, à l'identique ;
//   ④ Abgleich à blanc : jamais un POST, marque seulement.
//  DONNÉES INVENTÉES (aucune personne, aucun montant, aucune clé réels).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  schonDaTreffer, schonDaAn, tagNummer, centRund, nameAehnlich, nummerSicher, neueSchonDaSuche, abgleichLauf, lauf,
  verarbeiten, neuerTakt, PAUSE_MS, SCHON_DA_SCHALTER, ABGLEICH_PAUSE_MS, FUNKTION_VERSION,
} from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const KEY = "test-schluessel-XYZ987abc";
const ENV = { LEXOFFICE_API_KEY: KEY };
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const pdf = () => ({ name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from("%PDF-test").toString("base64") });
const laden = async () => pdf();
const auftrag = (x = {}) => ({ id: 1, beleg_id: "kfb-sd-1", voucher_nummer: "TB-aaaaaaaaaa", betrag: "48.30", beleg_datum: "2026-12-04",
  kontakt_name: "Max Muster", lexoffice_voucher_id: null, hochgeladen: {}, versuche: 1, datei_ids: ["d1"], ...x });
const v = (x = {}) => ({ id: uid(9), voucherType: "purchaseinvoice", voucherStatus: "open", voucherNumber: "RE-2026-77",
  voucherDate: "2026-12-04T00:00:00.000+01:00", totalAmount: 48.3, contactName: "Tankstelle Nord", ...x });

/** Un faux Lexware : voucherlist rend `liste` (filtrée par dates, paginée) ; POST vouchers / files répondent 200/202. */
function fauxLexware({ liste = [], seite = 250, listeStatus = 200 } = {}) {
  const rufe = [];
  const f = async (url, init = {}) => {
    const u = new URL(url);
    rufe.push({ pfad: u.pathname, method: init.method, q: Object.fromEntries(u.searchParams), auth: init.headers && init.headers.Authorization });
    if (u.pathname === "/v1/voucherlist") {
      if (listeStatus !== 200) return new Response(JSON.stringify({ message: "x" }), { status: listeStatus });
      const von = u.searchParams.get("voucherDateFrom"); const bis = u.searchParams.get("voucherDateTo");
      const nr = u.searchParams.get("voucherNumber");
      const alle = liste.filter((x) => (!von || x.voucherDate.slice(0, 10) >= von) && (!bis || x.voucherDate.slice(0, 10) <= bis)
        && (!nr || x.voucherNumber === nr));
      const p = Number(u.searchParams.get("page") || 0); const size = Number(u.searchParams.get("size") || seite);
      const n = Math.min(size, seite);
      const content = alle.slice(p * n, p * n + n);
      const totalPages = Math.max(1, Math.ceil(alle.length / n));
      return new Response(JSON.stringify({ content, totalPages, last: p + 1 >= totalPages }), { status: 200 });
    }
    if (u.pathname === "/v1/vouchers" && init.method === "POST") return new Response(JSON.stringify({ id: uid(500 + rufe.length) }), { status: 201 });
    if (/\/v1\/vouchers\/[^/]+\/files$/.test(u.pathname)) return new Response(JSON.stringify({ id: uid(800 + rufe.length) }), { status: 202 });
    throw new Error("unerwarteter Aufruf " + url);
  };
  return { f, rufe, posts: () => rufe.filter((r) => r.method === "POST" && r.pfad === "/v1/vouchers").length,
    listen: () => rufe.filter((r) => r.pfad === "/v1/voucherlist") };
}
function uhr() { let t = 1_000_000; const zeiten = []; return { jetzt: () => t, warte: async (ms) => { t += ms; }, zeiten }; }
/** lauf avec une file inventée ; rend { r, ergebnisse, fake }. */
async function passage(auftraege, { schonDaPruefen, env = ENV, fake = fauxLexware() } = {}) {
  const ergebnisse = [];
  const takt = neuerTakt(uhr());
  const r = await lauf({ menge: 10, holen: async () => auftraege, ergebnis: async (id, e) => { ergebnisse.push([id, e]); }, laden, env,
    fetch: fake.f, takt, ...(schonDaPruefen === undefined ? {} : { schonDaPruefen }) });
  return { r, ergebnisse, fake };
}

describe("① rapprochement pur", () => {
  it("même montant au cent + date ±1 jour → treffer ; la date du voucher lue au jour local (« +01:00 »)", () => {
    for (const d of ["2026-12-03", "2026-12-04", "2026-12-05"]) {
      const t = schonDaTreffer([v({ voucherDate: d + "T00:00:00.000+01:00" })], { betrag: "48.30", datum: "2026-12-04" });
      expect(t.length, d).toBe(1);
    }
    const [t] = schonDaTreffer([v()], { betrag: "48.30", datum: "2026-12-04" });
    expect(t).toEqual({ voucher_id: uid(9), nummer: "RE-2026-77", datum: "2026-12-04", betrag: "48.30", tage: 0, name_gleich: null, eigen: false, typ: "purchaseinvoice" });
  });
  it("AUCUN faux positif : 1 cent d'écart, 2 jours d'écart, montant négatif/illisible, voided, autre type", () => {
    const k = { betrag: "48.30", datum: "2026-12-04" };
    expect(schonDaTreffer([v({ totalAmount: 48.31 })], k)).toEqual([]);
    expect(schonDaTreffer([v({ totalAmount: 48.29 })], k)).toEqual([]);
    expect(schonDaTreffer([v({ totalAmount: 4.83 })], k)).toEqual([]);
    expect(schonDaTreffer([v({ totalAmount: 483 })], k)).toEqual([]);
    expect(schonDaTreffer([v({ voucherDate: "2026-12-02T00:00:00.000+01:00" })], k)).toEqual([]);
    expect(schonDaTreffer([v({ voucherDate: "2026-12-06T00:00:00.000+01:00" })], k)).toEqual([]);
    expect(schonDaTreffer([v({ totalAmount: null })], k)).toEqual([]);
    expect(schonDaTreffer([v({ voucherStatus: "voided" })], k)).toEqual([]);
    expect(schonDaTreffer([v({ voucherType: "salesinvoice" })], k)).toEqual([]);
    expect(schonDaTreffer([v()], { betrag: "0", datum: "2026-12-04" })).toEqual([]);
    expect(schonDaTreffer([v()], { betrag: "48.30", datum: "2026-13-40" })).toEqual([]);
    expect(schonDaTreffer(null, k)).toEqual([]);
  });
  it("montants en texte ou flottants mal arrondis : comparés au cent", () => {
    expect(centRund("48.30")).toBe(4830);
    expect(centRund(48.300000001)).toBe(4830);
    expect(centRund(0.1 + 0.2)).toBe(30);
    expect(schonDaTreffer([v({ totalAmount: "48.3" })], { betrag: 48.3, datum: "2026-12-04" }).length).toBe(1);
  });
  it("un AUTRE Tankbeleg de l'app (TB-…) n'est pas un doublon ; le sien, si ; purchasecreditnote compte", () => {
    const k = { betrag: "48.30", datum: "2026-12-04", nummer: "TB-aaaaaaaaaa" };
    expect(schonDaTreffer([v({ voucherNumber: "TB-bbbbbbbbbb" })], k)).toEqual([]);
    expect(schonDaTreffer([v({ voucherNumber: "TB-aaaaaaaaaa" })], k)[0].eigen).toBe(true);
    expect(schonDaTreffer([v({ voucherType: "purchasecreditnote" })], k)[0].typ).toBe("purchasecreditnote");
  });
  it("le nom n'est qu'un indice ; ordre : le sien, nom semblable, écart de date", () => {
    const k = { betrag: "48.30", datum: "2026-12-04", name: "Max Muster" };
    const liste = [v({ id: uid(1), voucherNumber: "A", voucherDate: "2026-12-05T00:00:00.000+01:00" }),
      v({ id: uid(2), voucherNumber: "B", contactName: "MUSTER, Max" }),
      v({ id: uid(3), voucherNumber: "C", contactName: "Max Muster" })];
    expect(schonDaTreffer(liste, k).map((t) => [t.nummer, t.name_gleich])).toEqual([["C", true], ["B", false], ["A", false]]);
    expect(nameAehnlich("Müller", "mueller")).toBe(false);
    expect(nameAehnlich("Tankstelle Nord GmbH", "tankstelle nord")).toBe(true);
    expect(nameAehnlich("abc", "abcdef")).toBe(false);   // moins de 4 signes : jamais « contenu »
  });
  it("numéro trouvé assaini ; jours : années bissextiles, mois ; clé lue dans read_from", () => {
    expect(nummerSicher("RE<script>1</script>")).toBe("REscript1/script");
    expect(nummerSicher("x".repeat(80)).length).toBe(40);
    expect(nummerSicher("  ")).toBe(null);
    expect(tagNummer("2028-02-29") - tagNummer("2028-02-28")).toBe(1);
    expect(tagNummer("2026-02-29")).toBe(null);
    expect(tagNummer("2027-01-01") - tagNummer("2026-12-31")).toBe(1);
    expect(schonDaAn({ [SCHON_DA_SCHALTER]: "an" })).toBe(true);
    expect(schonDaAn(JSON.stringify({ [SCHON_DA_SCHALTER]: "an" }))).toBe(true);
    expect(schonDaAn({ [SCHON_DA_SCHALTER]: "aus" })).toBe(false);
    expect(schonDaAn("{kaputt")).toBe(false);
    expect(schonDaAn(null)).toBe(false);
    expect(SCHON_DA_SCHALTER).toBe("kraftstoff:lexoffice_schon_da_1208");
  });
});

describe("② passage d'envoi, faux Lexware", () => {
  it("treffer → AUCUN POST ; ergebnis « bereits_in_lexoffice » avec le voucher trouvé (jamais le nom)", async () => {
    const { r, ergebnisse, fake } = await passage([auftrag()], { schonDaPruefen: true, fake: fauxLexware({ liste: [v()] }) });
    expect(fake.posts()).toBe(0);
    expect(fake.rufe.every((x) => x.method === "GET")).toBe(true);
    expect(ergebnisse).toEqual([[1, { voucher_id: null, hochgeladen: {}, ergebnis: "bereits_in_lexoffice",
      schon_da: { voucher_id: uid(9), nummer: "RE-2026-77", datum: "2026-12-04", betrag: "48.30", name_gleich: false, eigen: false, anzahl: 1 } }]]);
    expect(JSON.stringify(ergebnisse)).not.toContain("Tankstelle");
    expect(r).toMatchObject({ geholt: 1, gesendet: 0, bereits_in_lexoffice: 1, schon_da_abrufe: 1 });
    const q = fake.listen()[0].q;
    expect(q).toEqual({ voucherType: "purchaseinvoice,purchasecreditnote", voucherStatus: "any", voucherDateFrom: "2026-12-01",
      voucherDateTo: "2026-12-07", page: "0", size: "250" });
  });
  it("autre montant le même jour → le voucher est créé, une fois", async () => {
    const { ergebnisse, fake } = await passage([auftrag()], { schonDaPruefen: true, fake: fauxLexware({ liste: [v({ totalAmount: 48.31 })] }) });
    expect(fake.posts()).toBe(1);
    expect(ergebnisse[0][1].ergebnis).toBe("gesendet");
  });
  it("« Doch senden » : aucune recherche, le voucher part malgré le treffer", async () => {
    const { ergebnisse, fake } = await passage([auftrag({ doch_senden: true })], { schonDaPruefen: true, fake: fauxLexware({ liste: [v()] }) });
    expect(fake.listen()).toEqual([]);
    expect(fake.posts()).toBe(1);
    expect(ergebnisse[0][1].ergebnis).toBe("gesendet");
  });
  it("voucher déjà posé (reprise des pièces) : ni recherche ni POST de voucher", async () => {
    const { fake } = await passage([auftrag({ lexoffice_voucher_id: uid(70) })], { schonDaPruefen: true, fake: fauxLexware({ liste: [v()] }) });
    expect(fake.listen()).toEqual([]);
    expect(fake.posts()).toBe(0);
  });
  it("CACHE : trois Belege proches = UNE liste pour le passage ; écart > 45 jours = une fenêtre par date, chacune une fois", async () => {
    const a = [auftrag({ id: 1, beleg_datum: "2026-12-01", betrag: "10.00" }), auftrag({ id: 2, voucher_nummer: "TB-cccccccccc", beleg_datum: "2026-12-04" }),
      auftrag({ id: 3, voucher_nummer: "TB-dddddddddd", beleg_datum: "2026-12-07", betrag: "99.99" })];
    const { fake, ergebnisse } = await passage(a, { schonDaPruefen: true, fake: fauxLexware({ liste: [v()] }) });
    expect(fake.listen().map((x) => [x.q.voucherDateFrom, x.q.voucherDateTo])).toEqual([["2026-11-28", "2026-12-10"]]);
    expect(ergebnisse.map(([, e]) => e.ergebnis)).toEqual(["gesendet", "bereits_in_lexoffice", "gesendet"]);
    const b = [auftrag({ id: 1, beleg_datum: "2026-10-01" }), auftrag({ id: 2, voucher_nummer: "TB-cccccccccc", beleg_datum: "2026-12-04" }),
      auftrag({ id: 3, voucher_nummer: "TB-dddddddddd", beleg_datum: "2026-12-05", betrag: "1.00" })];
    const z = await passage(b, { schonDaPruefen: true, fake: fauxLexware({ liste: [] }) });
    expect(z.fake.listen().map((x) => x.q.voucherDateFrom)).toEqual(["2026-09-28", "2026-12-01", "2026-12-02"]);
  });
  it("2 req/s : deux appels Lexware toujours espacés d'au moins PAUSE_MS (recherche comprise)", async () => {
    const u = uhr(); const takt = neuerTakt(u); const fake = fauxLexware({ liste: [] });
    const zeit = []; const f = async (url, init) => { zeit.push(u.jetzt()); return fake.f(url, init); };
    await lauf({ holen: async () => [auftrag()], ergebnis: async () => {}, laden, env: ENV, fetch: f, takt, schonDaPruefen: true });
    expect(zeit.length).toBe(3);   // liste, voucher, pièce
    for (let i = 1; i < zeit.length; i++) expect(zeit[i] - zeit[i - 1]).toBeGreaterThanOrEqual(PAUSE_MS);
    expect(PAUSE_MS).toBeGreaterThanOrEqual(500);
  });
  it("pagination : le treffer de la 2e page est trouvé ; plus de 8 pages → rien n'est créé (suche:umfang)", async () => {
    const remplis = Array.from({ length: 3 }, (_, i) => v({ id: uid(100 + i), voucherNumber: "F" + i, totalAmount: 1 + i }));
    const { fake, ergebnisse } = await passage([auftrag()], { schonDaPruefen: true, fake: fauxLexware({ liste: [...remplis, v()], seite: 2 }) });
    expect(fake.listen().map((x) => x.q.page)).toEqual(["0", "1"]);
    expect(ergebnisse[0][1].ergebnis).toBe("bereits_in_lexoffice");
    const viele = Array.from({ length: 20 }, (_, i) => v({ id: uid(200 + i), voucherNumber: "G" + i, totalAmount: 1 }));
    const z = await passage([auftrag()], { schonDaPruefen: true, fake: fauxLexware({ liste: viele, seite: 2 }) });
    expect(z.fake.posts()).toBe(0);
    expect(z.ergebnisse[0][1]).toMatchObject({ ergebnis: "fehler", klasse: "voruebergehend", fehler: "suche:umfang" });
  });
  it("erreur de la recherche → rien n'est créé : 500/429/400 passagères, 401 « schluessel » ; la clé jamais dans le texte", async () => {
    for (const [st, kl] of [[500, "voruebergehend"], [429, "voruebergehend"], [400, "voruebergehend"], [401, "schluessel"]]) {
      const { fake, ergebnisse } = await passage([auftrag()], { schonDaPruefen: true, fake: fauxLexware({ listeStatus: st }) });
      expect(fake.posts(), String(st)).toBe(0);
      expect(ergebnisse[0][1]).toMatchObject({ ergebnis: "fehler", klasse: kl });
      expect(ergebnisse[0][1].fehler).toMatch(new RegExp("^suche:" + st + ":"));
      expect(JSON.stringify(ergebnisse)).not.toContain(KEY);
    }
  });
  it("TROCKEN (pas de clé) : aucun appel réseau, comme hier", async () => {
    const { fake, ergebnisse } = await passage([auftrag()], { schonDaPruefen: true, env: {}, fake: fauxLexware({ liste: [v()] }) });
    expect(fake.rufe).toEqual([]);
    expect(ergebnisse[0][1].ergebnis).toBe("trocken");
  });
  it("réponse perdue avant (suchen) : la recherche par numéro passe d'abord ; son propre voucher est ADOPTÉ, jamais marqué", async () => {
    const eigen = v({ id: uid(42), voucherNumber: "TB-aaaaaaaaaa", contactName: "Max Muster" });
    const { fake, ergebnisse } = await passage([auftrag({ suchen: true })], { schonDaPruefen: true, fake: fauxLexware({ liste: [eigen] }) });
    expect(fake.posts()).toBe(0);
    expect(ergebnisse[0][1].ergebnis).toBe("gesendet");
    expect(ergebnisse[0][1].voucher_id).toBe(uid(42));
  });
});

describe("③ AUS : le passage d'hier", () => {
  it("sans schonDaPruefen (ou false) : mêmes appels, même résultat, aucune liste ; treffer ignoré", async () => {
    const a = () => [auftrag({ id: 1 }), auftrag({ id: 2, voucher_nummer: "TB-cccccccccc", betrag: "12.00" })];
    const ohne = await passage(a(), { fake: fauxLexware({ liste: [v()] }) });
    const falsch = await passage(a(), { schonDaPruefen: false, fake: fauxLexware({ liste: [v()] }) });
    for (const p of [ohne, falsch]) {
      expect(p.fake.listen()).toEqual([]);
      expect(p.fake.rufe.map((x) => x.method + " " + x.pfad.replace(/[0-9a-f-]{36}/, ":id"))).toEqual(
        ["POST /v1/vouchers", "POST /v1/vouchers/:id/files", "POST /v1/vouchers", "POST /v1/vouchers/:id/files"]);
      expect(p.r).toEqual({ geholt: 2, gesendet: 2, trocken: 0, fehler: 0, modus: "echt", version: FUNKTION_VERSION });
    }
    expect(ohne.ergebnisse).toEqual(falsch.ergebnisse);
  });
  it("verarbeiten sans schonDa : le chemin d'hier (aucune recherche)", async () => {
    const fake = fauxLexware({ liste: [v()] });
    const r = await verarbeiten({ auftrag: auftrag(), env: ENV, fetch: fake.f, laden, takt: neuerTakt(uhr()) });
    expect(r.ergebnis).toBe("gesendet");
    expect(fake.listen()).toEqual([]);
  });
});

describe("④ Abgleich à blanc", () => {
  it("jamais un POST ; une liste pour toutes les lignes ; marque treffer / null ; nombres seulement", async () => {
    const fake = fauxLexware({ liste: [v(), v({ id: uid(10), voucherNumber: "RE-2", totalAmount: 20, voucherDate: "2026-12-10T00:00:00.000+01:00" })] });
    const gemeldet = [];
    const zeilen = [auftrag({ id: 11 }), auftrag({ id: 12, voucher_nummer: "TB-eeeeeeeeee", betrag: "20.00", beleg_datum: "2026-12-11" }),
      auftrag({ id: 13, voucher_nummer: "TB-ffffffffff", betrag: "33.00", beleg_datum: "2026-12-06" })];
    const r = await abgleichLauf({ auftraege: zeilen, env: ENV, fetch: fake.f, melden: async (id, t) => { gemeldet.push([id, t && t.nummer]); },
      takt: neuerTakt({ ...uhr(), pauseMs: ABGLEICH_PAUSE_MS }) });
    expect(fake.rufe.every((x) => x.method === "GET")).toBe(true);
    expect(fake.listen().length).toBe(1);
    expect(gemeldet).toEqual([[11, "RE-2026-77"], [12, "RE-2"], [13, null]]);
    expect(r).toMatchObject({ aktion: "abgleichen", modus: "echt", geprueft: 3, treffer: 2, ohne: 1, fehler: 0, offen: 0, abrufe: 1 });
  });
  it("TROCKEN : rien n'est appelé ni marqué ; 401 : arrêt, rien marqué", async () => {
    const fake = fauxLexware({ liste: [v()] }); const gemeldet = [];
    const r = await abgleichLauf({ auftraege: [auftrag()], env: {}, fetch: fake.f, melden: async (...x) => gemeldet.push(x) });
    expect(r).toMatchObject({ modus: "trocken", geprueft: 0 });
    expect(fake.rufe).toEqual([]);
    const f401 = fauxLexware({ listeStatus: 401 });
    const r2 = await abgleichLauf({ auftraege: [auftrag({ id: 1 }), auftrag({ id: 2 })], env: ENV, fetch: f401.f, melden: async (...x) => gemeldet.push(x),
      takt: neuerTakt(uhr()) });
    expect(gemeldet).toEqual([]);
    expect(r2).toMatchObject({ fehler: 1, geprueft: 0, offen: 2 });
  });
  it("la recherche seule (neueSchonDaSuche) : en-têtes Bearer, GET, cache par fenêtre", async () => {
    const fake = fauxLexware({ liste: [v()] });
    const s = neueSchonDaSuche({ key: KEY, fetch: fake.f, takt: neuerTakt(uhr()) });
    expect((await s.pruefen({ betrag: "48.30", datum: "2026-12-04" })).treffer.length).toBe(1);
    expect((await s.pruefen({ betrag: "48.30", datum: "2026-12-04" })).treffer.length).toBe(1);
    expect(s.abrufe).toBe(1);
    expect(fake.rufe[0].auth).toBe("Bearer " + KEY);
  });
});
