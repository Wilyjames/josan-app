// ============================================================
//  K1-UMZUG-U1 · KERN (31.10.2026, Koordinator #43 6541892984) — DIE
//  GEMEINSAME SCHREIB-TÜR JE ZEILE, an einer Probe-Domäne `u1kern`
//  (state:u1kern, Liste mit id). Jedes U-Los meldet seine Domäne genauso an.
//
//  Server echt (PGlite, ALLE Migrationen), zwei Geräte = zwei Modulgraphen,
//  `window.storage` mit der CAS-Mechanik von supabase.js.
//   (a) zwei Geräte, verschiedene Einträge gleichzeitig : 0 Kollision, 0 Verlust
//   (b) dieselbe Zeile, zwei Geräte : Konflikt erkannt, nichts überschrieben
//   (c) zwei Domänen gleichzeitig (u1kern über die Tür, state:hinweise Blob) : keine Wechselwirkung
//   (d) Schalter AUS : der Blob wie heute, kv_zeilen bleibt leer, der Server sagt « aus »
//   (e) Parität Zeilen = KV-Kopie (kv_zeilen_paritaet), Rückfüllen zählt in der Vorschau
//   (f) Rechte : die RPC ist INVOKER, kv_zeilen für authenticated weder lesbar noch schreibbar
//  Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const UID = "00000000-0000-4000-8000-0000000e1a01";
const M = 12;                       // Einträge je Gerät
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
const familie = (k) => String(k) === KEY;
const KEY = "state:u1kern";
const WKEY = "state:lnanfragen";   // von der Listen-Wache bewacht (LISTEN_FORMEN)

let mess, netzAus = false, rpcFehlt = false, rpcHaengt = false, getVeraltet = 0;
const messNeu = () => ({ setFamilie: 0, kollisionFamilie: 0, setAndere: {}, kollisionAndere: 0 });
const speicher = {
  async get(key) {
    if (getVeraltet && key === KEY) {   // K2 : die Antwort zeigt den Stand von VOR einer eigenen Schreibung
      const alt = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
      const ms = getVeraltet; getVeraltet = 0; await schlafen(ms);
      return alt ? { value: alt.value, version: alt.version, updated_at: alt.updated_at ? new Date(alt.updated_at).toISOString() : null } : null;
    }
    await latenz();
    const r = (await q("select value, version, updated_at from public.app_state where key = $1", [key]))[0];
    return r ? { value: r.value, version: r.version, updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : null } : null;
  },
  async getViele(keys) {
    await latenz();
    const out = {};
    for (const k of keys) { const r = (await q("select value, version, updated_at from public.app_state where key = $1", [k]))[0];
      out[k] = r ? { value: r.value, version: r.version, updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : null } : null; }
    return out;
  },
  async getPraefix(p) {
    await latenz();
    const zeilen = await q("select key, value, version from public.app_state where starts_with(key, $1) order by key", [p]);
    return { zeilen, abgeschnitten: false };
  },
  async set(key, value, erw) {
    await latenz();
    if (netzAus) throw new TypeError("Failed to fetch");
    if (familie(key)) mess.setFamilie++; else mess.setAndere[key] = (mess.setAndere[key] || 0) + 1;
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
const fakeSupabase = {
  async rpc(name, args) {
    await latenz();
    if (netzAus) return { data: null, error: { message: "Failed to fetch", code: "" } };
    try {
      if (name === "kv_zeilen_setzen") {
        mess.rpc = (mess.rpc || 0) + 1;
        if (rpcFehlt) return { data: null, error: { message: "Could not find the function public.kv_zeilen_setzen", code: "PGRST202" } };
        if (rpcHaengt) return new Promise(() => {});   // K3 : der Tab stirbt während der RPC
        const r = args.p_entfernen
          ? await q("select public.kv_zeilen_setzen($1, $2::jsonb, $3::jsonb) r", [args.p_key, JSON.stringify(args.p_aenderungen), JSON.stringify(args.p_entfernen)])
          : await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [args.p_key, JSON.stringify(args.p_aenderungen)]);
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

const KARTE_AUS = {};
const KARTE_EIN = { "schreib_zeile.u1kern": "ein" };
const SPEC_CLIENT = [{ teil: "", pfad: null, form: "liste" }];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'kern@umzug.test')", [UID]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'kern@umzug.test', 'dispo', 'einsatzleiter', 'Kern Prüferin')", [UID]);
  // ZUG5 (04.11.2026) : S1 E1 (20261103180000 + 180290 EIN, banc s1-rls-fermer « zz:unbekannt » : DROLES) — un profil Dispo
  // n'écrit plus une clé sans ligne de matrice / lacune / Ergänzung. state:u1kern est inventée : elle reçoit sa ligne d'Ergänzung.
  await q("insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values ('state:u1kern', 'schreiben.plan', 'banc kern-schreib-zeile') on conflict (muster) do nothing");
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
  // Die Anmeldung der Probe-Domäne, wie ein U-Los sie in seiner Migration setzt.
  try { await q(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('u1kern', '^state:u1kern$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'U1-Bank')`); }
  catch (e) { console.warn("[U1-KERN] ohne Kern : " + e.message); }   // vorher (Basis) : die Bänke laufen und zeigen den heutigen Blob
  // seit 01.11. ist state:lnanfragen eine echte Domäne (ZEILE-A, 20261101565100) ; die Bank leiht sich den Schlüssel
  // (Listen-Wache) für ihre eigene Domäne u1wache — kv_zeilen_domaene wählt nach Namen, also die echte Zeile beiseite
  await q("delete from public.kv_zeilen_domaenen where domaene = 'lnanfragen' and los = 'ZEILE-A'");
  try { await q(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('u1wache', '^state:lnanfragen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'U1-Bank')`); } catch { /* vorher */ }
  for (const [d, m, sp] of [["u1zb", "^state:zeitbefunde$", '[{"teil": "", "pfad": [], "form": "objekt"}]'],
    ["u1nr", "^state:u1nummer$", '[{"teil": "", "pfad": [], "form": "liste", "id": "nummer"}]'],
    ["u1zus", "^state:u1zus$", '[{"teil": "", "pfad": [], "form": "liste", "id": ["woche", "ma"]}]'],
    ["u1conf", "^state:u1conf$", '[{"teil": "", "pfad": [], "form": "objekt"}]']]) {
    try { await q("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ($1, $2, $3::jsonb, 'U1-Bank')", [d, m, sp]); } catch { /* vorher */ }
  }
  vi.stubGlobal("localStorage", lsProxy);
  vi.stubGlobal("window", { storage: speicher });
});
afterAll(async () => { vi.unstubAllGlobals(); if (db) await db.close(); });

async function serverKarte(karte) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
}
async function frisch(karte) {
  mess = messNeu(); antworten.length = 0; netzAus = false;
  await q("delete from public.app_state where key in ($1, 'state:hinweise')", [KEY]);
  try { await q("delete from public.kv_zeilen where schluessel = $1", [KEY]); } catch { /* vorher : kein Kern */ }
  await q("insert into public.app_state (key, value, version) values ($1, '[]', 1)", [KEY]);
  await serverKarte(karte);
}
async function geraet(d, karte, ls = null) {   // ls : derselbe localStorage = dasselbe Gerät nach einem Neuladen
  const ctx = { ls: ls || new Map() };
  return als.run(ctx, async () => {
    vi.resetModules();
    const B = await import("../../data/backendFlag.js");
    B._readFromFuerBank(karte);
    const S = await import("../../lib/storage.js");
    S.setDemo(false);
    const Z = await import("../../lib/schreibZeile.js").catch(() => null);   // vorher (Basis) : kein Kern
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1kern", re: /^state:u1kern$/, teile: SPEC_CLIENT });
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1wache", re: /^state:lnanfragen$/, teile: SPEC_CLIENT });
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1zb", re: /^state:zeitbefunde$/, teile: [{ teil: "", pfad: null, form: "objekt" }] });
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1nr", re: /^state:u1nummer$/, teile: [{ teil: "", pfad: null, form: "liste", id: "nummer" }] });
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1zus", re: /^state:u1zus$/, teile: [{ teil: "", pfad: null, form: "liste", id: ["woche", "ma"] }] });
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1conf", re: /^state:u1conf$/, teile: [{ teil: "", pfad: null, form: "objekt" }] });
    await S.sGet(KEY, []);
    return { S, B, Z, ctx, d, fehler: [] };
  });
}
const imGeraet = (g, fn) => als.run(g.ctx, fn);
const serverWert = async (k = KEY) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
async function nachklingen(geraete) {
  for (let r = 0; r < 3; r++) await Promise.all(geraete.map((g) => imGeraet(g, async () => { try { await g.S.ausstandSenden(); } catch { /* */ } })));
}
// Eine Geste : den eigenen Stand lesen, einen Eintrag dazu, schreiben ; bei Kollision einmal neu lesen und neu spielen (wie die App).
async function hinzufuegen(g, eintrag) {
  for (let v = 0; v < 6; v++) {
    const alt = await g.S.sGet(KEY, []);
    try { await g.S.sSet(KEY, [...(Array.isArray(alt) ? alt : []), eintrag]); return; }
    catch (e) { if (!e || !e.kollision) throw e; g.kollisionen = (g.kollisionen || 0) + 1; }
  }
  g.fehler.push("aufgegeben " + eintrag.id);
}

describe("K1-UMZUG-U1 · KERN · Zeilen-Tür (kv_zeilen_setzen, Schalter schreib_zeile.<domaene>)", () => {
  it("(a)+(e) EIN : zwei Geräte, verschiedene Einträge gleichzeitig → 0 Kollision, 0 Verlust, Zeilen = KV-Kopie", async () => {
    await frisch(KARTE_EIN);
    const geraete = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      for (let i = 0; i < M; i++) { await schlafen(zufall() * 15); await hinzufuegen(g, { id: `g${g.d}-${i}`, text: "Eintrag " + i }); }
    })));
    await nachklingen(geraete);
    const wert = await serverWert();
    const ids = wert.map((e) => e.id);
    const erwartet = geraete.flatMap((g) => Array.from({ length: M }, (_, i) => `g${g.d}-${i}`));
    const r = { blobSchreibungen: mess.setFamilie, kollisionenServer: mess.kollisionFamilie,
      kollisionenGeste: geraete.reduce((n, g) => n + (g.kollisionen || 0), 0), fehlt: erwartet.filter((x) => !ids.includes(x)).length,
      doppelt: ids.length - new Set(ids).size, fehler: geraete.flatMap((g) => g.fehler) };
    console.log("[U1-KERN] (a) " + JSON.stringify(r));
    expect(r.fehler).toEqual([]);
    expect(r.blobSchreibungen, "kein Gerät schreibt den ganzen Wert").toBe(0);
    expect(r.kollisionenServer).toBe(0);
    expect(r.kollisionenGeste, "0 Kollisionen").toBe(0);
    expect(r.fehlt, "0 Verlust").toBe(0);
    expect(r.doppelt).toBe(0);
    const zeilen = await q("select eintrag_id, version, daten from public.kv_zeilen where schluessel = $1", [KEY]);
    expect(zeilen.length, "eine Zeile je Eintrag").toBe(2 * M);
    expect(zeilen.every((z) => Number(z.version) === 1)).toBe(true);
    const p = (await q("select public.kv_zeilen_paritaet('u1kern') p"))[0].p;
    console.log("[U1-KERN] (e) " + JSON.stringify(p));
    expect(p).toMatchObject({ kv_eintraege: 2 * M, gleich: 2 * M, abweichend: 0, fehlen_in_zeilen: 0, zeilen: 2 * M, schalter: true });
  });

  it("(b) EIN : dieselbe Zeile auf zwei Geräten → Konflikt erkannt, nichts überschrieben", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "x", text: "Anfang" }, { id: "y", text: "Nachbar" }])]);
    const geraete = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    const ergebnis = await Promise.all(geraete.map((g) => imGeraet(g, async () => {
      const alt = await g.S.sGet(KEY, []);
      try { await g.S.sSet(KEY, alt.map((e) => (e.id === "x" ? { ...e, text: "von Gerät " + g.d } : e))); return "ok"; }
      catch (e) { return e && e.kollision ? { kollision: e.zeilenKonflikt } : "fehler " + e.message; }
    })));
    const wert = await serverWert();
    console.log("[U1-KERN] (b) " + JSON.stringify({ ergebnis, wert }));
    expect(ergebnis.filter((x) => x === "ok").length, "einer gewinnt").toBe(1);
    const verlierer = ergebnis.find((x) => x !== "ok");
    expect(verlierer, "der andere erfährt den Konflikt").toEqual({ kollision: { teil: "", id: "x" } });
    const sieger = ergebnis.indexOf("ok");
    expect(wert.find((e) => e.id === "x").text, "der Stand des Siegers, nicht still überschrieben").toBe("von Gerät " + sieger);
    expect(wert.find((e) => e.id === "y").text).toBe("Nachbar");
    // Der Verlierer liest neu und spielt die Geste noch einmal : jetzt geht sie durch.
    const g = geraete[1 - sieger];
    await imGeraet(g, async () => { const alt = await g.S.sGet(KEY, []); await g.S.sSet(KEY, alt.map((e) => (e.id === "x" ? { ...e, text: "zweiter Versuch" } : e))); });
    expect((await serverWert()).find((e) => e.id === "x").text).toBe("zweiter Versuch");
    expect(Number((await q("select version from public.kv_zeilen where schluessel = $1 and eintrag_id = 'x'", [KEY]))[0].version), "v2g (B) : der Anfangswert (ganzer Wert unter EIN) bucht die Zeile (1), dann Sieger (2) und zweiter Versuch (3)").toBe(3);
  });

  it("(c) EIN : zwei Domänen gleichzeitig → keine Wechselwirkung", async () => {
    await frisch(KARTE_EIN);
    const [A, B] = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    await Promise.all([
      imGeraet(A, async () => { for (let i = 0; i < M; i++) { await schlafen(zufall() * 8); await hinzufuegen(A, { id: `c-${i}` }); } }),
      imGeraet(B, async () => { for (let i = 0; i < M; i++) { await schlafen(zufall() * 8); await B.S.sSet("state:hinweise", Array.from({ length: i + 1 }, (_, k) => ({ id: "h" + k }))); } }),
    ]);
    const hinweise = await serverWert("state:hinweise");
    const wert = await serverWert();
    expect(hinweise.length).toBe(M);
    expect(mess.setAndere["state:hinweise"], "die andere Domäne schreibt wie heute").toBeGreaterThanOrEqual(M);
    expect(wert.map((e) => e.id).sort()).toEqual(Array.from({ length: M }, (_, i) => `c-${i}`).sort());
    expect(mess.setFamilie).toBe(0);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = 'state:hinweise'"))[0].n).toBe(0);
  });

  it("(d) AUS (Standard) : der Blob wie heute, keine Zeile, der Server sagt « aus »", async () => {
    await frisch(KARTE_AUS);
    const A = await geraet(0, KARTE_AUS);
    await imGeraet(A, async () => {
      expect(A.Z.zeileSchreibenAn("u1kern")).toBe(false);
      for (let i = 0; i < 3; i++) await hinzufuegen(A, { id: `d-${i}` });
    });
    expect(mess.setFamilie, "der ganze Wert, wie heute").toBe(3);
    expect(antworten.length, "keine Zeilen-RPC").toBe(0);
    expect((await serverWert()).map((e) => e.id)).toEqual(["d-0", "d-1", "d-2"]);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [KEY]))[0].n).toBe(0);
    const r = (await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: "z", alt: null, neu: JSON.stringify({ id: "z" }) }])]))[0].r;
    expect(r).toMatchObject({ ok: false, grund: "aus" });
    // Rückfüllen : die Vorschau zählt, schreibt nichts.
    const v = (await q("select public.kv_zeilen_rueckfuellen('u1kern', false) v"))[0].v;
    expect(v).toMatchObject({ angewendet: false, gelesen: 3, neu: 3, bereits: 0 });
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [KEY]))[0].n).toBe(0);
    const w = (await q("select public.kv_zeilen_rueckfuellen('u1kern', true) v"))[0].v;
    expect(w).toMatchObject({ angewendet: true, neu: 3 });
    expect((await q("select public.kv_zeilen_paritaet('u1kern') p"))[0].p).toMatchObject({ gleich: 3, abweichend: 0, fehlen_in_zeilen: 0 });
  });

  it("(f) Rechte : INVOKER, kv_zeilen nicht offen, keine Grants an anon", async () => {
    const f = (await q("select prosecdef from pg_proc where proname = 'kv_zeilen_setzen'"))[0];
    expect(f.prosecdef, "die KV-Kopie wird mit den Rechten des Aufrufers geschrieben").toBe(false);
    const anon = (await q("select has_function_privilege('anon', 'public.kv_zeilen_setzen(text, jsonb, jsonb)', 'execute') a"))[0].a;
    expect(anon).toBe(false);
    const pol = (await q("select count(*)::int n from pg_policies where tablename in ('kv_zeilen', 'kv_zeilen_domaenen')"))[0].n;
    expect(pol, "keine Policy : nur die Türen schreiben").toBe(0);
    const rls = await q("select relname, relrowsecurity from pg_class where relname in ('kv_zeilen', 'kv_zeilen_domaenen')");
    expect(rls.every((r) => r.relrowsecurity)).toBe(true);
  });
  it("(h) v2 ⑥ : version-CAS als authenticated (INVOKER) — passende Version geht durch, alte Version oder Blob daneben = Konflikt", async () => {
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    await imGeraet(A, () => hinzufuegen(A, { id: "v", text: "eins" }));
    const alsNutzer = (sql, p) => db.transaction(async (tx) => { await tx.query("set local role authenticated"); return (await tx.query(sql, p)).rows; });
    const setzen = (aend) => alsNutzer("select public.kv_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify(aend)]).then((r) => r[0].r);
    const r1 = await setzen([{ teil: "", id: "v", version: 1, neu: JSON.stringify({ id: "v", text: "zwei" }) }]);
    expect(r1, "Version 1 = Stand der Zeile → geht durch").toMatchObject({ ok: true });
    const r2 = await setzen([{ teil: "", id: "v", version: 1, neu: JSON.stringify({ id: "v", text: "drei" }) }]);
    expect(r2, "alte Version → Konflikt").toMatchObject({ ok: false, grund: "konflikt", id: "v", version: 2 });
    // Ein alter Client schreibt den Blob daneben : die Version der Zeile ist nichts mehr wert.
    await q("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify([{ id: "v", text: "vom Blob" }])]);
    const r3 = await setzen([{ teil: "", id: "v", version: 2, neu: JSON.stringify({ id: "v", text: "vier" }) }]);
    expect(r3, "Zeile weicht vom KV ab → Konflikt, nichts überschrieben").toMatchObject({ ok: false, grund: "konflikt" });
    expect((await serverWert()).find((e) => e.id === "v").text).toBe("vom Blob");
    // kv_zeilen_buchen allein : verweigert.
    const direkt = await alsNutzer("select public.kv_zeilen_buchen($1, 'u1kern', '[]'::jsonb, 1) r", [KEY]).then(() => "durch", (e) => String(e.message));
    expect(direkt).toMatch(/nicht in dieser Transaktion/);
  });

  it("(i) v2 ⑦ : eine angekündigte Entfernung geht durch die Tür (Listen-Wache), eine nicht angekündigte bleibt verweigert", async () => {
    await frisch({ "schreib_zeile.u1wache": "ein" });
    await q("delete from public.app_state where key = '" + WKEY + "'");
    await q("delete from public.kv_zeilen where schluessel = '" + WKEY + "'");
    await q("insert into public.app_state (key, value, version) values ('" + WKEY + "', $1, 1)", [JSON.stringify([{ id: "a1", t: "A" }, { id: "b1", t: "B" }])]);
    const wache = (await q("select count(*)::int n from public.app_state_listen_wache where grundschluessel = '" + WKEY + "' and scharf"))[0].n;
    expect(wache, "der Schlüssel ist von der Listen-Wache bewacht").toBeGreaterThan(0);
    const A = await geraet(0, { "schreib_zeile.u1wache": "ein" });
    const r = await imGeraet(A, async () => {
      const alt = await A.S.sGet(WKEY, []);
      try { await A.S.sSet(WKEY, alt.filter((e) => e.id !== "b1"), { entfernen: ["b1"], grund: "U1-Bank" }); return "ok"; }
      catch (e) { return "fehler " + e.message; }
    });
    expect(r).toBe("ok");
    expect((await serverWert(WKEY)).map((e) => e.id)).toEqual(["a1"]);
    expect(mess.setAndere[WKEY] || 0, "über die Tür, nicht über den Blob").toBe(0);
    const r2 = await imGeraet(A, async () => { try { await A.S.sSet(WKEY, []); return "ok"; } catch (e) { return String(e.message); } });
    expect(r2, "nicht angekündigt : verweigert (Wache, oder v2c ⑤ : leerer Wert ohne Herkunft → der heutige Weg, der nach der Tür erst neu lesen lässt)").toMatch(/schrumpfen_verboten|Kollision \(veraltet\)/);
    expect((await serverWert(WKEY)).map((e) => e.id)).toEqual(["a1"]);
  });

  it("(j) v2 ⑧ : fehlt die RPC (PGRST202), schreibt der Client den heutigen Weg statt zu scheitern", async () => {
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    rpcFehlt = true;
    let r;
    try { r = await imGeraet(A, async () => { try { await hinzufuegen(A, { id: "j-1" }); return "ok"; } catch (e) { return "fehler " + e.message; } }); }
    finally { rpcFehlt = false; }
    expect(r).toBe("ok");
    expect(mess.setFamilie, "der Blob wie heute").toBe(1);
    expect((await serverWert()).map((e) => e.id)).toEqual(["j-1"]);
  });
  it("(k) v2 (D9 c) : nach der Tür und Schalter AUS — neu gelesen, dann der Blob ohne falsche Kollision", async () => {
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    await imGeraet(A, () => hinzufuegen(A, { id: "k-1" }));
    expect(mess.setFamilie).toBe(0);
    imGeraet(A, () => A.B._readFromFuerBank(KARTE_AUS));
    const r = await imGeraet(A, async () => {
      const alt = await A.S.sGet(KEY, []);
      try { await A.S.sSet(KEY, [...alt, { id: "k-2" }]); return "ok"; } catch (e) { return "fehler " + e.message; }
    });
    expect(r, "keine falsche Kollision").toBe("ok");
    expect((await serverWert()).map((e) => e.id)).toEqual(["k-1", "k-2"]);
  });

  it("(l) v2c (Deploy-Review KERN v2 ① HOCH, ersetzt D9 d) : nie gelesener Schlüssel → der heutige Weg (Blob mit CAS), NIE eine Nachlesung als Basis", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "alt-1" }, { id: "alt-2" }])]);
    const ctx = { ls: new Map() };
    const r = await als.run(ctx, async () => {
      vi.resetModules();
      const B = await import("../../data/backendFlag.js"); B._readFromFuerBank(KARTE_EIN);
      const S = await import("../../lib/storage.js"); S.setDemo(false);
      const Z = await import("../../lib/schreibZeile.js");
      Z.zeilenDomaeneAnmelden({ domaene: "u1kern", re: /^state:u1kern$/, teile: SPEC_CLIENT });
      try { await S.sSet(KEY, [{ id: "alt-1" }, { id: "neu-1" }]); return "ok"; } catch (e) { return "fehler " + e.message; }
    });
    expect(r).toBe("ok");
    expect(antworten.length, "die Tür wird ohne Basis nicht gerufen").toBe(0);
    expect(mess.setFamilie, "der ganze Wert, wie heute").toBe(1);
  });

  it("(u) v2c ① a : Lesung über sGetViele, fremde Änderung dazwischen → nie still zurückgesetzt", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "x", t: "alt" }])]);
    const A = { ctx: { ls: new Map() } };   // ein Tab, der den Schlüssel NUR über sGetViele liest (wie fuelwk, App.jsx)
    await imGeraet(A, async () => {
      vi.resetModules();
      const B = await import("../../data/backendFlag.js"); B._readFromFuerBank(KARTE_EIN);
      A.S = await import("../../lib/storage.js"); A.S.setDemo(false);
      const Z = await import("../../lib/schreibZeile.js");
      Z.zeilenDomaeneAnmelden({ domaene: "u1kern", re: /^state:u1kern$/, teile: SPEC_CLIENT });
    });
    const r = await imGeraet(A, async () => {
      const v = (await A.S.sGetViele([KEY], []))[KEY];
      await q("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify([{ id: "x", t: "fremd" }])]);   // ein anderes Gerät
      try { await A.S.sSet(KEY, [...v, { id: "y" }]); return "ok"; } catch (e) { return e && e.kollision ? "kollision" : "fehler " + e.message; }
    });
    const wert = await serverWert();
    expect(wert.find((e) => e.id === "x").t, "die fremde Änderung bleibt").toBe("fremd");
    expect(["ok", "kollision"]).toContain(r);
    if (r === "ok") expect(wert.map((e) => e.id)).toEqual(["x", "y"]);
  });

  it("(v) v2c ① b : Schalter mitten in der Sitzung EIN → keine fremde Änderung wird zurückgesetzt", async () => {
    await frisch(KARTE_AUS);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "x", t: "alt" }])]);
    const A = await geraet(8, KARTE_AUS);
    const r = await imGeraet(A, async () => {
      const v = await A.S.sGet(KEY, []);
      await q("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify([{ id: "x", t: "fremd" }])]);
      await serverKarte(KARTE_EIN); A.B._readFromFuerBank(KARTE_EIN);   // Deploy legt um, der Tab ist offen
      try { await A.S.sSet(KEY, [...v, { id: "y" }]); return "ok"; } catch (e) { return e && e.kollision ? "kollision" : "fehler " + e.message; }
    });
    const wert = await serverWert();
    expect(wert.find((e) => e.id === "x").t, "die fremde Änderung bleibt").toBe("fremd");
    expect(["ok", "kollision"]).toContain(r);
  });

  it("(m) v2 (D5 e) : Gerät offline schreibt Zeile A, Gerät 2 Zeile B, Nachsenden → je Zeile, 0 Kollision, 0 Verlust", async () => {
    await frisch(KARTE_EIN);
    const [A, B] = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    netzAus = true;
    const ra = await imGeraet(A, async () => { const alt = await A.S.sGet(KEY, []); try { await A.S.sSet(KEY, [...alt, { id: "m-A", text: "offline" }]); return "ok"; } catch (e) { return "fehler " + e.message; } });
    netzAus = false;
    expect(ra, "offline : die Geste wird angenommen (Schlange)").toBe("ok");
    expect(imGeraet(A, () => A.S.ausstehendeSchreibungen().filter((k) => (k.key || k) === KEY).length)).toBe(1);
    await imGeraet(B, () => hinzufuegen(B, { id: "m-B", text: "online" }));
    const vorher = { ...mess };
    await imGeraet(A, () => A.S.ausstandSenden());
    const wert = await serverWert();
    console.log("[U1-KERN] (m) " + JSON.stringify({ wert, setFamilie: mess.setFamilie, kollision: mess.kollisionFamilie }));
    expect(wert.map((e) => e.id).sort(), "beide Zeilen bleiben").toEqual(["m-A", "m-B"]);
    expect(mess.setFamilie, "kein ganzer Wert beim Nachsenden").toBe(0);
    expect(mess.kollisionFamilie - vorher.kollisionFamilie).toBe(0);
    expect(imGeraet(A, () => A.S.ausstehendeSchreibungen().filter((k) => (k.key || k) === KEY).length), "die Schlange ist leer").toBe(0);
    // Zwei Offline-Gesten nacheinander, dann online : beide gehen mit, berechnet von der Basis vor dem Funkloch.
    netzAus = true;
    await imGeraet(A, async () => { const alt = await A.S.sGet(KEY, []); await A.S.sSet(KEY, [...alt, { id: "m-A2" }]); await A.S.sSet(KEY, [...alt, { id: "m-A2" }, { id: "m-A3" }]); });
    netzAus = false;
    await imGeraet(B, () => hinzufuegen(B, { id: "m-B2" }));
    await imGeraet(A, () => A.S.ausstandSenden());
    expect((await serverWert()).map((e) => e.id).sort()).toEqual(["m-A", "m-A2", "m-A3", "m-B", "m-B2"]);
    expect(mess.setFamilie).toBe(0);
  });

  it("(n) v2 (D5 f) : Zahl-ids werden Einträge (Schlüssel = Text, Eintrag unverändert)", async () => {
    const K = await import("../../lib/kvEintraege.js");
    const spec = { domaene: "u1kern", teile: SPEC_CLIENT };
    const d = K.eintragAenderungenNachSpec(spec, JSON.stringify([{ id: 1, t: "a" }, { id: 2, t: "b" }]), JSON.stringify([{ id: 1, t: "a" }, { id: 2, t: "B" }, { id: 3, t: "c" }]));
    expect(d).not.toBeNull();
    expect(d.aenderungen.map((x) => [x.id, x.alt, x.neu])).toEqual([["2", { id: 2, t: "b" }, JSON.stringify({ id: 2, t: "B" })], ["3", null, JSON.stringify({ id: 3, t: "c" })]]);
    expect(K.eintragAenderungenNachSpec(spec, JSON.stringify([{ id: 1 }, { id: "1" }]), "[]"), "1 und \"1\" sind dieselbe id : nicht ausdrückbar").toBeNull();
    // Über die Tür : der Server nimmt die Zahl-id an.
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    await imGeraet(A, () => hinzufuegen(A, { id: 7, t: "sieben" }));
    expect(await serverWert()).toEqual([{ id: 7, t: "sieben" }]);
    expect(mess.setFamilie).toBe(0);
  });
  // ---------------- KERN v2b (U2-Review K2/K3/K6, D7, D9 a, D6 h) ----------------
  it("(o) K2 : eine VERALTETE Lesung nach der eigenen Tür-Schreibung setzt die Basis nicht zurück", async () => {
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    const r = await imGeraet(A, async () => {
      const alt = await A.S.sGet(KEY, []);
      getVeraltet = 60;
      const lesung = A.S.sGet(KEY, []);              // geht los, antwortet mit dem Stand von VORHER
      await schlafen(5);
      const v1 = [...alt, { id: "o-1" }];
      await A.S.sSet(KEY, v1);                         // die eigene Schreibung über die Tür
      await lesung;                                    // die alte Antwort kommt NACH der Schreibung an
      try { await A.S.sSet(KEY, [...v1, { id: "o-2" }]); return "ok"; } catch (e) { return "fehler " + e.message; }
    });
    expect(r, "keine Kollision mit sich selbst").toBe("ok");
    expect((await serverWert()).map((e) => e.id)).toEqual(["o-1", "o-2"]);
  });

  it("(p) K3 : zwei sSet desselben Schlüssels im selben Tab → in Reihe, 0 Kollision ; Tab-Tod während der RPC → aus dem Depot je Zeile nachgesendet", async () => {
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    const r = await imGeraet(A, async () => {
      const alt = await A.S.sGet(KEY, []);
      const v1 = [...alt, { id: "p-1" }], v2 = [...v1, { id: "p-2" }];
      const e = await Promise.allSettled([A.S.sSet(KEY, v1), A.S.sSet(KEY, v2)]);
      return e.map((x) => x.status + (x.reason ? " " + x.reason.message : ""));
    });
    expect(r).toEqual(["fulfilled", "fulfilled"]);
    expect((await serverWert()).map((e) => e.id)).toEqual(["p-1", "p-2"]);
    // Tab-Tod : die RPC antwortet nie, der Tab ist weg ; derselbe Browser (localStorage) öffnet neu.
    const ls = A.ctx.ls;
    rpcHaengt = true;
    await imGeraet(A, async () => { const alt = await A.S.sGet(KEY, []); void A.S.sSet(KEY, [...alt, { id: "p-3" }]); await schlafen(30); });
    rpcHaengt = false;
    const B = await als.run({ ls }, async () => {
      vi.resetModules();
      const Bf = await import("../../data/backendFlag.js"); Bf._readFromFuerBank(KARTE_EIN);
      const S = await import("../../lib/storage.js"); S.setDemo(false);
      const Z = await import("../../lib/schreibZeile.js");
      Z.zeilenDomaeneAnmelden({ domaene: "u1kern", re: /^state:u1kern$/, teile: SPEC_CLIENT });
      return { S, ctx: { ls } };
    });
    const wartet = als.run(B.ctx, () => B.S.ausstehendeSchreibungen().filter((k) => (k.key || k) === KEY).length);
    expect(wartet, "die Änderung liegt im Depot").toBe(1);
    await als.run(B.ctx, () => B.S.ausstandSenden());
    expect((await serverWert()).map((e) => e.id)).toEqual(["p-1", "p-2", "p-3"]);
    expect(mess.setFamilie, "je Zeile, nicht als ganzer Wert").toBe(0);
  });

  it("(q) D7 : eine entfernte Zeile → Parität 0 (gelöscht = SQL-NULL)", async () => {
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    await imGeraet(A, async () => {
      await hinzufuegen(A, { id: "q-1" }); await hinzufuegen(A, { id: "q-2" });
      const alt = await A.S.sGet(KEY, []);
      await A.S.sSet(KEY, alt.filter((e) => e.id !== "q-2"));
    });
    expect((await serverWert()).map((e) => e.id)).toEqual(["q-1"]);
    const z = (await q("select daten is null as weg from public.kv_zeilen where schluessel = $1 and eintrag_id = 'q-2'", [KEY]))[0];
    expect(z.weg).toBe(true);
    expect((await q("select public.kv_zeilen_paritaet('u1kern') p"))[0].p).toMatchObject({ kv_eintraege: 1, gleich: 1, abweichend: 0, fehlen_in_zeilen: 0, zeilen: 1 });
  });

  it("(r) K6 : eine Domäne mit eigener Tür ist über kv_zeilen_setzen nicht schreibbar", async () => {
    await frisch(KARTE_EIN);
    await q("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los, tuer) values ('u1eigen', '^state:u1eigen$', '[{\"teil\": \"\", \"pfad\": [], \"form\": \"liste\"}]', 'U1-Bank', 'dokument_setzen') on conflict (domaene) do nothing");
    await serverKarte({ ...KARTE_EIN, "schreib_zeile.u1eigen": "ein" });
    const r = (await q("select public.kv_zeilen_setzen('state:u1eigen', $1::jsonb) r", [JSON.stringify([{ teil: "", id: "x", alt: null, neu: JSON.stringify({ id: "x" }) }])]))[0].r;
    expect(r, "Bedingung Deploy : tuer gesetzt → aus").toMatchObject({ ok: false, grund: "aus", tuer: "dokument_setzen" });
    expect((await q("select count(*)::int n from public.app_state where key = 'state:u1eigen'"))[0].n, "nichts geschrieben").toBe(0);
  });

  it("(s) D9 a : id-Feld je Teil — eigenes Feld (nummer) und zusammengesetzt (woche|ma)", async () => {
    await frisch({ ...KARTE_EIN, "schreib_zeile.u1nr": "ein", "schreib_zeile.u1zus": "ein" });
    for (const k of ["state:u1nummer", "state:u1zus"]) {
      await q("delete from public.app_state where key = $1", [k]);
      await q("delete from public.kv_zeilen where schluessel = $1", [k]);
    }
    await q("insert into public.app_state (key, value, version) values ('state:u1nummer', $1, 1), ('state:u1zus', $2, 1)",
      [JSON.stringify([{ nummer: 1, t: "a" }]), JSON.stringify([{ woche: "2026-W44", ma: "m1", h: 8 }])]);
    const karte = { ...KARTE_EIN, "schreib_zeile.u1nr": "ein", "schreib_zeile.u1zus": "ein" };
    const [A, B] = [await geraet(0, karte), await geraet(1, karte)];
    await Promise.all([
      imGeraet(A, async () => { const a = await A.S.sGet("state:u1nummer", []); await A.S.sSet("state:u1nummer", [...a, { nummer: 2, t: "A" }]); }),
      imGeraet(B, async () => { const b = await B.S.sGet("state:u1nummer", []); await B.S.sSet("state:u1nummer", [...b, { nummer: 3, t: "B" }]); }),
      imGeraet(A, async () => { const a = await A.S.sGet("state:u1zus", []); await A.S.sSet("state:u1zus", [...a, { woche: "2026-W44", ma: "m2", h: 6 }]); }),
    ]);
    await Promise.all([
      imGeraet(B, async () => { const b = await B.S.sGet("state:u1zus", []); await B.S.sSet("state:u1zus", b.map((e) => (e.ma === "m1" ? { ...e, h: 9 } : e))); }),
    ]);
    expect((await serverWert("state:u1nummer")).map((e) => e.nummer).sort()).toEqual([1, 2, 3]);
    const zus = await serverWert("state:u1zus");
    expect(zus.find((e) => e.ma === "m1").h).toBe(9);
    expect(zus.find((e) => e.ma === "m2").h).toBe(6);
    expect(mess.setAndere["state:u1nummer"] || 0).toBe(0);
    expect((await q("select eintrag_id from public.kv_zeilen where schluessel = 'state:u1zus' order by 1")).map((z) => z.eintrag_id)).toEqual(["2026-W44|m1", "2026-W44|m2"]);
    const v = (await q("select public.kv_zeilen_rueckfuellen('u1nr', false) v"))[0].v;
    expect(v, "v2g (B) : die ganzen Werte unter EIN haben die Zeilen schon nachgezogen").toMatchObject({ gelesen: 3, neu: 0, bereits: 3 });
  });

  it("(t) D6 h : zeitbefunde (Form objekt) — angekündigtes Entfernen geht durch die Tür, nicht angekündigtes bleibt verweigert", async () => {
    const karte = { "schreib_zeile.u1zb": "ein" };
    await frisch(karte);
    const ZB = "state:zeitbefunde";
    await q("delete from public.app_state where key = $1", [ZB]);
    await q("delete from public.kv_zeilen where schluessel = $1", [ZB]);
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [ZB, JSON.stringify({ "b-1": { s: 1 }, "b-2": { s: 2 } })]);
    const A = await geraet(0, karte);
    const r = await imGeraet(A, async () => {
      const alt = await A.S.sGet(ZB, {});
      const rest = { ...alt }; delete rest["b-2"];
      try { await A.S.sSet(ZB, rest, { entfernen: ["b-2"] }); return "ok"; } catch (e) { return "fehler " + e.message; }
    });
    expect(r).toBe("ok");
    expect(Object.keys(await serverWert(ZB))).toEqual(["b-1"]);
    expect(mess.setAndere[ZB] || 0).toBe(0);
    const r2 = await imGeraet(A, async () => { try { await A.S.sSet(ZB, {}); return "ok"; } catch (e) { return String(e.message); } });
    expect(r2).toMatch(/schrumpfen_verboten|Kollision \(veraltet\)/);
    expect(Object.keys(await serverWert(ZB)), "nichts entfernt").toEqual(["b-1"]);
  });

  // ---------------- KERN v2c (Deploy-Review KERN v2 ②③④, U3-Review wartBasis) ----------------
  it("(w) ③ wartBasis : Kollision beim Nachsenden verwirft die Basis — kein endloses Kollidieren, auch nicht nach Neuladen ; die fremde Änderung bleibt", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "w-1", t: "alt" }, { id: "w-2", t: "bleibt" }])]);
    const [A, B] = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    netzAus = true;
    await imGeraet(A, async () => { const alt = await A.S.sGet(KEY, []); await A.S.sSet(KEY, alt.map((e) => (e.id === "w-1" ? { ...e, t: "A offline" } : e))); });
    netzAus = false;
    await imGeraet(B, async () => { const alt = await B.S.sGet(KEY, []); await B.S.sSet(KEY, alt.map((e) => (e.id === "w-1" ? { ...e, t: "B online" } : e))); });
    const konflikte = () => antworten.filter((x) => x && x.grund === "konflikt").length;
    await imGeraet(A, () => A.S.ausstandSenden());
    const k1 = konflikte(), rpc1 = mess.rpc;
    expect(k1, "das Nachsenden erkennt die Kollision").toBe(1);
    await imGeraet(A, () => A.S.ausstandSenden());
    await imGeraet(A, () => A.S.ausstandSenden());
    const A2 = await geraet(0, KARTE_EIN, A.ctx.ls);   // dasselbe Gerät, neu geladen
    await imGeraet(A2, () => A2.S.ausstandSenden());
    console.log("[U1-KERN] (w) " + JSON.stringify({ k1, rpc1, rpc: mess.rpc, konflikte: konflikte(), wert: await serverWert(), schlange: imGeraet(A2, () => A2.S.ausstehendeSchreibungen().filter((x) => (x.key || x) === KEY)) }));
    expect(konflikte(), "keine weitere Kollision gegen die alte Basis").toBe(1);
    expect(mess.rpc, "die Tür wird für diese Attente nicht mehr gerufen").toBe(rpc1);
    expect((await serverWert())[0].t, "die fremde Änderung ist nicht still überschrieben").toBe("B online");
  });

  it("(x) ② offline angekündigte Entfernung (Listen-Wache) geht beim Nachsenden mit p_entfernen", async () => {
    const karte = { "schreib_zeile.u1wache": "ein" };
    await frisch(karte);
    await q("set session_replication_role = replica");   // Bank-Zurücksetzen an der Listen-Wache vorbei (nur die Vorbereitung)
    await q("delete from public.app_state where key = $1", [WKEY]);
    await q("set session_replication_role = origin");
    await q("delete from public.kv_zeilen where schluessel = $1", [WKEY]);
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [WKEY, JSON.stringify([{ id: "a1", t: "A" }, { id: "b1", t: "B" }])]);
    const A = await geraet(0, karte);
    await imGeraet(A, async () => {
      const alt = await A.S.sGet(WKEY, []);
      netzAus = true;
      await A.S.sSet(WKEY, alt.filter((e) => e.id !== "b1"), { entfernen: ["b1"], grund: "U1-Bank" });
      netzAus = false;
      await A.S.ausstandSenden();
    });
    const schlange = imGeraet(A, () => A.S.ausstehendeSchreibungen().filter((x) => (x.key || x) === WKEY).length);
    console.log("[U1-KERN] (x) " + JSON.stringify({ wert: await serverWert(WKEY), schlange, letzte: antworten[antworten.length - 1] }));
    expect((await serverWert(WKEY)).map((e) => e.id)).toEqual(["a1"]);
    expect(schlange, "die Schlange ist leer (kein endloses schrumpfen_verboten)").toBe(0);
    expect(mess.setAndere[WKEY] || 0, "über die Tür").toBe(0);
  });

  it("(y) ④ K2 : eine veraltete Antwort nach der Tür-Schreibung nimmt ihre Version nicht — der folgende Blob läuft nie auf der alten Version", async () => {
    await frisch(KARTE_EIN);
    const A = await geraet(0, KARTE_EIN);
    const r = await imGeraet(A, async () => {
      const alt = await A.S.sGet(KEY, []);
      getVeraltet = 60;
      const lesung = A.S.sGet(KEY, []);
      await schlafen(5);
      await A.S.sSet(KEY, [...alt, { id: "y-1" }]);   // Tür
      await lesung;                                    // die alte Antwort (Version von VORHER) kommt danach
      A.B._readFromFuerBank(KARTE_AUS);                // Schalter AUS : der nächste Wert geht als Blob
      try { await A.S.sSet(KEY, [{ id: "y-1" }, { id: "y-2" }]); return "ok"; } catch (e) { return "kollision " + !!e.kollision; }
    });
    console.log("[U1-KERN] (y) " + JSON.stringify({ r, mess, wert: await serverWert() }));
    expect(mess.kollisionFamilie, "kein Blob auf der veralteten Version zum Server").toBe(0);
    expect((await serverWert()).map((e) => e.id)).toEqual(["y-1"]);
  });

  it("(z) ⑤ D7-Review : Gesamtwert aus einem ÄLTEREN React-Stand (v1), dazwischen fremde Zeile x (v2) und eine neuere Lesung → x bleibt", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "z-x", t: "alt" }, { id: "z-w", t: "w" }])]);
    const [A, B] = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    const reactStand = await imGeraet(A, () => A.S.sGet(KEY, []));          // v1 in den React-State
    await imGeraet(B, async () => { const alt = await B.S.sGet(KEY, []); await B.S.sSet(KEY, alt.map((e) => (e.id === "z-x" ? { ...e, t: "B" } : e))); });   // v2
    await imGeraet(A, () => A.S.sGet(KEY, []));                              // eine neuere Lesung (anderer Bildschirm) : der « zuletzt gelesene » Stand ist v2
    const r = await imGeraet(A, async () => { try { await A.S.sSet(KEY, [...reactStand, { id: "z-y", t: "neu" }]); return "ok"; } catch (e) { return "kollision " + !!e.kollision + " " + e.message; } });   // wie setLohn([...lohn, neu])
    const wert = await serverWert();
    console.log("[U1-KERN] (z) " + JSON.stringify({ r, wert, mess }));
    const x = wert.find((e) => e.id === "z-x");
    expect(x && x.t, "die fremde Zeile x bleibt (nie still zurückgesetzt)").toBe("B");
    if (r === "ok") expect(wert.map((e) => e.id).sort()).toEqual(["z-w", "z-x", "z-y"]);
    else expect(r).toMatch(/^kollision true/);
    expect(mess.setFamilie, "über die Tür").toBe(0);
    // Deploy c1b : ein tiefer Klon (Objekt-Zeilen ohne gelesenen Knoten) geht NIE als Zeilen-Diff — der ganze Wert mit CAS
    const rpcVor = mess.rpc;
    const geklont = JSON.parse(JSON.stringify(await imGeraet(A, () => A.S.sGet(KEY, []))));
    await imGeraet(A, async () => { try { await A.S.sSet(KEY, [...geklont, { id: "z-k" }]); } catch { /* der heutige Weg darf kollidieren */ } });
    expect(mess.rpc, "ohne erkennbare Basis : nicht die Tür").toBe(rpcVor);
  });

  it("(b5) Deploy B5 + U2 : schreibt ein Auslöser EIGENE Zeilen um (Tür meldet `basis` nach Vertrag), ist das die nächste Basis — auch für die wartende Geste dahinter", async () => {
    await frisch(KARTE_EIN);
    const BK = "state:u1b5";
    await q("delete from public.app_state where key = $1", [BK]);
    await q("insert into public.app_state (key, value, version) values ($1, '[]', 1)", [BK]);
    const A = await geraet(0, KARTE_EIN);
    const basen = [];
    await imGeraet(A, async () => {
      A.S.zeilenTuerSetzen({ domaene: "u1b5", passt: (k) => k === BK, an: () => true, nachsenden: () => A.S.ZEILE_BLOB,
        schreiben: async (k, wert, basis) => {
          basen.push(JSON.stringify(basis));
          const gespeichert = JSON.stringify(wert.map((e) => ({ ...e, geprueft: true })));   // der « Auslöser » schreibt um
          await q("update public.app_state set value = $2, version = version + 1 where key = $1", [k, gespeichert]);
          return { ok: true, basis: gespeichert };
        } });
      const v0 = await A.S.sGet(BK, []);
      const v1 = [...v0, { id: "b5-1" }];
      const p1 = A.S.sSet(BK, v1);
      const p2 = A.S.sSet(BK, [...v1, { id: "b5-2" }]);   // wartet hinter p1 (K3)
      await Promise.all([p1, p2]);
    });
    console.log("[U1-KERN] (b5) " + JSON.stringify({ basen, wert: await serverWert(BK) }));
    expect(basen[0]).toBe("[]");
    expect(basen[1], "die wartende Geste rechnet gegen die Basis der Tür (eigene Zeile mit ihrem gespeicherten Text)").toBe(JSON.stringify([{ id: "b5-1", geprueft: true }]));
    expect(await serverWert(BK), "die Umschreibung des Auslösers bleibt").toEqual([{ id: "b5-1", geprueft: true }, { id: "b5-2", geprueft: true }]);
  });

  it("(id) v2d ③ Idempotenz + ⑤ JSON-null : dieselbe Änderung zweimal (Antwort verloren) → ok ; gelöschte Zeile über version wieder anlegbar ; Auslöser-Umschreibung → basis", async () => {
    await frisch(KARTE_EIN);
    const alsNutzer = (sql, p) => db.transaction(async (tx) => { await tx.query("set local role authenticated"); return (await tx.query(sql, p)).rows; });
    const setzen = (aend) => alsNutzer("select public.kv_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify(aend)]).then((r) => r[0].r);
    const neu = JSON.stringify({ id: "i-1", t: "eins" });
    const r1 = await setzen([{ teil: "", id: "i-1", alt: null, neu, geste: "g-i1" }]);
    const r2 = await setzen([{ teil: "", id: "i-1", alt: null, neu, geste: "g-i1" }]);   // die Antwort von r1 ging verloren : DIESELBE Geste noch einmal
    expect(r1).toMatchObject({ ok: true });
    expect(r2, "dieselbe Geste, schon so da → ok, keine falsche Kollision").toMatchObject({ ok: true });
    const r2b = await setzen([{ teil: "", id: "i-1", alt: null, neu, geste: "g-ANDERE" }]);   // v2g (C) : eine ANDERE Geste mit gleichem Ergebnis
    expect(r2b, "andere Geste → CAS → Kollision (nie still « schon erledigt »)").toMatchObject({ ok: false, grund: "konflikt" });
    expect((await setzen([{ teil: "", id: "i-1", alt: null, neu }])), "ohne Kennung : immer CAS").toMatchObject({ ok: false, grund: "konflikt" });
    expect((await serverWert()).filter((e) => e.id === "i-1").length, "kein Doppel").toBe(1);
    // ⑤ : entfernen, dann über die Version der (gelöschten) Zeile neu anlegen
    const v = (await q("select version from public.kv_zeilen where schluessel = $1 and eintrag_id = 'i-1'", [KEY]))[0].version;
    const r3 = await setzen([{ teil: "", id: "i-1", version: v, neu: null }]);
    expect(r3).toMatchObject({ ok: true });
    const v2 = (await q("select version, daten from public.kv_zeilen where schluessel = $1 and eintrag_id = 'i-1'", [KEY]))[0];
    expect(v2.daten, "gelöscht = SQL-NULL").toBeNull();
    const r4 = await setzen([{ teil: "", id: "i-1", version: v2.version, neu: JSON.stringify({ id: "i-1", t: "wieder" }) }]);
    console.log("[U1-KERN] (id) " + JSON.stringify({ r1, r2, r3, r4 }));
    expect(r4, "gelöschte Zeile über version wieder anlegbar").toMatchObject({ ok: true });
    // B5 (Server) : ein Auslöser schreibt den Wert um → die Tür meldet den gespeicherten Text
    await q(`create or replace function public.u1_bank_umschreiben() returns trigger language plpgsql as $f$
      begin if new.key = '${KEY}' then new.value := (select coalesce(jsonb_agg(e || '{"geprueft": true}'::jsonb), '[]'::jsonb)::text from jsonb_array_elements(new.value::jsonb) e); end if; return new; end $f$`);
    await q("create trigger u1_bank_umschreiben before update on public.app_state for each row execute function public.u1_bank_umschreiben()");
    try {
      const r5 = await setzen([{ teil: "", id: "i-2", alt: null, neu: JSON.stringify({ id: "i-2" }) }]);
      expect(r5.ok).toBe(true);
      expect(typeof r5.basis, "basis = gespeicherter Text").toBe("string");
      expect(JSON.parse(r5.basis).every((e) => e.geprueft === true)).toBe(true);
      const r6 = await setzen([{ teil: "", id: "i-3", alt: null, neu: JSON.stringify({ id: "i-3", geprueft: true }) }]);
      expect(r6.ok).toBe(true);
    } finally {
      await q("drop trigger if exists u1_bank_umschreiben on public.app_state");
      await q("drop function if exists public.u1_bank_umschreiben()");
    }
  });

  it("(k2) Deploy K2 : Lesung in DERSELBEN Millisekunde vor bzw. nach der eigenen Buchung — vor = nie Basis, nach = Basis (Sequenz statt ms)", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "k2-x", t: "alt" }])]);
    const [A, B] = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    const jetzt = Date.now();
    const uhr = vi.spyOn(Date, "now").mockReturnValue(jetzt);   // alles in derselben Millisekunde
    let r;
    try {
      r = await imGeraet(A, async () => {
        const alt = await A.S.sGet(KEY, []);
        getVeraltet = 40;
        const vorLesung = A.S.sGet(KEY, []);                       // startet VOR der Buchung, antwortet mit dem Stand davor
        await schlafen(5);
        await A.S.sSet(KEY, [...alt, { id: "k2-1" }]);             // die eigene Buchung (Tür)
        const vor = await vorLesung;
        await imGeraet(B, async () => { const b = await B.S.sGet(KEY, []); await B.S.sSet(KEY, b.map((e) => (e.id === "k2-x" ? { ...e, t: "B" } : e))); });   // fremd, danach
        const nach = await A.S.sGet(KEY, []);                       // startet NACH der Buchung (gleiche ms)
        const aus = [];
        try { await A.S.sSet(KEY, nach.map((e) => (e.id === "k2-x" ? { ...e, t: "A sah B" } : e))); aus.push("ok"); } catch (e) { aus.push("fehler " + e.message); }
        aus.push(vor.some((e) => e.id === "k2-1") ? "vor-Lesung kennt k2-1 ?!" : "vor-Lesung zeigt den Stand davor");
        return aus;
      });
    } finally { uhr.mockRestore(); }
    const wert = await serverWert();
    console.log("[U1-KERN] (k2) " + JSON.stringify({ r, wert: wert.map((e) => e.id) }));
    expect(r[0], "Lesung nach der Buchung (gleiche ms) ist Basis : keine falsche Kollision").toBe("ok");
    expect(r[1], "die Lesung VOR der Buchung zeigt den Stand davor (Probe greift)").toBe("vor-Lesung zeigt den Stand davor");
    expect(wert.map((e) => e.id).sort(), "nichts verloren").toEqual(["k2-1", "k2-x"]);
    expect(wert.find((e) => e.id === "k2-x").t).toBe("A sah B");
  });

  it("(ws) v2e Write-Skew : Regel über zwei Einträge (x.an + y.an ≤ 1), zwei Geräte wollen sie verletzen → mit pruefen gewinnt genau eines ; auch offline nachgesendet", async () => {
    await frisch(KARTE_EIN);
    const start = [{ id: "ws-x", an: 0 }, { id: "ws-y", an: 0 }];
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(start)]);
    const [A, B] = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    const [la, lb] = [await imGeraet(A, () => A.S.sGet(KEY, [])), await imGeraet(B, () => B.S.sGet(KEY, []))];
    const setze = (g, l, id, anderer) => imGeraet(g, async () => {
      try { await g.S.sSet(KEY, l.map((e) => (e.id === id ? { ...e, an: 1 } : e)), { pruefen: [{ id: anderer }] }); return "ok"; }
      catch (e) { return e && e.kollision ? "kollision" + (e.zeilenKonflikt && e.zeilenKonflikt.pruefen ? " (pruefen " + e.zeilenKonflikt.id + ")" : "") : "fehler " + e.message; }
    });
    const r = await Promise.all([setze(A, la, "ws-x", "ws-y"), setze(B, lb, "ws-y", "ws-x")]);
    const wert = await serverWert();
    console.log("[U1-KERN] (ws) " + JSON.stringify({ r, wert, rpc: mess.rpc, setFamilie: mess.setFamilie }));
    expect(r.filter((x) => x === "ok").length, "genau eine Geste gewinnt").toBe(1);
    expect(r.find((x) => x !== "ok")).toMatch(/^kollision \(pruefen ws-[xy]\)/);
    expect(wert.reduce((n, e) => n + e.an, 0), "die Regel hält").toBe(1);
    expect(mess.setFamilie, "über die Tür").toBe(0);
    // offline : die Prüfzeile wartet MIT der Valeur und geht beim Nachsenden mit
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(start)]);
    await q("delete from public.kv_zeilen where schluessel = $1", [KEY]);
    const [la2, lb2] = [await imGeraet(A, () => A.S.sGet(KEY, [])), await imGeraet(B, () => B.S.sGet(KEY, []))];
    netzAus = true;
    const ra = await setze(A, la2, "ws-x", "ws-y");
    netzAus = false;
    expect(ra, "offline angenommen (Schlange)").toBe("ok");
    expect(await setze(B, lb2, "ws-y", "ws-x")).toBe("ok");
    await imGeraet(A, () => A.S.ausstandSenden());
    const w2 = await serverWert();
    console.log("[U1-KERN] (ws) offline " + JSON.stringify({ w2, schlange: imGeraet(A, () => A.S.ausstehendeSchreibungen().filter((x) => (x.key || x) === KEY)) }));
    expect(w2.reduce((n, e) => n + e.an, 0), "die Regel hält auch beim Nachsenden").toBe(1);
  });

  it("(lo) v2e LOW : fehlender Listen-Teil = leere Liste ; Zahl-ids außerhalb der sicheren Ganzzahlen → nicht ausdrückbar (heutiger Weg)", async () => {
    const K = await import("../../lib/kvEintraege.js");
    const spec = { domaene: "u1lo", teile: [{ teil: "a", pfad: "a", form: "liste" }, { teil: "b", pfad: "b", form: "objekt" }] };
    const d = K.eintragAenderungenNachSpec(spec, JSON.stringify({ b: {} }), JSON.stringify({ a: [{ id: "n1" }], b: {} }));
    expect(d && d.aenderungen.map((x) => [x.teil, x.id, x.alt])).toEqual([["a", "n1", null]]);
    expect(d.text, "der Server baut eine LISTE").toBe(JSON.stringify({ b: {}, a: [{ id: "n1" }] }));
    const flach = { domaene: "u1kern", teile: SPEC_CLIENT };
    expect(K.eintragAenderungenNachSpec(flach, "[]", JSON.stringify([{ id: 1e21 }]))).toBeNull();
    expect(K.eintragAenderungenNachSpec(flach, "[]", JSON.stringify([{ id: 1.5 }]))).toBeNull();
    expect(K.eintragAenderungenNachSpec(flach, "[]", JSON.stringify([{ id: 42 }]))).not.toBeNull();
  });

  it("(p3) R13 B1 : ein umschreibender Auslöser (Projektion fremder Zeilen) — die zweite Geste aus demselben React-Stand setzt y nicht zurück und löscht z nicht ; auch wartend dahinter", async () => {
    await q("create table if not exists public.u1_p3_einmal (n int)");
    await q(`create or replace function public.u1_p3_projektion() returns trigger language plpgsql as $f$
      begin
        if new.key = '${KEY}' and (select coalesce(sum(n), 0) from public.u1_p3_einmal) > 0 then
          update public.u1_p3_einmal set n = n - 1;
          new.value := (select jsonb_agg(case when e ->> 'id' = 'p3-y' then e || '{"t": "Y1"}'::jsonb else e end) || '[{"id": "p3-z", "t": "fremd"}]'::jsonb
                          from jsonb_array_elements(new.value::jsonb) e)::text;   -- wie eine Feldprojektion : fremde Zeilen im GESPEICHERTEN Text
        end if;
        return new;
      end $f$`);
    await q("drop trigger if exists u1_p3_projektion on public.app_state");
    await q("create trigger u1_p3_projektion before update on public.app_state for each row execute function public.u1_p3_projektion()");
    const lauf = async (wartend) => {
      await frisch(KARTE_EIN);
      await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "p3-x", t: "x" }, { id: "p3-y", t: "Y0" }])]);
      await q("delete from public.u1_p3_einmal"); await q("insert into public.u1_p3_einmal values (1)");
      const A = await geraet(0, KARTE_EIN);
      const r = await imGeraet(A, async () => {
        const react = await A.S.sGet(KEY, []);
        const v1 = [...react, { id: "p3-a" }];
        try {
          if (wartend) { const p1 = A.S.sSet(KEY, v1); const p2 = A.S.sSet(KEY, [...v1, { id: "p3-b" }]); await Promise.all([p1, p2]); }
          else { await A.S.sSet(KEY, v1); await A.S.sSet(KEY, [...v1, { id: "p3-b" }]); }   // zweite Geste aus DEMSELBEN React-Stand
          return "ok";
        } catch (e) { return "kollision " + !!(e && e.kollision) + " " + (e && e.message); }
      });
      const wert = await serverWert();
      console.log("[U1-KERN] (p3" + (wartend ? "q" : "") + ") " + JSON.stringify({ r, wert }));
      return { r, wert };
    };
    try {
      for (const wartend of [false, true]) {
        const { r, wert } = await lauf(wartend);
        const y = wert.find((e) => e.id === "p3-y"), z = wert.find((e) => e.id === "p3-z");
        expect(y && y.t, (wartend ? "wartend : " : "") + "y bleibt Y1 (nie still auf Y0)").toBe("Y1");
        expect(!!z, (wartend ? "wartend : " : "") + "z bleibt (nie still gelöscht)").toBe(true);
        if (r === "ok") expect(wert.map((e) => e.id)).toEqual(expect.arrayContaining(["p3-a", "p3-b"]));
        else expect(r).toMatch(/^kollision true/);
      }
    } finally {
      await q("drop trigger if exists u1_p3_projektion on public.app_state");
      await q("drop function if exists public.u1_p3_projektion()");
      await q("drop table if exists public.u1_p3_einmal");
    }
  });

  it("(w2) R13 (nicht blockierend) : ohne zeileBasisVerwerfen rot — nach « erneut senden » läuft die Attente nicht wieder über die Tür gegen die alte Basis", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "w2-1", t: "alt" }, { id: "w2-2", t: "bleibt" }])]);
    const [A, B] = [await geraet(0, KARTE_EIN), await geraet(1, KARTE_EIN)];
    netzAus = true;
    await imGeraet(A, async () => { const alt = await A.S.sGet(KEY, []); await A.S.sSet(KEY, alt.map((e) => (e.id === "w2-1" ? { ...e, t: "A" } : e))); });
    netzAus = false;
    await imGeraet(B, async () => { const alt = await B.S.sGet(KEY, []); await B.S.sSet(KEY, alt.map((e) => (e.id === "w2-1" ? { ...e, t: "B" } : e))); });
    const konflikte = () => antworten.filter((x) => x && x.grund === "konflikt").length;
    await imGeraet(A, () => A.S.ausstandSenden());
    expect(konflikte(), "das Nachsenden kollidiert einmal").toBe(1);
    const rpc1 = mess.rpc;
    expect(imGeraet(A, () => A.S.ausstandBestaetigen(KEY)), "zurückgehalten, die Person bestätigt").toBe(true);
    await imGeraet(A, () => A.S.ausstandSenden());
    console.log("[U1-KERN] (w2) " + JSON.stringify({ konflikte: konflikte(), rpc: mess.rpc, rpc1, wert: await serverWert() }));
    expect(konflikte(), "keine zweite Kollision gegen die verworfene Basis").toBe(1);
    expect(mess.rpc, "die Tür wird für diese Attente nicht mehr gerufen (der heutige Weg der Bestätigung)").toBe(rpc1);
  });

  it("(gs) v2f Vertrag der Tür-Basis : ein Auslöser stempelt die EIGENE Zeile → nächste Änderung ohne falsche Kollision, der alte Cache geht nicht noch einmal ; fremde Zeilen der Projektion nie in der Basis", async () => {
    await q("create table if not exists public.u1_gs_zaehler (n int)");
    await q("delete from public.u1_gs_zaehler"); await q("insert into public.u1_gs_zaehler values (0)");
    await q(`create or replace function public.u1_gs_wache() returns trigger language plpgsql as $f$
      begin
        if new.key = '${KEY}' then
          if exists (select 1 from jsonb_array_elements(new.value::jsonb) e where e ->> 'id' = 'gs-3' and not (e ? 'stempel')) then update public.u1_gs_zaehler set n = n + 1; end if;
          new.value := (select coalesce(jsonb_agg(case when e ->> 'id' = 'gs-3' then e || '{"stempel": "wache"}'::jsonb else e end), '[]'::jsonb)::text from jsonb_array_elements(new.value::jsonb) e);
        end if;
        return new;
      end $f$`);
    await q("drop trigger if exists u1_gs_wache on public.app_state");
    await q("create trigger u1_gs_wache before update on public.app_state for each row execute function public.u1_gs_wache()");
    const umschreibungen = async () => Number((await q("select n from public.u1_gs_zaehler"))[0].n);
    try {
      await frisch(KARTE_EIN);
      await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "gs-1", z: "neu" }, { id: "gs-3", z: "neu" }])]);
      await q("update public.u1_gs_zaehler set n = 0");
      const A = await geraet(0, KARTE_EIN);
      const setze = (l, d) => l.map((e) => (e.id === d.id ? d : e));
      const r = await imGeraet(A, async () => {
        const l0 = await A.S.sGet(KEY, []);
        const l1 = setze(l0, { id: "gs-3", z: "unterschrieben" });
        const aus = [];
        const g = async (l) => { try { await A.S.sSet(KEY, l); aus.push("ok"); } catch (e) { aus.push("fehler " + e.message); } };
        await g(l1);                                                   // die Wache stempelt gs-3
        const u1 = await umschreibungen();
        const l2 = setze(l1, { id: "gs-1", z: "gesendet" });
        await g(l2);                                                   // alter Cache (gs-3 ohne Stempel), ändert NUR gs-1
        const u2 = await umschreibungen();
        await g(setze(l2, { id: "gs-3", z: "archiviert" }));           // gs-3 wirklich geändert (wie die App : flache Kopie des Caches)
        return { aus, u1, u2 };
      });
      const wert = await serverWert();
      console.log("[U1-KERN] (gs) " + JSON.stringify({ r, wert }));
      expect(r.aus, "keine falsche Kollision").toEqual(["ok", "ok", "ok"]);
      expect(r.u1).toBe(1);
      expect(r.u2, "gs-3 ging mit dem alten Cache NICHT noch einmal an den Server").toBe(1);
      expect(wert.find((e) => e.id === "gs-1").z).toBe("gesendet");
      expect(wert.find((e) => e.id === "gs-3")).toMatchObject({ z: "archiviert", stempel: "wache" });
    } finally {
      await q("drop trigger if exists u1_gs_wache on public.app_state");
      await q("drop function if exists public.u1_gs_wache()");
      await q("drop table if exists public.u1_gs_zaehler");
    }
  });

  // ---------------- KERN v2g (Koordinator 13:38Z : A Herkunft einfacher Werte, B Blob zieht Zeilen nach, C Idempotenz je Geste) ----------------
  const CK = "state:u1conf";
  const KARTE_CONF = { "schreib_zeile.u1conf": "ein" };
  const confStart = async (wert) => {
    await frisch(KARTE_CONF);
    await q("delete from public.app_state where key = $1", [CK]);
    await q("delete from public.kv_zeilen where schluessel = $1", [CK]);
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [CK, JSON.stringify(wert)]);
  };
  const bSchreibtGanz = async (key, f) => {   // Gerät B : der ganze Wert mit dem CAS von heute, zwischen Lesen und Schreiben von A
    const z = (await q("select value, version from public.app_state where key = $1", [key]))[0];
    await q("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3", [key, JSON.stringify(f(JSON.parse(z.value))), z.version]);
  };

  it("(pr) v2g (A) einfache Werte (D6 conf/wa) : flache Kopie { ...alt, a } — die Tür läuft, B's Eintrag bleibt, 0 Kollision ; derselbe Eintrag → Kollision", async () => {
    await confStart({ a: "1", b: "1", c: "1" });
    const A = await geraet(0, KARTE_CONF);
    const rpcVor = mess.rpc || 0;
    const r = await imGeraet(A, async () => {
      const alt = await A.S.sGet(CK, {});
      await bSchreibtGanz(CK, (w) => ({ ...w, b: "B" }));
      try { await A.S.sSet(CK, { ...alt, a: "A" }); return "ok"; } catch (e) { return "fehler " + e.message; }
    });
    const w = await serverWert(CK);
    console.log("[U1-KERN] (pr) " + JSON.stringify({ r, w, rpc: (mess.rpc || 0) - rpcVor, set: mess.setAndere[CK] || 0 }));
    expect(r).toBe("ok");
    expect(w).toEqual({ a: "A", b: "B", c: "1" });
    expect((mess.rpc || 0) - rpcVor, "über die Tür").toBe(1);
    expect(mess.setAndere[CK] || 0, "kein ganzer Wert").toBe(0);
    // derselbe Eintrag : B ändert c, A (ohne Neulesen) auch c → Kollision nur dieser Zeile, B's Fassung steht
    const r2 = await imGeraet(A, async () => {
      const alt = await A.S.sGet(CK, {});
      await bSchreibtGanz(CK, (x) => ({ ...x, c: "B" }));
      try { await A.S.sSet(CK, { ...alt, c: "A" }); return "ok"; } catch (e) { return e && e.kollision ? "kollision" : "fehler " + e.message; }
    });
    expect(r2).toBe("kollision");
    expect((await serverWert(CK)).c).toBe("B");
  });

  it("(pm) v2g (A) mehrdeutig : React-Stand v1, B ändert b (v2), A liest im Hintergrund neu, A setzt { ...v1, a } → benannte Kollision, b bleibt", async () => {
    await confStart({ a: "1", b: "1" });
    const A = await geraet(0, KARTE_CONF);
    const r = await imGeraet(A, async () => {
      const react = await A.S.sGet(CK, {});
      await bSchreibtGanz(CK, (w) => ({ ...w, b: "B" }));
      await A.S.sGet(CK, {});                                     // Hintergrund-Lesung : der letzte Stand ist v2
      try { await A.S.sSet(CK, { ...react, a: "A" }); return "ok"; } catch (e) { return e && e.kollision ? "kollision " + (e.mehrdeutig || "") : "fehler " + e.message; }
    });
    const w = await serverWert(CK);
    console.log("[U1-KERN] (pm) " + JSON.stringify({ r, w }));
    expect(w.b, "b von B nie still zurückgesetzt").toBe("B");
    expect(r).toMatch(/^kollision/);
  });

  it("(e) v2g : ein ganz neuer leerer Wert geht absichtlich als ganzer Schlüssel (CAS) ; ein ganz neu gebauter (Datei) ebenso", async () => {
    await confStart({ a: "1", b: "1" });
    const A = await geraet(0, KARTE_CONF);
    const rpcVor = mess.rpc || 0;
    await imGeraet(A, async () => { await A.S.sGet(CK, {}); await A.S.sSet(CK, {}); });
    expect(mess.rpc || 0, "leer : nicht die Tür").toBe(rpcVor);
    expect(mess.setAndere[CK] || 0, "der ganze Wert").toBe(1);
    expect(await serverWert(CK)).toEqual({});
    await q("update public.app_state set value = $2, version = version + 1 where key = $1", [CK, JSON.stringify({ a: "1", b: "1" })]);
    const A2 = await geraet(0, KARTE_CONF);   // ein frisches Gerät (der Stand eben kam von « außen »)
    await imGeraet(A2, async () => { await A2.S.sGet(CK, {}); await A2.S.sSet(CK, JSON.parse('{"x":"aus Datei","y":"aus Datei"}')); });
    expect(mess.rpc || 0, "nichts gemeinsam mit dem Gelesenen (Datei) : nicht die Tür").toBe(rpcVor);
    expect(await serverWert(CK)).toEqual({ x: "aus Datei", y: "aus Datei" });
  });

  it("(bl) v2g (B) : fällt eine Schreibung unter EIN auf den ganzen Wert zurück, zieht der Server die Zeilen nach — Parität 0 ; AUS nicht", async () => {
    await confStart({ a: "1", b: "1" });
    const A = await geraet(0, KARTE_CONF);
    await imGeraet(A, async () => { const alt = await A.S.sGet(CK, {}); await A.S.sSet(CK, { ...alt, a: "zwei" }); });   // Tür : Zeilen gebucht
    await imGeraet(A, async () => { await A.S.sGet(CK, {}); await A.S.sSet(CK, JSON.parse('{"x":"neu"}')); });       // ganzer Wert (kein gemeinsamer Eintrag)
    const p = (await q("select public.kv_zeilen_paritaet('u1conf') p"))[0].p;
    const zeilen = await q("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 order by eintrag_id", [CK]);
    console.log("[U1-KERN] (bl) " + JSON.stringify({ p, zeilen }));
    expect(p).toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0, zeilen: 1 });
    expect(zeilen.find((z) => z.eintrag_id === "a").daten, "verschwundener Eintrag = SQL-NULL").toBeNull();
    // AUS : der Auslöser tut nichts
    await serverKarte({});
    await q("update public.app_state set value = $2, version = version + 1 where key = $1", [CK, JSON.stringify({ x: "aus", z: "aus" })]);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1 and eintrag_id = 'z'", [CK]))[0].n, "AUS : keine Zeile").toBe(0);
  });

  it("(zc) v2g (C) Deploy D5 : zwei VERSCHIEDENE Gesten setzen denselben Bestand 5→4 → die zweite kollidiert (nie still « schon erledigt »)", async () => {
    await confStart({ psa1: { bestand: 5 }, psa2: { bestand: 9 } });   // psa2 bleibt (Objekt-Herkunft) : die Geste läuft durch die Tür
    const [A, B] = [await geraet(0, KARTE_CONF), await geraet(1, KARTE_CONF)];
    const [la, lb] = [await imGeraet(A, () => A.S.sGet(CK, {})), await imGeraet(B, () => B.S.sGet(CK, {}))];
    const ab = (g, l) => imGeraet(g, async () => { try { await g.S.sSet(CK, { ...l, psa1: { ...l.psa1, bestand: l.psa1.bestand - 1 } }); return "ok"; } catch (e) { return e && e.kollision ? "kollision" : "fehler " + e.message; } });
    const ra = await ab(A, la);
    const rb = await ab(B, lb);
    console.log("[U1-KERN] (zc) " + JSON.stringify({ ra, rb, w: await serverWert(CK) }));
    expect(ra).toBe("ok");
    expect(rb, "die zweite Bestellung zählt nicht still als « schon erledigt »").toBe("kollision");
  });

  it("(fr) v2h (D) Deploy/D8 « alter Client zuerst » : Schreibung an der Tür vorbei, dann eine Geste mit Regel (pruefen *blob) → Kollision ; ohne Regel → durch (D6 a)", async () => {
    await frisch(KARTE_EIN);
    await q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify([{ id: "fr-0", name: "Saat" }])]);
    const A = await geraet(0, KARTE_EIN);
    const alt = await imGeraet(A, () => A.S.sGet(KEY, []));
    await bSchreibtGanz(KEY, (w) => [...w, { id: "fr-b", name: "Haus Nord" }]);   // der alte Client, ganzer Wert, ohne Wächter
    const r1 = await imGeraet(A, async () => { try { await A.S.sSet(KEY, [...alt, { id: "fr-a", name: "Haus Nord" }], { pruefen: [{ teil: "*blob" }] }); return "ok"; } catch (e) { return e && e.kollision ? "kollision " + JSON.stringify(e.zeilenKonflikt) : "fehler " + e.message; } });
    const w1 = await serverWert();
    console.log("[U1-KERN] (fr) " + JSON.stringify({ r1, w1, fremd: await q("select * from public.kv_zeilen_fremd where schluessel = $1", [KEY]) }));
    expect(r1, "keine stille Verletzung : die Regel-Geste sieht die Schreibung an der Tür vorbei").toMatch(/^kollision/);
    expect(w1.map((e) => e.id), "nichts geschrieben").toEqual(["fr-0", "fr-b"]);
    // nach dem Neulesen geht die Geste durch (die Regel entscheidet jetzt auf dem echten Stand)
    const r2 = await imGeraet(A, async () => { const neu = await A.S.sGet(KEY, []); try { await A.S.sSet(KEY, [...neu, { id: "fr-c", name: "Haus Süd" }], { pruefen: [{ teil: "*blob" }] }); return "ok"; } catch (e) { return "fehler " + e.message; } });
    expect(r2).toBe("ok");
    // ohne Prüfzeile : verschiedene Einträge neben einem alten Client bleiben ohne Kollision (D6 (a))
    const alt3 = await imGeraet(A, () => A.S.sGet(KEY, []));
    await bSchreibtGanz(KEY, (w) => [...w, { id: "fr-d", name: "B" }]);
    const r3 = await imGeraet(A, async () => { try { await A.S.sSet(KEY, [...alt3, { id: "fr-e", name: "A" }]); return "ok"; } catch (e) { return "fehler " + e.message; } });
    expect(r3).toBe("ok");
    expect((await serverWert()).map((e) => e.id).sort()).toEqual(["fr-0", "fr-b", "fr-c", "fr-d", "fr-e"]);
  });
});
