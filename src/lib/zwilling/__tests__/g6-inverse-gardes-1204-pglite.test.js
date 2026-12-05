// ============================================================
//  M40-G6 (05.12) intégration 6 — DÉCISION M10 120 (= R1 de M40-R17), banc frère de a16c-inverse-gardes (décision 108) :
//  les inverses de l'intégration 5 20261204100050⁻¹ (netz_motor_ticken), 201900⁻¹ et 201910⁻¹ (netz_eskalation_ketten)
//  REFUSENT 55000 tant que le corps en vigueur porte une marque de l'int6 (ticken : « -- lot T17 », « -- lot T1-greffe » ;
//  ketten : « -- lot T17 », les marques que R17 cite). Sans ces marques, ils font ce qu'ils faisaient hier.
//  PGlite, TOUTE la chaîne de migrations (aucune exclue), clés absentes. Aucune donnée de personne ni de paie.
//  ① chaque inverse joué hors ordre (chaîne entière) → 55000 (« intégration 6 »), le corps en place inchangé ;
//  ② la chaîne entière à rebours (les 34 inverses de l'int6 puis de l'int5, ordre inverse strict de la pose) passe ; les fonctions
//     publiques sont alors celles du monde SANS (le même monde construit sans les 34 migrations), à l'octet ;
//  ③ re-aller (les 34 migrations rejouées dans l'ordre de pose) : chaque fonction publique = celle d'avant, à l'octet.
//  (Avant la garde, ① était rouge : les trois inverses passaient sans erreur et effaçaient les marques — sonde R17, rapport §120.)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const datei = (n) => fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).find((f) => f.startsWith(`${n}_`)).replace(/\.sql$/, "");
const inv = (n) => lies(`supabase/rollback/${datei(n)}_inverse.sql`);
const mig = (n) => lies(`supabase/migrations/${datei(n)}.sql`);

// ordre de pose (POSE-DEUX-COMPTES-1204.md §5) : l'int5 entière, puis l'int6, puis l'int7 (M40-I7B)
const INT5 = ["20261204100050", "20261204200000", "20261204200010", "20261204200100", "20261204200110", "20261204200120", "20261204200130",
  "20261204200140", "20261204200150", "20261204200200", "20261204200210", "20261204200220", "20261204200230", "20261204200400",
  "20261204201100", "20261204201110", "20261204201900", "20261204201910"];
const INT6 = ["20261204200300", "20261204200310", "20261204200320", "20261204200500", "20261204200600", "20261204200700", "20261204200800",
  "20261204200900", "20261204201000", "20261204201300", "20261204201320", "20261204201950", "20261204201960", "20261204201970",
  "20261204201980", "20261204201990"];
// M40-I7B (05.12, int7-bis, refusion de l'int7 sur l'int6) : l'intégration 7 se pose APRÈS l'int6 (décisions 111, 115). Sans elle dans
// POSE, le monde « SANS » jouait 202210 sans 200700 (refus) et la chaîne à rebours défaisait l'int6 sous l'int7. Ajout de liste :
// la pose réelle est int5, int6, int7 ; aucune assertion retirée, aucune borne relevée.
const INT7 = ["20261204202100", "20261204202110", "20261204202120", "20261204202130", "20261204202140", "20261204202210", "20261204202220"];
const POSE = [...INT5, ...INT6, ...INT7];

const FAELLE = {
  "20261204100050": { f: "netz_motor_ticken", marken: ["-- lot T17", "-- lot T1-greffe"] },
  "20261204201900": { f: "netz_eskalation_ketten", marken: ["-- lot T17"] },
  "20261204201910": { f: "netz_eskalation_ketten", marken: ["-- lot T17"] },
};

let db; let sans;
const FUNKTIONEN = `select p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')' k,
  pg_catalog.pg_get_function_result(p.oid) r, p.prosrc s, p.proconfig::text c, p.prosecdef d, p.provolatile v
  from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;
const funktionen = async (w) => Object.fromEntries((await w.query(FUNKTIONEN)).rows.map(({ k, ...rest }) => [k, rest]));
const body = async (f) => (await db.query("select string_agg(p.prosrc, E'\\n--\\n' order by p.oid) s from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1", [f])).rows[0].s;

beforeAll(async () => {
  const w = await weltAufbauen({ ohne: POSE.map((n) => `${datei(n)}.sql`) });   // le monde SANS les 34 migrations
  sans = await funktionen(w);
  await w.close();
  db = await weltAufbauen();
}, 3_600_000);
afterAll(async () => { await db?.close(); });

describe("décision M10 120 : 100050⁻¹, 201900⁻¹, 201910⁻¹ gardés contre l'effacement des lignes de l'intégration 6", () => {
  for (const [n, { f, marken }] of Object.entries(FAELLE)) {
    it(`① ${n}⁻¹ hors ordre (${f}, marques ${marken.join(" / ")}) : 55000, corps inchangé`, async () => {
      const jetzt = await body(f);
      expect(marken.some((m) => jetzt.includes(m)), "le corps en place porte une marque de l'int6").toBe(true);
      await db.exec("begin");
      try {
        await expect(db.exec(inv(n))).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("intégration 6") });
      } finally { await db.exec("rollback"); }
      expect(await body(f)).toBe(jetzt);
    }, 600_000);
  }

  it("② la chaîne entière à rebours passe et rend le monde SANS ; ③ le re-aller rend chaque fonction à l'octet", async () => {
    const vorher = await funktionen(db);
    await db.exec("begin");
    try {
      for (const n of [...POSE].reverse()) {
        try { await db.exec(inv(n)); } catch (e) { throw new Error(`inverse ${n} refusé dans l'ordre inverse strict : ${e.code} ${e.message}`, { cause: e }); }
      }
      for (const { f, marken } of Object.values(FAELLE)) {
        const b = await body(f);
        expect({ f, marke: !!b && marken.some((m) => b.includes(m)) }).toEqual({ f, marke: false });
      }
      expect(await funktionen(db)).toEqual(sans);   // ② monde SANS, à l'octet (fonctions publiques)
      for (const n of POSE) await db.exec(mig(n));   // ③ re-aller, dans l'ordre de pose
      expect(await funktionen(db)).toEqual(vorher);
    } finally { await db.exec("rollback"); }
  }, 1_800_000);
});
