// ============================================================
//  K1-UMZUG-D6 (U6, 31.10.2026) — Bestätigung / Zeit / Durchführung :
//  JEDE DOMÄNE IHRE ZEILE. Bank je Domäne (15 Schlüssel, _d6-faelle.js).
//  PGlite, alle Migrationen, Spiegel an ; Gerät A = echtes supabase.js +
//  storage.js gegen die PostgREST-Nachbildung ; Gerät B = zweites Konto, das
//  zwischen Lesen und Schreiben von A den ganzen Wert mit dem CAS von heute
//  schreibt. Gefragt wird das VERHALTEN, nicht der Name der Tür des KERNS.
//  KERN 066f9191b (kv_zeilen_setzen, zeilenDomaeneAnmelden) ; Anmeldung der
//  Domänen : Migration 20261031510000 ⑥ + lib/umzug/d6Anmelden.js ; plan:index
//  über seine eigene Tür plan_index_setzen. Schalter
//  read_from["schreib_zeile.<domaene>"] = "ein", Standard AUS.
//   (a) VERSCHIEDENE Einträge gleichzeitig → beide bleiben, 0 Kollision,
//       A schreibt nicht mehr den ganzen Wert (Basis 6da8927e0 : ROT) ;
//   (b) DERSELBE Eintrag → nie still verloren (Kollision nur für diese Zeile
//       oder die Fassung von B steht) ;
//   (c) Parität JE ZEILE : jeder Eintrag der KV-Kopie = seine Zeile der
//       Entitätstabelle (umzug_d6_zeile), keine Zeile zu viel ;
//   (d) Schalter AUS → der ganze Wert wie heute ;
//   SQL : Ziele Client = Server, Zeilen-Lesung nur mit Leserecht, plan:index-
//   Spiegel (neu) standardmäßig aus, keine Glocke aus einer Spiegel-Zeile.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
import { FAELLE } from "./_d6-faelle.js";
import { D6_ZIELE } from "../../lib/umzug/d6Ziele.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "00000000-0000-4000-8000-0000000d6a01";
const B = "00000000-0000-4000-8000-0000000d6b02";
const MA = "00000000-0000-4000-8000-0000000d6c03";
const SPIEGEL = [...new Set(FAELLE.map((f) => f.spiegel))];
// ERWARTET ROT bis zum neuen KERN (NACHTRAG KERN.txt, Review U1) — als it.fails geführt (Liste seit KERN v2c leer) :
// wird einer davon grün, schlägt die Bank an (dann von der Liste nehmen).
//  (f) zeitbefunde : Entfernen über die Tür (Listen-Wache, Nachtrag 7) ;
//  (g) generische Tür ohne RPC fällt nicht auf ZEILE_BLOB zurück (Nachtrag 8) ;
//  (h) generische Tür ohne `nachsenden` : die Schlange sendet den Blob (Verlust fremder Änderung).
// (f)/(g)/(h) der ersten Liste sind seit KERN v2c (c52db4b7b, Auflage A1) grün.
// NEU ROT seit KERN v2c ⑤ / v2d (faa4c2e47) — Frage an U1 : die Erzeugungsbasis erkennt eine Basis nur an
// OBJEKTEN, die sGet zurückgab (WeakMap). Domänen, deren Einträge EINFACHE WERTE sind (Text, Zeitstempel :
// state:conf, state:wa, state:hinweise ; plan:index = Liste von Texten), tragen nach `{ ...alt, [k]: "x" }`
// kein erkennbares Objekt → immer ZEILE_BLOB (heutiger Weg, CAS des Schlüssels ; nichts geht verloren,
// aber die Tür läuft nie). Seit KERN v2g (A) « Herkunft einfacher Werte » (31ca0dbe9) ordnet der KERN
// auch diese Werte zu : die 22 Fälle ((a)(b)(e)(f)(h) × conf/wa/hinweise/plan:index, R7, R7b plan:index)
// laufen durch → Liste leer, sie laufen als it (R42 B2).
const KERN_ROT = Object.freeze(new Set([
  // leer seit KERN v2g (A) / v2h 31ca0dbe9.
]));
const fall = (tag, key) => (KERN_ROT.has(tag + " " + key) ? it.fails : it);

const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const alsKonto = async (sub, text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(text, p)).rows; } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
};
const zeile = async (k) => { const r = await roh("select value, version from public.app_state where key = $1", [k]); return { wert: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const bSchreibt = async (key, wert) => {
  const { v } = await zeile(key);
  return alsKonto(B, "update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning key", [JSON.stringify(wert), key, v]);
};
const ganz = (key) => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select" && (!p.key || p.key === key));
const nachweis = (e) => (e ? String(e.message || e) : null);

let S, BF, SB;
const schalter = async (karte) => {
  BF._readFromFuerBank(karte);
  await roh(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte || {})]);
};
// KERN v2c ⑤ / v2d / B1 : storage.js führt je Schlüssel Herkunft, Erzeugungsbasis, Stand und Schlange
// (Speicher + localStorage). Jeder Fall beginnt deshalb als FRISCHES Gerät : neue Module (wie die
// KERN-Bank, vi.resetModules), leerer localStorage ; die PGlite-Nachbildung bleibt dieselbe.
const neuesGeraet = async () => {
  const ls = globalThis.localStorage;
  for (let i = ls.length - 1; i >= 0; i--) { const k = ls.key(i); if (k) ls.removeItem(k); }
  vi.resetModules();
  const G2 = (await import("../w4/_pglite-rest.js")).G;
  if (G2 !== G) { G2.db = G.db; G2.sub = G.sub; G2.protokoll = G.protokoll; }
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  BF = await import("../../data/backendFlag.js");
  await import("../../lib/umzug/d6Anmelden.js");
  S.setDemo(false);
};
const AN = (key) => ({ ["schreib_zeile." + D6_ZIELE[key].domaene]: "ein" });
const start = async (f, an) => {
  await neuesGeraet();
  await schalter(an ? AN(f.key) : null);
  await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(f.start()), f.key]);
  return S.sGet(f.key, null, { frisch: true });
};
// die Einträge der KV-Kopie, wie der Spiegel sie zählt (eintrag_id → Wert)
const eintraege = (f, w) => {
  const form = D6_ZIELE[f.key].zeilenForm;
  if (form === "objekt") return Object.entries(w);
  if (form === "liste") return w.map((e) => [e.id, e]);
  if (form === "objekt2") return Object.entries(w).flatMap(([k1, o]) => Object.entries(o).map(([k2, x]) => [k1 + "|" + k2, x]));
  if (form === "objektliste") return Object.entries(w).flatMap(([k, l]) => l.map((x) => [k + "|" + x, x]));
  return w.map((x) => [x, x]);
};
// jsonb ordnet die Schlüssel : verglichen wird der Inhalt, nicht die Reihenfolge
const kanon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((y) => [y, v[y]])) : v));
const paritaetJeZeile = async (f) => {
  const { wert } = await zeile(f.key);
  const fehlt = [];
  for (const [id, x] of eintraege(f, wert)) {
    const d = (await alsKonto(A, "select public.umzug_d6_zeile($1, '', $2) d", [f.key, id]))[0].d;   // mit dem Leserecht von Gerät A
    if (kanon(d) !== kanon(x) && !(f.key === "state:erinner" && d != null)) fehlt.push({ id, kv: x, zeile: d });
  }
  return fehlt;
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh(`insert into public.mitarbeiter (name, source_key) values ('Verf Eins', 'ma:vf1'), ('Verf Zwei', 'ma:vf2') on conflict do nothing`);
  for (const [id, m] of [[A, "a@d6.test"], [B, "b@d6.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, m]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, m]);
  }
  await roh("insert into auth.users (id, email) values ($1, 'ma@d6.test')", [MA]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@d6.test', 'mitarbeiter', 'm-9', 'Mia Probe')", [MA]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify(Object.fromEntries(SPIEGEL.map((d) => [d, "an"])))]);
  for (const f of FAELLE) {
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [f.key, JSON.stringify(f.start())]);
  }
  G.sub = A;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  BF = await import("../../data/backendFlag.js");
  await import("../../lib/umzug/d6Anmelden.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
}, 600000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("D6 · SQL : Ziele, Zeilen-Lesung, plan:index-Spiegel, Glocken", { timeout: 120000 }, () => {
  it("umzug_d6_ziel = D6_ZIELE (Client) : Domäne, Tabelle, Form ; demo: und Fremdes = null", async () => {
    for (const [key, z] of Object.entries(D6_ZIELE)) {
      const s = (await roh("select public.umzug_d6_ziel($1) z", [key]))[0].z;
      expect({ key, domaene: s.domaene, tabelle: s.tabelle, form: s.spec ? s.spec[0].form : null, zeilenForm: s.zeilen_form })
        .toEqual({ key, domaene: z.domaene, tabelle: z.tabelle, form: z.form, zeilenForm: z.zeilenForm });
      const k = await roh("select domaene, spec, los from public.kv_zeilen_domaenen where domaene = $1", [z.domaene]);
      if (z.form) expect(k, key + " : beim KERN angemeldet").toEqual([{ domaene: z.domaene, spec: s.spec, los: "D6" }]);
      else expect(k, key + " : eigene Tür").toEqual([]);
      expect((await roh("select (public.kv_zeilen_domaene($1)).domaene d", [key]))[0].d, key + " : Muster trifft genau").toBe(z.form ? z.domaene : null);
      const t = await roh("select to_regclass('public.' || $1) r", [z.tabelle]);
      expect(t[0].r, key + " : Tabelle existiert").not.toBeNull();
    }
    expect((await roh("select public.umzug_d6_ziel('demo:state:ist') z"))[0].z).toBeNull();
    expect((await roh("select public.umzug_d6_ziel('state:lohnsaetze') z"))[0].z).toBeNull();
  });

  it("jede Domäne hat ihren Spiegel im Register ; plan_index ohne Schalter AUS", async () => {
    const q = await roh("select domaene from public.kv_spiegel_quellen where domaene = any($1)", [SPIEGEL]);
    expect(q.map((x) => x.domaene).sort()).toEqual([...SPIEGEL].sort());
    expect((await roh("select public.kv_spiegel_an('plan_index') a"))[0].a, "in diesem Bühnenaufbau eingeschaltet").toBe(true);
    await roh("update public.app_config set value = value - 'plan_index' where key = 'kv_spiegel'");
    expect((await roh("select public.kv_spiegel_an('plan_index') a"))[0].a, "Standard : aus").toBe(false);
    await roh("update public.app_config set value = value || '{\"plan_index\": \"an\"}'::jsonb where key = 'kv_spiegel'");
  });

  it("umzug_d6_zeile : nur für ein Ziel, nur mit Leserecht ; anon ohne Zugang ; Vorschau nur service_role", async () => {
    await expect(roh("select public.umzug_d6_zeile('state:lohnsaetze', '', 'x')")).rejects.toThrow(/kein Ziel/);
    const anon = async (sql) => { await G.db.exec("set role anon"); try { return await G.db.query(sql); } finally { await G.db.exec("reset role"); } };
    await expect(anon("select public.umzug_d6_zeile('state:ist', '', 'x')")).rejects.toThrow(/permission/);
    await expect(alsKonto(A, "select public.umzug_d6_vorschau()")).rejects.toThrow(/permission/);
    const v = (await roh("select public.umzug_d6_vorschau() v"))[0].v;
    expect(Object.keys(v).sort()).toEqual(Object.keys(D6_ZIELE).sort());
  });

  it("umzug_d6_zeile : ohne Leserecht auf den Schlüssel KEINE Zeile, mit Leserecht die Zeile", async () => {
    // ein D6-Schlüssel, den der Mitarbeiter NICHT lesen darf
    let f = null;
    for (const x of FAELLE) if (!(await alsKonto(MA, "select public.app_state_lesbar($1) l", [x.key]))[0].l) { f = x; break; }
    expect(f, "Vorbedingung : ein D6-Schlüssel ohne Leserecht für den MA").not.toBeNull();
    await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(f.start()), f.key]);
    expect((await alsKonto(A, "select public.umzug_d6_zeile($1, '', $2) d", [f.key, f.ids[0]]))[0].d, f.key + " · Dispo : die Zeile").not.toBeNull();
    expect((await alsKonto(MA, "select public.umzug_d6_zeile($1, '', $2) d", [f.key, f.ids[0]]))[0].d, f.key + " · MA : nichts").toBeNull();
  });

  it("plan_kv_index : gelesen wird je Zeile nach der Regel ihrer Quelle (app_state_lesbar), nie mehr", async () => {
    await roh("update public.app_state set value = $1, version = version + 1 where key = 'plan:index'", [JSON.stringify(["a-tag"])]);
    // eine Quelle, die der MA nicht lesen darf (Fremdzeile von Hand, nur für die Probe der Policy)
    const FREMD = "state:lohnsaetze";
    await roh("insert into public.plan_kv_index (quelle, teil, eintrag_id, daten) values ($1, '', 'fremd', to_jsonb('x'::text)) on conflict do nothing", [FREMD]);
    try {
      expect((await alsKonto(MA, "select public.app_state_lesbar($1) l", [FREMD]))[0].l, "Vorbedingung").toBe(false);
      const ma = (await alsKonto(MA, "select quelle, eintrag_id from public.plan_kv_index order by 1, 2"));
      expect(ma.filter((z) => z.quelle === FREMD), "fremde Quelle unsichtbar").toEqual([]);
      const lesbar = (await alsKonto(MA, "select public.app_state_lesbar('plan:index') l"))[0].l;
      expect(ma.some((z) => z.quelle === "plan:index"), "plan:index nach Leserecht").toBe(lesbar);
      expect((await alsKonto(A, "select quelle from public.plan_kv_index where quelle = $1", [FREMD])).length, "Dispo (master) liest sie").toBe(1);
      await expect(alsKonto(A, "insert into public.plan_kv_index (quelle, eintrag_id, daten) values ('plan:index', 'x', '1')"), "schreiben : nur der Spiegel").rejects.toThrow(/permission|row-level/);
    } finally {
      await roh("delete from public.plan_kv_index where quelle = $1", [FREMD]);
    }
  });

  it("Migration : kein bestehendes Recht berührt, keine Schreibung in app_state / app_config", () => {
    const sql = fs.readFileSync("supabase/migrations/20261031510000_umzug_d6_zeilen_ziele.sql", "utf8");
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/role_permissions|alter policy|grant [^;]* on table public\.(?!plan_kv_index)|(insert into|update|delete from) public\.app_config\b/i);
    // app_state schreibt nur die Tür von plan:index (INVOKER), und nur plan:index
    expect([...code.matchAll(/(insert into|update) public\.app_state[^;]*/gi)].every((m) => /plan:index/.test(m[0]))).toBe(true);
    expect(code).toMatch(/plan_index_setzen\(p_hinzu_j jsonb, p_weg_j jsonb\)[\s\S]*?security invoker/);
    expect([...code.matchAll(/create policy (\w+)/gi)].map((m) => m[1])).toEqual(["plan_kv_index_lesen"]);
    for (const s of ["MANIFEST", "ROLLBACK", "schreib_zeile."]) expect(sql).toContain(s);
  });

  it("plan:index-Spiegel : eine Zeile je Wochen-Tag, Parität 0, entfernt folgt", async () => {
    await roh("update public.app_state set value = $1, version = version + 1 where key = 'plan:index'", [JSON.stringify(["a-tag", "b-tag"])]);
    expect((await roh("select eintrag_id from public.plan_kv_index where quelle = 'plan:index' order by 1")).map((x) => x.eintrag_id)).toEqual(["a-tag", "b-tag"]);
    await roh("update public.app_state set value = $1, version = version + 1 where key = 'plan:index'", [JSON.stringify(["b-tag", "c-tag"])]);
    expect((await roh("select public.kvs_plan_index_paritaet() p"))[0].p).toMatchObject({ kv: 2, tabelle: 2, fehlt: 0, ueberzaehlig: 0 });
    expect((await roh("select eintrag_id from public.plan_kv_index where quelle = 'plan:index' order by 1")).map((x) => x.eintrag_id)).toEqual(["b-tag", "c-tag"]);
  });

  it("keine Glocke : Spiegel-Zeilen von warueck / erinner / wa / msgs läuten nicht (whatsapp_rueckmeldungen, erinnerungen bleiben leer)", async () => {
    const glocken = ["whatsapp_rueckmeldungen", "erinnerungen"];
    const zaehle = async () => Object.fromEntries(await Promise.all(glocken.map(async (t) => [t, Number((await roh(`select count(*) n from public.${t}`))[0].n)])));
    const vorher = await zaehle();
    for (const f of FAELLE.filter((x) => ["state:warueck", "state:erinner", "state:wa", "state:msgs"].includes(x.key))) {
      await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(f.aendere(f.start(), 1, f.neu1)), f.key]);
    }
    expect(await zaehle()).toEqual(vorher);
    // Auslöser auf den Entitätstabellen : keiner außer den internen
    const t = await roh(`select c.relname, t.tgname from pg_trigger t join pg_class c on c.oid = t.tgrelid
                          where not t.tgisinternal and c.relname = any($1) order by 1, 2`, [[...new Set(Object.values(D6_ZIELE).map((z) => z.tabelle))]]);
    expect(t.filter((x) => /glocke|notif|eingang|push|erinner/i.test(x.tgname)), JSON.stringify(t)).toEqual([]);
  });
});

for (const f of FAELLE) {
  describe("D6 · " + f.key + " (" + D6_ZIELE[f.key].domaene + ")", { timeout: 120000 }, () => {
    fall("(a)", f.key)("(a) zwei Geräte, VERSCHIEDENE Einträge → beide bleiben, 0 Kollision, nicht der ganze Wert", async () => {
      const r = await start(f, true);
      expect(await bSchreibt(f.key, f.aendere(f.start(), 1, f.neu1))).toHaveLength(1);
      G.protokoll.length = 0;
      const e = await S.sSet(f.key, f.aendere(r, 2, f.neu2)).then(() => null, (x) => x);
      const ganzA = ganz(f.key);
      const w = (await zeile(f.key)).wert;
      const soll = f.aendere(f.aendere(f.start(), 1, f.neu1), 2, f.neu2);
      expect(nachweis(e), "0 Kollision").toBeNull();
      expect(f.menge ? [...w].sort() : w, "beide Änderungen stehen").toEqual(f.menge ? [...soll].sort() : soll);
      expect(ganzA, "der Client schreibt nur noch die Zeile, nie den ganzen Wert").toEqual([]);
    });

    fall("(b)", f.key)("(b) DERSELBE Eintrag → nie still verloren : Kollision für diese Zeile, oder die Fassung von B steht", async () => {
      const r = await start(f, true);
      // Menge (plan:index) : dieselbe Woche ENTFERNEN beide ; sonst : Eintrag 2 ändern beide
      const ohne = (w) => w.filter((x) => x !== f.ids[0]);
      const bWert = f.menge ? ohne(f.start()) : f.aendere(f.start(), 2, f.neu1);
      await bSchreibt(f.key, bWert);
      const e = await S.sSet(f.key, f.menge ? ohne(r) : f.aendere(r, 2, f.neu2)).then(() => null, (x) => x);
      const w = (await zeile(f.key)).wert;
      expect(JSON.stringify(w), "die Fassung von B steht, nichts still überschrieben").toBe(JSON.stringify(bWert));
      expect(!!(e && e.kollision), "benannte Kollision : " + nachweis(e)).toBe(true);
      expect(e.zeilenKonflikt, "nur DIESE Zeile").toEqual({ teil: "", id: f.menge ? f.ids[0] : (f.kernIds || f.ids)[1] });
    });

    it("(c) Parität JE ZEILE : jeder Eintrag der KV-Kopie = seine Zeile der Entitätstabelle", async () => {
      await start(f, true);
      await bSchreibt(f.key, f.aendere(f.start(), 1, f.neu1));
      const fehler = await roh("select sqlstate, meldung from public.kv_spiegel_fehler where domaene = $1 order by id desc limit 3", [f.spiegel]);
      expect(await paritaetJeZeile(f), JSON.stringify(fehler)).toEqual([]);
      const p = (await roh("select public.umzug_d6_vorschau() -> $1 -> 'paritaet' p", [f.key]))[0].p;
      expect(p && (p.fehlt ?? 0), JSON.stringify(p)).toBe(0);
    });

    // (e) Querschreiber (Kaskade, Backup, Demo) bauen ihren Wert aus dem GELESENEN (die Kaskade behält die
    // Eintrags-Objekte, remapEinsatzMap & Co.) : KERN v2c ⑤ erkennt daran die Erzeugungsbasis → die Zeile.
    fall("(e)", f.key)("(e) Querschreiber aus dem gelesenen Wert (Eintrag 2 fällt, Eintrag 1 = das gelesene Objekt) bei EIN → keine Blob-Schreibung", async () => {
      const r = await start(f, true);
      G.protokoll.length = 0;
      const id2 = (f.kernIds || f.ids)[1];
      const ohne2 = f.menge ? r.filter((x) => x !== id2) : Array.isArray(r) ? r.filter((x) => x.id !== id2)
        : Object.fromEntries(Object.entries(r).filter(([k]) => k !== id2));
      const e = await S.sSet(f.key, ohne2, f.key === "state:zeitbefunde" ? { entfernen: [id2] } : undefined).then(() => null, (x) => x);
      expect(nachweis(e)).toBeNull();
      expect(ganz(f.key), "kein ganzer Wert").toEqual([]);
      expect((await zeile(f.key)).wert).toEqual(f.menge ? f.start().filter((x) => x !== id2) : JSON.parse(JSON.stringify(ohne2)));
    });

    // (e2) ein GANZ NEUER Wert ohne erkennbare Herkunft (Reset auf leer) : KERN v2c ⑤ (HOCH-1) nimmt den heutigen
    // Weg — CAS des ganzen Schlüssels, nie eine Relektüre als Basis. Geschrieben wird trotzdem, nichts still.
    it("(e2) Reset auf leer ohne erkennbare Herkunft bei EIN → heutiger Weg (CAS des Schlüssels), wie verlangt geschrieben", async () => {
      await start(f, true);
      G.protokoll.length = 0;
      const leer = Array.isArray(f.start()) ? [] : {};
      if (f.key === "state:zeitbefunde") {
        // Listen-Wache : ohne Ankündigung verweigert wie heute, nichts entfernt ; angekündigt : entfernt
        const e2 = await S.sSet(f.key, leer).then(() => null, (x) => x);
        expect(nachweis(e2)).toMatch(/schrumpfen_verboten|abgelehnt|Kollision/);
        expect((await zeile(f.key)).wert).toEqual(f.start());
        await start(f, true);
        const e = await S.sSet(f.key, leer, { entfernen: f.ids }).then(() => null, (x) => x);
        expect(nachweis(e)).toBeNull();
        expect((await zeile(f.key)).wert).toEqual(leer);
        return;
      }
      const e = await S.sSet(f.key, leer).then(() => null, (x) => x);
      expect(nachweis(e)).toBeNull();
      expect((await zeile(f.key)).wert).toEqual(leer);
    });

    // NACHTRAG KERN (7) : Entfernen über die Tür — darf rot sein, bis der neue KERN kommt
    fall("(f)", f.key)("(f) ENTFERNEN über die Tür : B ändert Eintrag 1, A entfernt Eintrag 2 → beide stehen, kein ganzer Wert", async () => {
      const r = await start(f, true);
      await bSchreibt(f.key, f.aendere(f.start(), 1, f.neu1));
      G.protokoll.length = 0;
      const ohne2 = (w) => (f.menge ? w.filter((x) => x !== f.ids[1])
        : Array.isArray(w) ? w.filter((x) => x.id !== f.ids[1])
        : Object.fromEntries(Object.entries(w).filter(([k]) => k !== (f.kernIds || f.ids)[1])));
      const e = await S.sSet(f.key, ohne2(r), { entfernen: [(f.kernIds || f.ids)[1]] }).then(() => null, (x) => x);
      expect(nachweis(e), "0 Kollision").toBeNull();
      const w = (await zeile(f.key)).wert;
      const soll = ohne2(f.aendere(f.start(), 1, f.neu1));
      expect(f.menge ? [...w].sort() : w).toEqual(f.menge ? [...soll].sort() : soll);
      if (f.key !== "state:zeitbefunde") expect(ganz(f.key), "nicht der ganze Wert").toEqual([]);   // zeitbefunde : Listen-Wache, heutiger Weg (d6Anmelden)
    });

    // NACHTRAG KERN (8) : fehlt die RPC der Tür, fällt der Client auf den heutigen Weg zurück — darf rot sein
    fall("(g)", f.key)("(g) Tür-RPC fehlt (Server ohne Migration) → der heutige Weg, nichts verloren", async () => {
      const fn = f.menge ? "plan_index_setzen(jsonb, jsonb)" : "kv_zeilen_setzen(text, jsonb, jsonb)";   // KERN v2 : drei Argumente (p_entfernen)
      const r = await start(f, true);
      await roh(`alter function public.${fn} rename to ${fn.split("(")[0]}_weg`);
      try {
        const e = await S.sSet(f.key, f.aendere(r, 2, f.neu2)).then(() => null, (x) => x);
        expect(nachweis(e), "kein Fehler : der heutige Weg").toBeNull();
        expect((await zeile(f.key)).wert).toEqual(f.aendere(f.start(), 2, f.neu2));
      } finally {
        await roh(`alter function public.${fn.split("(")[0]}_weg(${fn.split("(")[1]} rename to ${fn.split("(")[0]}`);
      }
    });

    // Schlange : eine Geste, die offline an der Tür hing, geht als ZEILE nach (nicht als Blob) — KERN-Lücke für
    // die generische Tür (zeilenDomaeneAnmelden gibt kein `nachsenden`) : darf rot sein
    fall("(h)", f.key)("(h) Schlange : offline gemerkt, beim Nachsenden die Zeile, nicht der ganze Wert", async () => {
      const r = await start(f, true);
      const sp = vi.spyOn(SB.supabase, "rpc").mockImplementationOnce(() => Promise.reject(new TypeError("Failed to fetch")));
      try { await S.sSet(f.key, f.aendere(r, 2, f.neu2)); } finally { sp.mockRestore(); }
      await bSchreibt(f.key, f.aendere(f.start(), 1, f.neu1));
      G.protokoll.length = 0;
      await S.ausstandSenden();
      const w = (await zeile(f.key)).wert;
      const soll = f.aendere(f.aendere(f.start(), 1, f.neu1), 2, f.neu2);
      expect(f.menge ? [...w].sort() : w, "beide stehen").toEqual(f.menge ? [...soll].sort() : soll);
      expect(ganz(f.key), "nachgesendet als Zeile").toEqual([]);
    });

    it("(d) Schalter AUS → der ganze Wert wie heute", async () => {
      const r = await start(f, false);
      G.protokoll.length = 0;
      await S.sSet(f.key, f.aendere(r, 2, f.neu2));
      expect(ganz(f.key).length, "heute : der ganze Wert").toBeGreaterThan(0);
      expect((await zeile(f.key)).wert).toEqual(f.aendere(f.start(), 2, f.neu2));
    });
  });
}

// ============================================================
//  WRITE-SKEW (Pflicht-Nachtrag Review U5) — je Regel über mehrere Einträge :
//  zwei Geräte versuchen GLEICHZEITIG, sie zu verletzen ; genau eines kommt
//  durch, das andere bekommt eine benannte Kollision (oder die Regel hält).
//  Gerät B schreibt dabei ebenfalls durch die Tür (kv_zeilen_setzen, `alt`).
//  Liste und Lösung : docs/schalter/umzug-u6.md, Abschnitt Write-Skew.
// ============================================================
const tuerB = async (key, aend) => (await alsKonto(B, "select public.kv_zeilen_setzen($1, $2::jsonb) r",
  [key, JSON.stringify(aend.map((x) => ({ teil: "", id: x.id, alt: x.alt, neu: x.neu == null ? null : JSON.stringify(x.neu) })))]))[0].r;
const frischStart = async (key, wert) => {
  await neuesGeraet();
  await schalter({ ["schreib_zeile." + D6_ZIELE[key].domaene]: "ein" });
  await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
  return S.sGet(key, null, { frisch: true });
};
const W = "19.10-25.10.26";

describe("D6 · Write-Skew : Regeln über mehrere Einträge", { timeout: 120000 }, () => {
  it("R1 conf2 : Woche bestätigen (alle Schichten + gedeckt) gegen gleichzeitige Schicht-Antwort derselben Person → eine Kollision dieser Zeile, B steht", async () => {
    const k = W + "_anna probe";
    const start = { [k]: { schichten: { "b8:t1": { st: "offen" }, "b8:t2": { st: "offen" } }, ts: "1" }, [W + "_bert probe"]: { schichten: {}, ts: "1" } };
    const r = await frischStart("state:conf2", start);
    const bEintrag = { ...start[k], schichten: { ...start[k].schichten, "b8:t2": { st: "abgelehnt", grund: "krank" } }, ts: "2" };
    expect((await tuerB("state:conf2", [{ id: k, alt: start[k], neu: bEintrag }])).ok).toBe(true);
    const woche = { ...r[k], schichten: { "b8:t1": { st: "bestaetigt" }, "b8:t2": { st: "bestaetigt" } }, gedeckt: { am: "3", schluessel: ["b8:t1", "b8:t2"] }, ts: "3" };
    const e = await S.sSet("state:conf2", { ...r, [k]: woche }).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect(e.zeilenKonflikt).toEqual({ teil: "", id: k });
    expect((await zeile("state:conf2")).wert[k]).toEqual(bEintrag);
  });

  it("R2 warueck : derselbe Rückruf (gleiche clientRequestId) von zwei Geräten gleichzeitig erfasst → nie zwei Einträge", async () => {
    const start = [{ id: "wr1", tag: W, name: "Anna Probe", st: "offen" }];
    const r = await frischStart("state:warueck", start);
    // Gerät B erfasst (Geburt : heutiger Weg, CAS des Schlüssels)
    expect(await bSchreibt("state:warueck", [...start, { id: "wr-b", tag: W, name: "Bert Probe", st: "offen", clientRequestId: "ruf-1" }])).toHaveLength(1);
    G.protokoll.length = 0;
    const e = await S.sSet("state:warueck", [...r, { id: "wr-a", tag: W, name: "Bert Probe", st: "offen", clientRequestId: "ruf-1" }]).then(() => null, (x) => x);
    const w = (await zeile("state:warueck")).wert;
    expect(w.filter((x) => x.clientRequestId === "ruf-1"), nachweis(e) + " · " + JSON.stringify(w)).toHaveLength(1);
    expect(e && e.kollision, "benannte Kollision des Schlüssels").toBe(true);
    expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "Geburt nicht durch die Tür").toEqual([]);
  });

  it("R2b warueck : Statuswechsel offen → validiert an DEMSELBEN Rückruf von zwei Geräten → einer gewinnt, der andere Kollision", async () => {
    const start = [{ id: "wr1", tag: W, name: "Anna Probe", st: "offen" }, { id: "wr2", tag: W, name: "Bert Probe", st: "offen" }];
    const r = await frischStart("state:warueck", start);
    expect((await tuerB("state:warueck", [{ id: "wr1", alt: start[0], neu: { ...start[0], st: "verworfen" } }])).ok).toBe(true);
    const e = await S.sSet("state:warueck", r.map((x) => (x.id === "wr1" ? { ...x, st: "validiert" } : x))).then(() => null, (x) => x);
    expect(e && e.zeilenKonflikt).toEqual({ teil: "", id: "wr1" });
    expect((await zeile("state:warueck")).wert[0].st).toBe("verworfen");
  });

  it("R3 erinner : « schon erinnert » (Fenster) für dieselbe Person von zwei Geräten → eine Kollision, kein doppelter Zähler", async () => {
    const k = W + "_Anna Probe";
    // ein Nachbar-Eintrag wie in echten Daten : an ihm erkennt KERN v2c ⑤ die Erzeugungsbasis
    const start = { [k]: ["2026-10-18T10:00:00Z"], [W + "_Bert Probe"]: ["2026-10-18T10:00:00Z"] };
    const r = await frischStart("state:erinner", start);
    expect((await tuerB("state:erinner", [{ id: k, alt: start[k], neu: [...start[k], "2026-10-19T10:00:00Z"] }])).ok).toBe(true);
    const e = await S.sSet("state:erinner", { ...r, [k]: [...r[k], "2026-10-19T10:00:05Z"] }).then(() => null, (x) => x);
    expect(e && e.zeilenKonflikt).toEqual({ teil: "", id: k });
    expect((await zeile("state:erinner")).wert[k]).toHaveLength(2);
  });

  it("R4 zeitbefunde : EIN Befund je Schicht+Person — zwei Geräte legen denselben gleichzeitig an → eine Kollision", async () => {
    const id = "s:sid-9|p:anna";
    const r = await frischStart("state:zeitbefunde", (await zeile("state:zeitbefunde")).wert);   // Listen-Wache : nichts entfernen
    expect(r[id]).toBeUndefined();
    const bef = (q) => ({ sid: "sid-9", tag: "2026-10-20", person: { maId: "m1", name: "Anna" }, ort: { weekTag: W, d: 1, bi: 8, pi: 0 }, quellen: { [q]: {} }, korrekturen: [] });
    expect((await tuerB("state:zeitbefunde", [{ id, alt: null, neu: bef("b") }])).ok).toBe(true);
    const e = await S.sSet("state:zeitbefunde", { ...r, [id]: bef("a") }).then(() => null, (x) => x);
    expect(e && e.zeilenKonflikt).toEqual({ teil: "", id });
    expect((await zeile("state:zeitbefunde")).wert[id].quellen).toEqual({ b: {} });
  });

  it("R5 wa : « schon gesendet » je Woche+Person — zwei Geräte senden gleichzeitig → eine Kollision", async () => {
    const k = W + "_anna probe";
    await frischStart("state:wa", {});
    expect((await tuerB("state:wa", [{ id: k, alt: null, neu: "2026-10-18T10:00:00Z" }])).ok).toBe(true);
    const e = await S.sSet("state:wa", { [k]: "2026-10-18T10:00:01Z" }).then(() => null, (x) => x);
    expect(e && e.zeilenKonflikt).toEqual({ teil: "", id: k });
  });

  it("R6 durchfuehrung : Massengeste « alle durchgeführt » gegen gleichzeitiges « nicht durchgeführt » einer Schicht → alles oder nichts, B steht", async () => {
    const ka = W + "_anna probe", kb = W + "_bert probe";
    const start = { [ka]: { schichten: {} }, [kb]: { schichten: {} } };
    await frischStart("state:durchfuehrung", start);
    const nd = { schichten: { "b8:t1": { st: "nicht_durchgefuehrt", grundId: "krank" } } };
    expect((await tuerB("state:durchfuehrung", [{ id: kb, alt: start[kb], neu: nd }])).ok).toBe(true);
    const alle = { schichten: { "b8:t1": { st: "durchgefuehrt" } } };
    const e = await S.sSet("state:durchfuehrung", { [ka]: alle, [kb]: alle }).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    const w = (await zeile("state:durchfuehrung")).wert;
    expect(w[kb]).toEqual(nd);
    expect(w[ka], "alles oder nichts").toEqual(start[ka]);
  });

  fall("R7", "plan:index")("R7 plan:index : Reihenfolge chronologisch — zwei Geräte legen gleichzeitig zwei Wochen an → beide an ihrer Stelle", async () => {
    const start = ["05.10-11.10.26", "19.10-25.10.26", "02.11-08.11.26"];
    const r = await frischStart("plan:index", start);
    // Gerät B (Tür) : 12.10 ; Gerät A (Browser) : 26.10
    expect((await alsKonto(B, "select public.plan_index_setzen($1::jsonb, '[]'::jsonb) r", [JSON.stringify(["12.10-18.10.26"])]))[0].r.ok).toBe(true);
    const e = await S.sSet("plan:index", [...r.slice(0, 2), "26.10-01.11.26", r[2]]).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect((await zeile("plan:index")).wert).toEqual(["05.10-11.10.26", "12.10-18.10.26", "19.10-25.10.26", "26.10-01.11.26", "02.11-08.11.26"]);
    expect(ganz("plan:index"), "nicht der ganze Wert").toEqual([]);
  });

  fall("R7b", "plan:index")("R7b plan:index : dieselbe Woche von zwei Geräten → genau einmal ; dieselbe Woche entfernen → eine Kollision", async () => {
    const r = await frischStart("plan:index", ["05.10-11.10.26"]);
    expect((await alsKonto(B, "select public.plan_index_setzen($1::jsonb, '[]'::jsonb) r", [JSON.stringify(["12.10-18.10.26"])]))[0].r.ok).toBe(true);
    await S.sSet("plan:index", [...r, "12.10-18.10.26"]);
    expect((await zeile("plan:index")).wert).toEqual(["05.10-11.10.26", "12.10-18.10.26"]);
    const r2 = await frischStart("plan:index", ["05.10-11.10.26", "12.10-18.10.26"]);
    expect((await alsKonto(B, "select public.plan_index_setzen('[]'::jsonb, $1::jsonb) r", [JSON.stringify(["12.10-18.10.26"])]))[0].r.ok).toBe(true);
    const e = await S.sSet("plan:index", r2.filter((x) => x !== "12.10-18.10.26")).then(() => null, (x) => x);
    expect(e && e.zeilenKonflikt).toEqual({ teil: "", id: "12.10-18.10.26" });
    expect((await zeile("plan:index")).wert).toEqual(["05.10-11.10.26"]);
  });
});

// ============================================================
//  R8 (Auflage A5) — POSITIONSINDIZIERTE SCHLÜSSEL gegen die Baustellen-
//  Löschkaskade. Plan : Kasten 2 (X, wird gelöscht), 3 (Y), 4 (Z). Die Kaskade
//  (remapEinsatzMap / remapHinweise / remapMap) entfernt Index 2 und schiebt
//  3 → 2, 4 → 3. Ein Gerät mit ALTEM Plan meint mit Index 4 noch Z, danach
//  ist dort nichts ; mit Index 2 noch X, danach steht dort Y.
//  Erwartet : genau eines kommt durch, das andere bekommt eine benannte
//  Kollision, nie ein stiller Eintrag am falschen (oder keinem) Kasten.
// ============================================================
const POS = {
  "state:ist": (bi) => `${W}_${bi}_1_0`,
  "state:anwesen": (bi) => `${W}_${bi}_1_0`,
  "state:psaq": (bi) => `${W}_${bi}_1_0`,
  "state:hinweise": (bi) => `0_${bi}`,
  "state:elkontrolle": (bi) => `${W}|${bi}|1`,
};
const startAus = async (key, wert) => {
  await neuesGeraet();
  await schalter(null);
  await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
  return S.sGet(key, null, { frisch: true });
};

describe("D6 · Write-Skew R8 : Kaskade verschiebt den Index des Kastens", { timeout: 120000 }, () => {
  for (const [key, k] of Object.entries(POS)) {
    const f = FAELLE.find((x) => x.key === key);
    const [x, y] = [f.start()[f.ids[0]], f.start()[f.ids[1]]];   // x = Eintrag von X, y = Eintrag von Y
    const nZ = f.neu1;                                           // neuer Eintrag für Z (alter Index 4)
    const vorher = { [k(2)]: x, [k(3)]: y };
    const nachKaskade = { [k(2)]: y };

    for (const an of [true, false]) {
      it(`R8 ${key} (${an ? "EIN" : "AUS"}) : Kaskade löscht Kasten 2, Gerät A legt GLEICHZEITIG mit altem Plan Z (Index 4) an → Kollision, kein stiller Eintrag`, async () => {
        const r = an ? await frischStart(key, vorher) : await startAus(key, vorher);
        // Gerät B : die Kaskade (heutiger Weg, CAS des Schlüssels)
        expect(await bSchreibt(key, nachKaskade)).toHaveLength(1);
        G.protokoll.length = 0;
        const e = await S.sSet(key, { ...r, [k(4)]: nZ }).then(() => null, (z) => z);
        const w = (await zeile(key)).wert;
        expect(w, "kein Eintrag am alten Index : " + nachweis(e)).toEqual(nachKaskade);
        expect(e && e.kollision, "benannte Kollision").toBe(true);
        expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "Geburt nicht durch die Tür").toEqual([]);
      });
    }

    it(`R8b ${key} : umgekehrt — B legt Z am alten Index 4 an, DANN schreibt A die Kaskade mit alter Basis → Kollision, Z bleibt sichtbar`, async () => {
      const r = await frischStart(key, vorher);
      const mitZ = { ...vorher, [k(4)]: nZ };
      expect(await bSchreibt(key, mitZ)).toHaveLength(1);
      G.protokoll.length = 0;
      const { positionsUmbau } = await import("../../lib/umzug/d6Ziele.js");
      const e = await positionsUmbau(() => S.sSet(key, { [k(2)]: r[k(3)] })).then(() => null, (z) => z);
      expect(e && e.kollision, "die Kaskade sieht die fremde Geburt nur über das CAS des Schlüssels : " + nachweis(e)).toBe(true);
      expect((await zeile(key)).wert, "nichts verschoben, Z nicht verwaist").toEqual(mitZ);
      expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "Kaskade nicht durch die Tür").toEqual([]);
    });

    it(`R8c ${key} : ABA — X und Y tragen denselben Inhalt ; A ändert mit altem Plan X (Index 2), die Kaskade schob Y dorthin → Kollision`, async () => {
      const gleich = { [k(2)]: y, [k(3)]: y };
      const r = await frischStart(key, gleich);
      expect(await bSchreibt(key, { [k(2)]: y })).toHaveLength(1);
      G.protokoll.length = 0;
      const e = await S.sSet(key, { ...r, [k(2)]: nZ }).then(() => null, (z) => z);
      expect((await zeile(key)).wert, "Y nicht still überschrieben : " + nachweis(e)).toEqual({ [k(2)]: y });
      expect(e && e.kollision, "benannte Kollision").toBe(true);
    });
  }

  it("R8d ist : eine Änderung an einem verschobenen, NICHT inhaltsgleichen Eintrag bleibt je Zeile und kollidiert über `alt`", async () => {
    const key = "state:ist", k = POS[key], f = FAELLE.find((x) => x.key === key);
    const [x, y] = [f.start()[f.ids[0]], f.start()[f.ids[1]]];
    const r = await frischStart(key, { [k(2)]: x, [k(3)]: y });
    expect((await tuerB(key, [{ id: k(2), alt: x, neu: y }, { id: k(3), alt: y, neu: null }])).ok).toBe(true);   // Kaskade, wie sie je Zeile aussähe
    G.protokoll.length = 0;
    const e = await S.sSet(key, { ...r, [k(2)]: f.neu1 }).then(() => null, (z) => z);
    expect(e && e.zeilenKonflikt, nachweis(e)).toEqual({ teil: "", id: k(2) });
    expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen").length, "je Zeile, nicht der ganze Wert").toBeGreaterThan(0);
    expect((await zeile(key)).wert).toEqual({ [k(2)]: y });
  });
});

// ============================================================
//  R9 (Auflage A6) — DER KASTEN-INDEX IM WERT (conf2, durchfuehrung :
//  `schichten["b<bi>:t<d>[:p<pi>]"]`). Drei Gesten nummerieren um :
//   dup    — Kasten 2 dupliziert : b≥3 → +1 (bloeckeVerschieben, duplikationSchreiben) ;
//   zeile  — Zeile 0 in Kasten 3 gelöscht : p>0 → p−1 (zeileEntfernt, delPersonenZeile) ;
//   kaskade — Kasten 2 gelöscht : b3 → b2 (lotSchreiben).
//  Anna trägt den verschobenen Index ; Bert (von der Umnummerierung NICHT
//  berührt) bekommt von Gerät A mit ALTEM Plan einen neuen Index.
// ============================================================
const R9_GESTEN = {
  dup: { alt: "b3:t1", neu: "b4:t1" },
  zeile: { alt: "b3:t1:p1", neu: "b3:t1:p0" },
  kaskade: { alt: "b3:t1", neu: "b2:t1" },
};
const R9_WIE = {
  "state:conf2": { dup: "bestaetigungRepository.bloeckeVerschieben", zeile: "bestaetigungRepository.zeileEntfernt", kaskade: "lotSchreiben" },
  "state:durchfuehrung": { dup: "duplikationSchreiben", zeile: "App.jsx delPersonenZeile", kaskade: "lotSchreiben" },
};
describe("D6 · Write-Skew R9 : Umnummerierung des Kasten-Index im Wert", { timeout: 120000 }, () => {
  const ka = W + "_anna probe", kb = W + "_bert probe";
  for (const key of ["state:conf2", "state:durchfuehrung"]) {
    for (const [geste, g] of Object.entries(R9_GESTEN)) {
      const vorher = { [ka]: { schichten: { [g.alt]: "ok" } }, [kb]: { schichten: { "b1:t1": "ok" } } };
      const nachher = { [ka]: { schichten: { [g.neu]: "ok" } }, [kb]: vorher[kb] };
      const bertAlt = { schichten: { "b1:t1": "ok", [g.alt]: "ok" } };   // A meint den alten Kasten / die alte Zeile

      for (const an of [true, false]) {
        it(`R9 ${key} · ${geste} (${an ? "EIN" : "AUS"}) : B nummeriert um, A setzt GLEICHZEITIG ${g.alt} mit altem Plan → Kollision, kein stiller Eintrag`, async () => {
          const r = an ? await frischStart(key, vorher) : await startAus(key, vorher);
          expect(await bSchreibt(key, nachher)).toHaveLength(1);
          G.protokoll.length = 0;
          const e = await S.sSet(key, { ...r, [kb]: bertAlt }).then(() => null, (z) => z);
          expect((await zeile(key)).wert, "kein Index des alten Plans : " + nachweis(e)).toEqual(nachher);
          expect(e && e.kollision, "benannte Kollision").toBe(true);
          expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "neuer Index nicht durch die Tür").toEqual([]);
        });
      }

      it(`R9b ${key} · ${geste} : umgekehrt — B setzt ${g.alt} (alter Plan), DANN nummeriert A um (${R9_WIE[key][geste]}) → nie durch die Tür, nie ein still falscher Index`, async () => {
        const r = await frischStart(key, vorher);
        const mitB = { ...vorher, [kb]: bertAlt };
        expect(await bSchreibt(key, mitB)).toHaveLength(1);
        G.protokoll.length = 0;
        const { positionsUmbau } = await import("../../lib/umzug/d6Ziele.js");
        let e;
        if (key === "state:conf2" && geste === "dup") {
          const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
          e = await bestaetigungRepository.bloeckeVerschieben(W, 3).then(() => null, (z) => z);
        } else if (key === "state:conf2" && geste === "zeile") {
          const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
          e = await bestaetigungRepository.zeileEntfernt(W, 3, 0, "R9-Bank").then(() => null, (z) => z);
        } else if (key === "state:durchfuehrung" && geste === "dup") {
          const { duplikationSchreiben } = await import("../../lib/duplikationSchreiben.js");
          const [erg] = await duplikationSchreiben([[key, { ...r, [ka]: nachher[ka] }]], { [key]: r });
          e = erg.status === "rejected" ? erg.reason : null;
        } else {
          e = await positionsUmbau(() => S.sSet(key, { ...r, [ka]: nachher[ka] })).then(() => null, (z) => z);
        }
        const w = (await zeile(key)).wert;
        expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "Umnummerierung nicht durch die Tür").toEqual([]);
        // entweder Kollision (nichts umnummeriert, B steht) oder die Umnummerierung hat B MITgenommen
        if (e) {
          expect(e.kollision, nachweis(e)).toBe(true);
          expect(w).toEqual(mitB);
        } else {
          expect(w[kb].schichten[g.alt], "Bert darf nicht still am alten Index stehen : " + JSON.stringify(w)).toBeUndefined();
        }
      });
    }
  }

  it("R9c conf2 : Änderung an einem Index, den der Eintrag schon trägt, bleibt je Zeile ; die Umnummerierung hat den Eintrag geändert → Kollision über `alt`", async () => {
    const key = "state:conf2";
    const vorher = { [ka]: { schichten: { "b3:t1": "offen" } }, [kb]: { schichten: { "b1:t1": "offen" } } };   // Nachbar : Erzeugungsbasis (KERN v2c ⑤)
    const r = await frischStart(key, vorher);
    expect(await bSchreibt(key, { [ka]: { schichten: { "b4:t1": "offen" } }, [kb]: vorher[kb] })).toHaveLength(1);
    G.protokoll.length = 0;
    const e = await S.sSet(key, { ...r, [ka]: { schichten: { "b3:t1": "bestaetigt" } } }).then(() => null, (z) => z);
    expect(e && e.zeilenKonflikt, nachweis(e)).toEqual({ teil: "", id: ka });
    expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen").length, "je Zeile").toBeGreaterThan(0);
  });

  it("R9d Grep : jede Umnummerierung läuft in positionsUmbau", () => {
    const lies = (p) => fs.readFileSync(new URL("../../" + p, import.meta.url), "utf8");
    expect(lies("lib/baustelleCascade.js")).toMatch(/positionsUmbau\(\(\) => lotSchreiben\(/);
    expect(lies("lib/duplikationSchreiben.js")).toMatch(/return positionsUmbau\(\(\) => Promise\.allSettled/);
    const rep = lies("modules/bestaetigung/repository.js");
    expect(rep.match(/positionsUmbau\(\(\) => sSet\(CONF2_KEY/g) || []).toHaveLength(3);
    expect(lies("legacy/App.jsx")).toMatch(/positionsUmbau\(\(\)=>sSeriell\("state:durchfuehrung"/);
  });
});
