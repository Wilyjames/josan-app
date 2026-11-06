// SONDE adverse T8 (1b37d2c48) — trim Unicode, liste ohne:, rejeu de 150200.
/* global process */
// (T6) — équivalence SQL (bestaetigung_offen_anwesend) / deckung.js (planAusschluss). DONNÉES INVENTÉES, pglite.
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { planAusschluss } from "../../modules/einsatzsteuerung/planSenden.js";

let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
//  cellules : [jour, nom, maId]
const ZELLEN = [[0, "Max Muster", "h1"], [0, "Jon Doe", "m7"], [1, "John Doe", "m7"], [2, "Jon Doe", ""], [2, "Max Muster", "h1"]];
const ISO = ["2026-11-09", "2026-11-10", "2026-11-11"];
const WA = { [`${TAG}_max muster`]: "2026-11-03T09:00:00.000Z", [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-03T09:00:00.000Z" };
const JETZT = "2026-11-05T08:00:00Z";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`insert into public.mitarbeiter (name, source_key) values ('Max Muster', 'h1'), ('John Doe', 'm7');`);
  const bs = (await eins(`insert into public.baustellen (name) values ('S') returning id`)).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,'2026-11-09',$2) returning id`, [TAG, JSON.stringify({ tag: TAG })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,60) returning id`, [w])).id;
  for (const d of [0, 1, 2]) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ('2026-11-09'::date + $2::int), $3, $4, 0, $2, $5, true) returning id`, [bs, d, w, b, JSON.stringify(tagRoh())])).id;
    let pi = 0;
    for (const [dd, n, m] of ZELLEN) if (dd === d) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3)`, [s, pi++, JSON.stringify(zelle(n, m))]);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const sqlOffen = async (antr, frei) => (await q(`select to_char(o.beginn,'YYYY-MM-DD') || '|' || o.name k from public.bestaetigung_offen_anwesend($1::timestamptz, $2::jsonb, '{}'::jsonb, '{}'::jsonb, $3::jsonb, $4::jsonb) o order by 1`,
  [JETZT, JSON.stringify(WA), JSON.stringify(antr), frei === null ? null : JSON.stringify(frei)])).map((x) => x.k);
const alleK = ZELLEN.map(([d, n]) => `${ISO[d]}|${n}`).sort();
const jsGedeckt = (antr, frei) => {
  const aus = planAusschluss({ antraege: antr, freigaben: frei === null ? undefined : frei, monday: MON });
  return ZELLEN.filter(([d, n, m]) => aus({ id: `x${d}${n}`, tag: d, name: n, maId: m, monday: MON })).map(([d, n]) => `${ISO[d]}|${n}`).sort();
};
const K = (x = {}) => ({ id: "k1", typ: "krank", status: "genehmigt", mitarbeiterId: "m7", name: "John Doe", von: "2026-11-09", bis: "2026-11-10", ...x });
const U = (x = {}) => ({ ...K({ id: "u1", typ: "urlaub" }), ...x });
const ohne = (o, k) => { const c = { ...o }; delete c[k]; return c; };
const FALL = [
  ["krank maId", [K()], {}],
  ["urlaub freigabe absente", [U()], {}],
  ["urlaub freigabe null", [U()], { u1: null }],
  ["urlaub freigegeben", [U()], { u1: { status: "freigegeben" } }],
  ["urlaub offen", [U()], { u1: { status: "offen" } }],
  ["urlaub abgelehnt", [U()], { u1: { status: "abgelehnt" } }],
  ["urlaub f=false", [U()], { u1: false }],
  ["urlaub f={}", [U()], { u1: {} }],
  ["urlaub verwaltung illisible", [U()], null],
  ["krank verwaltung illisible", [K()], null],
  ["demi-journée", [K({ halbTag: true, halberTag: "vormittag" })], {}],
  ["deletedAt ''", [K({ deletedAt: "" })], {}],
  ["deletedAt 0", [K({ deletedAt: 0 })], {}],
  ["deletedAt false", [K({ deletedAt: false })], {}],
  ["deletedAt '0'", [K({ deletedAt: "0" })], {}],
  ["deletedAt date", [K({ deletedAt: "2026-11-01T10:00:00Z" })], {}],
  ["bis ''", [K({ bis: "" })], {}],
  ["bis null", [K({ bis: null })], {}],
  ["bis absent", [ohne(K(), "bis")], {}],
  ["bis ' '", [K({ bis: " " })], {}],
  ["homonyme par nom (sans mitarbeiterId)", [ohne(K({ name: "Jon Doe", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["nom NBSP/majuscules", [ohne(K({ name: "JON  DOE", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["mitarbeiterId '' → nom", [K({ mitarbeiterId: "", name: "Jon Doe", bis: "2026-11-11" })], {}],
  ["maId h1 nom John Doe", [K({ mitarbeiterId: "h1", bis: "2026-11-11" })], {}],
  ["maId ' m7 ' (espaces)", [K({ mitarbeiterId: " m7 " })], {}],
  ["maId d'un autre au nom Jon Doe", [K({ mitarbeiterId: "mX", name: "Jon Doe", bis: "2026-11-11" })], {}],
  ["von horodaté", [K({ von: "2026-11-09T00:00:00Z", bis: "2026-11-10T23:59:00Z" })], {}],
  ["type 'Urlaub' (majuscule)", [K({ typ: "Krank" })], {}],
  ["statut beantragt", [K({ status: "beantragt" })], {}],
  ["urlaub id 0", [U({ id: 0 })], { 0: { status: "offen" } }],
  ["urlaub sans id", [ohne(U(), "id")], { undefined: { status: "offen" } }],
  ["date invalide bis 2026-11-31", [K({ bis: "2026-11-31" })], {}],
  ["date invalide von 2026-02-30", [K({ von: "2026-02-30" })], {}],
  ["date au format allemand", [K({ von: "09.11.2026", bis: "10.11.2026" })], {}],
  ["von absent", [ohne(K(), "von")], {}],
  // ---- T7
  ["T7 nom NBSP seul", [ohne(K({ name: "Jon\u00a0Doe", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["T7 nom U+202F", [ohne(K({ name: "Jon\u202fDoe", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["T7 nom NBSP en tête", [ohne(K({ name: "\u00a0Jon Doe", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["T7 nom tabulation", [ohne(K({ name: "Jon\tDoe", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["T7 nom U+FEFF en fin", [ohne(K({ name: "Jon Doe\ufeff", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["T7 nom U+200B (pas un espace)", [ohne(K({ name: "Jon\u200bDoe", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["T7 nom MAJUSCULES accentuées", [ohne(K({ name: "MAX MUSTER", bis: "2026-11-11" }), "mitarbeiterId")], {}],
  ["T7 maId tabulation", [K({ mitarbeiterId: "\tm7" })], {}],
  ["T7 von tabulation", [K({ von: "\t2026-11-09" })], {}],
  ["T7 von NBSP", [K({ von: "\u00a02026-11-09" })], {}],
  ["T7 bis 2026-11-31 / von 2026-11-10", [K({ von: "2026-11-10", bis: "2026-11-31" })], {}],
  ["T7 von 2026-13-01", [K({ von: "2026-13-01", bis: "2026-13-02" })], {}],
  ["T7 von 2026/11/09 bis 2026/11/10", [K({ von: "2026/11/09", bis: "2026/11/10" })], {}],
  ["T7 von 2026-11-9 (sans zéro)", [K({ von: "2026-11-9", bis: "2026-11-10" })], {}],
  ["T7 von kaputt", [K({ von: "kaputt" })], {}],
  ["T7 bis 0 (nombre)", [K({ bis: 0 })], {}],
  ["T7 bis false", [K({ bis: false })], {}],
  ["T7 urlaub freigabe 1", [U()], { u1: 1 }],
  ["T7 urlaub freigabe []", [U()], { u1: [] }],
  ["T7 urlaub id '0'", [U({ id: "0" })], { 0: { status: "offen" } }],
  ["T7 mitarbeiterId 7 (nombre) vs m7", [K({ mitarbeiterId: 7 })], {}],
];


const MIG150200 = migrationsListe().find((f) => f.startsWith("20261106150200"));
describe("T8 SQL", () => {
  it("S1 · balayage du trim : tous les points de code BMP, SQL bestaetigung_trim vs String.prototype.trim", async () => {
    const sqlSet = new Set((await q(`select cp from generate_series(1, 65535) cp where cp not between 55296 and 57343
      and public.bestaetigung_trim(chr(cp) || 'a' || chr(cp)) = 'a'`)).map((x) => x.cp));
    const jsSet = new Set(); for (let cp = 1; cp <= 65535; cp++) { if (cp >= 55296 && cp <= 57343) continue; const c = String.fromCharCode(cp); if ((c + "a" + c).trim() === "a") jsSet.add(cp); }
    const nurSql = [...sqlSet].filter((x) => !jsSet.has(x)), nurJs = [...jsSet].filter((x) => !sqlSet.has(x));
    const mitte = await q(`select public.bestaetigung_trim('a' || chr(160) || 'b') m, public.bestaetigung_trim(chr(8203) || 'm7') zw, public.bestaetigung_trim(null) n`);
    console.log("PROBE8SQL S1", JSON.stringify({ sql: sqlSet.size, js: jsSet.size, nurSql, nurJs, mitte, jsZw: ("​m7").trim() === "m7" }));
    expect(nurSql).toEqual([]); expect(nurJs).toEqual([]);
  }, 600000);
  const offen = async (wa) => (await q(`select to_char(o.beginn,'YYYY-MM-DD') || '|' || o.name k from public.bestaetigung_offen_anwesend($1::timestamptz, $2::jsonb, '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb) o order by 1`,
    [JETZT, JSON.stringify(wa)])).map((x) => x.k);
  it("S2 · liste ohne:<wk> dans D4", async () => {
    const k = `${TAG}_jon doe`;
    const r = {};
    for (const [n, v] of [["sans", undefined], ["mercredi", "b0:t2:p0"], ["lundi", "b0:t0:p1"], ["deux", "b0:t0:p1,b0:t2:p0"], ["prefixe p0 vs p00", "b0:t2:p00"],
      ["vide", ""], ["espace", " b0:t2:p0"], ["nombre", 5], ["null", null]]) {
      const wa = { ...WA }; if (v !== undefined) wa[`ohne:${k}`] = v;
      r[n] = (await offen(wa)).filter((x) => x.includes("Jon Doe"));
    }
    console.log("PROBE8SQL S2", JSON.stringify(r));
    expect(r.mercredi).toEqual(["2026-11-09|Jon Doe"]);
    expect(r["prefixe p0 vs p00"]).toEqual(r.sans);
  }, 600000);
  it("S3 · 150200 rejouée deux fois de plus : même résultat, aucune erreur", async () => {
    const avant = await offen(WA);
    const defs = async () => (await q(`select p.oid::regprocedure::text f, md5(pg_get_functiondef(p.oid)) h from pg_proc p where p.proname like 'bestaetigung%' order by 1`));
    const d0 = await defs();
    await spielen(db, MIG150200); await spielen(db, MIG150200);
    const d2 = await defs();
    console.log("PROBE8SQL S3", JSON.stringify({ f: MIG150200, n: d0.length, gleich: JSON.stringify(d0) === JSON.stringify(d2), avant: avant.length, apres: (await offen(WA)).length }));
    expect(JSON.stringify(d0)).toBe(JSON.stringify(d2));
    expect(await offen(WA)).toEqual(avant);
  }, 600000);
});
