// ============================================================
//  FEHLER 7 · 30.10.2026 — Befund K4-PRÜFER-REP (#43 6528369886) zu
//  20261031120100_k3_reparatur_freigabe_recht.sql (Audit 09-H2) :
//  die Migration schrieb ZUERST role_permissions. Der Trigger
//  rechte_katalog_nachziehen (W4) legte die Katalogzeile dabei als
//  „Datenbank“ mit leerem standard/unentziehbar an, der eigene Katalog-Insert
//  fiel in on conflict do nothing. Der Master war nicht gegen den Entzug
//  geschützt, der Rechte-Schirm zeigte den technischen Schlüssel.
//
//  ① Katalog : Fuhrpark, „Reparatur freigeben“, standard {master,chefin},
//    unentziehbar {master}.
//  ② Zeilen : genau administrator und geschaeftsfuehrung kommen dazu, kein
//    anderes Recht bewegt sich.
//  ③ ein zweiter Lauf nach dem Entzug bei der GF vergibt nichts neu und lässt
//    den Katalog stehen.
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261031120100_k3_reparatur_freigabe_recht.sql";
const RECHT = "sonder.reparatur_freigeben";
const SQL = readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");

let db;
let vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeilen = async () => (await q("select rolle::text || '|' || permission k from public.role_permissions order by 1")).map((r) => r.k);
const traeger = async () => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((r) => r.r);
const katalog = async () => {
  const k = await q("select art, gruppe, label, standard, unentziehbar from public.rechte_katalog where recht = $1", [RECHT]);
  return k.map((z) => ({ ...z, standard: [...(z.standard || [])].sort(), unentziehbar: [...(z.unentziehbar || [])].sort() }));
};
const SOLL = { art: "sonder", gruppe: "Fuhrpark", label: "Reparatur freigeben", standard: ["chefin", "master"], unentziehbar: ["master"] };

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  vorher = await zeilen();
  await db.exec(SQL);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① der Katalog trägt Gruppe, Name, Standard und den Schutz des Masters", () => {
  it("Fuhrpark · „Reparatur freigeben“ · standard {master,chefin} · unentziehbar {master}", async () => {
    expect(await katalog()).toEqual([SOLL]);
  });
});

describe("② Saat : nur administrator und geschaeftsfuehrung, sonst bewegt sich nichts", () => {
  it("genau die zwei neuen Zeilen, keine geht", async () => {
    expect(await traeger()).toEqual(["administrator", "geschaeftsfuehrung"]);
    const jetzt = await zeilen();
    expect(jetzt.filter((k) => !vorher.includes(k)).sort()).toEqual(["administrator|" + RECHT, "geschaeftsfuehrung|" + RECHT]);
    expect(vorher.filter((k) => !jetzt.includes(k))).toEqual([]);
  });
});

describe("③ ein zweiter Lauf vergibt nichts neu", () => {
  it("der GF entzogen, Migration erneut → bleibt entzogen, Katalog unverändert", async () => {
    await db.query("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = $1", [RECHT]);
    await db.exec(SQL);
    expect(await traeger()).toEqual(["administrator"]);
    expect(await katalog()).toEqual([SOLL]);
  });
});
