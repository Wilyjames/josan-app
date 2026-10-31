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

let mess, netzAus = false, rpcFehlt = false;
const messNeu = () => ({ setFamilie: 0, kollisionFamilie: 0, setAndere: {}, kollisionAndere: 0 });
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
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UID, role: "authenticated" })]);
  // Die Anmeldung der Probe-Domäne, wie ein U-Los sie in seiner Migration setzt.
  try { await q(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('u1kern', '^state:u1kern$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'U1-Bank')`); }
  catch (e) { console.warn("[U1-KERN] ohne Kern : " + e.message); }   // vorher (Basis) : die Bänke laufen und zeigen den heutigen Blob
  try { await q(`insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('u1wache', '^state:lnanfragen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'U1-Bank')`); } catch { /* vorher */ }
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
async function geraet(d, karte) {
  const ctx = { ls: new Map() };
  return als.run(ctx, async () => {
    vi.resetModules();
    const B = await import("../../data/backendFlag.js");
    B._readFromFuerBank(karte);
    const S = await import("../../lib/storage.js");
    S.setDemo(false);
    const Z = await import("../../lib/schreibZeile.js").catch(() => null);   // vorher (Basis) : kein Kern
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1kern", re: /^state:u1kern$/, teile: SPEC_CLIENT });
    if (Z) Z.zeilenDomaeneAnmelden({ domaene: "u1wache", re: /^state:lnanfragen$/, teile: SPEC_CLIENT });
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
    expect(Number((await q("select version from public.kv_zeilen where schluessel = $1 and eintrag_id = 'x'", [KEY]))[0].version)).toBe(2);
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
      await A.S.sGet(WKEY, []);
      try { await A.S.sSet(WKEY, [{ id: "a1", t: "A" }], { entfernen: ["b1"], grund: "U1-Bank" }); return "ok"; }
      catch (e) { return "fehler " + e.message; }
    });
    expect(r).toBe("ok");
    expect((await serverWert(WKEY)).map((e) => e.id)).toEqual(["a1"]);
    expect(mess.setAndere[WKEY] || 0, "über die Tür, nicht über den Blob").toBe(0);
    const r2 = await imGeraet(A, async () => { try { await A.S.sSet(WKEY, []); return "ok"; } catch (e) { return String(e.message); } });
    expect(r2, "nicht angekündigt : die Wache verweigert wie heute").toMatch(/schrumpfen_verboten/);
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

  it("(l) v2 (D9 d) : nie gelesener Schlüssel (Restore/Reset-Form) — der ganze Wert geht als Zeilen durch die Tür", async () => {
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
    expect(mess.setFamilie, "kein ganzer Wert").toBe(0);
    expect((await serverWert()).map((e) => e.id).sort()).toEqual(["alt-1", "neu-1"]);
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
});
