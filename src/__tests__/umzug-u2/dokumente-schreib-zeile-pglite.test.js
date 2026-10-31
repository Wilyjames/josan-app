// ============================================================
//  K1-UMZUG-U2 · state:dokumente — JEDE FICHE IHRE ZEILE (Migration
//  20261031171200, supabase.js Dateiende, lib/dokument/zeilenPlan.js).
//  PGlite, alle Migrationen, Spiegel an, zwei Geräte (zwei Konten) :
//   (a) gleichzeitig zwei VERSCHIEDENE Fiches → beide bleiben, 0 Kollision ;
//   (b) dieselbe Fiche → Konflikt erkannt, nichts still verloren
//       (auch : zwei Geburten in derselben Kette) ;
//   (c) zwei Domänen gleichzeitig (state:dokumente + state:dossiers) → keine
//       Wechselwirkung ;
//   (d) Schalter AUS → heute : die Tür schreibt nichts, der Client ruft sie
//       nicht, dieselben Aufrufe wie vorher ;
//   (e) Parität : Zeilen (ausgangsdokumente) = KV-Kopie, zeile_stand zählt.
//  Dazu der Weg im Browser : supabase.js + storage.js echt, Schalter an.
//  Vorher (Basis 6da8927e0) ROT : die Tür fehlt, (a) kollidiert.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
import { dokZeilenPlan } from "../../lib/dokument/zeilenPlan.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "00000000-0000-4000-8000-0000000a2201";
const B = "00000000-0000-4000-8000-0000000b2202";
const KEY = "state:dokumente";
const DOSS = "state:dossiers";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
// ein Gerät = ein Konto, das die Tür direkt ruft (wie PostgREST)
const als = async (sub, text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(text, p)).rows; } finally { await G.db.exec("reset role"); }
};
const tuerAls = async (sub, aend, v) => (await als(sub, "select public.dokumente_zeilen_schreiben($1, $2::jsonb, $3) r", [KEY, JSON.stringify(aend), v]))[0].r;
const setzenAls = async (sub, d, v) => (await als(sub, "select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(d), v]))[0].r;
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-00" + i,
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const zeile = async (k = KEY) => { const r = await roh("select value, version from public.app_state where key = $1", [k]); return { liste: JSON.parse(r[0].value), v: Number(r[0].version), text: r[0].value }; };
const setze = (liste, d) => { const i = liste.findIndex((x) => x.id === d.id); if (i < 0) return [...liste, d]; const k = liste.slice(); k[i] = d; return k; };
const aend = (alt, neu) => ({ id: neu.id, alt, neu: JSON.stringify(neu) });
const schalter = (an) => admin(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"dokumente:schreib_zeile":"an"}'::jsonb)
     on conflict (key) do update set value = excluded.value`
  : "delete from public.app_config where key = 'read_from'");
const start = async (liste = [dok(1), dok(2), dok(3)]) => {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(liste), KEY]);
  return zeile();
};
// (e) Parität : jede Fiche der KV-Kopie = ihre Zeile, und keine Zeile mehr
const paritaet = async () => {
  const { liste } = await zeile();
  const zeilen = await roh("select id, daten from public.ausgangsdokumente order by id");
  expect(zeilen.map((z) => z.id)).toEqual(liste.map((d) => d.id).sort());
  for (const d of liste) expect(zeilen.find((z) => z.id === d.id).daten, d.id).toEqual(d);
};
const ausstand = () => roh("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'dokumente'");

let S; let flag;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, m] of [[A, "a@u2.test"], [B, "b@u2.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, m]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, m]);
  }
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [DOSS, JSON.stringify([{ id: "d-1", nr: 1, faktId: "f-1", text: "x" }])]);
  await roh("select public.kv_spiegel_angleichen('dokumente', true)");
  await roh("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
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
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  flag = await import("../../data/backendFlag.js");
  S.setDemo(false);
  await ruhe();
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("U2 · dokumente · Zeilen-Tür (Server, zwei Geräte)", () => {
  it("(a) zwei Geräte, zwei VERSCHIEDENE Fiches, beide auf derselben Version → beide bleiben, 0 Kollision", async () => {
    await schalter(true);
    const { v } = await start();
    const a1 = dok(1, { zustand: "unterschrieben" });
    const b2 = dok(2, { zustand: "gesendet" });
    const ra = await tuerAls(A, [aend(dok(1), a1)], v);
    const rb = await tuerAls(B, [aend(dok(2), b2)], v);
    expect(ra).toMatchObject({ ok: true, version: v + 1 });
    expect(ra.cas, "A schrieb auf seiner Version : kein Neulesen").toBeUndefined();
    expect(rb).toMatchObject({ ok: true, version: v + 2, cas: "fiche" });
    const z = await zeile();
    expect(z.liste).toEqual([a1, b2, dok(3)]);
    expect(await ausstand()).toEqual([{ n: 0 }]);
    await paritaet();
  });

  it("(a′) Gegenprobe : der Weg von heute (dokument_setzen, CAS der ganzen Zeile) kollidiert in derselben Lage", async () => {
    await schalter(false);
    const { v } = await start();
    expect(await setzenAls(A, dok(1, { zustand: "unterschrieben" }), v)).toMatchObject({ ok: true });
    expect(await setzenAls(B, dok(2, { zustand: "gesendet" }), v)).toEqual({ ok: false, grund: "kollision" });
  });

  it("(b) dieselbe Fiche → Konflikt erkannt, der erste Stand bleibt, nichts geschrieben", async () => {
    await schalter(true);
    const { v } = await start();
    const a3 = dok(3, { zustand: "unterschrieben" });
    expect(await tuerAls(A, [aend(dok(3), a3)], v)).toMatchObject({ ok: true });
    const vorher = await zeile();
    const stand = (await roh("select zeile_stand from public.ausgangsdokumente where id = 'dok-3'"))[0].zeile_stand;
    const rb = await tuerAls(B, [aend(dok(2), dok(2, { zustand: "x" })), aend(dok(3), dok(3, { zustand: "abgelehnt" }))], v);
    expect(rb).toMatchObject({ ok: false, grund: "konflikt", id: "dok-3", stand: Number(stand) });
    expect(await zeile(), "auch dok-2 desselben Aufrufs ist NICHT geschrieben").toEqual(vorher);
    await paritaet();
  });

  it("(b′) zwei Geburten in derselben Kette (gleicher Vorgänger) → die zweite ist ein Konflikt ; eine fremde Kette geht durch", async () => {
    await schalter(true);
    const { v } = await start();
    const n1 = dok(11, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    const n2 = dok(12, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    const andere = dok(13, { wurzel: "dok-2", vorgaenger: "dok-2", version: 2, vorlage: dok(2).vorlage });
    expect(await tuerAls(A, [aend(null, n1)], v)).toMatchObject({ ok: true });
    expect(await tuerAls(B, [aend(null, n2)], v)).toMatchObject({ ok: false, grund: "konflikt", id: "dok-12", geburt: true });
    expect(await tuerAls(B, [aend(null, andere)], v)).toMatchObject({ ok: true, cas: "fiche" });
    // dieselbe id zweimal geboren : die Zeile existiert → Konflikt
    expect(await tuerAls(B, [aend(null, n1)], v)).toMatchObject({ ok: false, grund: "konflikt", id: "dok-11" });
    const z = await zeile();
    expect(z.liste.map((d) => d.id)).toEqual(["dok-1", "dok-2", "dok-3", "dok-11", "dok-13"]);
    await paritaet();
  });

  it("(c) zwei Domänen gleichzeitig : dokumente über die Tür, dossiers über ihren Weg → keine Wechselwirkung", async () => {
    await schalter(true);
    const { v } = await start();
    const d0 = await zeile(DOSS);
    const dneu = [...d0.liste, { id: "d-2", nr: 2, faktId: "f-2", text: "y" }];
    const ra = await tuerAls(A, [aend(dok(1), dok(1, { zustand: "gesendet" }))], v);
    const rd = await als(B, "update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning version", [JSON.stringify(dneu), DOSS, d0.v]);
    const rb = await tuerAls(B, [aend(dok(2), dok(2, { zustand: "gesendet" }))], v);
    expect(ra).toMatchObject({ ok: true });
    expect(rd, "dossiers : ihr eigener CAS, unberührt von der Tür").toHaveLength(1);
    expect(rb).toMatchObject({ ok: true });
    expect((await zeile(DOSS)).liste).toEqual(dneu);
    expect((await zeile()).liste.map((d) => d.zustand)).toEqual(["gesendet", "gesendet", "Entwurf"]);
    await paritaet();
  });

  it("(d) Schalter AUS : die Tür schreibt nichts (grund aus)", async () => {
    await schalter(false);
    const vorher = await start();
    expect(await tuerAls(A, [aend(dok(1), dok(1, { zustand: "x" }))], vorher.v)).toEqual({ ok: false, grund: "aus" });
    expect(await zeile()).toEqual(vorher);
  });

  it("(e) Parität und Versionsfeld : jede Änderung zählt zeile_stand, gleiche Daten zählen nicht", async () => {
    await schalter(true);
    const { v } = await start();
    const s0 = Number((await roh("select zeile_stand from public.ausgangsdokumente where id = 'dok-1'"))[0].zeile_stand);
    const r = await tuerAls(A, [aend(dok(1), dok(1, { zustand: "neu" }))], v);
    expect(r.zeilen).toEqual([{ id: "dok-1", stand: s0 + 1 }]);
    await admin("update public.ausgangsdokumente set updated_at = now() where id = 'dok-1'");
    expect(Number((await roh("select zeile_stand from public.ausgangsdokumente where id = 'dok-1'"))[0].zeile_stand)).toBe(s0 + 1);
    await paritaet();
  });

  it("Plan : nur Geänderte ; entfernt / doppelt / unlesbar → kein Plan (heutiger Weg)", () => {
    const b = JSON.stringify([dok(1), dok(2)]);
    expect(dokZeilenPlan(b, JSON.stringify([dok(1), dok(2, { zustand: "x" }), dok(4)])).aenderungen.map((x) => [x.id, !!x.alt])).toEqual([["dok-2", true], ["dok-4", false]]);
    expect(dokZeilenPlan(b, JSON.stringify([dok(1)]))).toBeNull();
    expect(dokZeilenPlan(b, JSON.stringify([dok(1), dok(1), dok(2)]))).toBeNull();
    expect(dokZeilenPlan(b, b)).toBeNull();
    expect(dokZeilenPlan("{", b)).toBeNull();
  });
});

describe("U2 · dokumente · im Browser (supabase.js + storage.js echt)", () => {
  const tuer = () => G.protokoll.filter((p) => p.rpc === "dokumente_zeilen_schreiben");
  const alteTuer = () => G.protokoll.filter((p) => p.rpc === "dokument_setzen");
  const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");
  const lesen = async (an) => {
    flag._readFromFuerBank(an ? { "dokumente:schreib_zeile": "an" } : null);
    S._resetFuerTests && S._resetFuerTests();
    window.storage._dokZeileFuerBank && window.storage._dokZeileFuerBank();
    return S.sGet(KEY, [], { frisch: true });
  };

  it("(a) Schalter an : das andere Gerät schrieb eine ANDERE Fiche → 0 Kollision, nur die Fiche geht hinaus, beide bleiben", async () => {
    await schalter(true);
    await start();
    const liste = await lesen(true);
    const { v } = await zeile();
    const fremd = dok(1, { zustand: "abgelehnt" });
    expect(await tuerAls(B, [aend(dok(1), fremd)], v)).toMatchObject({ ok: true });
    G.protokoll.length = 0;
    const neu = dok(3, { zustand: "unterschrieben" });
    await S.sSet(KEY, setze(liste, neu), { dok: neu });
    expect(tuer().map((p) => p.status)).toEqual([200]);
    expect(alteTuer(), "nicht mehr der Weg mit dem CAS der ganzen Zeile").toEqual([]);
    expect(ganz(), "keine Schreibung der ganzen Liste").toEqual([]);
    const z = await zeile();
    expect(z.liste).toEqual([fremd, dok(2), neu]);
    expect(await S.sGet(KEY, []), "das Gerät liest die Wahrheit des Servers neu").toEqual(z.liste);
    await paritaet();
  });

  it("(a) eine Schreibung der GANZEN Liste (Kaskade, Sicherung, Duplikation : ohne `dok`) geht auch durch die Tür", async () => {
    await schalter(true);
    await start();
    const liste = await lesen(true);
    G.protokoll.length = 0;
    const neu = [dok(1, { zustand: "kaskade" }), dok(2), dok(3), dok(5)];
    await S.sSet(KEY, neu);
    expect(tuer().map((p) => p.status)).toEqual([200]);
    expect(ganz()).toEqual([]);
    expect((await zeile()).liste).toEqual(neu);
    expect(liste).toHaveLength(3);
    await paritaet();
  });

  it("(b) Schalter an : dieselbe Fiche → Kollision gemeldet, die Schreibung des anderen bleibt", async () => {
    await schalter(true);
    await start();
    const liste = await lesen(true);
    const { v } = await zeile();
    const fremd = dok(3, { zustand: "abgelehnt" });
    await tuerAls(B, [aend(dok(3), fremd)], v);
    const vorher = await zeile();
    const neu = dok(3, { zustand: "unterschrieben" });
    const e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(await zeile()).toEqual(vorher);
  });

  it("(d) Schalter AUS : dieselben Aufrufe wie heute (dokument_setzen), die Tür wird nie gerufen", async () => {
    await schalter(false);
    await start();
    const liste = await lesen(false);
    G.protokoll.length = 0;
    const neu = dok(2, { zustand: "gesendet" });
    await S.sSet(KEY, setze(liste, neu), { dok: neu });
    expect(tuer()).toEqual([]);
    expect(alteTuer().map((p) => p.status)).toEqual([200]);
    expect((await zeile()).liste).toEqual([dok(1), neu, dok(3)]);
    expect(window.storage._dokZeileFuerBank().size, "AUS : keine Basis behalten").toBe(0);
  });
});
