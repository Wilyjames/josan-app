// ============================================================
//  K3-FIX-W1M-RECHTE · 30.10.2026 — Audit 20-M5 : NEUES RECHT
//  sonder.pruefung_aufheben (20261031121300_k3_recht_pruefung_aufheben.sql).
//
//  ① Katalog-Eintrag ; Standard-Zeilen genau die heutige Rolle (teamleiter,
//    administrator über den Trigger).
//  ② kein anderes Recht bewegt sich.
//  ③ ein zweiter Lauf legt ein entzogenes Recht NICHT wieder an.
//  ROT OHNE DIE MIGRATION : K3_PRUEFUNG_OHNE=1.
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261031121300_k3_recht_pruefung_aufheben.sql";
const OHNE = process.env.K3_PRUEFUNG_OHNE === "1";
const RECHT = "sonder.pruefung_aufheben";
const SQL = readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");

let db;
let vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeilen = async () => (await q("select rolle::text || '|' || permission k from public.role_permissions order by 1")).map((r) => r.k);
const traeger = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((r) => r.r);

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  vorher = await zeilen();
  if (!OHNE) await db.exec(SQL);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① Katalog und Standard = die heutige Rolle", () => {
  it("das Recht steht im rechte_katalog, deutsch beschriftet", async () => {
    const k = await q("select standard, label, gruppe from public.rechte_katalog where recht = $1", [RECHT]);
    expect(k.length).toBe(1);
    expect([...k[0].standard].sort()).toEqual(["master", "teamleiter"]);
    expect(k[0].label).toBe("Endabnahme aufheben");
    expect(k[0].gruppe).toBe("Koordination");
  });
  it("Zeilen : teamleiter, administrator", async () => {
    expect(await traeger()).toEqual(["administrator", "teamleiter"]);
  });
});

describe("② sonst bewegt sich nichts", () => {
  it("nur die zwei neuen Zeilen kommen dazu, keine geht", async () => {
    const jetzt = await zeilen();
    expect(jetzt.filter((k) => !vorher.includes(k)).sort()).toEqual(["administrator", "teamleiter"].map((r) => r + "|" + RECHT));
    expect(vorher.filter((k) => !jetzt.includes(k))).toEqual([]);
  });
});

describe("③ ein zweiter Lauf legt Entzogenes nicht wieder an", () => {
  it("dem Teamleiter entzogen, Migration erneut → bleibt entzogen", async () => {
    await db.query("delete from public.role_permissions where rolle = 'teamleiter' and permission = $1", [RECHT]);
    await db.exec(SQL);
    expect(await traeger()).toEqual(["administrator"]);
  });
});
