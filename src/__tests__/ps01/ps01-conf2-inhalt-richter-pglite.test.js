// ============================================================
//  PS-01 · lot ps01-conf2 (07.11.2026) — LE JUGE DU CONTENU de state:conf2 /
//  state:conf (20261107180000), ses refus ET ses écrivains légitimes.
//  Le banc de l'audit (ps01-ma-schreibt-conf2-selbst-pglite.test.js) prouve les
//  refus sur une semaine passée ; celui-ci prouve :
//   · que les chemins du client restent VERTS (antwort, wocheBestaetigen,
//     materialisiereLegacy, onLegacy v1, rattrapage des clés, rejeu hors ligne,
//     écritures de la Dispo) ;
//   · que les refus tiennent aussi sur une Schicht FUTURE (procuration, motif)
//     et que la fin se lit dans le PLAN, pas dans le snap du MA.
//  Dates relatives à aujourd'hui (Berlin) : « lundi » M = J − 3.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA = "00000000-0000-4000-8000-00000000f511";
const EL = "00000000-0000-4000-8000-00000000f512";
const MAID = "ma-probe-11";

const berlinTag = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d); // YYYY-MM-DD
const berlinUhr = (d) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagIndex = (iso, mon) => Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${mon}T12:00:00Z`)) / 86400000);
const ddmm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;

const HEUTE = berlinTag(new Date());
const MON = plusTage(HEUTE, -3);
const TAG = `${ddmm(MON)}-${ddmm(plusTage(MON, 6))}.${plusTage(MON, 6).slice(2, 4)}`;
const K = `${TAG}_hans probe`;
// Une Schicht du bloc 1 finie il y a une heure (rejeu hors ligne).
const ENDE = new Date(Date.now() - 3600000);
let RUECK_TAG = tagIndex(berlinTag(ENDE), MON);
const RUECK_BIS = berlinUhr(ENDE);
if (RUECK_BIS === "00:00") RUECK_TAG -= 1;
const RUECK_SK = `b1:t${RUECK_TAG}:p0`;

const tage = (u) => Array.from({ length: 7 }, (_, d) => [u[d] || ""]);
const PLAN = {
  tag: TAG, monday: MON,
  blocks: [
    // t0 : J−3 sans heure · t1 : J−2 07-15 · t5 : J+2 07-15 · t6 : J+3 sans heure
    { a: "", rn: "", t: Array(7).fill("Probe"), d: tage({ 1: "07:00-15:00", 5: "07:00-15:00" }) },
    { a: "", rn: "", t: Array(7).fill("Probe"), d: tage({ [RUECK_TAG]: `00:00-${RUECK_BIS}` }) },
  ],
};
const snapVon = (d, u = "07:00-15:00") => ({ d: plusTage(MON, d), u, b: "Probe", t: "", f: "" });
const jetzt = () => new Date().toISOString();

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const alsMa = (fn) => als(MA, "mitarbeiter", fn);
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const lesen = async (key) => JSON.parse((await q("select value from public.app_state where key=$1", [key]))[0].value);
const setzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const maConf2 = (wert) => alsMa(() => q("update public.app_state set value = $1 where key = 'state:conf2'", [JSON.stringify(wert)]));
const maConf = (wert) => alsMa(() => q("update public.app_state set value = $1 where key = 'state:conf'", [JSON.stringify(wert)]));

const ANDERER = { [`${TAG}_udo probe`]: { ts: "2026-01-01T00:00:00.000Z", schichten: { "b0:t1:p1": { st: "bestaetigt", ts: "2026-01-01T00:00:00.000Z" } } } };
const BASIS = () => ({ ...ANDERER,
  [K]: { ts: "2026-01-01T00:00:00.000Z", schichten: {
    "b0:t1:p0": { st: "offen", ts: "2026-01-01T00:00:00.000Z" },
    "b0:t5:p0": { st: "offen", ts: "2026-01-01T00:00:00.000Z" } } } });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`insert into auth.users (id, email) values ('${MA}', 'hans11@probe.test'), ('${EL}', 'el11@probe.test');
    insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ('${MA}', 'hans11@probe.test', 'mitarbeiter', '${MAID}', true);
    insert into public.profiles (id, email, role, rolle, aktiv) values ('${EL}', 'el11@probe.test', 'disposition', 'einsatzleiter'::public.rolle, true);`);
  await setzen("app:stammdaten", { mitarbeiter: [{ id: MAID, name: "Hans Probe", email: "hans11@probe.test" }] });
  await setzen(`plan:week:${TAG}`, PLAN);
}, 300000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await setzen("state:conf2", BASIS()); await setzen("state:conf", {}); });

describe("PS-01 · les écrivains légitimes restent verts", () => {
  it("antwort : le MA confirme sa Schicht FUTURE (snap réel, ts maintenant)", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t5:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app", v: "fp", snap: snapVon(5) };
    c[K].ts = jetzt();
    expect(await fehler(maConf2(c))).toBeNull();
    expect((await lesen("state:conf2"))[K].schichten["b0:t5:p0"].st).toBe("bestaetigt");
  });

  it("antwort : le MA refuse sa Schicht future AVEC motif", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t5:p0"] = { st: "abgelehnt", ts: jetzt(), quelle: "app", grund: "Arzttermin" };
    expect(await fehler(maConf2(c))).toBeNull();
  });

  it("wocheBestaetigen : plusieurs Schichten futures (avec et sans heure au plan) + gedeckt", async () => {
    const c = await lesen("state:conf2"); const ts = jetzt();
    c[K].schichten["b0:t5:p0"] = { st: "bestaetigt", ts, quelle: "app", v: "a", snap: snapVon(5) };
    c[K].schichten["b0:t6:p0"] = { st: "bestaetigt", ts, quelle: "app", v: "b", snap: snapVon(6, "") };
    c[K].gedeckt = { am: ts, schluessel: Object.keys(c[K].schichten) };
    expect(await fehler(maConf2(c))).toBeNull();
  });

  it("materialisiereLegacy : la v1 de la Dispo recopiée sur les Schichten PASSÉES de la semaine", async () => {
    const ts0 = "2026-01-02T08:00:00.000Z";
    await setzen("state:conf", { [K]: `${ts0}|whatsapp` });
    const c = { ...ANDERER };    // la clé n'existe pas encore dans conf2
    c[K] = { ts: jetzt(), schichten: {
      "b0:t0:p0": { st: "bestaetigt", ts: ts0, quelle: "whatsapp", v: "x", snap: snapVon(0, "") },
      "b0:t1:p0": { st: "bestaetigt", ts: ts0, quelle: "whatsapp", v: "y", snap: snapVon(1) },
      "b0:t5:p0": { st: "abgelehnt", ts: jetzt(), quelle: "app", grund: "krank" } } };
    await setzen("state:conf2", ANDERER);
    expect(await fehler(maConf2(c))).toBeNull();
  });

  it("onLegacy : v1 posée quand toutes les Schichten de conf2 sont vertes, puis retirée", async () => {
    await setzen("state:conf2", { ...ANDERER, [K]: { ts: jetzt(), schichten: {
      "b0:t1:p0": { st: "bestaetigt", ts: jetzt(), stellvertretend: true, erfasst_von: "EL Probe", grund: "Anruf", quelle: "telefon" },
      "b0:t5:p0": { st: "bestaetigt", ts: jetzt(), quelle: "app", v: "fp", snap: snapVon(5) } } } });
    expect(await fehler(maConf({ [K]: jetzt() }))).toBeNull();
    expect(await fehler(maConf({}))).toBeNull();
  });

  it("le MA réécrit sa clé (ts, gedeckt) sans toucher les Schichten passées, procuration ou refus ancien sans motif", async () => {
    const alt = { ...ANDERER, [K]: { ts: "2026-01-01T00:00:00.000Z", schichten: {
      "b0:t0:p0": { st: "abgelehnt", ts: "2026-01-01T00:00:00.000Z" },
      "b0:t1:p0": { st: "bestaetigt", ts: "2026-01-01T00:00:00.000Z", stellvertretend: true, erfasst_von: "EL Probe" } } } };
    await setzen("state:conf2", alt);
    const c = JSON.parse(JSON.stringify(alt));
    c[K].ts = jetzt(); c[K].gedeckt = { am: jetzt(), schluessel: ["b0:t0:p0", "b0:t1:p0"] };
    expect(await fehler(maConf2(c))).toBeNull();
  });

  it("rattrapage des clés : l'entrée passée déplacée sous la clé normalisée, identique", async () => {
    const roh = { ...ANDERER, [`${TAG}_Hans  Probe`]: { ts: "2026-01-01T00:00:00.000Z", schichten: {
      "b0:t1:p0": { st: "bestaetigt", ts: "2026-01-01T00:00:00.000Z" } } } };
    await setzen("state:conf2", roh);
    const c = { ...ANDERER, [K]: roh[`${TAG}_Hans  Probe`] };
    expect(await fehler(maConf2(c))).toBeNull();
  });

  it("rejeu hors ligne : réponse donnée AVANT la fin (finie il y a 1 h), arrivée maintenant", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten[RUECK_SK] = { st: "bestaetigt", ts: new Date(ENDE.getTime() - 1800000).toISOString(), quelle: "app" };
    expect(await fehler(maConf2(c))).toBeNull();
  });

  it("la Dispo (einsatzleiter) inscrit une procuration sur une Schicht passée", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "telefon", stellvertretend: true, erfasst_von: "EL Probe", grund: "Anruf" };
    expect(await fehler(als(EL, "einsatzleiter", () => q("update public.app_state set value = $1 where key = 'state:conf2'", [JSON.stringify(c)])))).toBeNull();
  });
});

describe("PS-01 · les refus du juge", () => {
  it("procuration sur une Schicht FUTURE → refus", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t5:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app", stellvertretend: true, erfasst_von: "EL" };
    expect(await fehler(maConf2(c))).toMatch(/stellvertretende/);
    c[K].schichten["b0:t5:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app", erfasst_von: "EL" };
    expect(await fehler(maConf2(c))).toMatch(/stellvertretende/);
    c[K].schichten["b0:t5:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app", stellvertretend: true };
    expect(await fehler(maConf2(c))).toMatch(/stellvertretende/);
    c[K].schichten["b0:t5:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app", stellvertretend: false };
    expect(await fehler(maConf2(c))).toBeNull();
  });

  it("refus sans motif (vide ou espaces) sur une Schicht future → refus", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t5:p0"] = { st: "abgelehnt", ts: jetzt(), quelle: "app" };
    expect(await fehler(maConf2(c))).toMatch(/Ablehnungsgrund/);
    c[K].schichten["b0:t5:p0"].grund = "   ";
    expect(await fehler(maConf2(c))).toMatch(/Ablehnungsgrund/);
  });

  it("la fin se lit au PLAN : Schicht passée avec un snap FUTUR forgé → refus", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app", v: "f", snap: snapVon(5) };
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
  });

  it("Schicht passée SANS heure au plan (fin = lendemain) → refus", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t0:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app" };
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
  });

  it("rejeu : ts antidaté de plus de 24 h → refus ; même Schicht répondue maintenant → refus", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: `${plusTage(MON, 1)}T05:00:00.000Z`, quelle: "app" };
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
    const d = await lesen("state:conf2");
    d[K].schichten[RUECK_SK] = { st: "bestaetigt", ts: jetzt(), quelle: "app" };
    expect(await fehler(maConf2(d))).toMatch(/vorbei/);
  });

  it("v/snap d'une Schicht passée « bestaetigt » réécrits (st inchangé) → refus ; retrait → refus", async () => {
    const alt = { ...ANDERER, [K]: { ts: "2026-01-01T00:00:00.000Z", schichten: {
      "b0:t1:p0": { st: "bestaetigt", ts: "2026-01-01T00:00:00.000Z", v: "alt", snap: snapVon(1, "06:00-14:00") } } } };
    await setzen("state:conf2", alt);
    const c = JSON.parse(JSON.stringify(alt));
    c[K].schichten["b0:t1:p0"].v = "neu"; c[K].schichten["b0:t1:p0"].snap = snapVon(1);
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
    delete c[K].schichten["b0:t1:p0"];
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
  });

  it("ts d'une Schicht passée RECULÉ (pour que la v1 l'emporte) → refus ; avancé, ou quelle changée → admis", async () => {
    const alt = { ...ANDERER, [K]: { ts: "2026-01-05T00:00:00.000Z", schichten: {
      "b0:t1:p0": { st: "abgelehnt", ts: "2026-01-05T00:00:00.000Z", grund: "Dispo", quelle: "whatsapp" } } } };
    await setzen("state:conf2", alt);
    const c = JSON.parse(JSON.stringify(alt));
    c[K].schichten["b0:t1:p0"].ts = "2026-01-01T00:00:00.000Z";
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
    c[K].schichten["b0:t1:p0"].ts = jetzt(); c[K].schichten["b0:t1:p0"].quelle = "app";
    expect(await fehler(maConf2(c))).toBeNull();
    await setzen("state:conf2", BASIS());
  });

  it("matérialisation forgée (ts ≠ v1 en base, ou sans v1) → refus", async () => {
    await setzen("state:conf2", ANDERER);
    await setzen("state:conf", { [K]: "2026-01-02T08:00:00.000Z|app" });
    const c = { ...ANDERER, [K]: { ts: jetzt(), schichten: { "b0:t1:p0": { st: "bestaetigt", ts: "2026-01-03T08:00:00.000Z", quelle: "app" } } } };
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
    await setzen("state:conf", {});
    c[K].schichten["b0:t1:p0"].ts = "2026-01-02T08:00:00.000Z";
    expect(await fehler(maConf2(c))).toMatch(/vorbei/);
  });

  it("upsert (insert … on conflict) d'une Schicht passée → refus", async () => {
    const c = await lesen("state:conf2");
    c[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: jetzt(), quelle: "app" };
    expect(await fehler(alsMa(() => q(`insert into public.app_state (key, value) values ('state:conf2', $1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify(c)])))).toMatch(/vorbei|Keine Berechtigung/);
  });

  it("v1 posée par le MA : conf2 pas toute verte, ou absente → refus", async () => {
    expect(await fehler(maConf({ [K]: jetzt() }))).toMatch(/nicht ganz bestätigt/);
    await setzen("state:conf2", ANDERER);
    expect(await fehler(maConf({ [K]: `${jetzt()}|app` }))).toMatch(/nicht ganz bestätigt/);
  });

  it("rien de forgé n'est en base", async () => {
    const c = await lesen("state:conf2");
    expect(c[K].schichten["b0:t1:p0"].st).toBe("offen");
    expect(await lesen("state:conf")).toEqual({});
  });
});
