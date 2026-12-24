// ============================================================
//  M3 (08.12.2026) — « à l'envoi du Tankbeleg ça doit prüfen si le même Tankbeleg est déjà à Lexoffice, sinon ça doit
//  refuser ». Clé kraftstoff:lexoffice_streng_1208 (effective avec kraftstoff:lexoffice_schon_da_1208).
//  Banc de la FONCTION DE BORD lexoffice-tankbeleg : kern.js (pruefenAnfrage, strengAn) ET index.ts lui-même (TS → JS,
//  faux Supabase, faux Lexware routé par URL, aucun réseau) :
//   ① clé : les DEUX clés ;
//   ② pruefen (noyau) : trouvé → schon_da + melden, AUCUN POST ; pas trouvé → schon_da false ; Lexware en panne / injoignable
//      → 502 ; jeton absent / invalide → 401 ; sans droit → 403 ; clé serveur AUS → 409 ; TROCKEN → geprueft false ;
//      voucher de l'app déjà posé → rien à chercher ; le montant saisi est celui cherché ;
//   ②b EN AMONT (vorab) : unité vérifiée et inchangée → aucun appel ; bereits / gesendet → schon_da sans recherche ;
//   ③ index.ts AN : le navigateur (jeton) → 200/401/403/502, CORS, pré-vol 204 ; « Doch senden » ignoré par le passage ;
//      le passage vérifie d'avance les unités jamais vérifiées (vorab_holen), jamais un POST ;
//   ④ index.ts AUS : le 401 / 405 d'hier à l'octet, aucun appel Lexware, aucune lecture d'utilisateur ; « Doch senden »
//      d'hier (pas de recherche).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import * as KERN from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";

const { pruefenAnfrage, strengAn, bearerToken, neuerTakt } = KERN;
const KEY = "test-schluessel-XYZ987abc";
const ENV = { LEXOFFICE_API_KEY: KEY };
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const v = (x = {}) => ({ id: uid(9), voucherType: "purchaseinvoice", voucherStatus: "open", voucherNumber: "RE-2026-77",
  voucherDate: "2026-12-04T00:00:00.000+01:00", totalAmount: 48.3, contactName: "Tankstelle Nord", ...x });

function fauxLexware({ liste = [], listeStatus = 200, wirft = false } = {}) {
  const rufe = [];
  const f = async (url, init = {}) => {
    const u = new URL(url);
    rufe.push({ pfad: u.pathname, method: init.method || "GET", q: Object.fromEntries(u.searchParams) });
    if (wirft) throw new TypeError("fetch failed");
    if (u.pathname === "/v1/voucherlist") {
      if (listeStatus !== 200) return new Response(JSON.stringify({ message: "x" }), { status: listeStatus });
      const von = u.searchParams.get("voucherDateFrom"); const bis = u.searchParams.get("voucherDateTo");
      const content = liste.filter((x) => x.voucherDate.slice(0, 10) >= von && x.voucherDate.slice(0, 10) <= bis);
      return new Response(JSON.stringify({ content, totalPages: 1, last: true }), { status: 200 });
    }
    if (u.pathname === "/v1/vouchers" && init.method === "POST") return new Response(JSON.stringify({ id: uid(500 + rufe.length) }), { status: 201 });
    if (/\/v1\/vouchers\/[^/]+\/files$/.test(u.pathname)) return new Response(JSON.stringify({ id: uid(800 + rufe.length) }), { status: 202 });
    throw new Error("unerwarteter Aufruf " + url);
  };
  return { f, rufe, posts: () => rufe.filter((r) => r.method === "POST" && r.pfad === "/v1/vouchers").length, listen: () => rufe.filter((r) => r.pfad === "/v1/voucherlist") };
}
const takt = () => { let t = 1_000_000; return neuerTakt({ jetzt: () => t, warte: async (ms) => { t += ms; } }); };
const AUFTRAG = { id: 7, status: "wartet_freigabe", voucher_nummer: "TB-aaaaaaaaaa", hat_voucher: false, betrag: "48.30", beleg_datum: "2026-12-04", kontakt_name: "Max Muster" };
const fehler = (code) => Object.assign(new Error("x"), { code });

/** pruefenAnfrage avec des dépendances inventées ; rend { r, gemeldet, fake }. */
async function pruefe({ token = "jwt-gut", body = { aktion: "pruefen", beleg_id: "kfb-1" }, env = ENV, fake = fauxLexware(), auftrag = async () => AUFTRAG,
  nutzer = async (t) => (t === "jwt-gut" ? { id: uid(1) } : null) } = {}) {
  const gemeldet = [];
  const r = await pruefenAnfrage({ token, body, env, fetch: fake.f, nutzer, auftrag, takt: takt(),
    melden: async (id, m) => { gemeldet.push([id, m]); return "bereits_in_lexoffice"; } });
  return { r, gemeldet, fake };
}

describe("① clé", () => {
  it("les DEUX clés, objet ou texte ; sinon AUS", () => {
    expect(strengAn({ "kraftstoff:lexoffice_schon_da_1208": "an", "kraftstoff:lexoffice_streng_1208": "an" })).toBe(true);
    expect(strengAn(JSON.stringify({ "kraftstoff:lexoffice_schon_da_1208": "an", "kraftstoff:lexoffice_streng_1208": "an" }))).toBe(true);
    expect(strengAn({ "kraftstoff:lexoffice_streng_1208": "an" })).toBe(false);
    expect(strengAn({ "kraftstoff:lexoffice_schon_da_1208": "an" })).toBe(false);
    expect(strengAn({ "kraftstoff:lexoffice_schon_da_1208": "an", "kraftstoff:lexoffice_streng_1208": "aus" })).toBe(false);
    expect(strengAn(null)).toBe(false); expect(strengAn("{")).toBe(false);
    expect(bearerToken("Bearer abc.def")).toBe("abc.def"); expect(bearerToken("")).toBe(""); expect(bearerToken("Basic x")).toBe("");
  });
});

describe("② pruefen (noyau)", () => {
  it("trouvé → schon_da (Nr, Datum, Betrag), la ligne marquée, AUCUN POST", async () => {
    const { r, gemeldet, fake } = await pruefe({ fake: fauxLexware({ liste: [v()] }) });
    expect(r).toEqual({ status: 200, body: { schon_da: true, nummer: "RE-2026-77", datum: "2026-12-04", betrag: "48.30", anzahl: 1, markiert: true } });
    expect(gemeldet).toEqual([[7, { voucher_id: uid(9), nummer: "RE-2026-77", datum: "2026-12-04", betrag: "48.30", name_gleich: false, eigen: false, anzahl: 1 }]]);
    expect(fake.posts()).toBe(0);
    expect(fake.listen()).toHaveLength(1);
    expect(fake.listen()[0].q).toMatchObject({ voucherType: "purchaseinvoice,purchasecreditnote", voucherStatus: "any", voucherDateFrom: "2026-12-01", voucherDateTo: "2026-12-07" });
    expect(JSON.stringify(r)).not.toContain("Tankstelle");
  });
  it("pas trouvé (autre montant, voided, autre TB-…) → schon_da false, rien marqué", async () => {
    const { r, gemeldet, fake } = await pruefe({ fake: fauxLexware({ liste: [v({ totalAmount: 48.31 }), v({ voucherStatus: "voided" }), v({ voucherNumber: "TB-bbbbbbbbbb" })] }) });
    expect(r).toEqual({ status: 200, body: { schon_da: false, geprueft: true } });
    expect(gemeldet).toEqual([[7, null]]); expect(fake.posts()).toBe(0);   // « nicht vorhanden » noté (abgleich_am) : pas redemandé
  });
  it("le montant SAISI dans la confirmation est celui cherché", async () => {
    const fake = fauxLexware({ liste: [v({ totalAmount: 50 })] });
    expect((await pruefe({ fake })).r.body.schon_da).toBe(false);
    expect((await pruefe({ fake, body: { aktion: "pruefen", beleg_id: "kfb-1", betrag: 50 } })).r.body.schon_da).toBe(true);
    expect((await pruefe({ fake, body: { aktion: "pruefen", beleg_id: "kfb-1", betrag: "x" } })).r.body.schon_da).toBe(false);   // illisible : le montant du serveur
  });
  it("Lexware en panne (500, 429, 401) ou injoignable → 502, rien marqué", async () => {
    for (const fake of [fauxLexware({ listeStatus: 500 }), fauxLexware({ listeStatus: 429 }), fauxLexware({ listeStatus: 401 }), fauxLexware({ wirft: true })]) {
      const { r, gemeldet } = await pruefe({ fake });
      expect(r.status).toBe(502); expect(r.body.fehler).toBe("lexoffice");
      expect(gemeldet).toEqual([]); expect(fake.posts()).toBe(0);
    }
  });
  it("jeton absent / invalide → 401 ; sans droit → 403 ; clé serveur AUS → 409 ; inconnu → 404 ; Lexware jamais appelé", async () => {
    const fake = fauxLexware({ liste: [v()] });
    expect((await pruefe({ token: "", fake })).r).toEqual({ status: 401, body: { fehler: "jwt_fehlt" } });
    expect((await pruefe({ token: "jwt-falsch", fake })).r).toEqual({ status: 401, body: { fehler: "jwt_ungueltig" } });
    expect((await pruefe({ fake, nutzer: async () => { throw new Error("netz"); } })).r.status).toBe(401);
    expect((await pruefe({ fake, auftrag: async () => { throw fehler("42501"); } })).r).toEqual({ status: 403, body: { fehler: "recht" } });
    expect((await pruefe({ fake, auftrag: async () => { throw fehler("55000"); } })).r).toEqual({ status: 409, body: { fehler: "aus" } });
    expect((await pruefe({ fake, auftrag: async () => { throw fehler("22023"); } })).r.status).toBe(404);
    expect((await pruefe({ fake, body: { aktion: "pruefen", beleg_id: "a b" } })).r.status).toBe(400);
    expect(fake.rufe).toEqual([]);
  });
  it("EN AMONT (vorab) : déjà vérifiée et inchangée → AUCUN appel Lexware ; changée → recherche ; non abgleichbar → rien", async () => {
    const fake = fauxLexware({ liste: [v()] });
    const vb = { aktion: "pruefen", beleg_id: "kfb-1", vorab: true };
    expect((await pruefe({ fake, body: vb, auftrag: async () => ({ ...AUFTRAG, geprueft_aktuell: true, abgleichbar: true }) })).r.body)
      .toEqual({ schon_da: false, vorab: true, uebersprungen: true });
    expect((await pruefe({ fake, body: vb, auftrag: async () => ({ ...AUFTRAG, geprueft_aktuell: false, abgleichbar: false }) })).r.body.uebersprungen).toBe(true);
    expect(fake.rufe).toEqual([]);
    const { r, gemeldet } = await pruefe({ fake, body: vb, auftrag: async () => ({ ...AUFTRAG, geprueft_aktuell: false, abgleichbar: true }) });
    expect(r.body.schon_da).toBe(true); expect(gemeldet).toHaveLength(1);
    // la confirmation (sans vorab) cherche TOUJOURS, même une unité déjà vérifiée
    expect((await pruefe({ fake, auftrag: async () => ({ ...AUFTRAG, geprueft_aktuell: true, abgleichbar: true }) })).r.body.schon_da).toBe(true);
  });
  it("bereits_in_lexoffice / gesendet → schon_da sans recherche (jamais libérée)", async () => {
    const fake = fauxLexware({ liste: [] });
    const b = await pruefe({ fake, auftrag: async () => ({ ...AUFTRAG, status: "bereits_in_lexoffice", schon_da_nummer: "RE-9", schon_da_datum: "2026-12-03", schon_da_betrag: 48.3 }) });
    expect(b.r.body).toEqual({ schon_da: true, nummer: "RE-9", datum: "2026-12-03", betrag: "48.3", anzahl: 1, markiert: true, bereits: true });
    const g = await pruefe({ fake, auftrag: async () => ({ ...AUFTRAG, status: "gesendet", hat_voucher: true }) });
    expect(g.r.body).toMatchObject({ schon_da: true, nummer: "TB-aaaaaaaaaa", gesendet: true });
    expect(fake.rufe).toEqual([]); expect(b.gemeldet).toEqual([]);
  });
  it("TROCKEN : rien n'est cherché (rien ne partira chez Lexware) ; voucher de l'app posé : rien à chercher", async () => {
    const fake = fauxLexware({ liste: [v()] });
    expect((await pruefe({ fake, env: {} })).r).toEqual({ status: 200, body: { schon_da: false, geprueft: false, modus: "trocken" } });
    expect((await pruefe({ fake, auftrag: async () => ({ ...AUFTRAG, hat_voucher: true }) })).r).toEqual({ status: 200, body: { schon_da: false, eigener_voucher: true } });
    expect(fake.rufe).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
//  index.ts, tel quel (TS → JS), Deno et Supabase doublés.
// ---------------------------------------------------------------------------------------------------------------
const SRC = readFileSync(new URL("../../../supabase/functions/lexoffice-tankbeleg/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const SERVICE = "service-rolle-schluessel";
const ANON = "anon-schluessel";
async function handler(welt) {
  const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code.replace(/^import .*$/gm, "").replace(/Deno\.serve\(/, "__h = (");
  const namen = Object.keys(KERN);
  return new Function("createClient", "Deno", "fetch", "console", ...namen, "let __h;\n" + js + "\nreturn __h;")(
    welt.createClient, welt.Deno, welt.fake.f, { log: (x) => welt.log.push(x) }, ...namen.map((n) => KERN[n]));
}
/** Un faux Supabase : read_from, jetons, droits (RPC streng_auftrag AVEC le jeton), la file du passage. */
function neueWelt({ readFrom = {}, fake = fauxLexware(), env = { LEXOFFICE_API_KEY: KEY }, zeilen = [], doch = {}, vorabZeilen = [] } = {}) {
  const w = { fake, log: [], rpc: [], users: 0, readFromLesen: 0 };
  w.Deno = { env: { get: (k) => ({ SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: SERVICE, SUPABASE_ANON_KEY: ANON, ...env })[k] } };
  w.createClient = (url, key, opt = {}) => {
    const jeton = bearerToken(opt.global && opt.global.headers && opt.global.headers.Authorization);
    return {
      from: (t) => ({ select: () => ({ eq: () => ({ maybeSingle: async () => {
        if (t === "app_config") { w.readFromLesen += 1; return { data: { value: readFrom }, error: null }; }
        if (t === "app_state") return { data: { value: JSON.stringify({ name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from("%PDF-test").toString("base64") }) }, error: null };
        return { data: null, error: null };
      } }) }) }),
      auth: { getUser: async (t) => { w.users += 1; return t === "jwt-km" || t === "jwt-ma" ? { data: { user: { id: t } }, error: null } : { data: { user: null }, error: { message: "invalid" } }; } },
      rpc: async (name, args) => {
        w.rpc.push({ name, key: key === SERVICE ? "service" : key === ANON ? "anon:" + jeton : key });
        if (name === "kraftstoff_lexoffice_streng_auftrag") {
          if (key !== ANON) return { data: null, error: { code: "42501" } };
          if (jeton === "jwt-ma") return { data: null, error: { code: "42501", message: "Keine Berechtigung" } };
          return { data: { ...AUFTRAG }, error: null };
        }
        if (name === "kraftstoff_lexoffice_schon_da_melden") { (w.gemeldet = w.gemeldet || []).push([args.p_id, args.p_treffer, args.p_quelle]); return { data: "bereits_in_lexoffice", error: null }; }
        if (name === "kraftstoff_lexoffice_holen") return { data: zeilen, error: null };
        if (name === "kraftstoff_lexoffice_vorab_holen") return { data: vorabZeilen, error: null };
        if (name === "kraftstoff_lexoffice_schon_da_flags") return { data: doch, error: null };
        if (name === "kraftstoff_lexoffice_ergebnis") { w.ergebnis = args; return { data: null, error: null }; }
        return { data: null, error: null };
      },
      storage: { from: () => ({ download: async () => ({ data: null, error: null }) }) },
    };
  };
  return w;
}
const AN = { "kraftstoff:beleg_zuschneiden_1208": "an", /* 24.12 : ohne Zuschnitt geht nichts hinaus */ "kraftstoff:lexoffice_schon_da_1208": "an", "kraftstoff:lexoffice_streng_1208": "an" };
const anfrage = (auth, body = { aktion: "pruefen", beleg_id: "kfb-1" }, method = "POST") => new Request("https://x.supabase.co/functions/v1/lexoffice-tankbeleg",
  { method, headers: { "content-type": "application/json", origin: "https://josan-cockpit.de", ...(auth ? { authorization: auth } : {}) }, ...(method === "POST" ? { body: JSON.stringify(body) } : {}) });
const lesen = async (res) => ({ status: res.status, text: await res.text(), cors: res.headers.get("access-control-allow-origin") });

describe("③ index.ts — clé AN", () => {
  it("navigateur, jeton du Kraftstoff-Manager : trouvé → 200 schon_da, marqué par service_role, droit jugé AVEC le jeton, aucun POST", async () => {
    const w = neueWelt({ readFrom: AN, fake: fauxLexware({ liste: [v()] }) });
    const r = await lesen(await (await handler(w))(anfrage("Bearer jwt-km")));
    expect(r.status).toBe(200); expect(r.cors).toBe("https://josan-cockpit.de");
    expect(JSON.parse(r.text)).toMatchObject({ schon_da: true, nummer: "RE-2026-77", markiert: true });
    expect(w.rpc.map((x) => [x.name, x.key])).toEqual([["kraftstoff_lexoffice_streng_auftrag", "anon:jwt-km"], ["edge_drossel_zaehlen", "service"], ["kraftstoff_lexoffice_schon_da_melden", "service"]]);
    expect(w.fake.posts()).toBe(0);
  });
  it("pas trouvé → 200 schon_da false ; Lexware en panne → 502 ; sans jeton / jeton faux → 401 ; sans droit → 403", async () => {
    let w = neueWelt({ readFrom: AN, fake: fauxLexware({ liste: [] }) });
    expect(JSON.parse((await lesen(await (await handler(w))(anfrage("Bearer jwt-km")))).text)).toEqual({ schon_da: false, geprueft: true });
    w = neueWelt({ readFrom: AN, fake: fauxLexware({ listeStatus: 503 }) });
    expect((await lesen(await (await handler(w))(anfrage("Bearer jwt-km")))).status).toBe(502);
    w = neueWelt({ readFrom: AN, fake: fauxLexware({ liste: [v()] }) });
    const h = await handler(w);
    const ohne = await lesen(await h(anfrage(null)));
    expect([ohne.status, JSON.parse(ohne.text), ohne.cors]).toEqual([401, { fehler: "jwt_fehlt" }, "https://josan-cockpit.de"]);
    expect((await lesen(await h(anfrage("Bearer jwt-falsch")))).status).toBe(401);
    expect((await lesen(await h(anfrage("Bearer " + ANON)))).status).toBe(401);   // la clé anon n'est pas un utilisateur
    const ma = await lesen(await h(anfrage("Bearer jwt-ma")));
    expect([ma.status, JSON.parse(ma.text)]).toEqual([403, { fehler: "recht" }]);
    expect(w.fake.rufe).toEqual([]);
    expect(w.rpc.filter((x) => x.name === "kraftstoff_lexoffice_schon_da_melden")).toEqual([]);
  });
  it("pré-vol CORS 204 ; un jeton d'utilisateur pour une AUTRE action → 401 d'hier", async () => {
    const w = neueWelt({ readFrom: AN });
    const h = await handler(w);
    const o = await h(anfrage(null, null, "OPTIONS"));
    expect(o.status).toBe(204); expect(o.headers.get("access-control-allow-headers")).toMatch(/authorization/);
    expect(await lesen(await h(anfrage("Bearer jwt-km", { aktion: "abgleichen" })))).toEqual({ status: 401, text: "Unauthorized", cors: null });
    expect(await lesen(await h(anfrage("Bearer jwt-km", { menge: 10 })))).toEqual({ status: 401, text: "Unauthorized", cors: null });
  });
  it("passage d'envoi : « Doch senden » IGNORÉ — la recherche vaut, rien n'est créé ; sous schon-da seule : le POST d'hier", async () => {
    const zeile = { id: 3, beleg_id: "kfb-3", voucher_nummer: "TB-cccccccccc", betrag: "48.30", beleg_datum: "2026-12-04", kontakt_name: "Max Muster",
      lexoffice_voucher_id: null, hochgeladen: {}, versuche: 1, datei_ids: ["d1"] };
    let w = neueWelt({ readFrom: AN, fake: fauxLexware({ liste: [v()] }), zeilen: [zeile], doch: { 3: true } });
    let r = await (await handler(w))(anfrage("Bearer " + SERVICE, {}));
    expect(r.status).toBe(200);
    expect(w.fake.posts()).toBe(0);
    expect(w.ergebnis, JSON.stringify(w.ergebnis)).toBeUndefined();
    expect(w.rpc.map((x) => x.name)).toContain("kraftstoff_lexoffice_schon_da_melden");
    w = neueWelt({ readFrom: { "kraftstoff:beleg_zuschneiden_1208": "an", "kraftstoff:lexoffice_schon_da_1208": "an" }, fake: fauxLexware({ liste: [v()] }), zeilen: [zeile], doch: { 3: true } });
    r = await (await handler(w))(anfrage("Bearer " + SERVICE, {}));
    expect(r.status).toBe(200);
    expect(w.fake.listen()).toEqual([]);
    expect(w.fake.posts()).toBe(1);
  });
});

describe("③b index.ts — EN AMONT : le passage vérifie d'avance les unités jamais vérifiées", () => {
  const vz = [{ id: 11, voucher_nummer: "TB-dddddddddd", betrag: "48.30", beleg_datum: "2026-12-04", kontakt_name: "X" },
    { id: 12, voucher_nummer: "TB-eeeeeeeeee", betrag: "12.00", beleg_datum: "2026-12-04", kontakt_name: "Y" }];
  it("AN : vorab_holen puis la recherche (une liste pour tous), Treffer marqué, absent noté ; aucun POST ; puis le passage", async () => {
    const w = neueWelt({ readFrom: AN, fake: fauxLexware({ liste: [v()] }), vorabZeilen: vz });
    const r = await (await handler(w))(anfrage("Bearer " + SERVICE, {}));
    const j = await r.json();
    expect(j.vorab).toMatchObject({ aktion: "vorab", geprueft: 2, treffer: 1, ohne: 1 });
    expect(w.gemeldet.map((x) => [x[0], x[1] && x[1].nummer, x[2]])).toEqual([[11, "RE-2026-77", "abgleich"], [12, null, "abgleich"]]);
    expect(w.fake.listen()).toHaveLength(1); expect(w.fake.posts()).toBe(0);
    expect(w.rpc.map((x) => x.name).slice(0, 2)).toEqual(["kraftstoff_lexoffice_vorab_holen", "kraftstoff_lexoffice_schon_da_melden"]);
    expect(w.rpc.map((x) => x.name)).toContain("kraftstoff_lexoffice_holen");
  });
  it("AUS (schon-da seule) : pas de vorab_holen, la réponse d'hier", async () => {
    const w = neueWelt({ readFrom: { "kraftstoff:beleg_zuschneiden_1208": "an", "kraftstoff:lexoffice_schon_da_1208": "an" }, fake: fauxLexware({ liste: [v()] }), vorabZeilen: vz });
    const j = await (await (await handler(w))(anfrage("Bearer " + SERVICE, {}))).json();
    expect(j.vorab).toBeUndefined();
    expect(w.rpc.map((x) => x.name)).not.toContain("kraftstoff_lexoffice_vorab_holen");
    expect(w.fake.rufe).toEqual([]);
  });
});

describe("④ index.ts — clé AUS : hier, à l'octet", () => {
  for (const [titel, readFrom] of [["clé absente", {}], ["streng sans schon-da", { "kraftstoff:lexoffice_streng_1208": "an" }],
    ["schon-da sans streng", { "kraftstoff:lexoffice_schon_da_1208": "an" }]]) {
    it(titel + " : jeton d'utilisateur → 401 « Unauthorized », OPTIONS / GET → 405, aucun Lexware, aucun getUser", async () => {
      const w = neueWelt({ readFrom, fake: fauxLexware({ liste: [v()] }) });
      const h = await handler(w);
      for (const a of [anfrage("Bearer jwt-km"), anfrage(null), anfrage("Bearer jwt-ma"), anfrage("Bearer jwt-km", { aktion: "abgleichen" })]) {
        expect(await lesen(await h(a))).toEqual({ status: 401, text: "Unauthorized", cors: null });
      }
      for (const m of ["OPTIONS", "GET"]) expect(await lesen(await h(anfrage(null, null, m)))).toEqual({ status: 405, text: "Method Not Allowed", cors: null });
      expect(w.fake.rufe).toEqual([]); expect(w.users).toBe(0);
      expect(w.rpc).toEqual([]);
    });
  }
  it("clé absente : un corps sans « pruefen » ne lit même pas read_from (le 401 d'hier, sans détour)", async () => {
    const w = neueWelt({});
    const h = await handler(w);
    await h(anfrage("Bearer jwt-km", { aktion: "abgleichen" })); await h(anfrage("Bearer x", {}));
    expect(w.readFromLesen).toBe(0);
  });
});
