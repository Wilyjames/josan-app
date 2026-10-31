// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201, Deploy « KV-PLAN
//  Étape 6 ») — DOMÄNE lohnsaetze : SCHREIB-TÜR JE ZEILE.
//  PGlite, alle Migrationen, Spiegel lohnsaetze/dossiers an ; Browser =
//  echtes supabase.js + storage.js gegen die PostgREST-Nachbildung.
//   (a) zwei Geräte, dieselbe gelesene Version, VERSCHIEDENE Personen →
//       beide bleiben, 0 Kollisionen, kein Schreiben des ganzen Werts ;
//   (b) zwei Geräte, DIESELBE Person → Kollision erkannt (teil/id genannt),
//       nichts überschrieben, kein Rückfall auf den ganzen Wert ;
//   (c) zwei Domänen gleichzeitig (lohnsaetze je Zeile, dossiers ganz) →
//       keine Wechselwirkung ;
//   (d) Schalter AUS → heutiger Weg, Tür schreibt nichts, Text zeichengleich ;
//   (e) Parität : Zeilen = KV-Kopie (kv_lese_paritaet), je Zeile geprüft ;
//   (f) Rechte : wer den Schlüssel nicht ändern darf, schreibt auch keine
//       Zeile ; anon ohne Zugang ; INVOKER ; role_permissions unberührt ;
//   (g) Abnahme Deploy ①: kein Schreibweg auf state:lohnsaetze an der Tür
//       vorbei (setTeil / setMitEntfernen / eigen / direkte REST-Schreibung).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MIG = "supabase/migrations/20261031153300_umzug_u3_lohnsaetze_schreib_zeile.sql";
const A = "00000000-0000-4000-8000-000000003a01";
const B = "00000000-0000-4000-8000-000000003b02";
const MA = "00000000-0000-4000-8000-000000003c03";
const LK = "state:lohnsaetze", DK = "state:dossiers";
const W0 = () => ({
  loehne: { m1: { std: 14.5, VA: 2.25 }, m2: { std: 15.1234 }, m3: { std: 13 } },
  funktionsZusaetze: { VA: 1 }, zuschlaege: { nacht: 25, sonntag: 50 }, vma: { lohnart: 900, satz: 14 },
});
const dos = (i, extra = {}) => ({ id: "do-" + i, nr: "D-" + i, faktId: "f-" + i, woche: "KW44", version: 1, stand: "offen", verlauf: [], ...extra });

const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const zeile = async (key = LK) => { const r = await roh("select value, version from public.app_state where key = $1", [key]); return { wert: JSON.parse(r[0].value), text: r[0].value, v: Number(r[0].version) }; };
const zeilen = async () => Object.fromEntries((await admin("select teil, eintrag_id, daten from public.lohnsatz_kv_eintraege where quelle = $1 order by 1, 2", [LK]))
  .map((z) => [z.teil + "|" + z.eintrag_id, z.daten]));
const paritaet = async () => (await admin("select public.kv_lese_paritaet('lohnsaetze', false) p", []))[0].p;
const tuer = () => G.protokoll.filter((p) => p.rpc === "kv_zeile_schreiben");
const ganz = (key = LK) => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select" && (!p.key || p.key === key));
const alsText = (z) => z.map((x) => ({ ...x, neu: x.neu == null ? null : JSON.stringify(x.neu) }));
// Gerät B (oder ein anderes Konto) ruft die Tür direkt, mit seinen Rechten
async function alsKonto(sub, fn) {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return await fn(); } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
}
const tuerB = (zl, basis, sub = B, key = LK) => alsKonto(sub, async () => {
  try { return (await roh("select public.kv_zeile_schreiben($1, $2::jsonb, $3) r", [key, JSON.stringify(alsText(zl)), basis]))[0].r; }
  catch (e) { return { fehler: e.code || e.message }; }
});
const schalter = async (karte) => {
  BF._readFromFuerBank(karte);   // die Karte DIESES Browsers ; der Server liest app_config
  await admin(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
     on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte || {})]);
};
const AN = { "schreib_zeile.lohnsaetze": "an" };

let S, SP, BF;
const frisch = async (wert = W0(), key = LK) => {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
  S._resetFuerTests && S._resetFuerTests();
  SP && window.storage._zeileFuerBank && window.storage._zeileFuerBank();
  return S.sGet(key, null, { frisch: true });
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh(`insert into public.mitarbeiter (name, source_key) values ('Probe Person', 'u3-ma')`);
  for (const [id, mail, drole] of [[A, "a@u3.test", "master"], [B, "b@u3.test", "master"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, mail, drole]);
  }
  await roh("insert into auth.users (id, email) values ($1, 'ma@u3.test')", [MA]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@u3.test', 'mitarbeiter', 'u3-ma', 'Probe Person')", [MA]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"lohnsaetze":"an","dossiers":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [LK, JSON.stringify(W0())]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [DK, JSON.stringify([dos(1), dos(2)])]);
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
  SP = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  BF = await import("../../data/backendFlag.js");
  await ruhe();   // die dynamischen Importe am Ende von supabase.js
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("K1-UMZUG-U3 · lohnsaetze · Schreib-Tür je Zeile", { timeout: 180000 }, () => {
  it("Manifest : neue Migration mit Kopf, Tür, Schalter, Rollback ; INVOKER ; kein Recht berührt", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), MIG), "utf8");
    for (const s of ["MANIFEST", "ROLLBACK", "schreib_zeile.lohnsaetze", "security invoker", "kv_eintraege_setzen"]) expect(sql).toContain(s);
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|(insert into|update|delete from) public\.app_config/i);
    expect(code).not.toMatch(/(insert into|update|delete from) public\.(app_state|lohnsatz_kv_eintraege|lohn_stundensaetze)\b/i);
  });

  it("(a) zwei Geräte, dieselbe Version, VERSCHIEDENE Personen → beide bleiben, 0 Kollisionen, kein ganzer Wert", async () => {
    await schalter(AN);
    const w = await frisch();
    const { v } = await zeile();
    // Gerät B : m2 über die Tür, auf derselben gelesenen Version
    const m2 = { std: 15.5 };
    expect(await tuerB([{ teil: "loehne", id: "m2", alt: w.loehne.m2, neu: m2 }], v)).toEqual({ ok: true, version: v + 1, zeilen: 1 });
    // Gerät A (Browser) : m1, gebaut auf dem alten Stand
    G.protokoll.length = 0;
    const m1 = { std: 14.75, VA: 2.25 };
    await S.sSet(LK, { ...w, loehne: { ...w.loehne, m1 } });
    expect(tuer().map((p) => p.status)).toEqual([200]);
    expect(ganz(), "keine Schreibung des ganzen Werts").toEqual([]);
    const z = await zeile();
    expect(z.v).toBe(v + 2);
    expect(z.wert).toEqual({ ...W0(), loehne: { m1, m2, m3: { std: 13 } } });
    expect(await S.sGet(LK, null), "nach cas fiche neu gelesen").toEqual(z.wert);
    const t = await zeilen();
    expect(t["loehne|m1"]).toEqual(m1);
    expect(t["loehne|m2"]).toEqual(m2);
    // die nächste Geste : genaue Version, ohne Neulesen, der Eintrag des anderen bleibt
    G.protokoll.length = 0;
    await S.sSet(LK, { ...z.wert, vma: { lohnart: 900, satz: 15 } });
    const z2 = await zeile();
    expect(z2.wert.loehne.m2).toEqual(m2);
    expect(z2.wert.vma).toEqual({ lohnart: 900, satz: 15 });
    expect(z2.text, "der Text ist der des Browsers").toBe(JSON.stringify({ ...z.wert, vma: { lohnart: 900, satz: 15 } }));
    expect(tuer()).toHaveLength(1);
    expect(ganz()).toEqual([]);
    expect((await zeilen())["vma|"]).toEqual({ lohnart: 900, satz: 15 });
  });

  it("(b) zwei Geräte, DIESELBE Person → Kollision erkannt und genannt, nichts überschrieben, kein Rückfall", async () => {
    await schalter(AN);
    const w = await frisch();
    const { v } = await zeile();
    const vonB = { std: 16 };
    expect(await tuerB([{ teil: "loehne", id: "m1", alt: w.loehne.m1, neu: vonB }], v)).toMatchObject({ ok: true });
    const vorher = await zeile();
    const zVorher = await zeilen();
    G.protokoll.length = 0;
    const e = await S.sSet(LK, { ...w, loehne: { ...w.loehne, m1: { std: 17, VA: 2.25 } } }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(tuer().map((p) => p.status)).toEqual([200]);
    expect(ganz(), "kein Rückfall auf den ganzen Wert").toEqual([]);
    expect(await zeile()).toEqual(vorher);
    expect(await zeilen()).toEqual(zVorher);
    expect((await zeile()).wert.loehne.m1).toEqual(vonB);
    // Server : die Tür nennt die Zeile ; die andere Zeile im selben Aufruf geht NICHT durch (alles oder nichts)
    const r = await tuerB([{ teil: "loehne", id: "m3", alt: w.loehne.m3, neu: { std: 1 } }, { teil: "loehne", id: "m1", alt: w.loehne.m1, neu: { std: 18 } }], v, A);
    expect(r).toEqual({ ok: false, grund: "kollision", teil: "loehne", id: "m1" });
    expect(await zeile()).toEqual(vorher);
    // gleichzeitig angelegt : dieselbe neue Person zweimal → die zweite ist eine Kollision
    expect(await tuerB([{ teil: "loehne", id: "m9", alt: null, neu: { std: 12 } }], vorher.v)).toMatchObject({ ok: true });
    expect(await tuerB([{ teil: "loehne", id: "m9", alt: null, neu: { std: 13 } }], vorher.v, A)).toMatchObject({ ok: false, grund: "kollision", id: "m9" });
    expect((await zeile()).wert.loehne.m9).toEqual({ std: 12 });
  });

  it("(c) zwei Domänen gleichzeitig : lohnsaetze je Zeile, dossiers ganz → keine Wechselwirkung", async () => {
    await schalter(AN);
    const w = await frisch();
    const l = await zeile(LK), d = await zeile(DK);
    const dVorher = await admin("select id, daten from public.dossiers order by id", []);
    const ra = await tuerB([{ teil: "loehne", id: "m3", alt: w.loehne.m3, neu: { std: 13.5 } }], l.v);
    const neuD = JSON.stringify([dos(1, { stand: "erledigt" }), dos(2)]);
    const rd = await alsKonto(B, async () => (await roh("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [DK, neuD, d.v])).length);
    expect(ra).toMatchObject({ ok: true, version: l.v + 1 });
    expect(rd).toBe(1);
    expect((await zeile(DK)).text).toBe(neuD);
    expect((await zeile(LK)).wert.loehne.m3).toEqual({ std: 13.5 });
    const dNach = await admin("select id, daten from public.dossiers order by id", []);
    expect(dNach.find((x) => x.id === "do-1").daten.stand).toBe("erledigt");
    expect(dNach.length).toBe(dVorher.length);
    // die Lohnzeilen tragen nur state:lohnsaetze, die Dossier-Schreibung hat keine angefasst
    expect((await admin("select count(*)::int n from public.lohnsatz_kv_eintraege where quelle <> $1", [LK]))[0].n).toBe(0);
    // die Tür nimmt keinen fremden Schlüssel
    expect(await tuerB([{ id: "do-1", alt: dos(1), neu: dos(1) }], d.v, B, DK)).toEqual({ fehler: "22023" });
  });

  it("(d) Schalter AUS → heutiger Weg zeichengleich, Tür wird nicht gerufen und schreibt selbst nichts", async () => {
    for (const karte of [{}, { "schreib_zeile.lohnsaetze": "aus" }, { "schreib_zeile.lohnsaetze": "AN" }, { "lohnsaetze:cas": "schluessel" }]) {
      await schalter(karte);
      const w = await frisch();
      const { v } = await zeile();
      // die Tür am Server : nichts geschrieben
      expect(await tuerB([{ teil: "loehne", id: "m1", alt: w.loehne.m1, neu: { std: 1 } }], v)).toEqual({ ok: false, grund: "schalter_aus" });
      expect((await zeile()).v).toBe(v);
      // der Browser : der ganze Wert wie heute, genau ein REST-Update, Text zeichengleich
      G.protokoll.length = 0;
      const neu = { ...w, loehne: { ...w.loehne, m1: { std: 14.9, VA: 2.25 } } };
      await S.sSet(LK, neu);
      expect(tuer(), JSON.stringify(karte)).toEqual([]);
      expect(ganz().map((p) => [p.op, p.status])).toEqual([["update", 200]]);
      expect((await zeile()).text).toBe(JSON.stringify(neu));
      // und ein fremder Eintrag auf bewegter Version : die Kollision von heute
      await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify({ ...neu, loehne: { ...neu.loehne, m2: { std: 1 } } }), LK]);
      const e = await S.sSet(LK, { ...neu, loehne: { ...neu.loehne, m3: { std: 2 } } }).then(() => null, (x) => x);
      expect(e && e.kollision, String(e)).toBe(true);
    }
    // Spiegel aus : die Tür schreibt auch mit Schalter nicht
    await schalter(AN);
    await admin(`update public.app_config set value = value || '{"lohnsaetze":"aus"}'::jsonb where key = 'kv_spiegel'`);
    const w = await frisch();
    const { v } = await zeile();
    expect(await tuerB([{ teil: "loehne", id: "m1", alt: w.loehne.m1, neu: { std: 1 } }], v)).toEqual({ ok: false, grund: "spiegel_aus" });
    expect((await zeile()).v).toBe(v);
    await admin(`update public.app_config set value = value || '{"lohnsaetze":"an"}'::jsonb where key = 'kv_spiegel'`);
  });

  it("(e) Parität : Zeilen = KV-Kopie nach Schreiben, Anlegen, Entfernen und Wert-Teilen", async () => {
    await schalter(AN);
    const w = await frisch();
    await admin("select public.kv_lese_paritaet('lohnsaetze', true)");
    const { v } = await zeile();
    expect(await tuerB([
      { teil: "loehne", id: "m4", alt: null, neu: { std: 12.25 } },
      { teil: "loehne", id: "m3", alt: w.loehne.m3, neu: null },
      { teil: "zuschlaege", alt: w.zuschlaege, neu: { nacht: 30, sonntag: 50 } },
      { teil: "funktionsZusaetze", alt: w.funktionsZusaetze, neu: { VA: 1.25, SAKRA: 0.5 } },
    ], v)).toMatchObject({ ok: true, version: v + 1, zeilen: 4 });
    const t = await zeilen();
    expect(t["loehne|m4"]).toEqual({ std: 12.25 });
    expect(t["loehne|m3"]).toBeUndefined();
    expect(t["zuschlaege|"]).toEqual({ nacht: 30, sonntag: 50 });
    const p = await paritaet();
    expect(p).toMatchObject({ schluessel: 1, abweichend: 0, unlesbar: 0 });
    expect(p.fehlt ?? 0).toBe(0);
    expect(p.ueberzaehlig ?? 0).toBe(0);
    // weicht die Zeile nach dem Schreiben ab (Spiegel schreibt nicht), rollt die Tür ALLES zurück
    await admin("create or replace function public.u3_kaputt() returns trigger language plpgsql as $$ begin return null; end $$");
    await admin("create trigger u3_kaputt before insert or update on public.lohnsatz_kv_eintraege for each row execute function public.u3_kaputt()");
    try {
      const vor = await zeile();
      expect(await tuerB([{ teil: "loehne", id: "m1", alt: vor.wert.loehne.m1, neu: { std: 99 } }], vor.v)).toEqual({ ok: false, grund: "spiegel_fehler" });
      expect(await zeile()).toEqual(vor);
    } finally { await admin("drop trigger u3_kaputt on public.lohnsatz_kv_eintraege; drop function public.u3_kaputt()"); }
  });

  it("(f) Rechte : Mitarbeiter ohne Schreibrecht → refus, nichts geschrieben ; anon ohne Zugang ; INVOKER", async () => {
    await schalter(AN);
    const w = await frisch();
    const vor = await zeile();
    const r = await tuerB([{ teil: "loehne", id: "m1", alt: w.loehne.m1, neu: { std: 1 } }], vor.v, MA);
    expect(r.ok === true, JSON.stringify(r)).toBe(false);
    expect(await zeile()).toEqual(vor);
    const anon = await admin(`select has_function_privilege('anon', 'public.kv_zeile_schreiben(text, jsonb, bigint)', 'execute') a,
      has_function_privilege('anon', 'public.kv_schreib_zeile_gleich(text, text, text, text, text)', 'execute') b`, []);
    expect(anon[0]).toEqual({ a: false, b: false });
    const def = await admin("select prosecdef from pg_proc where proname = 'kv_zeile_schreiben'", []);
    expect(def[0].prosecdef).toBe(false);
    // die Zeilentabelle bleibt ohne Schreib-Policy (nur der Spiegel schreibt)
    const pol = await admin("select cmd from pg_policies where tablename = 'lohnsatz_kv_eintraege'", []);
    expect(pol.map((x) => x.cmd)).toEqual(["SELECT"]);
  });

  it("(g) Abnahme Deploy ① : kein Schreibweg auf state:lohnsaetze an der Tür vorbei", () => {
    const src = path.join(process.cwd(), "src");
    const dateien = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) { if (n.name !== "__tests__" && n.name !== "diagnose") lauf(p); }
      else if (/\.(js|jsx|mjs)$/.test(n.name) && !/\.test\./.test(n.name)) dateien.push(p);
    } };
    lauf(src);
    const umgehen = [];
    for (const f of dateien) {
      const t = fs.readFileSync(f, "utf8").split("\n");
      t.forEach((zeile, i) => {
        if (!/state:lohnsaetze|LOHNSAETZE_KEY/.test(zeile)) return;
        if (/setTeil|setMitEntfernen|eigenSchreiben|app_state_eigen_schreiben|from\(["']app_state["']\)\.(update|upsert|insert)/.test(zeile))
          umgehen.push(path.relative(process.cwd(), f) + ":" + (i + 1));
      });
    }
    expect(umgehen).toEqual([]);
    // jeder Browser-Schreibweg des Schlüssels geht über sSet → window.storage.set, das die Tür trägt
    const eigen = fs.readFileSync(path.join(src, "lib", "kvEigen.js"), "utf8");
    expect(eigen).not.toContain('"state:lohnsaetze"');
    const kve = fs.readFileSync(path.join(src, "lib", "kvEintraege.js"), "utf8");
    expect(kve).toContain("/^state:lohnsaetze$/");
    const sb = fs.readFileSync(path.join(src, "supabase.js"), "utf8");
    expect(sb.lastIndexOf("kv_zeile_schreiben")).toBeGreaterThan(sb.lastIndexOf("teilRueckfallSet"));
  });
});
