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
// ERWARTET ROT bis zum neuen KERN (NACHTRAG KERN.txt, Review U1) — als it.fails geführt :
// wird einer davon grün, schlägt die Bank an (dann von der Liste nehmen).
//  (f) zeitbefunde : Entfernen über die Tür (Listen-Wache, Nachtrag 7) ;
//  (g) generische Tür ohne RPC fällt nicht auf ZEILE_BLOB zurück (Nachtrag 8) ;
//  (h) generische Tür ohne `nachsenden` : die Schlange sendet den Blob (Verlust fremder Änderung).
const GENERISCH = FAELLE.filter((f) => !f.menge).map((f) => f.key);
const KERN_ROT = Object.freeze(new Set([
  "(f) state:zeitbefunde",
  ...GENERISCH.map((k) => "(g) " + k),
  ...GENERISCH.map((k) => "(h) " + k),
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
const AN = (key) => ({ ["schreib_zeile." + D6_ZIELE[key].domaene]: "ein" });
const start = async (f, an) => {
  await schalter(an ? AN(f.key) : null);
  await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(f.start()), f.key]);
  S._resetFuerTests && S._resetFuerTests();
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
    it("(a) zwei Geräte, VERSCHIEDENE Einträge → beide bleiben, 0 Kollision, nicht der ganze Wert", async () => {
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

    it("(b) DERSELBE Eintrag → nie still verloren : Kollision für diese Zeile, oder die Fassung von B steht", async () => {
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

    it("(e) Querschreiber (Kaskade / Backup-Reset / Demo : sSet des ganzen neuen Werts) bei EIN → keine Blob-Schreibung", async () => {
      await start(f, true);
      G.protokoll.length = 0;
      const leer = Array.isArray(f.start()) ? [] : {};
      if (f.key === "state:zeitbefunde") {
        // Listen-Wache : Entfernen nur ANGEKÜNDIGT (Lösch-Geste) → der heutige Weg, bis der KERN ankündigt
        const e = await S.sSet(f.key, leer, { entfernen: f.ids }).then(() => null, (x) => x);
        expect(nachweis(e)).toBeNull();
        expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "nicht durch die Tür").toEqual([]);
        expect((await zeile(f.key)).wert).toEqual(leer);
        // ohne Ankündigung : verweigert wie heute, nichts entfernt
        await start(f, true);
        const e2 = await S.sSet(f.key, leer).then(() => null, (x) => x);
        expect(nachweis(e2)).toMatch(/schrumpfen_verboten|abgelehnt|Kollision/);
        expect((await zeile(f.key)).wert).toEqual(f.start());
        return;
      }
      const e = await S.sSet(f.key, leer).then(() => null, (x) => x);
      expect(nachweis(e)).toBeNull();
      expect(ganz(f.key), "kein ganzer Wert").toEqual([]);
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
      const fn = f.menge ? "plan_index_setzen(jsonb, jsonb)" : "kv_zeilen_setzen(text, jsonb)";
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
