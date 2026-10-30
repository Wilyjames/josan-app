// ============================================================
//  QCM C2 (Inhaber, 30.10.2026) — NEUES RECHT sonder.ln_postfach_entscheiden
//  (20261031131500_c2_ln_postfach_recht.sql). Muster : beiseite/antrag-tausch-recht-pglite.
//
//  ① Katalog-Eintrag ; Standard-Zeilen genau die neun Profile von heute.
//  ② kein anderes Recht bewegt sich.
//  ③ ein zweiter Lauf legt ein entzogenes Recht NICHT wieder an.
//  ROT AUF DER BASIS : die Migration fehlt (readFileSync wirft).
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261031131500_c2_ln_postfach_recht.sql";
const RECHT = "sonder.ln_postfach_entscheiden";
const SERVER9 = ["administrator", "einsatzleiter", "fuhrpark", "geschaeftsfuehrung", "kraftstoff", "ln_manager", "lohn", "teamleiter", "verwaltung"];
const SQL = readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");

let db;
let vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeilen = async () => (await q("select rolle::text || '|' || permission k from public.role_permissions order by 1")).map((r) => r.k);
const traeger = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((r) => r.r);

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  vorher = await zeilen();
  await db.exec(SQL);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① Katalog und Standard = die neun Profile von heute", () => {
  it("das Recht steht im rechte_katalog, unentziehbar nur master", async () => {
    const k = await q("select standard, unentziehbar, art from public.rechte_katalog where recht = $1", [RECHT]);
    expect(k.length).toBe(1);
    expect([...k[0].standard].sort()).toEqual(["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "teamleiter", "verwaltung"]);
    expect([...k[0].unentziehbar]).toEqual(["master"]);
    expect(k[0].art).toBe("sonder");
  });
  it("neun Zeilen", async () => {
    expect(await traeger()).toEqual(SERVER9);
  });
});

describe("② sonst bewegt sich nichts", () => {
  it("nur die neun neuen Zeilen kommen dazu, keine geht", async () => {
    const jetzt = await zeilen();
    expect(jetzt.filter((k) => !vorher.includes(k)).sort()).toEqual(SERVER9.map((r) => r + "|" + RECHT));
    expect(vorher.filter((k) => !jetzt.includes(k))).toEqual([]);
  });
});

describe("③ ein zweiter Lauf legt Entzogenes nicht wieder an", () => {
  it("dem Kraftstoff entzogen, Migration erneut → bleibt entzogen", async () => {
    await db.query("delete from public.role_permissions where rolle = 'kraftstoff' and permission = $1", [RECHT]);
    await db.exec(SQL);
    expect(await traeger()).toEqual(SERVER9.filter((r) => r !== "kraftstoff"));
  });
});
