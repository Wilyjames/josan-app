// ============================================================
//  LAUF 4 · ma-erreichbarkeit · lot D4 — LE COÛT, À PART (tour 8, m5).
//  350 cellules × 3001 antraege : le filtre d'absence (bestaetigung_offen_anwesend)
//  en MOINS DE 300 ms. La borne ne se monte JAMAIS. Ce banc a rougi une fois
//  dans la suite complète jouée en parallèle (charge de la machine, PREUVE-T7 m5) :
//  il se joue SEUL, sans parallélisme de fichiers :
//    npx vitest run src/__tests__/ma-erreichbarkeit/lot-d4-kosten-pglite.test.js --no-file-parallelism
//  Un rouge de charge (vert seul, rouge en parallèle) se DÉCLARE dans le RENDU ; il ne se
//  corrige pas en montant la borne.
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,60) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    for (const [pi, z] of zeilen) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3)`, [s, pi, JSON.stringify(z)]);
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("(1) coût borné", () => {
  it("350 cellules × 3000 antraege : le filtre en moins de 300 ms", async () => {
    const T2 = "16.11-22.11.26";
    const kasten = [];
    for (let d = 0; d < 7; d++) { const z = []; for (let pi = 0; pi < 50; pi++) z.push([pi, zelle(`P ${d}-${pi}`, `p${pi}`)]); kasten.push([d, tagRoh(), z]); }
    await woche(T2, "2026-11-16", kasten);
    const wa = {}; for (let d = 0; d < 7; d++) for (let pi = 0; pi < 50; pi++) { wa[`${T2}_p ${d}-${pi}`] = "2026-11-12T09:00:00.000Z"; wa[`ohne:${T2}_p ${d}-${pi}`] = Array.from({ length: 40 }, (_, j) => `b0:t${j % 7}:p${j + 60}`).join(","); }
    const antr = []; for (let i = 0; i < 3000; i++) antr.push({ id: `a${i}`, typ: i % 2 ? "krank" : "urlaub", status: "genehmigt",
      mitarbeiterId: i % 3 ? `x${i}` : "", name: `Niemand ${i}`, von: "2026-11-16", bis: "2026-11-22" });
    antr.push({ id: "treffer", typ: "krank", status: "genehmigt", mitarbeiterId: "p7", name: "P", von: "2026-11-16", bis: "2026-11-22" });
    const sql = `select count(*)::int n from public.bestaetigung_offen_anwesend('2026-11-13T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, '{}'::jsonb) o where o.tag = '${T2}'`;
    const p = [JSON.stringify(wa), JSON.stringify(antr)];
    await q(sql, p);                                   // échauffement
    const t0 = performance.now(); const r = await eins(sql, p); const ms = performance.now() - t0;
    expect(r.n).toBe(350 - 7);                         // les 7 jours de p7 couverts
    console.log(`[zz-ohne] 350 × 3001 + listes ohne: : ${ms.toFixed(0)} ms`);
    expect(ms).toBeLessThan(300);
  });
});
