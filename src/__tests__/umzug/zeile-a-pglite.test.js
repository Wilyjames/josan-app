// ============================================================
//  K1-BAU-ZEILE-A (01.11.2026) — DIE LETZTEN BLOB-DOMÄNEN AUF ZEILEN, MIT WÄCHTER-ZEILE.
//  Inhaber-Weisung 01.11. (~01:55 Paris, Auftrag K1-BAU-ZEILE-A) :
//  « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block »
//  Harness wie d9-pglite (Server echt : PGlite, ALLE Migrationen ; zwei Geräte = zwei
//  Modulgraphen ; `window.storage` mit der CAS-Mechanik von supabase.js).
//  JE DOMÄNE (ZEILE_A_DOMAENEN : 17 Write-Skew, 2 offen, 16 W4-Spiegel) :
//   (a) EIN : zwei Geräte, verschiedene Bereiche gleichzeitig → 0 Verlust, 0 Blob-Schreibung,
//       Kollisionen höchstens an der Wächter-Zeile (ganzer-Teil-Bereich), Parität 0 ;
//   (w) EIN, Domäne mit Regel : zwei Geräte GLEICHZEITIG im selben Bereich (Schranke) → genau
//       einer durch, der andere bekommt die benannte Kollision der Wächter-Zeile, liest neu, die
//       Regel hält ; kein Blob. MUTATIONSPROBE ohne Wächter : beide durch, Regel verletzt
//       (= der Write-Skew, den das CAS je Zeile allein nicht hält ; vorher rot) ;
//   (b) EIN, Domäne ohne Regel : dieselbe Entität → genau eine benannte Kollision der Zeile ;
//   (d) AUS : der ganze Wert wie heute (byte-gleich), keine Zeilen-RPC, Server « aus ».
//  Dazu : Anmeldung Server = Client ; kaskaden = kaskade_journal (schon am KERN) ; Schreiber an
//  der Tür vorbei (alter Client) → die nächste Wächter-Geste kollidiert (fremd) ; Teilsicht-Konto
//  (Eigen-Schlüssel) → die Tür antwortet « aus » (eigen) ; Wächter-Tabelle ohne Zugang.
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const UID = "00000000-0000-4000-8000-0000000a0a01";
const M = 3;                        // Einträge je Gerät und Domäne
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = new AsyncLocalStorage();
const fallbackLs = new Map();
const lsMap = () => (als.getStore() && als.getStore().ls) || fallbackLs;
const lsProxy = {
  getItem: (k) => (lsMap().has(k) ? lsMap().get(k) : null),
  setItem: (k, v) => { lsMap().set(k, String(v)); },
  removeItem: (k) => { lsMap().delete(k); },
  key: (i) => [...lsMap().keys()][i] ?? null,
  get length() { return lsMap().size; },
  clear: () => lsMap().clear(),
};
let saat = 7;
const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
const schlafen = (ms) => new Promise((r) => setTimeout(r, ms));
const latenz = () => schlafen(2 + zufall() * 8);
let KEY = "state:showroom";
const familie = (k) => String(k) === KEY;

let mess, netzAus = false;
const messNeu = () => ({ setFamilie: 0, ohneCas: 0, kollisionFamilie: 0, setAndere: {}, kollisionAndere: 0 });   // ohneCas : ganzer Wert OHNE CAS (c1b verlangt: nie)
const speicher = {
  async get(key) {
    await latenz();
    const r = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
    return r ? { value: r.value, version: r.version, updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : null } : null;
  },
  async getPraefix(p) {
    await latenz();
    const zeilen = await q("select key, value, version from public.app_state where starts_with(key, $1) order by key", [p]);
    return { zeilen, abgeschnitten: false };
  },
  async set(key, value, erw) {
    await latenz();
    if (netzAus) throw new TypeError("Failed to fetch");
    if (familie(key)) { mess.setFamilie++; if (!(erw && ((erw.da && erw.v != null) || erw.da === false))) mess.ohneCas++; } else mess.setAndere[key] = (mess.setAndere[key] || 0) + 1;
    const kollision = async () => {
      if (familie(key)) mess.kollisionFamilie++; else mess.kollisionAndere++;
      const z = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
      const k = new Error("Kollision: " + key); k.kollision = true;
      k.serverStand = z ? { value: z.value, version: z.version, updated_at: z.updated_at ? new Date(z.updated_at).toISOString() : null } : null;
      throw k;
    };
    if (erw && erw.da && erw.v != null) {
      const r = await q("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version", [key, value, erw.v]);
      if (!r.length) return kollision();
      return { version: r[0].version };
    }
    if (erw && erw.da === false) {
      const r = await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing returning version", [key, value]);
      if (!r.length) return kollision();
      return { version: r[0].version };
    }
    const r = await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now() returning version`, [key, value]);
    return { version: r[0].version };
  },
  subscribe() { return () => {}; },
};
const antworten = [];
let rpcFehlt = false;   // NACHTRAG (8) : die Tür ist auf dem Server (noch) nicht eingespielt
const fakeSupabase = {
  async rpc(name, args) {
    await latenz();
    if (rpcFehlt && (name === "kv_zeilen_setzen" || name === "d9_index_setzen")) return { data: null, error: { message: "Could not find the function", code: "PGRST202" }, status: 404 };
    if (netzAus) return { data: null, error: { message: "Failed to fetch", code: "" } };
    try {
      if (name === "kv_zeilen_setzen") {
        mess.rpc = (mess.rpc || 0) + 1;
        const r = args.p_entfernen   // KERN v2 (161300) : angekündigte Entfernungen für die Listen-Wache
          ? await q("select public.kv_zeilen_setzen($1, $2::jsonb, $3::jsonb) r", [args.p_key, JSON.stringify(args.p_aenderungen), JSON.stringify(args.p_entfernen)])
          : await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [args.p_key, JSON.stringify(args.p_aenderungen)]);
        antworten.push(r[0].r);
        return { data: r[0].r, error: null };
      }
      if (name === "d9_index_setzen") {
        mess.rpc = (mess.rpc || 0) + 1;
        const r = await q("select public.d9_index_setzen($1, $2::jsonb) r", [args.p_key, JSON.stringify(args.p_ops)]);
        antworten.push(r[0].r);
        return { data: r[0].r, error: null };
      }
      if (name === "verlauf_anhaengen") {
        const r = await q("select public.verlauf_anhaengen($1::jsonb) r", [JSON.stringify(args.p_eintraege)]);
        antworten.push(r[0].r);
        return { data: r[0].r, error: null };
      }
      if (name === "verlauf_seite") {
        const r = await q("select * from public.verlauf_seite($1,$2,$3,$4,$5,$6,$7)",
          [args.p_domaene, args.p_von, args.p_bis, args.p_ref, args.p_vor_am, args.p_vor_id, args.p_limit]);
        return { data: r, error: null };
      }
      return { data: { ok: true }, error: null };
    } catch (e) { return { data: null, error: { message: String(e.message || e), code: e.code || "" } }; }
  },
};
vi.mock("../../supabase.js", () => ({ supabase: fakeSupabase, SUPABASE_SPEICHER: null }));


const OHNE_WAECHTER = process.env.ZEILE_A_OHNE_WAECHTER === "1";   // Nachweis « vorher rot » : die Bank (w) ohne Wächter-Zeilen
let ZA;
const zeileA = async () => (ZA || (ZA = await import("../../lib/umzug/zeileA.js")));
const KARTE_AUS = {};
let KARTE_EIN = {};

const istObjekt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const leerTeil = (f) => (f === "liste" ? [] : f === "objekt" ? {} : { stufe: 0 });
function anfang(teile) {
  if (teile[0].pfad === null) return leerTeil(teile[0].form);
  const o = { kopf: "bleibt" };
  for (const t of teile) o[t.pfad] = leerTeil(t.form);
  return o;
}
const eid = (t, e) => {
  if (!istObjekt(e)) return "";
  const f = t.id == null ? "id" : t.id;
  return Array.isArray(f) ? f.map((k) => String(e[k])).join("|") : String(e[f]);
};
/** Ein Eintrag mit Kennung `id` (auch zusammengesetzt) und Merkmalen. */
function eintrag(t, id, inhalt) {
  if (t.form !== "liste") return { ...inhalt };
  const f = t.id == null ? "id" : t.id;
  const k = Array.isArray(f) ? Object.fromEntries(f.map((x) => [x, inhalt[x] != null ? inhalt[x] : id + "-" + x])) : { [f]: id };
  return { ...inhalt, ...k };
}
const kennungVon = (t, id, inhalt) => (t.form === "liste" ? eid(t, eintrag(t, id, inhalt)) : id);
function setzen(wert, teile, t, id, inhalt) {
  const w = Array.isArray(wert) ? [...wert] : istObjekt(wert) ? { ...wert } : wert;
  const tragen = (c) => {
    if (t.form === "liste") { const l = Array.isArray(c) ? [...c] : []; const e = eintrag(t, id, inhalt); const k = eid(t, e); const i = l.findIndex((x) => eid(t, x) === k); if (i >= 0) l[i] = e; else l.push(e); return l; }
    if (t.form === "objekt") return { ...(c || {}), [id]: inhalt };
    return inhalt;
  };
  if (t.pfad === null) return tragen(w);
  w[t.pfad] = tragen(w[t.pfad]);
  return w;
}
function alle(wert, t) {
  const c = t.pfad === null ? wert : wert && wert[t.pfad];
  if (t.form === "liste") return (Array.isArray(c) ? c : []).map((e) => ({ id: eid(t, e), e }));
  if (t.form === "objekt") return Object.entries(c || {}).map(([id, e]) => ({ id, e }));
  return [{ id: "", e: c }];
}
const lesen = (wert, t, kennung) => (alle(wert, t).find((x) => x.id === kennung) || {}).e || null;

// Merkmale je Domäne : Bereich `b` (gleiches b = gleicher Bereich). Die Bank prüft selbst, dass die
// Wächter-Funktion der Domäne sie so sieht (Bereich(1) = Bereich(1), Bereich(10) ≠ Bereich(20)).
const MERKMALE = {
  chat: (b) => ({ sendeSchluessel: "sk-" + b, text: "t" }),
  nichtkonformitaeten: (b) => ({ titel: "NK " + b, herkunft: { art: "audit", ref: "r1" }, ziel: { art: "baustelle", id: "bs1" } }),
  auditmappen: (b) => ({ titel: "Mappe " + b }),
  statistik_befunde: (b) => ({ baustelle: "BS", titel: "Befund " + b, besitzerRolle: "el" }),
  statistik_entscheidungen: (b) => ({ baustelle: "BS", problem: "P" + b, massnahme: "M", verantwortlich: "V" }),
  ln_postfach: (b) => ({ kw: "2026-" + (10 + b) }),
  lnklaerung: (b) => ({ frage: "Frage " + b }),
  sakrakanal: (b) => ({ clientRequestId: "ruf-" + b }),
  projekte: (b) => ({ titel: "Projekt " + b, pnr: "P-" + b, kunde: "K" }),
  nachtraege: (b) => ({ projektId: "pj-" + b }),
  baustelle_delete_audit: (b) => ({ kaskade: "k-" + b }),
  buero: (b) => ({ clientRequestId: "ruf-" + b }),
  anschlaege: (b) => ({ clientRequestId: "ruf-" + b }),
  admin_reset_audit: (b) => ({ ruf: "ruf-" + b }),
  woerterbuch: (b) => ({ wort: "wort-" + b }),
  dokumentkatalog: (b) => ({ version: "v" + b }),
  antraege: (b) => ({ name: "Person " + b }),
  azkkorrektur: (b) => ({ maId: "ma-" + b }),
  azkeinstellungen: (b) => ({ ziel: "ma-" + b }),   // ZEILE-D
  lnanfragen: (b) => ({ key: "kasten-" + b }),
  lohnexporte: (b) => ({ monat: "2026-10", typ: "lohn", mitarbeiter: "M" + b }),
  lohnkonditionen: (b) => ({ schluessel: "kond-" + b }),
  planungsfaelle: (b) => ({ tag: "2026-11-02", name: "N", schichtKey: "s" + b }),
  sonstige_antraege: (b) => ({ typ: "tausch", schichtRef: { weekTag: "2026-11-02", block: String(b), tag: "1" } }),
};
const merkmale = (d, b) => (MERKMALE[d.domaene] ? MERKMALE[d.domaene](b) : { nr: b });
const regelTeil = (d) => d.teile.find((t) => t.form !== "wert" && d.waechter && d.waechter[t.teil]) || null;
const eintragTeil = (d) => regelTeil(d) || d.teile.find((t) => t.form !== "wert") || null;
const schluessel = (d) => (d.domaene === "chat" ? "chat:konv:za-faden" : d.schluessel);
/** Der Ausgangswert : je Teil ein unberührter Nachbar (Erzeugungsbasis, KERN v2c ⑤). */
function start(d) {
  let w = anfang(d.teile);
  for (const t of d.teile) w = t.form === "wert" ? setzen(w, d.teile, t, null, { stufe: 0 }) : setzen(w, d.teile, t, "nachbar", { ...merkmale(d, 999), status: "alt" });
  return w;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'za@umzug.test')", [UID]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'za@umzug.test', 'disposition', 'master', 'ZA Prüferin')", [UID]);
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
  vi.stubGlobal("localStorage", lsProxy);
  vi.stubGlobal("window", { storage: speicher });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const z = await zeileA();
  KARTE_EIN = Object.fromEntries(z.ZEILE_A_DOMAENEN.map((x) => ["schreib_zeile." + x.domaene, "ein"]));
});
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (db) await db.close(); });

async function serverKarte(karte) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
}
async function frisch(key, wert, karte, domaene) {
  KEY = key; mess = messNeu(); antworten.length = 0; netzAus = false;
  await db.exec("set session_replication_role = replica");   // Bank-Kulisse : die Listen-Wache (schrumpfen_verboten) gilt den Gesten, nicht dem Neuaufbau
  try { await q("delete from public.app_state where key = $1", [key]); } finally { await db.exec("set session_replication_role = origin"); }
  await q("delete from public.kv_zeilen where schluessel = $1", [key]);
  await q("delete from public.kv_zeilen_waechter where schluessel = $1", [key]);
  await q("delete from public.kv_zeilen_fremd where schluessel = $1", [key]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [key, JSON.stringify(wert)]);
  if (domaene) await q("select public.kv_zeilen_rueckfuellen($1, true)", [domaene]);   // Runbook : Rückfüllen vor dem Einschalten
  await serverKarte(karte);
}
async function geraet(d, karte) {
  const ctx = { ls: new Map() };
  return als.run(ctx, async () => {
    vi.resetModules();
    const B = await import("../../data/backendFlag.js");
    B._readFromFuerBank(karte);
    const S = await import("../../lib/storage.js");
    S.setDemo(false);
    const Z = await import("../../lib/schreibZeile.js");
    const D9m = await import("../../lib/umzug/d9.js");   // meldet die Domänen an DIESEM Modulgraphen an
    if (OHNE_WAECHTER) D9m._waechterFuerBank(false);
    return { S, B, Z, D9m, ctx, d, fehler: [], kollisionen: 0, konflikte: [] };
  });
}
const imGeraet = (g, fn) => als.run(g.ctx, fn);
const serverWert = async (k = KEY) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
async function geste(g, key, fn) {
  for (let v = 0; v < 8; v++) {
    const alt = await g.S.sGet(key, null);
    try { await g.S.sSet(key, fn(alt)); return; }
    catch (e) { if (!e || !e.kollision) throw e; g.kollisionen++; g.konflikte.push(e.zeilenKonflikt || "ganzer Schlüssel"); }
  }
  g.fehler.push("aufgegeben");
}
const schranke = (n) => { let z = 0, auf; const p = new Promise((r) => { auf = r; }); return () => { if (++z >= n) auf(); return p; }; };
async function zweiGleichzeitig(G, key, pruefen, aendern) {
  const warten = schranke(G.length);
  return Promise.all(G.map((g) => imGeraet(g, async () => {
    for (let v = 0; v < 6; v++) {
      const alt = await g.S.sGet(key, null);
      if (v === 0) await warten();
      if (pruefen(alt)) return "regel";
      try { await g.S.sSet(key, aendern(alt, g)); return "ok"; }
      catch (e) {
        if (!e || !e.kollision) return "fehler " + (e && e.message);
        g.kollisionen++; g.konflikte.push(e.zeilenKonflikt || "ganzer Schlüssel");
      }
    }
    return "aufgegeben";
  })));
}

let EIN, AUS;
describe("K1-BAU-ZEILE-A · jede Domäne ihre Zeile, Regel über mehrere Einträge mit Wächter-Zeile (KERN v2i)", () => {
  it("Anmeldung : Server (kv_zeilen_domaenen, los ZEILE-A) = Client (ZEILE_A_DOMAENEN, in d9.js angemeldet) ; Muster treffen nur sich ; kein Blob-Rest ; kaskaden = kaskade_journal", async () => {
    const z = await zeileA();
    const d9 = await import("../../lib/umzug/d9.js");
    const server = await q("select domaene, muster, spec from public.kv_zeilen_domaenen where los = 'ZEILE-A' order by 1");
    expect(server.map((x) => x.domaene)).toEqual(z.ZEILE_A_DOMAENEN.map((x) => x.domaene).sort());
    expect(z.ZEILE_A_DOMAENEN.filter((x) => x.gruppe === "ws").length, "17 Write-Skew").toBe(17);
    expect(z.ZEILE_A_DOMAENEN.filter((x) => x.gruppe === "offen").map((x) => x.domaene).sort()).toEqual(["baustellenfotos_papierkorb", "dokumentkatalog"]);
    expect(d9.D9_BLOB_WRITE_SKEW, "kein Write-Skew-Blob mehr").toEqual([]);
    expect(d9.D9_OFFEN, "nichts mehr offen").toEqual([]);
    const ABWEICHEND = new Set(["fahrgemeinschaft_regeln", "unterkunft_regeln", "unterkunft_entscheidung_regeln", "notifstatus"]);   // Form an der Wurzel (Migration 565100 MANIFEST)
    for (const c of z.ZEILE_A_DOMAENEN) {
      const s = server.find((x) => x.domaene === c.domaene);
      expect(s.muster, c.domaene).toBe(c.re.source);
      expect(s.spec, c.domaene + " : Spezifikation Server = Client").toEqual(z.zeileAServerSpec(c));
      const lese = (await q("select spec, schluessel, praefix from public.kv_lese_quellen where domaene = $1", [c.domaene]))[0];
      expect(lese, c.domaene + " : W4-Spiegel vorhanden").toBeTruthy();
      if (!ABWEICHEND.has(c.domaene)) expect(s.spec.map((t) => ({ teil: t.teil, pfad: t.pfad, form: t.form, id: t.id })), c.domaene + " = kv_lese_quellen")
        .toEqual(lese.spec.map((t) => ({ teil: t.teil, pfad: t.pfad, form: t.form, id: t.id })));
      expect((await q("select (public.kv_zeilen_domaene($1)).domaene d", [schluessel(c)]))[0].d, c.domaene + " : Muster trifft genau sich").toBe(c.domaene);
    }
    // kaskaden : der W4-Spiegel liest state:kaskade_journal — schon am KERN (U3)
    const ks = (await q("select schluessel from public.kv_lese_quellen where domaene = 'kaskaden'"))[0];
    expect(ks.schluessel).toBe(z.ZEILE_A_SCHON_AM_KERN.kaskaden.schluessel);
    expect((await q("select domaene, los from public.kv_zeilen_domaenen where domaene = 'kaskade_journal'"))[0]).toEqual({ domaene: "kaskade_journal", los: "U3" });
    expect((await q("select (public.kv_zeilen_domaene('state:kaskade_journal')).domaene d"))[0].d).toBe("kaskade_journal");
    // Abhakliste Deploy : jeder W4-Spiegel mit Schlüssel hat jetzt eine KERN-Anmeldung (kein Blob-Rest)
    const ohne = await q(`select l.domaene from public.kv_lese_quellen l where l.zeilen in ('kv4', 'eigen') and not l.praefix
       and (public.kv_zeilen_domaene(l.schluessel)).domaene is null order by 1`);
    console.log("[ZEILE-A] W4-Spiegel ohne KERN-Anmeldung (Rest, nicht Auftrag ZEILE-A) " + JSON.stringify(ohne.map((x) => x.domaene)));
    for (const dom of ["chat", ...z.ZEILE_A_DOMAENEN.map((x) => x.domaene)]) expect(ohne.map((x) => x.domaene), dom).not.toContain(dom);
    EIN = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    AUS = await geraet(2, KARTE_AUS);
  });

  it("Bereiche : die Merkmale der Bank treffen die Wächter-Funktion jeder Domäne (gleich = gleich, verschieden = verschieden außer « ganzer Teil »)", async () => {
    const z = await zeileA();
    for (const d of z.ZEILE_A_DOMAENEN.filter((x) => x.waechter)) {
      const t = regelTeil(d);
      expect(t, d.domaene + " : Teil mit Regel").toBeTruthy();
      const b = (n) => d.waechter[t.teil](eintrag(t, "x" + n, merkmale(d, n)));
      expect(b(1), d.domaene).toEqual(b(1));
      const ganz = b(10).every((x) => x.endsWith(":*"));
      if (!ganz) expect(b(10), d.domaene + " : zwei Bereiche").not.toEqual(b(20));
      expect(z.zeileAWaechterBereiche(d, start(d), setzen(start(d), d.teile, t, "neu", merkmale(d, 1))), d.domaene + " : eine neue Zeile nimmt ihren Bereich").toEqual([...new Set(b(1))].sort());
    }
  });

  it("je Domäne (a) EIN zwei Geräte verschiedene Bereiche → 0 Verlust, 0 Blob, Kollision nur an der Wächter-Zeile, Parität 0 · (d) AUS = heute, byte-gleich", async () => {
    const z = await zeileA();
    const bericht = {};
    for (const d of z.ZEILE_A_DOMAENEN) {
      const key = schluessel(d), t = eintragTeil(d);
      await frisch(key, start(d), KARTE_EIN, d.domaene);
      for (const g of EIN) { g.kollisionen = 0; g.konflikte = []; }
      await Promise.all(EIN.map((g) => imGeraet(g, async () => {
        for (let i = 0; i < M; i++) { await schlafen(zufall() * 6); await geste(g, key, (alt) => setzen(alt, d.teile, t, `g${g.d}-${i}`, { ...merkmale(d, 10 * (g.d + 1) + i), status: "neu" })); }
      })));
      const w = await serverWert(key);
      const fehlt = EIN.flatMap((g) => Array.from({ length: M }, (_, i) => kennungVon(t, `g${g.d}-${i}`, merkmale(d, 10 * (g.d + 1) + i)))).filter((k) => !lesen(w, t, k)).length;
      const konflikte = EIN.flatMap((g) => g.konflikte);
      const fehler = EIN.flatMap((g) => g.fehler.splice(0));
      const paritaet = (await q("select public.kv_zeilen_paritaet($1) p", [d.domaene]))[0].p;
      expect(fehler, d.domaene).toEqual([]);
      expect([mess.setFamilie, mess.ohneCas], d.domaene + " : kein ganzer Wert").toEqual([0, 0]);
      expect(fehlt, d.domaene + " : 0 Verlust").toBe(0);
      expect(konflikte.filter((k) => !(k && k.teil === "*waechter" && String(k.id).endsWith(":*"))), d.domaene + " : keine Kollision außer am Wächter des ganzen Teils").toEqual([]);
      expect(paritaet, d.domaene + " : Zeilen = KV-Kopie").toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
      const blobA = mess.setFamilie;
      // (d) AUS
      await frisch(key, start(d), KARTE_AUS, null);
      let erwartet;
      await imGeraet(AUS, async () => {
        expect(AUS.Z.zeileSchreibenAn(d.domaene), d.domaene).toBe(false);
        const alt = await AUS.S.sGet(key, null);
        erwartet = JSON.stringify(setzen(alt, d.teile, t, "aus-1", { ...merkmale(d, 5), status: "aus" }));
        await AUS.S.sSet(key, JSON.parse(erwartet));
      });
      expect(mess.setFamilie, d.domaene + " : AUS = der ganze Wert wie heute").toBe(1);
      expect(antworten.length, d.domaene + " : AUS = keine Zeilen-RPC").toBe(0);
      expect((await q("select value from public.app_state where key = $1", [key]))[0].value, d.domaene + " : AUS byte-gleich").toBe(erwartet);
      expect((await q("select count(*)::int n from public.kv_zeilen_waechter where schluessel = $1", [key]))[0].n, d.domaene + " : AUS keine Wächter-Zeile").toBe(0);
      expect((await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: "*waechter", id: "x:1", basis_v: 1 }])]))[0].r, d.domaene).toMatchObject({ ok: false, grund: "aus" });
      bericht[d.domaene] = `${konflikte.length}/${fehlt}/${blobA}`;
    }
    console.log("[ZEILE-A] (a) Kollision/Verlust/Blob je Domäne " + JSON.stringify(bericht));
  });

  it("WRITE-SKEW (w) je Domäne mit Regel : zwei Geräte GLEICHZEITIG im selben Bereich → genau einer durch, der andere kollidiert an der Wächter-Zeile, liest neu, die Regel hält ; kein Blob" + (OHNE_WAECHTER ? " [OHNE WÄCHTER]" : ""), async () => {
    const z = await zeileA();
    const bericht = {};
    for (const d of z.ZEILE_A_DOMAENEN.filter((x) => x.waechter)) {
      const key = schluessel(d), t = regelTeil(d);
      const m = merkmale(d, 1);
      const bereiche = new Set(d.waechter[t.teil](eintrag(t, "probe", m)));
      const imBereich = (e) => e && e.status === "offen" && d.waechter[t.teil](istObjekt(e) ? e : { wert: e }).some((b) => bereiche.has(b));
      await frisch(key, start(d), KARTE_EIN, d.domaene);
      for (const g of EIN) { g.kollisionen = 0; g.konflikte = []; }
      const erg = await zweiGleichzeitig(EIN, key,
        (alt) => alle(alt, t).some((x) => imBereich(x.e)),
        (alt, g) => setzen(alt, d.teile, t, "ws-" + g.d, { ...m, status: "offen", von: g.d }));
      const offen = alle(await serverWert(key), t).filter((x) => imBereich(x.e)).length;
      bericht[d.domaene] = erg.join("/") + " offen=" + offen;
      expect([erg.slice().sort(), offen], d.domaene + " : die Regel hält (genau einer offen)").toEqual([["ok", "regel"], 1]);
      expect(EIN.flatMap((g) => g.konflikte), d.domaene + " : genau EINE benannte Kollision an der Wächter-Zeile").toEqual([{ teil: "*waechter", id: [...bereiche][0] }]);
      expect([mess.setFamilie, mess.ohneCas], d.domaene + " : kein ganzer Wert").toEqual([0, 0]);
      expect((await q("select count(*)::int n from public.kv_zeilen_waechter where schluessel = $1", [key]))[0].n, d.domaene + " : Wächter-Zeile gebucht").toBeGreaterThan(0);
      expect((await q("select public.kv_zeilen_paritaet($1) p", [d.domaene]))[0].p, d.domaene).toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
    }
    console.log("[ZEILE-A] (w) Write-Skew je Domäne " + JSON.stringify(bericht));
  });

  it("MUTATIONSPROBE ohne Wächter-Zeile : dieselbe Parallel-Geste verletzt die Regel in JEDER Domäne mit Regel (zwei offen) — der Write-Skew ist nachgewiesen, die Wächter-Zeile ist nötig", async () => {
    const z = await zeileA();
    const G = [await geraet(20, KARTE_EIN), await geraet(21, KARTE_EIN)];
    for (const g of G) g.D9m._waechterFuerBank(false);
    const bericht = {};
    for (const d of z.ZEILE_A_DOMAENEN.filter((x) => x.waechter)) {
      const key = schluessel(d), t = regelTeil(d);
      const m = merkmale(d, 1);
      const bereiche = new Set(d.waechter[t.teil](eintrag(t, "probe", m)));
      const imBereich = (e) => e && e.status === "offen" && d.waechter[t.teil](istObjekt(e) ? e : { wert: e }).some((b) => bereiche.has(b));
      await frisch(key, start(d), KARTE_EIN, d.domaene);
      for (const g of G) { g.kollisionen = 0; g.konflikte = []; }
      const erg = await zweiGleichzeitig(G, key, (alt) => alle(alt, t).some((x) => imBereich(x.e)),
        (alt, g) => setzen(alt, d.teile, t, "ws-" + g.d, { ...m, status: "offen", von: g.d }));
      const offen = alle(await serverWert(key), t).filter((x) => imBereich(x.e)).length;
      bericht[d.domaene] = erg.join("/") + " offen=" + offen;
      expect([erg, offen], d.domaene + " : ohne Wächter beide durch, Regel verletzt").toEqual([["ok", "ok"], 2]);
    }
    console.log("[ZEILE-A] Mutationsprobe ohne Wächter " + JSON.stringify(bericht));
  });

  it("EINSTELLUNGEN mit Zahlenwerten (lohnkonfig, fahrgemeinschaft_regeln, unterkunft_regeln, unterkunft_entscheidung_regeln) : ein Feld je Zeile über die Tür (KERN v2g A, Werte ohne Objekt-Knoten), zwei Geräte an zwei Feldern → die Wächter-Zeile reiht sie, 0 Verlust, kein ganzer Wert", async () => {
    const z = await zeileA();
    const bericht = {};
    for (const dom of ["lohnkonfig", "fahrgemeinschaft_regeln", "unterkunft_regeln", "unterkunft_entscheidung_regeln"]) {
      const d = z.ZEILE_A_DOMAENEN.find((x) => x.domaene === dom), key = schluessel(d);
      await frisch(key, { schwelleA: 3, schwelleB: 5, text: "bleibt" }, KARTE_EIN, d.domaene);
      // frische Geräte : frisch() setzt den Schlüssel mit Version 1 neu auf — ein Gerät aus (a) kennt Version 1 mit anderem Text
      const G = [await geraet(30, KARTE_EIN), await geraet(31, KARTE_EIN)];
      await Promise.all(G.map((g) => imGeraet(g, () => geste(g, key, (alt) => ({ ...alt, [g.d === 31 ? "schwelleB" : "schwelleA"]: g.d === 31 ? 11 : 10 })))));
      const w = await serverWert(key);
      bericht[dom] = { blob: mess.setFamilie, rpc: antworten.length, konflikte: G.flatMap((g) => g.konflikte) };
      expect(w, dom + " : beide Felder, nichts verloren").toEqual({ schwelleA: 10, schwelleB: 11, text: "bleibt" });
      expect([mess.setFamilie, mess.ohneCas], dom + " : kein ganzer Wert (" + JSON.stringify(bericht[dom]) + ")").toEqual([0, 0]);
      expect(bericht[dom].konflikte.every((k) => k && k.teil === "*waechter"), dom + " : höchstens die Wächter-Kollision").toBe(true);
      expect((await q("select public.kv_zeilen_paritaet($1) p", [d.domaene]))[0].p, dom).toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
    }
    console.log("[ZEILE-A] Einstellungen mit Zahlenwerten " + JSON.stringify(bericht));
  });

  it("R72 B1 antraege : dieselbe Person, eine Seite NUR mit maId (Büro-Weg), die andere NUR mit name (MA-Weg) — gleichzeitig → derselbe Wächter-Bereich, genau einer durch, die Überschneidung hält ; N1 sonstige_antraege : drei Formen derselben Schicht = ein Bereich", async () => {
    const z = await zeileA();
    const d = z.ZEILE_A_DOMAENEN.find((x) => x.domaene === "antraege"), key = schluessel(d), t = d.teile[0];
    const buero = { maId: "ma-7", name: "Anna Probe", typ: "urlaub", von: "2026-11-10", bis: "2026-11-12", status: "offen" };
    const ma = { name: "Anna Probe", typ: "urlaub", von: "2026-11-11", bis: "2026-11-11", status: "offen" };
    expect(d.waechter[""](buero), "maId-Seite und name-Seite : derselbe Bereich").toEqual(d.waechter[""](ma));
    await frisch(key, start(d), KARTE_EIN, d.domaene);
    for (const g of EIN) { g.kollisionen = 0; g.konflikte = []; }
    const offen = (w) => alle(w, t).filter((x) => x.e && x.e.name === "Anna Probe" && x.e.status === "offen");
    const erg = await zweiGleichzeitig(EIN, key, (alt) => offen(alt).length > 0,
      (alt, g) => setzen(alt, d.teile, t, "abw-" + g.d, g.d === 0 ? buero : ma));
    expect([erg.slice().sort(), offen(await serverWert(key)).length], "Überschneidung hält").toEqual([["ok", "regel"], 1]);
    expect(EIN.flatMap((g) => g.konflikte), "Kollision an der Wächter-Zeile der Person").toEqual([{ teil: "*waechter", id: "p:anna probe" }]);
    expect(mess.setFamilie).toBe(0);
    const s = z.ZEILE_A_DOMAENEN.find((x) => x.domaene === "sonstige_antraege");
    const w = (ref) => s.waechter.antraege({ typ: "tausch", schichtRef: ref });
    expect(w("2026-11-02:3:1:ma-9"), "Text-Form = Objekt-Form").toEqual(w({ weekTag: "2026-11-02", block: 3, tag: 1 }));
    expect(w({ schichtId: "2026-11-02_3_1_ma-4" }), "schichtId-Form").toEqual(w({ weekTag: "2026-11-02", block: "3", tag: "1" }));
    expect(w({ weekTag: "2026-11-02", block: 4, tag: 1 }), "andere Schicht").not.toEqual(w({ weekTag: "2026-11-02", block: 3, tag: 1 }));
    const l = z.ZEILE_A_DOMAENEN.find((x) => x.domaene === "lohnexporte");
    expect(l.waechter.items({ monat: "2026-10", typ: "lohn", mitarbeiter: "M1", kanal: "x" }), "N2 : Kanal gröber").toEqual(l.waechter.items({ monat: "2026-10", typ: "lohn", mitarbeiter: "M1" }));
  });

  it("(b) Domänen ohne Regel : dieselbe Entität auf zwei Geräten → genau eine benannte Kollision der Zeile, der Sieger steht, kein ganzer Wert", async () => {
    const z = await zeileA();
    for (const d of z.ZEILE_A_DOMAENEN.filter((x) => !x.waechter)) {
      const key = schluessel(d), t = eintragTeil(d);
      await frisch(key, setzen(start(d), d.teile, t, "gleich", { ...merkmale(d, 3), text: "Anfang" }), KARTE_EIN, d.domaene);
      const vorher = await Promise.all(EIN.map((g) => imGeraet(g, () => g.S.sGet(key, null))));
      const erg = await Promise.all(EIN.map((g, i) => imGeraet(g, async () => {
        try { await g.S.sSet(key, setzen(vorher[i], d.teile, t, "gleich", { ...merkmale(d, 3), text: "von " + g.d })); return "ok"; }
        catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
      })));
      const k = kennungVon(t, "gleich", merkmale(d, 3));
      expect(erg.filter((x) => x === "ok").length, d.domaene + " : einer gewinnt").toBe(1);
      expect(erg.find((x) => x !== "ok"), d.domaene + " : benannte Kollision dieser Zeile").toEqual({ kollision: { teil: t.teil, id: k } });
      expect(lesen(await serverWert(key), t, k).text, d.domaene).toBe("von " + erg.indexOf("ok"));
      expect([mess.setFamilie, mess.ohneCas], d.domaene).toEqual([0, 0]);
    }
  });

  it("ALTER CLIENT : eine Schreibung an der Tür vorbei (ganzer Wert) nach meiner Basis → meine Wächter-Geste kollidiert (fremd), nichts überschrieben ; neu gelesen geht sie durch", async () => {
    const z = await zeileA();
    const d = z.ZEILE_A_DOMAENEN.find((x) => x.domaene === "nichtkonformitaeten"), key = schluessel(d), t = regelTeil(d);
    await frisch(key, start(d), KARTE_EIN, d.domaene);
    const g = EIN[0]; g.kollisionen = 0; g.konflikte = [];
    const alt = await imGeraet(g, () => g.S.sGet(key, null));
    // ein alter Client schreibt den ganzen Wert (ohne Tür), mit einem offenen Eintrag im selben Bereich
    const fremd = setzen(await serverWert(key), d.teile, t, "alt-client", { ...merkmale(d, 1), status: "offen" });
    await q("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1", [key, JSON.stringify(fremd)]);
    let r;
    try { await imGeraet(g, () => g.S.sSet(key, setzen(alt, d.teile, t, "neu", { ...merkmale(d, 1), status: "offen" }))); r = "ok"; }
    catch (e) { r = e && e.kollision ? e.zeilenKonflikt : "fehler " + e.message; }
    expect(r, "fremd → Kollision an der Wächter-Zeile").toEqual({ teil: "*waechter", id: d.waechter[""](merkmale(d, 1))[0] });
    expect(alle(await serverWert(key), t).filter((x) => x.e.status === "offen").length, "nichts überschrieben").toBe(1);
    const neu = await imGeraet(g, () => g.S.sGet(key, null));
    expect(alle(neu, t).some((x) => x.e.status === "offen"), "neu gelesen sieht die Regel").toBe(true);
  });

  it("WÄCHTER-TABELLE und TÜR : kv_zeilen_waechter RLS ohne Policy (authenticated sieht 0 Zeilen, nur der Helfer mit Leserecht) ; *waechter ohne Basis-Version → konflikt ; ohne Bereich → 22023 ; buchen außerhalb der Tür → 42501", async () => {
    const pol = await q("select count(*)::int n from pg_policies where tablename = 'kv_zeilen_waechter'");
    expect(pol[0].n).toBe(0);
    const rls = await q("select relrowsecurity r from pg_class where oid = 'public.kv_zeilen_waechter'::regclass");
    expect(rls[0].r).toBe(true);
    const key = "state:nichtkonformitaeten";
    await frisch(key, [], KARTE_EIN, "nichtkonformitaeten");
    const neu = JSON.stringify({ id: "x1", titel: "A" });
    expect((await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: "", id: "x1", alt: null, neu }, { teil: "*waechter", id: "nk:a" }])]))[0].r)
      .toMatchObject({ ok: false, grund: "konflikt", teil: "*waechter", waechter: true });
    await expect(q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: "*waechter", id: "", basis_v: 1 }])])).rejects.toThrow(/Bereich/);
    await expect(q("select public.kv_zeilen_waechter_buchen($1, array['nk:a'], 1)", [key])).rejects.toThrow(/nicht in dieser Transaktion/);
    expect((await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: "", id: "x1", alt: null, neu, basis_v: 1 }, { teil: "*waechter", id: "nk:a", basis_v: 1 }])]))[0].r).toMatchObject({ ok: true, version: 2 });
    expect((await q("select bereich, version::int as version from public.kv_zeilen_waechter where schluessel = $1", [key]))).toEqual([{ bereich: "nk:a", version: 2 }]);
    // als authenticated : keine Zeile der Wächter-Tabelle sichtbar (RLS ohne Policy), nur über den DEFINER-Helfer mit Leserecht
    await db.exec("set role authenticated");
    try {
      expect((await q("select count(*)::int n from public.kv_zeilen_waechter"))[0].n, "authenticated sieht keine Wächter-Zeile").toBe(0);
      expect((await q("select public.kv_zeilen_waechter_version($1, 'nk:a')::int v", [key]))[0].v, "Helfer mit Leserecht").toBe(2);
    } finally { await db.exec("reset role"); }
    // ohne *waechter : Verhalten wie v2h (keine Wächter-Zeile)
    expect((await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: "", id: "x2", alt: null, neu: JSON.stringify({ id: "x2" }) }])]))[0].r).toMatchObject({ ok: true, version: 3 });
    expect((await q("select count(*)::int n from public.kv_zeilen_waechter where schluessel = $1", [key]))[0].n).toBe(1);
  });

  it("EIGEN-SCHLÜSSEL (monatsabschluss, buerokonfig, bueroabschluss) : ein Konto mit TEILSICHT bekommt von der Tür « aus » (eigen) statt eines Vergleichs gegen den vollen Eintrag ; volle Sicht schreibt je Zeile", async () => {
    const MA_UID = "00000000-0000-4000-8000-0000000a0a02";
    await q("insert into public.mitarbeiter (name, source_key) values ('ZA Leser', 'za-ma-1') on conflict do nothing");
    await q("insert into auth.users (id, email) values ($1, 'za-ma@umzug.test') on conflict do nothing", [MA_UID]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'za-ma@umzug.test', 'mitarbeiter', 'za-ma-1', 'ZA Leser') on conflict (id) do nothing", [MA_UID]);
    const bericht = {};
    for (const [dom, key, wert] of [["monatsabschluss", "state:monatsabschluss", { "2026-10": { stand: "offen" } }],
      ["buerokonfig", "state:buerokonfig", { "Teil Probe": { modus: "fix", fixgehalt: 3000 } }],
      ["bueroabschluss", "state:bueroabschluss", { "2026-10": { stand: "offen" } }]]) {
      await frisch(key, wert, { ["schreib_zeile." + dom]: "ein" }, dom);
      await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA_UID, role: "authenticated" })]);
      await db.exec("set role authenticated");
      let teil, lesbar, eigen;
      try {
        lesbar = (await q("select public.app_state_lesbar($1) l", [key]))[0].l;
        eigen = (await q("select public.app_state_hat_eigen($1) e", [key]))[0].e;
        try { teil = (await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: "", id: "2026-11", alt: null, neu: JSON.stringify({ stand: "offen" }), basis_v: 1 }])]))[0].r; }
        catch (e) { teil = { fehler: e.code || e.message }; }
      } finally {
        await db.exec("reset role");
        await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
      }
      bericht[dom] = { lesbar, eigen, teil };
      if (eigen && !lesbar) expect(teil, dom + " : Teilsicht → aus (eigen)").toMatchObject({ ok: false, grund: "aus", eigen: true });
      const voll = (await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: "", id: "2026-11", alt: null, neu: JSON.stringify({ stand: "offen" }), basis_v: 1 }])]))[0].r;
      expect(voll, dom + " : volle Sicht schreibt je Zeile").toMatchObject({ ok: true });
    }
    console.log("[ZEILE-A] Eigen-Schlüssel Teilsicht " + JSON.stringify(bericht));
    expect(Object.values(bericht).some((b) => b.eigen && !b.lesbar), "mindestens ein Schlüssel mit Teilsicht für das MA-Konto").toBe(true);
  });
});
