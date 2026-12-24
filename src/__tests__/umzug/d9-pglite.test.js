// ============================================================
//  UMZUG D9 (31.10.2026, Los U9/D9 « Rest ») — BANK JE DOMÄNE auf dem KERN
//  K1-UMZUG-U1 (c52db4b7b, 161100–161500). Harness wie kern-schreib-zeile-pglite (Server
//  echt : PGlite, ALLE Migrationen ; zwei Geräte = zwei Modulgraphen,
//  `window.storage` mit der CAS-Mechanik von supabase.js).
//  JE DOMÄNE (D9_KERN, 24 ; die 17 Write-Skew-Domänen seit 01.11. am KERN mit Wächter-Zeile, zeile-a-pglite) :
//   (a) EIN : zwei Geräte, verschiedene Einträge gleichzeitig → 0 Kollision,
//       0 Verlust, 0 Blob-Schreibung ; Parität Zeilen = KV-Kopie ;
//   (b) EIN : dieselbe Entität auf zwei Geräten → genau EINE benannte
//       Kollision (teil/id), der Sieger steht, nichts still überschrieben ;
//   (d) AUS : der ganze Wert wie heute, keine Zeilen-RPC.
//  INDEX (fileindex, chatindex) : dieselben drei über d9_index_setzen ; der
//  echte Schreiber lib/files.js dateiIndexieren.
//  EIGENER SCHLÜSSEL (file/foto/geo/geoadr/route) : der CAS des Schlüssels
//  ist der CAS je Zeile — verschiedene Schlüssel 0 Kollision, derselbe 1.
//  QUERSCHREIBER : loeschGesteSchreiben über die Tür ; duplikationSchreiben, sicherungAblegen
//  (backup) neu gebaut → ganzer Wert MIT CAS (Runbook KERN §4, c1b) ; Grep : keiner schreibt
//  app_state an sSet vorbei.
//  NEUE SPIEGEL (20261031540000) : kv4-Parität der sieben Schlüssel = 0.
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { nachSchluesselZeilen } from "../audit-serveur-1224/_leseregel.js";
import fs from "node:fs";
import { execSync } from "node:child_process";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const UID = "00000000-0000-4000-8000-0000000d9a01";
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


let D9;
const domaenen = async () => (D9 || (D9 = await import("../../lib/umzug/d9.js")));
const KARTE_AUS = {};
let KARTE_EIN = {};

// Der Ausgangswert einer Domäne (nach ihrer Spezifikation) und eine Geste je Gerät.
const leerTeil = (f) => (f === "liste" ? [] : f === "objekt" ? {} : { stufe: 0 });
function anfang(teile) {
  if (teile[0].pfad === null) return leerTeil(teile[0].form);
  const o = { kopf: "bleibt" };
  for (const t of teile) o[t.pfad] = leerTeil(t.form);
  return o;
}
const eintragTeil = (teile) => teile.find((t) => t.form !== "wert") || null;
// KERN v2c ⑤ (Erzeugungsbasis) : wie die echten Schreiber ({...S, [id]: x}, [...alt, e]) — flache
// Kopien entlang des Pfads, die übrigen Knoten bleiben DIESELBEN Objekte (ihre Herkunft = die Lesung).
function setzen(wert, teile, t, id, inhalt) {
  const w = Array.isArray(wert) ? [...wert] : wert && typeof wert === "object" ? { ...wert } : wert;
  const tragen = (c) => {
    if (t.form === "liste") { const l = Array.isArray(c) ? [...c] : []; const i = l.findIndex((e) => e.id === id); const e = { id, ...inhalt }; if (i >= 0) l[i] = e; else l.push(e); return l; }
    if (t.form === "objekt") return { ...(c || {}), [id]: inhalt };
    return inhalt;
  };
  if (t.pfad === null) return tragen(w);
  w[t.pfad] = tragen(w[t.pfad]);
  return w;
}
function lesen(wert, t, id) {
  const c = t.pfad === null ? wert : wert && wert[t.pfad];
  if (t.form === "liste") return (Array.isArray(c) ? c : []).find((e) => e.id === id) || null;
  if (t.form === "objekt") return (c || {})[id] || null;
  return c;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'd9@umzug.test')", [UID]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'd9@umzug.test', 'disposition', 'master', 'D9 Prüferin')", [UID]);
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
  vi.stubGlobal("localStorage", lsProxy);
  vi.stubGlobal("window", { storage: speicher });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const d = await domaenen();
  KARTE_EIN = Object.fromEntries([...d.D9_KERN.map((x) => x.domaene), ...Object.values(d.D9_INDEX)].map((x) => ["schreib_zeile." + x, "ein"]));
});
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (db) await db.close(); });

async function serverKarte(karte) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
}
async function frisch(key, wert, karte, domaene) {
  KEY = key; mess = messNeu(); antworten.length = 0; netzAus = false;
  // mise en place = maintenance : sans les claims laissés par un appareil (G41, 110100, juge les journaux sous « authenticated »)
  const claims = (await q("select coalesce(current_setting('request.jwt.claims', true), '') c"))[0].c;
  await q("select set_config('request.jwt.claims', '', false)");
  await q("delete from public.app_state where key = $1", [key]);
  await q("select set_config('request.jwt.claims', $1, false)", [claims]);
  await q("delete from public.kv_zeilen where schluessel = $1", [key]);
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
    await import("../../lib/umzug/d9.js");   // meldet die D9-Domänen an DIESEM Modulgraphen an
    // die echten Schreiber, im SELBEN Modulgraphen (sonst sähen sie das storage.js eines anderen Geräts)
    const F = await import("../../lib/files.js");
    const Dup = await import("../../lib/duplikationSchreiben.js");
    const L = await import("../../lib/dokument/loeschGeste.js");
    const Bk = await import("../../lib/backup.js");
    return { S, B, Z, F, Dup, L, Bk, ctx, d, fehler: [] };
  });
}
const imGeraet = (g, fn) => als.run(g.ctx, fn);
const serverWert = async (k = KEY) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
async function geste(g, fn) {
  for (let v = 0; v < 6; v++) {
    const alt = await g.S.sGet(KEY, null);
    try { await g.S.sSet(KEY, fn(alt)); return; }
    catch (e) { if (!e || !e.kollision) throw e; g.kollisionen = (g.kollisionen || 0) + 1; }
  }
  g.fehler.push("aufgegeben");
}

let EIN, AUS;
describe("UMZUG D9 · jede Domäne ihre Zeile (KERN kv_zeilen_setzen + d9_index_setzen)", () => {
  it("Anmeldung : Server (kv_zeilen_domaenen, los D9) = Client (D9_KERN), Muster passen nur ihren Schlüssel", async () => {
    const d = await domaenen();
    const server = await q("select domaene, muster, spec from public.kv_zeilen_domaenen where los = 'D9' order by 1");
    expect(server.map((z) => z.domaene)).toEqual(d.D9_KERN.map((x) => x.domaene).sort());
    for (const c of d.D9_KERN) {
      const s = server.find((z) => z.domaene === c.domaene);
      expect(s.muster, c.domaene).toBe(c.re.source);
      expect(s.spec.map((t) => ({ teil: t.teil, pfad: t.pfad.length ? t.pfad[0] : null, form: t.form })), c.domaene).toEqual(c.teile);
      const lese = (await q("select spec from public.kv_lese_quellen where domaene = $1", [c.domaene]))[0];
      expect(lese && lese.spec.map((t) => ({ teil: t.teil, pfad: t.pfad, form: t.form })), c.domaene + " = kv_lese_quellen").toEqual(s.spec);
    }
    // kein Muster greift über : jede Domäne trifft genau sich selbst
    for (const c of d.D9_KERN) {
      const key = c.re.source.replace(/^\^/, "").replace(/\$$/, "").replace(".+", "x1");
      expect((await q("select (public.kv_zeilen_domaene($1)).domaene d", [key]))[0].d, key).toBe(c.domaene);
    }
    EIN = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    AUS = await geraet(2, KARTE_AUS);
  });

  it("je Domäne (a) EIN zwei Geräte verschiedene Einträge → 0/0, Parität 0 · (b) dieselbe Entität → genau eine benannte Kollision · (d) AUS = heute", async () => {
    const d = await domaenen();
    const bericht = {};
    for (const c of d.D9_KERN) {
      const key = c.re.source.replace(/^\^/, "").replace(/\$$/, "").replace(".+", "d9-faden");
      const t = eintragTeil(c.teile), c1bA = !!t && t.pfad !== null;   // c1bA : Einträge unter einem Pfad, Start leer → die erste Geste hat keinen gelesenen Knoten → ganzer Wert mit CAS (c1b)
      const r = {};
      // (a)
      await frisch(key, anfang(c.teile), KARTE_EIN, c.domaene);
      for (const g of EIN) g.kollisionen = 0;
      if (t) {
        await Promise.all(EIN.map((g) => imGeraet(g, async () => {
          for (let i = 0; i < M; i++) { await schlafen(zufall() * 6); await geste(g, (alt) => setzen(alt, c.teile, t, `g${g.d}-${i}`, { text: "E" + i })); }
        })));
        const w = await serverWert(key);
        r.fehlt = EIN.flatMap((g) => Array.from({ length: M }, (_, i) => `g${g.d}-${i}`)).filter((id) => !lesen(w, t, id)).length;
      } else {
        // nur Wert-Teile (app_ui, dokumentation_regeln) : zwei Geräte an zwei verschiedenen Teilen, sonst nacheinander
        const wt = c.teile;
        await Promise.all(EIN.map((g) => imGeraet(g, async () => {
          const teil = wt[g.d % wt.length];
          if (wt.length > 1 || g.d === 0) await geste(g, (alt) => setzen(alt, wt, teil, null, { stufe: 10 + g.d }));
        })));
        const w = await serverWert(key);
        r.fehlt = (wt.length > 1 ? EIN : EIN.slice(0, 1)).filter((g) => JSON.stringify(lesen(w, wt[g.d % wt.length])) !== JSON.stringify({ stufe: 10 + g.d })).length;
      }
      r.blob = mess.setFamilie; r.kollisionen = EIN.reduce((n, g) => n + (g.kollisionen || 0), 0);
      r.fehler = EIN.flatMap((g) => g.fehler.splice(0));
      r.paritaet = (await q("select public.kv_zeilen_paritaet($1) p", [c.domaene]))[0].p;
      if (t || c.teile.length > 1) {
        expect(r.fehler, c.domaene).toEqual([]);
        expect([c1bA ? r.blob >= 1 && r.blob <= 2 : r.blob === 0, mess.ohneCas], c.domaene + (c1bA ? " : c1b — nur die ersten Gesten (1–2) ganzer Wert, jeder mit CAS" : " : kein ganzer Wert") + " (" + r.blob + ")").toEqual([true, 0]);
        expect(r.kollisionen, c.domaene + (c1bA ? " : c1b — höchstens die CAS-Kollision der zweiten ersten Geste" : " : 0 Kollision")).toBeLessThanOrEqual(c1bA ? Math.max(r.blob - 1, 0) : 0);
        expect(r.fehlt, c.domaene + " : 0 Verlust").toBe(0);
      }
      expect(r.paritaet, c.domaene + " : Zeilen = KV-Kopie").toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
      // (b) dieselbe Entität
      const tb = t || c.teile[0];
      const idb = t ? "gleich" : null, c1b = !t && c.teile.length === 1;   // c1b : ein einziger Wert-Teil, neu gebaut (kein gelesener Knoten) → ganzer Wert mit CAS, Kollision über den CAS des Schlüssels
      // ein unberührter Nachbar-Eintrag : die Erzeugungsbasis (KERN v2c ⑤) erkennt die Lesung an ihm
      await frisch(key, setzen(t ? setzen(anfang(c.teile), c.teile, t, "nachbar", { text: "bleibt" }) : anfang(c.teile), c.teile, tb, idb, { text: "Anfang" }), KARTE_EIN, c.domaene);
      const vorher = await Promise.all(EIN.map((g) => imGeraet(g, () => g.S.sGet(key, null))));
      const erg = await Promise.all(EIN.map((g, i) => imGeraet(g, async () => {
        try { await g.S.sSet(key, setzen(vorher[i], c.teile, tb, idb, { text: "von " + g.d })); return "ok"; }
        catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
      })));
      r.b = erg;
      expect(erg.filter((x) => x === "ok").length, c.domaene + " : einer gewinnt").toBe(1);
      expect(erg.find((x) => x !== "ok"), c.domaene + (c1b ? " : c1b — Kollision über den CAS des Schlüssels" : " : benannte Kollision nur dieser Zeile")).toEqual(c1b ? { kollision: undefined } : { kollision: { teil: tb.teil, id: idb || "" } });
      expect(lesen(await serverWert(key), tb, idb), c.domaene).toEqual(t && t.form === "liste" ? { id: idb, text: "von " + erg.indexOf("ok") } : { text: "von " + erg.indexOf("ok") });
      expect([mess.setFamilie, mess.ohneCas], c.domaene + (c1b ? " : c1b — ganzer Wert, jeder mit CAS" : " : kein ganzer Wert")).toEqual(c1b ? [2, 0] : [0, 0]);
      // (d) AUS
      await frisch(key, anfang(c.teile), KARTE_AUS, null);
      await imGeraet(AUS, async () => {
        expect(AUS.Z.zeileSchreibenAn(c.domaene), c.domaene).toBe(false);
        await geste(AUS, (alt) => setzen(alt, c.teile, tb, t ? "aus-1" : null, { text: "aus" }));
      });
      expect(mess.setFamilie, c.domaene + " : AUS = der ganze Wert wie heute").toBe(1);
      expect(antworten.length, c.domaene + " : AUS = keine Zeilen-RPC").toBe(0);
      expect((await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ teil: tb.teil, id: idb || "", alt: null, neu: "1" }])]))[0].r, c.domaene)
        .toMatchObject({ ok: false, grund: "aus" });
      bericht[c.domaene] = { a: `${r.kollisionen}/${r.fehlt}/${r.blob}`, b: "1 Kollision", d: "Blob" };
    }
    console.log("[UMZUG-D9] je Domäne (a Kollision/Verlust/Blob) " + JSON.stringify(bericht));
    expect(Object.keys(bericht).length).toBe(d.D9_KERN.length);
  });

  it("INDEX fileindex/chatindex : (a) zwei Geräte verschiedene Kennungen 0/0 (echter Schreiber lib/files.js) · (b) dieselbe Kennung genau eine Kollision · (d) AUS = heute · Parität", async () => {
    for (const key of ["state:fileindex", "state:chatindex"]) {
      // (a)
      await frisch(key, ["alt-1", { id: "alt-2", name: "frühe Form" }], KARTE_EIN, null);
      for (const g of EIN) g.kollisionen = 0;
      await Promise.all(EIN.map((g) => imGeraet(g, async () => {
        if (key === "state:fileindex") {
          const F = g.F;
          for (let i = 0; i < M; i++) { await schlafen(zufall() * 6); await g.S.sGet(key, []); await F.dateiIndexieren(`f${g.d}-${i}`); }
        } else {
          for (let i = 0; i < M; i++) { await schlafen(zufall() * 6); await geste(g, (alt) => [...(alt || []), `k${g.d}-${i}`]); }
        }
      })));
      const w = await serverWert(key);
      const ids = w.map((z) => (typeof z === "string" ? z : z.id));
      const erwartet = ["alt-1", "alt-2", ...EIN.flatMap((g) => Array.from({ length: M }, (_, i) => `${key === "state:fileindex" ? "f" : "k"}${g.d}-${i}`))];
      expect(erwartet.filter((x) => !ids.includes(x)), key + " : 0 Verlust").toEqual([]);
      expect(ids.length, key + " : keine Dublette").toBe(new Set(ids).size);
      expect(w[1], key + " : die alte Objekt-Form bleibt zeichengenau").toEqual({ id: "alt-2", name: "frühe Form" });
      expect(mess.setFamilie, key + " : kein ganzer Index").toBe(0);
      expect(EIN.reduce((n, g) => n + (g.kollisionen || 0), 0), key + " : 0 Kollision").toBe(0);
      expect((await q("select public.d9_index_paritaet($1, true) p", [key]))[0].p, key).toMatchObject({ fehlt: 0, ueberzaehlig: 0 });
      // (b) dieselbe Kennung entfernen, zwei Geräte
      const vorher = await Promise.all(EIN.map((g) => imGeraet(g, () => g.S.sGet(key, []))));
      const erg = await Promise.all(EIN.map((g, i) => imGeraet(g, async () => {
        try { await g.S.sSet(key, vorher[i].filter((z) => z !== "alt-1")); return "ok"; }
        catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
      })));
      expect(erg.filter((x) => x === "ok").length, key).toBe(1);
      expect(erg.find((x) => x !== "ok"), key).toEqual({ kollision: { teil: "", id: "alt-1" } });
      const z = await q("select version, daten from public.kv_zeilen where schluessel = $1 and eintrag_id = 'alt-1'", [key]);
      expect(z[0].daten, key + " : die Zeile trägt das Entfernen").toBe(null);
      expect((await q("select public.d9_index_paritaet($1, false) p", [key]))[0].p, key).toMatchObject({ fehlt: 0, ueberzaehlig: 0 });
      // (d) AUS
      await frisch(key, ["x"], KARTE_AUS, null);
      await imGeraet(AUS, () => geste(AUS, (alt) => [...alt, "y"]));
      expect(mess.setFamilie, key + " : AUS = der ganze Wert").toBe(1);
      expect(antworten.length).toBe(0);
      expect((await q("select public.d9_index_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ op: "dazu", id: "z" }])]))[0].r).toMatchObject({ ok: false, grund: "aus" });
    }
  });

  it("R12 B1 : der Server-Schreiber trg_97_chatindex_folgen (neuer Faden) — Zeile gebucht (Parität 0), ein Gerät mit altem Stand bekommt KEINEN falschen Konflikt", async () => {
    const key = "state:chatindex";
    await frisch(key, ["k-alt"], KARTE_EIN, null);
    await q("select public.d9_index_paritaet($1, true)", [key]);   // Runbook : nachfüllen beim Einschalten
    const g = EIN[0];
    const stale = await imGeraet(g, () => g.S.sGet(key, []));
    // ein anderer schreibt den Faden X : der Server hängt X selbst an den Index (r33)
    await q("delete from public.app_state where key like 'chat:konv:d9-%'");
    await q("insert into public.app_state (key, value, version) values ('chat:konv:d9-x', $1, 1)", [JSON.stringify({ messages: [{ id: "m1", text: "hallo" }] })]);
    expect(await serverWert(key)).toEqual(["k-alt", "d9-x"]);
    expect((await q("select public.d9_index_paritaet($1, false) p", [key]))[0].p, "die Zeile folgt dem Server-Schreiber").toMatchObject({ fehlt: 0, ueberzaehlig: 0 });
    // das Gerät mit altem Stand trägt X selbst nach (chatIndexEintragen) und einen neuen Faden Y
    let fehler = null;
    await imGeraet(g, async () => { try { await g.S.sSet(key, [...stale, "d9-x"]); await g.S.sSet(key, [...(await g.S.sGet(key, [])), "d9-y"]); } catch (e) { fehler = e; } });
    expect(fehler, "kein falscher Konflikt").toBe(null);
    expect(mess.setFamilie, "kein ganzer Index").toBe(0);
    expect((await serverWert(key)).sort()).toEqual(["d9-x", "d9-y", "k-alt"]);
    expect((await q("select public.d9_index_paritaet($1, false) p", [key]))[0].p).toMatchObject({ fehlt: 0, ueberzaehlig: 0 });
  });

  it("R12 N2/N3 : Umbenennung an Ort und Stelle = gleiche Reihenfolge Browser/Server über die Tür ; reine Umsortierung → der ganze Wert (nie still verworfen)", async () => {
    const key = "state:chatindex";
    await frisch(key, ["a", "b_s_kw_b1_x", "c"], KARTE_EIN, null);
    // frisches Gerät : frisch() setzt den Server hinter dem Rücken der Geräte zurück ; ein Gerät mit
    // eigener Zeilen-Basis von vorher (KERN v2b, K2 : eine ältere Lesung ersetzt sie nicht) kollidiert
    // dann zu Recht — das ist nicht der Gegenstand dieses Falls.
    const g = await geraet(7, KARTE_EIN);
    await imGeraet(g, async () => { await g.S.sGet(key, []); await g.S.sSet(key, ["a", "b_s_kw_b2_x", "c"]); });   // wie bloeckeVerschieben
    expect(mess.setFamilie, "über die Tür").toBe(0);
    expect(await serverWert(key), "dieselbe Reihenfolge wie im Browser").toEqual(["a", "b_s_kw_b2_x", "c"]);
    expect(await imGeraet(g, () => g.S.sGet(key, []))).toEqual(["a", "b_s_kw_b2_x", "c"]);
    await imGeraet(g, async () => { await g.S.sGet(key, []); await g.S.sSet(key, ["c", "a", "b_s_kw_b2_x"]); });
    expect(mess.setFamilie, "Umsortierung : der ganze Wert").toBe(1);
    expect(await serverWert(key)).toEqual(["c", "a", "b_s_kw_b2_x"]);
  });

  it("R12 RLS : d9_index_setzen als Rolle authenticated — die Tür gibt genau die Rechte von heute (direkte app_state-Schreibung unter RLS), nicht mehr, nicht weniger", async () => {
    const MA = "00000000-0000-4000-8000-0000000d9a09";
    await q("insert into auth.users (id, email) values ($1, 'ma@d9.test') on conflict do nothing", [MA]);
    await q("insert into public.profiles (id, email, role, name) values ($1, 'ma@d9.test', 'mitarbeiter', 'MA Probe') on conflict (id) do nothing", [MA]);
    const als = async (sub, sql, p) => {
      await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
      await db.exec("set role authenticated");
      try { return (await q(sql, p))[0]; } catch (e) { return { fehler: e.code || e.message }; } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]); }
    };
    for (const key of ["state:fileindex", "state:chatindex"]) {
      await frisch(key, ["r0"], KARTE_EIN, null);
      const ok = await als(UID, "select public.d9_index_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ op: "dazu", id: "r1" }])]);
      expect(ok.r, key + " Planer").toMatchObject({ ok: true });
      expect(await serverWert(key), key).toEqual(["r0", "r1"]);
      for (const [wer, sub] of [["MA", MA], ["Planer", UID]]) {
        const heute = await als(sub, "update public.app_state set value = value where key = $1 returning 1 as ja", [key]);
        const darf = !!(heute && heute.ja);
        const vorher = await serverWert(key);
        const t = await als(sub, "select public.d9_index_setzen($1, $2::jsonb) r", [key, JSON.stringify([{ op: "dazu", id: "r-" + wer }])]);
        const geschrieben = !!(t.r && t.r.ok === true);
        expect(geschrieben, `${key} ${wer} : Tür = Recht von heute (${darf})`).toBe(darf);
        if (!darf) expect(await serverWert(key), key + " unverändert").toEqual(vorher);
      }
    }
  });

  it("EIGENER SCHLÜSSEL file/foto/geo/geoadr/route : verschiedene Schlüssel 0 Kollision, derselbe genau eine (CAS des Schlüssels = CAS je Zeile)", async () => {
    const d = await domaenen();
    for (const e of d.D9_EIGENER_SCHLUESSEL.filter((x) => x.praefix)) {
      KEY = "__nie__"; mess = messNeu();
      await q("delete from public.app_state where starts_with(key, $1)", [e.praefix]);
      await Promise.all(EIN.map((g) => imGeraet(g, async () => {
        for (let i = 0; i < M; i++) await g.S.sSet(`${e.praefix}d9-${g.d}-${i}`, { name: "x" + i, data: "data:text/plain;base64,eA==" });
      })));
      expect(mess.kollisionAndere, e.domaene).toBe(0);
      expect((await q("select count(*)::int n from public.app_state where starts_with(key, $1)", [e.praefix]))[0].n, e.domaene).toBe(2 * M);
      const k = `${e.praefix}d9-gleich`;
      await q("insert into public.app_state (key, value, version) values ($1, '\"a\"', 1)", [k]);
      await Promise.all(EIN.map((g) => imGeraet(g, () => g.S.sGet(k, null))));
      const erg = await Promise.all(EIN.map((g) => imGeraet(g, async () => { try { await g.S.sSet(k, "von " + g.d); return "ok"; } catch (x) { return x && x.kollision ? "kollision" : "fehler"; } })));
      expect(erg.sort(), e.domaene).toEqual(["kollision", "ok"]);
    }
    const stand = await q("select count(*)::int n from public.kv_dateien_stand where starts_with(key, 'file:d9-') or starts_with(key, 'foto:d9-')");
    expect(stand[0].n, "kv_dateien_stand : eine Zeile je Datei").toBe(2 * (2 * M + 1));
  });

  it("QUERSCHREIBER bei EIN : loeschGesteSchreiben über die Tür ; duplikationSchreiben, sicherungAblegen (neu gebaute Werte) → ganzer Wert MIT CAS (c1b) ; Grep : kein app_state an sSet vorbei", async () => {
    const key = "state:showroom";
    await frisch(key, [{ id: "p1", text: "a" }, { id: "p2", text: "b" }], KARTE_EIN, "showroom");
    const g = EIN[0];
    await imGeraet(g, async () => {
      await g.S.sGet(key, []);
      const { Dup, L, Bk } = g;
      const r = await Dup.duplikationSchreiben([[key, [{ id: "p1", text: "a" }, { id: "p2", text: "b2" }]]], {});
      expect(r[0].status, JSON.stringify(r[0].reason && r[0].reason.message)).toBe("fulfilled");
      await L.loeschGesteSchreiben(key, (alt) => alt.filter((p) => p.id !== "p1"));
      await g.S.sGet(key, []);
      await Bk.sicherungAblegen(key, [{ id: "p2", text: "b2" }, { id: "p3", text: "c" }, { id: "p4", text: "d" }]);
    });
    expect([mess.setFamilie, mess.ohneCas], "c1b : genau duplikationSchreiben + sicherungAblegen als ganzer Wert, beide mit CAS").toEqual([2, 0]);
    expect(antworten.filter((a) => a && a.ok).length, "loeschGesteSchreiben über die Tür").toBeGreaterThanOrEqual(1);
    expect((await serverWert(key)).map((p) => p.id)).toEqual(["p2", "p3", "p4"]);
    expect((await q("select public.kv_zeilen_paritaet('showroom') p"))[0].p).toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
    const QUER = ["src/lib/baustelleCascade.js", "src/lib/backup.js", "src/modules/demo/global.js", "src/lib/duplikationSchreiben.js",
      "src/lib/dokument/loeschGeste.js", "src/lib/kvEigen.js", "src/lib/files.js", "src/modules/chat/repository.js"];
    for (const f of QUER) {
      const code = fs.readFileSync(f, "utf8");
      expect(code, f + " : app_state nur über sSet").not.toMatch(/from\(\s*["']app_state["']\s*\)\s*\.(upsert|update|insert|delete)/);
      if (f.endsWith("kvEigen.js")) continue;   // der Eigen-Weg ist ein TRANSPORT unter dem Haken (supabase.js SUPABASE_SPEICHER.set), siehe unten
      expect(code, f + " : keine Blob-RPC an der Tür vorbei").not.toMatch(/rpc\(\s*["'](app_state_setzen|app_state_eigen_schreiben|kv_eintraege_setzen)["']/);
    }
  });

  it("Eigen-Weg (kvEigen) : eigenSchreiben wird NUR von supabase.js (unter dem sSet-Haken) gerufen", () => {
    const treffer = execSync("grep -rln \"eigenSchreiben\" src --include=*.js --include=*.jsx | grep -v __tests__ || true").toString().trim().split("\n").sort();
    expect(treffer).toEqual(["src/lib/kvEigen.js", "src/supabase.js"]);
  });

  it("NACHTRAG (7) Entfernen über die Tür, je Domäne : Eintrag weg, kein ganzer Wert, Zeile trägt das Entfernen, Parität 0", async () => {
    const d = await domaenen();
    const rot = [];
    for (const c of d.D9_KERN) {
      const t = eintragTeil(c.teile);
      if (!t) continue;
      const key = c.re.source.replace(/^\^/, "").replace(/\$$/, "").replace(".+", "d9-faden");
      let w0 = setzen(anfang(c.teile), c.teile, t, "bleibt", { text: "b" });
      w0 = setzen(w0, c.teile, t, "weg", { text: "w" });
      await frisch(key, w0, KARTE_EIN, c.domaene);
      const g = EIN[0];
      try {
        await imGeraet(g, async () => {
          const alt = await g.S.sGet(key, null);
          const c2 = Array.isArray(alt) ? alt : { ...alt };   // flach : Herkunft der übrigen Knoten bleibt (KERN v2c ⑤)
          const sub = t.pfad === null ? c2 : c2[t.pfad];
          if (t.form === "liste") { const l = sub.filter((e) => e.id !== "weg"); if (t.pfad === null) await g.S.sSet(key, l); else { c2[t.pfad] = l; await g.S.sSet(key, c2); } }
          else { const o = { ...sub }; delete o.weg; if (t.pfad === null) await g.S.sSet(key, o); else { c2[t.pfad] = o; await g.S.sSet(key, c2); } }
        });
      } catch (e) { rot.push(c.domaene + " : " + e.message); continue; }
      const w = await serverWert(key);
      if (lesen(w, t, "weg") || !lesen(w, t, "bleibt") || mess.setFamilie !== 0) { rot.push(c.domaene + " : Blob " + mess.setFamilie); continue; }
      const z = (await q("select daten from public.kv_zeilen where schluessel = $1 and teil = $2 and eintrag_id = 'weg'", [key, t.teil]))[0];
      if (!z || (z.daten !== null && JSON.stringify(z.daten) !== "null")) rot.push(c.domaene + " : Zeile ohne Entfernen");
      const p = (await q("select public.kv_zeilen_paritaet($1) p", [c.domaene]))[0].p;
      if (p.abweichend || p.fehlen_in_zeilen) rot.push(c.domaene + " : Parität " + JSON.stringify(p));
    }
    expect(rot, "Entfernen über die Tür").toEqual([]);
  });

  it("NACHTRAG (8) Tür fehlt auf dem Server (PGRST202) : der heutige Weg (ganzer Wert), keine Fehlermeldung an die Geste — KERN-Domäne und Index", async () => {
    const ergebnis = {};
    for (const [key, domaene, wert, neu] of [
      ["state:showroom", "showroom", [{ id: "a" }], (alt) => [...alt, { id: "b" }]],
      ["state:fileindex", null, ["a"], (alt) => [...alt, "b"]],
    ]) {
      await frisch(key, wert, KARTE_EIN, domaene);
      const g = await geraet(5, KARTE_EIN);   // frisches Gerät : kein Rest früherer Türantworten
      rpcFehlt = true;
      try {
        await imGeraet(g, async () => { await g.S.sSet(key, neu(await g.S.sGet(key, null))); });
        ergebnis[key] = { blob: mess.setFamilie, wert: await serverWert(key) };
      } catch (e) { ergebnis[key] = { fehler: e.message }; }
      finally { rpcFehlt = false; }
    }
    expect(ergebnis["state:fileindex"], "Index-Tür fehlt → Blob").toEqual({ blob: 1, wert: ["a", "b"] });
    expect(ergebnis["state:showroom"], "KERN-Tür fehlt → Blob (rot bis zum neuen KERN)").toEqual({ blob: 1, wert: [{ id: "a" }, { id: "b" }] });
  });

  it("NEUE SPIEGEL (20261031540000) : sieben Schlüssel, kv4-Parität 0 nach Angleichen ; Index-Tür INVOKER, anon ohne Zugang ; keine Policy auf bestehenden Tabellen geändert", async () => {
    const neu = ["baustelle_delete_audit", "admin_reset_audit", "showroom", "abschluss", "app_ui", "woerterbuch", "erloeszuordnung"];
    const werte = { baustelle_delete_audit: [{ id: "bst-audit-1", wer: "x" }], admin_reset_audit: [{ id: "admin-reset-1" }], showroom: [{ id: "s1", text: "t" }],
      abschluss: { "KW44": { ok: true } }, app_ui: { lang: "de", standard: { schrift: 1 } }, woerterbuch: [{ id: "w1", wort: "Kran" }], erloeszuordnung: { "KW44|0|1": { betrag: 1 } } };
    const keys = { app_ui: "app:ui" };
    await q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
      [JSON.stringify(Object.fromEntries(neu.map((x) => [x, "an"])))]);
    for (const x of neu) {
      const key = keys[x] || "state:" + x;
      await q("delete from public.app_state where key = $1", [key]);
      await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [key, JSON.stringify(werte[x])]);
      const p = (await q("select public.kv_spiegel_angleichen($1, false) p", [x]))[0].p;
      expect(JSON.stringify(p), x).not.toMatch(/"(abweichend|fehlt|ueberzaehlig)":[1-9]/);
      const n = (await q("select count(*)::int n from public.rest_kv_eintraege where quelle = $1", [key]))[0].n;
      expect(n, x + " : eine Zeile je Eintrag").toBeGreaterThan(0);
    }
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler where domaene = any($1)", [neu]))[0].n).toBe(0);
    expect((await q("select prosecdef from pg_proc where proname = 'd9_index_setzen'"))[0].prosecdef).toBe(false);
    expect((await q("select has_function_privilege('anon', 'public.d9_index_setzen(text, jsonb)', 'execute') a"))[0].a).toBe(false);
    for (const f of ["20261031540000_d9_zeilentabelle_ohne_spiegel.sql", "20261031540100_d9_index_tuer.sql", "20261031540200_d9_kern_anmeldung.sql"]) {
      const code = fs.readFileSync("supabase/migrations/" + f, "utf8").split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
      expect(code, f).not.toMatch(/role_permissions|alter policy|(insert into|update|delete from) public\.app_config/i);
      expect([...code.matchAll(/create policy (\w+) on public\.(\w+)/g)].map((m) => m[2]).filter((t) => t !== "rest_kv_eintraege"), f).toEqual([]);
    }
  });

  // ---------------------------------------------------------------------
  //  N4 (Review U9) — Lese-Policy rest_kv_eintraege_lesen unter RLS : ein
  //  Mitarbeiter sieht eine Zeile ⇔ er sieht den KV-Schlüssel ; eine dem MA
  //  verborgene Quelle (erloeszuordnung) NICHT, eine offene (showroom) schon.
  //  Mutationsprobe M6 : Policy using (true) → die Bank wird rot.
  // ---------------------------------------------------------------------
  const MA_UID = "00000000-0000-4000-8000-0000000d9a02";
  const SIEBEN = { baustelle_delete_audit: "state:baustelle_delete_audit", admin_reset_audit: "state:admin_reset_audit", showroom: "state:showroom",
    abschluss: "state:abschluss", app_ui: "app:ui", woerterbuch: "state:woerterbuch", erloeszuordnung: "state:erloeszuordnung" };
  async function alsMa(fn) {
    await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA_UID, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally {
      await db.exec("reset role");
      await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
    }
  }
  async function maSicht() {
    const sicht = {};
    for (const [d, key] of Object.entries(SIEBEN)) {
      const alle = (await q("select count(*)::int n from public.rest_kv_eintraege where quelle = $1", [key]))[0].n;
      const kv = (await alsMa(() => q("select 1 from public.app_state where key = $1", [key]))).length > 0;
      const n = (await alsMa(() => q("select count(*)::int n from public.rest_kv_eintraege where quelle = $1", [key])))[0].n;
      sicht[d] = { alle, kv, n };
    }
    return sicht;
  }
  const luecken = (sicht) => Object.entries(sicht).filter(([, x]) => x.n !== (x.kv ? x.alle : 0)).map(([d, x]) => `${d}: ${x.n} von ${x.alle}, KV ${x.kv ? "ja" : "nein"}`);

  it("N4 Lese-Policy rest_kv_eintraege_lesen : Mitarbeiter unter RLS — verborgene Quelle unsichtbar, offene sichtbar, Zeile ⇔ KV je Quelle (auch die Audits)", async () => {
    if (!(await q("select 1 from auth.users where id = $1", [MA_UID])).length) {
      await q("insert into public.mitarbeiter (name, source_key) values ('D9 Leser', 'd9-ma-1') on conflict do nothing");
      await q("insert into auth.users (id, email) values ($1, 'd9-ma@umzug.test')", [MA_UID]);
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'd9-ma@umzug.test', 'mitarbeiter', 'd9-ma-1', 'D9 Leser')", [MA_UID]);
    }
    // train 32b (A.mig) : une seule policy qui OUVRE, la lecture par app_state_lesbar ; une RESTRICTIVE ne peut que fermer —
    // seule admise : konto_gueltig_sperre (S-DROITS-01, 20261111424000 ; retirée par 424010 tant que la porte e42_40 est AUS).
    expect(nachSchluesselZeilen(await q("select cmd, qual from pg_policies where tablename = 'rest_kv_eintraege' and permissive = 'PERMISSIVE'"))).toEqual([{ cmd: "SELECT", qual: "app_state_lesbar(quelle)" }]);
    expect((await q("select policyname from pg_policies where tablename = 'rest_kv_eintraege' and permissive <> 'PERMISSIVE'")).map((r) => r.policyname).filter((n) => n !== "konto_gueltig_sperre")).toEqual([]);
    const sicht = await maSicht();
    for (const d of Object.keys(SIEBEN)) expect(sicht[d].alle, d + " : Zeilen da (NEUE SPIEGEL)").toBeGreaterThan(0);
    // Die Policy erfindet kein eigenes Recht : sie folgt app_state_lesbar(quelle),
    // also genau dem KV. Befund (Rechte, nicht D9) : state:admin_reset_audit und
    // state:baustelle_delete_audit haben heute KEINE Zeile in app_state_lesematrix
    // → app_state_lesbar = true, der MA liest sie im KV — und darum auch hier.
    // Verborgen ist z. B. state:erloeszuordnung (Lohn/Erlös).
    expect(sicht.admin_reset_audit.n, "admin_reset_audit : Zeile ⇔ KV").toBe(sicht.admin_reset_audit.kv ? sicht.admin_reset_audit.alle : 0);
    expect(sicht.baustelle_delete_audit.n, "baustelle_delete_audit : Zeile ⇔ KV").toBe(sicht.baustelle_delete_audit.kv ? sicht.baustelle_delete_audit.alle : 0);
    const zu = Object.entries(sicht).filter(([, x]) => !x.kv).map(([d]) => d);
    expect(zu.length, "mindestens eine Quelle ist dem MA verborgen").toBeGreaterThan(0);
    for (const d of zu) expect(sicht[d].n, d + " : MA liest KEINE Zeile").toBe(0);
    const offen = Object.entries(sicht).filter(([, x]) => x.kv).map(([d]) => d);
    // S1 (03.11.2026, 20261103180290 EIN) : le Showroom est le fil de la Disposition (menu TEAM) — hors liste
    // blanche du MA, fermé ; abschluss (MaMonat) et app:ui restent ouverts.
    expect(offen, "eine Quelle, die der MA lesen darf (abschluss)").toContain("abschluss");
    expect(zu, "S1 : showroom dem MA verborgen").toContain("showroom");
    for (const d of offen) expect(sicht[d].n, d + " : MA liest die Zeilen").toBe(sicht[d].alle);
    expect(luecken(sicht)).toEqual([]);
    console.log("[UMZUG-D9] N4 MA-Sicht " + JSON.stringify(sicht));
  });

  it("N4 Mutationsprobe M6 : Policy using (true) → die Lese-Bank findet die Lücke (verborgene Quelle sichtbar)", async () => {
    await q("alter policy rest_kv_eintraege_lesen on public.rest_kv_eintraege using (true)");
    try {
      const l = luecken(await maSicht());
      expect(l.length, "die Bank sieht eine offene Tabelle").toBeGreaterThan(0);
      expect(l.some((x) => x.startsWith("erloeszuordnung:")), l.join("; ")).toBe(true);
    } finally {
      await q("alter policy rest_kv_eintraege_lesen on public.rest_kv_eintraege using (public.app_state_lesbar(quelle))");
    }
    expect(luecken(await maSicht())).toEqual([]);
  });

  // ---------------------------------------------------------------------
  //  WRITE-SKEW (Pflicht-Nachtrag 31.10.) — je Regel zwei Geräte GLEICHZEITIG
  //  (beide lesen, erst dann schreiben beide : Schranke), jede Geste prüft die
  //  Regel auf dem gelesenen Stand und versucht bei Kollision neu.
  // ---------------------------------------------------------------------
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
          g.kollisionen = (g.kollisionen || 0) + 1; g.konflikte.push(e.zeilenKonflikt || "ganzer Schlüssel");
        }
      }
      return "aufgegeben";
    })));
  }

  // UMGESTELLT 01.11. (K1-BAU-ZEILE-A) — bis dahin bewies dieser Test, dass der Schalter für die 17 Write-Skew-Domänen
  // WIRKUNGSLOS ist (Blob, nicht angemeldet). Inhaber-Weisung 01.11. (~01:55 Paris, Auftrag K1-BAU-ZEILE-A,
  // /home/user/k1/k1bauZEILEA.txt) : « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block ».
  // Jetzt : alle 17 am KERN (los ZEILE-A, Migration 20261101565100), die Regel über mehrere Einträge hält die
  // Wächter-Zeile (KERN v2i, 20261101565000). Je Domäne ausführlich : src/__tests__/umzug/zeile-a-pglite.test.js.
  const WS17 = async () => (await import("../../lib/umzug/zeileA.js")).ZEILE_A_DOMAENEN.filter((x) => x.gruppe === "ws");
  it("WRITE-SKEW (umgestellt, Inhaber 01.11. « plus rien ds les block ») : die 17 Domänen sind am KERN, Schalter EIN wirksam ; je Regel zwei Geräte gleichzeitig → genau einer durch, der andere kollidiert an der WÄCHTER-ZEILE (nicht am ganzen Schlüssel), liest neu, die Regel hält ; kein Blob", async () => {
    rpcFehlt = false;
    const d = await domaenen();
    const ws = await WS17();
    const kern = new Set(d.D9_KERN.map((x) => x.domaene));
    const karte = { ...KARTE_EIN, ...Object.fromEntries(ws.map((x) => ["schreib_zeile." + x.domaene, "ein"])) };
    const G = [await geraet(10, karte), await geraet(11, karte)];
    const bericht = {};
    expect(d.D9_BLOB_WRITE_SKEW, "keine Domäne bleibt BLOB").toEqual([]);
    expect(ws.length).toBe(17);
    expect(d.D9_KERN.length).toBe(24);
    for (const r of ws) {
      expect(kern.has(r.domaene), r.domaene + " : nicht in D9_KERN (eigene Liste ZEILE-A)").toBe(false);
      expect((await q("select los from public.kv_zeilen_domaenen where domaene = $1", [r.domaene])).map((x) => x.los), r.domaene + " : am Server angemeldet").toEqual(["ZEILE-A"]);
      const t0 = r.teile.find((t) => r.waechter[t.teil] && t.form === "liste");
      const t = { teil: t0.teil, pfad: t0.pfad, form: t0.form };
      const key = r.domaene === "chat" ? "chat:konv:d9-ws" : r.schluessel;
      const anfangsWert = t.pfad === null ? [] : Object.fromEntries(r.teile.map((x) => [x.pfad, x.form === "liste" ? [] : x.form === "objekt" ? {} : { stufe: 0 }]));
      await frisch(key, setzen(anfangsWert, [t], t, "nachbar", { merkmal: "M-0", status: "alt" }), karte, r.domaene);   // Nachbar : Erzeugungsbasis (KERN v2c ⑤)
      for (const g of G) { g.kollisionen = 0; g.konflikte = []; expect(g.Z.ZEILEN_DOMAENEN.has(r.domaene), r.domaene + " : Tür am Client").toBe(true); }
      const liste = (w) => ((t.pfad === null ? w : w && w[t.pfad]) || []);
      // die Regel (Form aller 17) : höchstens EIN offener Eintrag mit demselben Nicht-id-Merkmal
      const erg = await zweiGleichzeitig(G, key,
        (alt) => liste(alt).some((e) => e && e.merkmal === "M-1" && e.status === "offen"),
        (alt, g) => setzen(alt, [t], t, "ws-" + g.d, { merkmal: "M-1", status: "offen", sendeSchluessel: "M-1" }));
      const offen = liste(await serverWert(key)).filter((e) => e.merkmal === "M-1" && e.status === "offen").length;
      expect(erg.slice().sort(), r.domaene).toEqual(["ok", "regel"]);
      expect(offen, r.domaene + " : die Regel hält").toBe(1);
      expect(G.flatMap((g) => g.konflikte).map((k) => k && k.teil), r.domaene + " : genau eine Kollision, an der Wächter-Zeile").toEqual(["*waechter"]);
      expect(antworten.length, r.domaene + " : über die Tür (Zeilen-RPC)").toBeGreaterThan(0);
      expect(mess.setFamilie, r.domaene + " : kein ganzer Wert").toBe(0);
      bericht[r.domaene] = erg.join("/");
    }
    console.log("[UMZUG-D9] WRITE-SKEW umgestellt (Wächter) " + JSON.stringify(bericht));
  });

  it("WRITE-SKEW woerterbuch mit dem echten annehmen (smart/woerterbuch.js:110) : zwei Geräte nehmen GLEICHZEITIG zwei Bedeutungen desselben Worts an → genau eine angenommen, der andere bekommt schon_angenommen — über die Tür, Kollision an der Wächter-Zeile des Worts", async () => {
    rpcFehlt = false;
    const ws = await WS17();
    const W = await import("../../lib/smart/woerterbuch.js");
    const karte = { ...KARTE_EIN, ...Object.fromEntries(ws.map((x) => ["schreib_zeile." + x.domaene, "ein"])) };
    const G = [await geraet(16, karte), await geraet(17, karte)];
    let liste = [];
    for (const name of ["Kranplatz Nord", "Kranplatz Süd"]) liste = W.vorschlagen(liste, { wort: "Kran", bedeutung: { art: "ort", name }, von: "Probe" }).liste;
    const ids = liste.map((e) => e.id);
    await frisch("state:woerterbuch", liste, karte, "woerterbuch");
    for (const g of G) { g.kollisionen = 0; g.konflikte = []; }
    const verweigert = [];
    const erg = await zweiGleichzeitig(G, "state:woerterbuch",
      () => false,   // die Regel prüft annehmen selbst, auf dem gelesenen Stand
      (alt, g) => { const r = W.annehmen(alt, ids[g.d - 16], "Admin " + g.d); if (r.refus) { verweigert.push(r.refus.code); return alt; } return r.liste; });
    const w = await serverWert("state:woerterbuch");
    expect(erg, "beide Gesten enden").toEqual(["ok", "ok"]);
    expect(w.filter((e) => e.stand === W.WB_STAND.ANGENOMMEN).length, "ein Wort, eine Bedeutung").toBe(1);
    expect(verweigert, "der zweite liest neu und wird verweigert").toEqual(["schon_angenommen"]);
    expect(G.flatMap((g) => g.konflikte), "genau eine Kollision, an der Wächter-Zeile des Worts").toEqual([{ teil: "*waechter", id: "wort:kran" }]);
    expect(antworten.length, "über die Tür").toBeGreaterThan(0);
    // die verweigerte Geste der Bank schreibt ihren UNVERÄNDERTEN Stand (aendern → alt) : keine Änderung je Eintrag,
    // also der heutige Weg MIT CAS — wie vor der Umstellung ; die Annahme selbst ging über die Tür
    expect([mess.setFamilie <= 1, mess.ohneCas], "höchstens die No-op-Schreibung der Verweigerten, immer mit CAS").toEqual([true, 0]);
  });

  it("WRITE-SKEW Zeilen-Regeln (bleiben am KERN) : die Regel liegt IN der Zeile — zwei Geräte gleichzeitig auf denselben Eintrag → genau einer durch, der andere bekommt die benannte Kollision dieser Zeile, liest neu, die Regel hält ; kein ganzer Wert", async () => {
    rpcFehlt = false;
    const d = await domaenen();
    const spec = (dom) => d.D9_KERN.find((x) => x.domaene === dom).teile;
    // Regel → (Domäne, Eintrag, Prüfung auf dem gelesenen Eintrag)
    const REGELN = [
      { domaene: "monatsabschluss", key: "state:monatsabschluss", id: "2026-10", regel: "Monat bereits geschlossen (abschluss/repository.js:204)" },
      { domaene: "bueroabschluss", key: "state:bueroabschluss", id: "2026-10", regel: "Büro-Monat bereits geschlossen (lohn/buero.js:717)" },
      { domaene: "aufgabenerinnerung", key: "state:aufgabenerinnerung", id: "todo-1", regel: "Erinnerung je Aufgabe schon erledigt" },
      { domaene: "aufgabenerinnerung_zurueck", key: "state:aufgabenerinnerung-zurueck", id: "todo-1", regel: "Rückmeldung je Aufgabe schon gegeben" },
      { domaene: "nachfassen", key: "state:nachfassen", id: "art|ref-1", regel: "Nachfass-Nummer je Schlüssel (audit/nachfassenRepository.js:106)" },
      { domaene: "ketten", key: "state:ketten", id: "kette-1", regel: "schon_erledigt / schon_abgebrochen in der Kette (ketten/repository.js:724, :1022)" },
      { domaene: "lehren", key: "state:lehren", id: "lehre-1", regel: "schon_geschlossen (erfahrung/repository.js:193)" },
      { domaene: "steuerfaelle", key: "state:steuerfaelle", id: "fall-1", regel: "clientRequestId je Faden (einsatzsteuerung/repository.js:89)" },
    ];
    const G = [await geraet(12, KARTE_EIN), await geraet(13, KARTE_EIN)];
    const bericht = {};
    for (const r of REGELN) {
      const teile = spec(r.domaene);
      const t = eintragTeil(teile);
      await frisch(r.key, setzen(setzen(anfang(teile), teile, t, "nachbar", { status: "offen", nummer: 1 }), teile, t, r.id, { status: "offen", nummer: 1 }), KARTE_EIN, r.domaene);   // Nachbar : Erzeugungsbasis (KERN v2c ⑤)
      for (const g of G) { g.kollisionen = 0; g.konflikte = []; }
      const erg = await zweiGleichzeitig(G, r.key,
        (alt) => (lesen(alt, t, r.id) || {}).status === "geschlossen",
        (alt, g) => setzen(alt, teile, t, r.id, { status: "geschlossen", nummer: ((lesen(alt, t, r.id) || {}).nummer || 0) + 1, von: g.d }));
      const e = lesen(await serverWert(r.key), t, r.id);
      expect(erg.slice().sort(), r.domaene).toEqual(["ok", "regel"]);
      expect(e, r.domaene + " : der Sieger steht, Nummer genau +1").toMatchObject({ status: "geschlossen", nummer: 2, von: G[erg.indexOf("ok")].d });
      expect(G.flatMap((g) => g.konflikte), r.domaene + " : genau EINE benannte Kollision dieser Zeile").toEqual([{ teil: t.teil, id: r.id }]);
      expect(mess.setFamilie, r.domaene + " : kein ganzer Wert").toBe(0);
      expect((await q("select public.kv_zeilen_paritaet($1) p", [r.domaene]))[0].p, r.domaene).toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
      bericht[r.domaene] = erg.join("/");
    }
    console.log("[UMZUG-D9] WRITE-SKEW Zeilen-Regeln " + JSON.stringify(bericht));
  });

  it("WRITE-SKEW (c) Index : Kennung eindeutig in der Liste — zwei Geräte fügen GLEICHZEITIG dieselbe Kennung ein → sie steht genau einmal (Server d9_index_setzen, dazu idempotent), 0 Fehler, kein ganzer Wert", async () => {
    rpcFehlt = false;
    const G = [await geraet(14, KARTE_EIN), await geraet(15, KARTE_EIN)];
    for (const key of ["state:fileindex", "state:chatindex"]) {
      await frisch(key, ["alt-1"], KARTE_EIN, null);
      await q("select public.d9_index_paritaet($1, true)", [key]);
      for (const g of G) { g.kollisionen = 0; g.konflikte = []; }
      const erg = await zweiGleichzeitig(G, key, () => false, (alt) => (alt.includes("gleich-1") ? alt : [...alt, "gleich-1"]));
      const w = await serverWert(key);
      expect(erg, key).toEqual(["ok", "ok"]);
      expect(w.filter((x) => x === "gleich-1").length, key + " : genau einmal").toBe(1);
      expect(w, key).toEqual(["alt-1", "gleich-1"]);
      expect(mess.setFamilie, key + " : kein ganzer Wert").toBe(0);
    }
  });
});
