// FONCTIONS-1 (26.12.2026) — die Lohnkosten des Servers : ein Monat nach dem anderen, und ein Fehler, der sich lesen lässt (20261226010500).
//  Die echte Uhr, die echte Funktion (kern.js, rechner.gen.js), PGlite. pg_net ist eine Attrappe : die Bank spielt Edge und kann einen Aufruf « töten ».
//  Erfundene Daten, kein Netz.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";
import { demoData } from "../../lib/demoData.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { lauf } from "../../../supabase/functions/lohnkosten-rechnen/kern.js";

const SQL = "supabase/migrations/20261226010500_lohnkosten_ein_monat_nach_dem_anderen_1226.sql", ZURUECK = SQL.replace("migrations", "rollback").replace(".sql", "_inverse.sql");
let db, D, soll;
const q = async (s, p = []) => (await db.query(s, p)).rows;
const setze = async (key, wert) => { await db.exec("set session_replication_role = replica");
  await q("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, clock_timestamp()) on conflict (key) do update set value = excluded.value, version = coalesce(app_state.version, 0) + 1", [key, JSON.stringify(wert)]); await db.exec("set session_replication_role = origin"); };
const rpc = async (name, args) => { const k = Object.keys(args); await db.exec("savepoint r"); await db.exec("set role service_role");
  try { const r = (await q(`select public.${name}(${k.map((x, i) => `${x} => $${i + 1}`).join(", ")}) as r`, k.map((x) => (args[x] !== null && typeof args[x] === "object" && !Array.isArray(args[x]) ? JSON.stringify(args[x]) : args[x]))))[0].r; await db.exec("reset role"); return r; }
  catch (e) { await db.exec("rollback to savepoint r"); await db.exec("reset role"); throw e; } };
const tick = async () => (await q("select public.lohnkosten_server_ticken() r"))[0].r;
const stand = async (m) => (await q("select versuche, fehler, gerechnet_am is not null da, round(extract(epoch from naechster_versuch - now()) / 60)::int warten from public.lohnkosten_server_monate where monat = $1", [m]))[0];
/** Zeit vergeht : alle Stempel rücken um n Minuten zurück (now() steht in der Transaktion). */
const vergeht = (n) => q(`update public.lohnkosten_server_monate set aufgerufen_am = aufgerufen_am - make_interval(mins => ${n}), gerechnet_am = gerechnet_am - make_interval(mins => ${n}), fehler_am = fehler_am - make_interval(mins => ${n}), naechster_versuch = naechster_versuch - make_interval(mins => ${n})`);
const rufe = async () => (await q("select body ->> 'monat' m from public.rufe_bank order by nr")).map((x) => x.m);
/** Edge : jeder neue Aufruf wird gerechnet (die Kette ruft den nächsten) ; `tot(monat)` → die Plattform beendet ihn, nichts wird geschrieben. */
const edge = async ({ tot = () => false, rechner } = {}) => { const aus = []; for (;;) { const m = (await rufe())[aus.length + edge.ab]; if (!m) break; aus.push(tot(m) ? { monat: m, tot: true } : await lauf({ monat: m, rpc, ...(rechner ? { rechner } : {}) })); } edge.ab += aus.length; return aus; };

beforeAll(async () => {
  db = await weltAufbauen(); D = demoData();
  await db.exec(`create schema if not exists net; create schema if not exists vault; create table public.rufe_bank (nr serial, body jsonb);
    create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds integer default 5000) returns bigint language plpgsql as $$ begin insert into public.rufe_bank (body) values (body); return 1; end $$;
    create table if not exists vault.decrypted_secrets (name text, decrypted_secret text); insert into vault.decrypted_secrets (name, decrypted_secret) values ('netz_vorschlaege_schluessel', 'nur-bank');`);
  await db.exec("update public.tagesbericht_netz_uhr set edge_url = 'https://abcdefghijklmnopqrst.supabase.co/functions/v1/netz-vorschlaege'; update public.app_config set value = value || '{\"planung\":\"tables\"}'::jsonb where key = 'read_from'");
  await setze("app:stammdaten", D.stammdaten); await setze("state:lohnsaetze", { loehne: D.stammdaten.loehne });
  for (const w of D.weeks) { const r = await als(db, "master", async () => (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [w.tag, JSON.stringify(packWeek(unpackWeek(packWeek(w))))]))[0].r); if (!r.ok) throw new Error("Woche"); }
  soll = (await q("select public.lohnkosten_server_faellig() f")).map((x) => x.f);
}, 600000);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { edge.ab = 0; await db.exec("begin"); }); afterEach(async () => { await db.exec("rollback"); });

describe("Mitternacht : alle Monate sind fällig", () => {
  it("ein Tick ruft EINEN Monat ; die Kette rechnet alle, jeden einmal, nie zwei zugleich", async () => {
    expect(soll.length).toBeGreaterThan(1);
    expect(await tick()).toBe("aufgerufen"); expect(await rufe()).toHaveLength(1);
    expect(await tick()).toBe("rechnet"); expect(await rufe()).toHaveLength(1);
    const r = await edge(); expect(r.filter((x) => !x.ok)).toEqual([]); expect(r).toHaveLength(soll.length); expect([...(await rufe())].sort()).toEqual([...soll].sort());
    expect(await tick()).toBe("nichts");
    expect((await q("select count(*)::int n from public.lohnkosten_server_monate where gerechnet_am is not null and versuche = 0 and fehler is null"))[0].n).toBe(soll.length);
  }, 120000);
  it("zwei Aufrufe in derselben Instanz rechnen nacheinander", async () => {
    let jetzt = 0, max = 0; const langsam = async () => { jetzt += 1; max = Math.max(max, jetzt); await new Promise((r) => setTimeout(r, 15)); jetzt -= 1; throw new Error("Bank"); };
    const still = async (n) => (n === "lohnkosten_server_quellen" ? { karte: { planung: "tables" }, werte: { "app:stammdaten": "{}" }, wochen: [] } : null);
    await Promise.all(["2026-01", "2026-02", "2026-03"].map((monat) => lauf({ monat, rpc: still, rechner: langsam }))); expect(max).toBe(1);
  });
  it("ohne die Kette (alte Funktion) rechnet die Uhr allein weiter", async () => {
    for (let i = 0; i < soll.length; i++) { expect(await tick()).toBe("aufgerufen"); const m = (await rufe())[i]; await q("select public.lohnkosten_server_ablegen($1, $2, '', '', 0)", [m, JSON.stringify({ [m]: {} })]); }
    expect(await rufe()).toHaveLength(soll.length);
  });
});

describe("ein Aufruf, der stirbt (546)", () => {
  it("steht nach drei Minuten bei seinem Monat, hält die anderen nicht auf und wird nachgeholt", async () => {
    await tick(); const krank = (await rufe())[0];
    await edge({ tot: (m) => m === krank }); expect(await rufe()).toHaveLength(1);
    await vergeht(5); expect(await tick()).toBe("aufgerufen");
    expect(await stand(krank)).toMatchObject({ versuche: 1, da: false, fehler: expect.stringContaining("Keine Antwort") });
    expect((await rufe())[1]).not.toBe(krank); await edge();
    await vergeht(6); expect(await tick()).toBe("aufgerufen"); expect((await rufe()).at(-1)).toBe(krank);
    await edge(); expect(await stand(krank)).toMatchObject({ versuche: 0, da: true, fehler: null, warten: null });
  }, 120000);
});

describe("ein Monat, der nicht gerechnet werden kann", () => {
  const nurTot = async () => { const l = []; for (let i = 0; i < 24 * 12; i++) { await vergeht(5); if (await tick() === "aufgerufen") l.push(i * 5); await q("update public.lohnkosten_server_monate set fehler = 'Bank', fehler_am = now() where aufgerufen_am = now()"); } return l; };
  it("ein Tag lang : höchstens zehn Aufrufe je Monat statt hundert, der Zustand ist lesbar", async () => {
    await nurTot(); const je = {}; for (const m of await rufe()) je[m] = (je[m] || 0) + 1;
    expect(Object.keys(je).sort()).toEqual([...soll].sort()); for (const [m, n] of Object.entries(je)) expect(n, m).toBeLessThanOrEqual(10);
    const s = await stand(soll[0]); expect(s.versuche).toBeGreaterThan(5); expect(s.fehler).toBe("Bank"); expect(s.warten).toBeLessThanOrEqual(360);
  }, 120000);
  it("ändert sich sein Plan, geht es sofort wieder und zählt von vorn", async () => {
    const m = soll[soll.length - 1]; const s = (await q("select public.lohnkosten_server_stand_versuch($1, public.lohnkosten_server_nah($1, now())) s", [m]))[0].s;
    await q("insert into public.lohnkosten_server_monate (monat, aufgerufen_am, fehler, fehler_am, versuche, stand_versuch, naechster_versuch) values ($1, now() - interval '11 minutes', 'x', now() - interval '11 minutes', 7, $2, now() + interval '5 hours')", [m, s]);
    const f = async () => (await q("select public.lohnkosten_server_faellig() f")).map((x) => x.f); expect(await f()).not.toContain(m);
    await q("update public.lohnkosten_server_monate set stand_versuch = 'anderer Plan' where monat = $1", [m]); expect(await f()).toContain(m);
  });
  it("kein einziger Lohnsatz : nichts abgelegt, fester Grund, kein Serverfehler ; mit einem Satz geht es", async () => {
    await setze("state:lohnsaetze", { loehne: {} }); await setze("app:stammdaten", { ...D.stammdaten, loehne: {} });
    const mitPlan = (await q("select distinct to_char(public.lohnkosten_server_montag(monday, tag), 'YYYY-MM') m from public.plan_wochen"))[0].m;
    expect(await lauf({ monat: mitPlan, rpc })).toEqual({ ok: false, monat: mitPlan, fehler: "Kein Lohnsatz eingetragen", daten: true });
    expect((await stand(mitPlan)).da).toBe(false);
    await setze("state:lohnsaetze", { loehne: D.stammdaten.loehne }); expect((await lauf({ monat: mitPlan, rpc })).ok).toBe(true);
  });
  it("Sätze sind da, aber in diesem Monat zählt keine Stunde als bezahlt : eine Null mit der Zahl der Personen ohne Satz, kein Fehler", async () => {
    const mitPlan = (await q("select distinct to_char(public.lohnkosten_server_montag(monday, tag), 'YYYY-MM') m from public.plan_wochen"))[0].m;
    const fremd = { id: "fremd1", name: "Nie Im Plan" }; await setze("app:stammdaten", { ...D.stammdaten, loehne: {}, mitarbeiter: [...D.stammdaten.mitarbeiter, fremd] }); await setze("state:lohnsaetze", { loehne: { fremd1: { std: 20 } } });
    const r = await lauf({ monat: mitPlan, rpc }); expect(r.ok, r.fehler).toBe(true);
    const z = (await q("select ohne_satz, gerechnet_am is not null da from public.lohnkosten_server_monate where monat = $1", [mitPlan]))[0]; expect(z.da).toBe(true); expect(z.ohne_satz).toBeGreaterThan(0);
  });
});

it("Rechte, zweimal eingespielt, zurück und wieder", async () => {
  const darf = async (rolle) => (await q("select p.proname f from pg_proc p where p.proname in ('lohnkosten_server_weiter', 'lohnkosten_server_ticken', 'lohnkosten_server_faellig', 'lohnkosten_server_pause', 'lohnkosten_server_stand_versuch', 'lohnkosten_server_nah') and has_function_privilege($1, p.oid, 'execute')", [rolle])).map((x) => x.f);
  expect([await darf("authenticated"), await darf("anon")]).toEqual([[], []]); expect(await darf("service_role")).toContain("lohnkosten_server_weiter");
  const sql = fs.readFileSync(SQL, "utf8"); await db.exec(sql); await db.exec(sql); await db.exec(fs.readFileSync(ZURUECK, "utf8"));
  expect((await q("select count(*)::int n from pg_proc where proname in ('lohnkosten_server_weiter','lohnkosten_server_pause','lohnkosten_server_gelungen')"))[0].n).toBe(0);
  await tick(); expect((await rufe()).length).toBeGreaterThan(1); await db.exec(sql);
});
