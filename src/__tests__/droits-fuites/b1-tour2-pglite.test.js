// ============================================================
//  DROITS-FUITES · B1 TOUR 2 (relecture B1, 06.11.2026) — migration 20261106120000.
//   ① homonymes : une cellule qui porte un maId est à CETTE personne (bert-b ≠ bert-x) ;
//   ② les mutants qui survivaient : M2 (le Sakra voit tous les jours du Block), M3 (toutes
//     les Schichten des collègues), M4 (la branche maId de ist), M5 (l'entrée d'un autre
//     maId dans sa cellule), M7 (nur_teil → false) ;
//   ③ fail-closed : un type inattendu donne une valeur vide (ist, verf, qualis, cartes) ;
//   ⑥ le coût : b1-kosten-perf-pglite.test.js (banc de coût, joué seul : vite.config ZEITBAENKE).
//  DF_ROT=1 : la base SANS 20261106120000 (le banc doit être rouge).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { baseAufbauen, setzen, eigenLesen, U } from "../w4/_ma-schreiben.js";

const B1 = "20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql";
const ROT = process.env.DF_ROT === "1";
U.bertx = "00000000-0000-4000-8000-0000000a4a09";

const z2 = (n) => String(n).padStart(2, "0");
const heute = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
const montagVon = (d) => { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return m; };
const tagVon = (mon) => { const e = new Date(mon); e.setDate(e.getDate() + 6);
  return `${z2(mon.getDate())}.${z2(mon.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const W = tagVon(montagVon(heute()));
const zelle = (fn, name, id) => [fn, name, "", "", id];
const leer = () => ["", "", "", "", ""];
const zeile = (tage) => Array.from({ length: 7 }, (_, d) => tage[d] || leer());
const WOCHE = { tag: W, monday: `${montagVon(heute()).toISOString().slice(0, 10)}T00:00:00.000Z`, blocks: [
  { a: "Baustelle A", rn: "", t: ["", "A", "A", "", "", "", ""], d: [], m: [],
    p: [zeile({ 1: zelle("SAKRA", "Anna Arndt", "anna-a") }),
        zeile({ 1: zelle("100", "Bert Brandt", "bert-b"), 2: zelle("100", "Bert Brandt", "bert-b") })] },
  { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [],
    p: [zeile({ 1: zelle("100", "Carl Cohn", "carl-c") }), zeile({ 1: zelle("100", "Bert Brandt", "bert-x") })] },
  { a: "Baustelle C", rn: "", t: ["", "", "", "C", "", "", ""], d: [], m: [],
    p: [zeile({ 3: zelle("100", "Bert Brandt", "bert-b") })] }] };
const k = (s) => `${W}_${s}`;
const WERTE = {
  "state:ist": {
    [k("0_1_0")]: { von: "07:00", st: "offen" },                  // Anna (Sakra b0/t1)
    [k("0_1_1")]: { von: "07:00", st: "offen" },                  // Bert, jour 1 (la Schicht d'Anna)
    [k("0_2_1")]: { von: "07:00", st: "offen", notiz: "tag2" },   // Bert, jour 2 : PAS la Schicht d'Anna (M2)
    [k("1_1_0")]: { von: "06:00", st: "offen", notiz: "carl" },   // Carl
    [k("1_1_1")]: { von: "06:00", st: "offen", notiz: "bertx" },  // l'homonyme bert-x (①)
    [k("2_3_0")]: { von: "06:00", maId: "carl-c", notiz: "fremd" },// dans la cellule de Bert, au nom d'un autre (M5)
    [k("5_5_5")]: { von: "06:00", maId: "bert-b", notiz: "frei" },// hors du plan, à la maId de Bert (M4)
  },
  "state:conf2": { [k("bert brandt")]: { ts: 1, schichten: { "b0:t1:p1": { st: "ok" }, "b0:t2:p1": { st: "ok" }, "b2:t3:p0": { st: "nein" } } },
    [k("anna arndt")]: { ts: 1, schichten: { "b0:t1:p0": { st: "ok" } } }, [k("carl cohn")]: { ts: 1, schichten: { "b1:t1:p0": { st: "ok" } } } },
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const istVon = async (wer) => Object.keys((await eigenLesen(db, wer, "state:ist")).value).sort();

beforeAll(async () => {
  db = await baseAufbauen({ ohne: ROT ? [B1] : [] });
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'bertx@test', 'mitarbeiter', null, 'bert-x')", [U.bertx]);
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }, { id: "bert-x", name: "Bert Brandt" }, { id: "carl-c", name: "Carl Cohn" }] });
  await setzen(db, `plan:week:${W}`, WOCHE);
  await setzen(db, "plan:index", [W]);
  for (const [key, v] of Object.entries(WERTE)) await setzen(db, key, v);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("B1 tour 2 · ① homonymes : la cellule qui porte un maId est à cette personne seule", () => {
  it("bert-b : ses cellules (jours 1, 2, Baustelle C) et son entrée hors plan — pas la cellule de bert-x, pas l'entrée d'un autre maId", async () => {
    expect(await istVon("bert")).toEqual([k("0_1_1"), k("0_2_1"), k("5_5_5")].sort());
  });
  it("bert-x (même nom) : sa cellule seule", async () => {
    expect(await istVon("bertx")).toEqual([k("1_1_1")]);
  });
  it("la même règle dans app_state_ma_schichten_sicht (lot C : stammdaten, anträge, ln, karte)", async () => {
    const eigen = async (id) => (await q("select bi || '_' || d || '_' || pi as z from public.app_state_ma_schichten_sicht('', $1::text[], $2, 'bert brandt') where eigen order by 1",
      [[W], id])).map((r) => r.z);
    expect(await eigen("bert-b")).toEqual(["0_1_1", "0_2_1", "2_3_0"]);
    expect(await eigen("bert-x")).toEqual(["1_1_1"]);
  });
  it("la même règle dans app_state_ma_wochen_zellen (lue directement)", async () => {
    const eigen = async (id) => (await q("select bi || '_' || d || '_' || pi as z from public.app_state_ma_wochen_zellen('', $1::text[], $2, 'bert brandt') where eigen order by 1",
      [[W], id])).map((r) => r.z);
    expect(await eigen("bert-b")).toEqual(["0_1_1", "0_2_1", "2_3_0"]);
    expect(await eigen("bert-x")).toEqual(["1_1_1"]);
  });
});

describe("B1 tour 2 · ② les mutants qui survivaient", () => {
  it("M2 : le Sakra (Anna, b0 jour 1) voit SA Schicht — pas le jour 2 du même Block", async () => {
    expect(await istVon("anna")).toEqual([k("0_1_0"), k("0_1_1")].sort());
  });
  it("M3 : le Sakra voit, chez un collègue, les seules Schichten de son Block-Tag", async () => {
    const v = (await eigenLesen(db, "anna", "state:conf2")).value;
    expect(Object.keys(v).sort()).toEqual([k("anna arndt"), k("bert brandt")].sort());
    expect(Object.keys(v[k("bert brandt")].schichten)).toEqual(["b0:t1:p1"]);
  });
  it("M4 / M5 : l'entrée à SA maId hors du plan est à lui ; celle d'un autre maId dans sa cellule ne l'est pas", async () => {
    const l = await istVon("bert");
    expect(l).toContain(k("5_5_5"));
    expect(l).not.toContain(k("2_3_0"));
  });
  it("M7 : la porte des lignes (kv_zeilen_setzen) rend « aus / eigen » pour une clé lue en part — elle n'écrit pas", async () => {
    // l'interrupteur de la domaine allumé (comme en prod quand la porte des lignes est ouverte) : sinon « aus » tout court
    const dom = (await q("select (public.kv_zeilen_domaene('state:ist')).domaene d"))[0].d;
    await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'ein'))
             on conflict (key) do update set value = public.app_config.value || excluded.value`, [`schreib_zeile.${dom}`]);
    const r = await als("bert", async () => (await q("select public.kv_zeilen_setzen($1, '[]'::jsonb) r", ["state:ist"]))[0].r);
    expect(r).toMatchObject({ ok: false, grund: "aus", eigen: true });
  });
});

describe("B1 tour 2 · ③ fail-closed : un type inattendu ne part pas entier chez la MA", () => {
  for (const [key, v, leer] of [["state:ist", ["carl", "fremd"], {}], ["state:verf", ["carl-c"], {}], ["state:qualis", { carl: "c" }, []],
    ["state:conf2", ["carl cohn"], {}], ["state:conf", "carl cohn", {}]]) {
    it(`${key} = ${Array.isArray(v) ? "array" : typeof v} : la part est vide`, async () => {
      const alt = (await q("select value from public.app_state where key = $1", [key]))[0]?.value ?? null;
      await setzen(db, key, v);
      try {
        const p = await eigenLesen(db, "bert", key);
        expect(p && p.value, key).toEqual(leer);
      } finally { if (alt != null) await q("update public.app_state set value = $2 where key = $1", [key, alt]); }
    });
  }
});
