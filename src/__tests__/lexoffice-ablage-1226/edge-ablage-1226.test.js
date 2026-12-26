// ============================================================
//  FONCTIONS-1 (26.12.2026) — le Tankbeleg part chez Lexoffice avec SA pièce, même quand elle a quitté la base (renvoi
//  { kvDatei: 1 } → bucket kv-dateien, empreinte vérifiée). La fonction de bord LIVRÉE (index.ts), base, stockage et
//  Lexware simulés : AUCUN appel réel. Muet = « datei:nicht_lesbar », reprise ; jamais un voucher sans pièce, jamais deux.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { transformWithOxc } from "vite";
import * as KERN from "../../../supabase/functions/lexoffice-tankbeleg/kern.js";
import { anlageLesen, objektFehlt } from "../../../supabase/functions/_shared/anlage.js";

const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const SERVICE = "service-rolle-schluessel";
const KEY = "file:d1-zuschnitt";   // le ticket rogné : la seule pièce qui part
const BYTES = Buffer.from("%PDF-1.4 ticket rogné inventé");
const TEXT = JSON.stringify({ name: "Tänk.pdf", type: "application/pdf", data: "data:application/pdf;base64," + BYTES.toString("base64") });
const VERWEIS = JSON.stringify({ kvDatei: 1, name: "Tänk.pdf", type: "application/pdf", objekt: sha(TEXT), bytes: TEXT.length });
const FEHLT = { message: "Object not found", status: 400, statusCode: "404" };
const AN = { "kraftstoff:beleg_zuschneiden_1208": "an", "kraftstoff:lexoffice_schon_da_1208": "an", "kraftstoff:lexoffice_streng_1208": "an" };
const SRC = readFileSync(new URL("../../../supabase/functions/lexoffice-tankbeleg/index.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");

/** Le monde : une ligne en file ; kv / objekte = la pièce ; stumm = statut du stockage ; kvFehler = base muette sur la pièce. */
function welt() {
  const w = { kv: new Map([[KEY, VERWEIS]]), objekte: new Map([[KEY, TEXT]]), stumm: null, kvFehler: false, ergebnisse: [], posts: 0, uploads: [],
    zeile: { id: 7, voucher_nummer: "TB-aaaaaaaaaa", betrag: "48.30", beleg_datum: "2026-12-04", kontakt_name: "Max Muster", datei_ids: ["d1"], hochgeladen: {}, versuche: 0, doch_senden: true } };
  w.fetch = async (url, init = {}) => {
    const u = new URL(url);
    if (u.host !== "api.lexware.io") throw new Error("banc : réseau interdit");
    if (u.pathname === "/v1/voucherlist") return new Response(JSON.stringify({ content: [], totalPages: 1, last: true }), { status: 200 });
    if (u.pathname === "/v1/vouchers") { w.posts += 1; return new Response(JSON.stringify({ id: uid(500) }), { status: 201 }); }
    if (u.pathname.endsWith("/files")) { const f = init.body.get("file"); w.uploads.push(Buffer.from(await f.arrayBuffer())); return new Response(JSON.stringify({ id: uid(800) }), { status: 202 }); }
    throw new Error("banc : " + url);
  };
  const createClient = () => ({
    from: (t) => ({ select: () => ({ eq: (_, k) => ({ maybeSingle: async () => {
      if (t === "app_config") return { data: { value: AN }, error: null };
      if (w.kvFehler) return { data: null, error: { code: "57014" } };
      return { data: w.kv.has(k) ? { value: w.kv.get(k) } : null, error: null };
    } }) }) }),
    storage: { from: (e) => ({ download: async (k) => { if (e !== "kv-dateien") throw new Error("eimer");
      if (w.stumm) return { data: null, error: { message: "x", status: w.stumm, statusCode: String(w.stumm) } };
      return w.objekte.has(k) ? { data: new Blob([w.objekte.get(k)]), error: null } : { data: null, error: FEHLT }; } }) },
    rpc: async (name, a) => {
      if (name === "kraftstoff_lexoffice_holen") { if (w.fertig) return { data: [], error: null }; w.zeile = { ...w.zeile, versuche: w.zeile.versuche + 1 }; return { data: [w.zeile], error: null }; }
      if (name === "kraftstoff_lexoffice_ergebnis") { w.ergebnisse.push(a); if (a.p_ergebnis === "gesendet") w.fertig = true; return { data: null, error: null }; }
      if (name === "kraftstoff_lexoffice_schon_da_flags") return { data: { 7: true }, error: null };
      return { data: name.endsWith("holen") ? [] : null, error: null };
    } });
  w.passage = async () => {
    const js = (await transformWithOxc(SRC, "index.ts", { lang: "ts" })).code.replace(/^import .*$/gm, "").replace(/Deno\.serve\(/, "__h = (");
    const namen = Object.keys(KERN);
    const env = { SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: SERVICE, LEXOFFICE_API_KEY: "test-schluessel-XYZ987abc" };
    const h = new Function("createClient", "Deno", "fetch", "console", ...namen, "let __h;\n" + js + "\nreturn __h;")(createClient, { env: { get: (k) => env[k] } }, w.fetch, { log: () => {} }, ...namen.map((n) => KERN[n]));
    const r = await h(new Request("https://x.supabase.co/functions/v1/lexoffice-tankbeleg", { method: "POST", headers: { authorization: "Bearer " + SERVICE, "content-type": "application/json" }, body: "{}" }));
    expect(r.status).toBe(200);
    return w.ergebnisse.at(-1);
  };
  return w;
}

describe("lexoffice-tankbeleg : la pièce au stockage", () => {
  it("renvoi : le ticket rogné sort du stockage, octet pour octet ; un voucher, une pièce", async () => {
    const w = welt();
    expect(await w.passage()).toMatchObject({ p_id: 7, p_ergebnis: "gesendet" });
    expect([w.posts, w.uploads]).toEqual([1, [BYTES]]);
  });
  for (const [titel, stoeren, heilen] of [
    ["stockage muet (503)", (w) => { w.stumm = 503; }, (w) => { w.stumm = null; }],
    ["stockage muet (400 sans raison)", (w) => { w.stumm = 400; }, (w) => { w.stumm = null; }],
    ["base muette", (w) => { w.kvFehler = true; }, (w) => { w.kvFehler = false; }],
    ["autre contenu que celui du renvoi", (w) => { w.objekte.set(KEY, TEXT + " "); }, (w) => { w.objekte.set(KEY, TEXT); }],
  ]) it(`${titel} : aucun voucher, reprise ; ensuite un seul voucher`, async () => {
    const w = welt(); stoeren(w);
    for (let i = 0; i < 2; i += 1) expect(await w.passage()).toMatchObject({ p_ergebnis: "fehler", p_klasse: "voruebergehend", p_fehler: "datei:nicht_lesbar" });
    expect([w.posts, w.uploads.length]).toEqual([0, 0]);
    heilen(w);
    expect(await w.passage()).toMatchObject({ p_ergebnis: "gesendet" });
    await w.passage();
    expect([w.posts, w.uploads]).toEqual([1, [BYTES]]);
  });
  it("ticket pas rogné (aucune ligne) : rien ne part et la ligne le dit ; un vieil objet du stockage ne le remplace pas", async () => {
    const w = welt(); w.kv.delete(KEY);
    expect(await w.passage()).toMatchObject({ p_ergebnis: "fehler", p_klasse: "dauerhaft", p_fehler: "datei:nicht_zugeschnitten" });
    expect(w.posts).toBe(0);
  });
});

describe("anlage.js", () => {
  const sb = (value, dl) => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: value === undefined ? null : { value }, error: null }) }) }) }), storage: { from: () => ({ download: dl || (async () => { throw new Error("nicht gefragt"); }) }) } });
  it("les quatre réponses", async () => {
    expect((await anlageLesen(sb(TEXT), "x")).stand).toBe("da");
    expect((await anlageLesen(sb(undefined), "x")).stand).toBe("fehlt");
    expect((await anlageLesen(sb("{kaputt"), "x")).stand).toBe("fehlt");
    expect((await anlageLesen(sb(JSON.stringify({ kvDatei: 1, objekt: "kurz" })), "x")).stand).toBe("unstimmig");
    expect((await anlageLesen(sb(VERWEIS), "x")).stand).toBe("stumm");
    expect((await anlageLesen(sb(VERWEIS, async () => ({ data: null, error: null })), "x")).stand).toBe("stumm");
    expect((await anlageLesen(sb(VERWEIS, async () => ({ data: null, error: FEHLT })), "x")).stand).toBe("fehlt");
    expect(await anlageLesen(sb(VERWEIS, async () => ({ data: new Blob([TEXT]), error: null })), "x")).toEqual({ stand: "da", datei: JSON.parse(TEXT) });
  });
  it("« introuvable » seulement quand le stockage le dit", () => {
    expect([FEHLT, { message: "Object not found" }, { statusCode: "404" }].map(objektFehlt)).toEqual([true, true, true]);
    expect([null, {}, { message: "Bucket not found", statusCode: "404" }, { status: 400, statusCode: "400", message: "HTTP 400 error" }, { message: "The operation timed out" }, { status: 503 }].map(objektFehlt)).toEqual([false, false, false, false, false, false]);
  });
});
