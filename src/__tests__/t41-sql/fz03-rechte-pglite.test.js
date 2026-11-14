// ============================================================
//  14.11.2026 · train 41 · couloir SQL du domaine (M1.a3-sql, compte M5).
//  FZ-03 : la Geschäftsführung (chefin) au STANDARD de sonder.fuehrerschein_pflegen.
//  Le SQL est SANS NUMÉRO (supabase/vorschlaege/t41_*.sql) : M4 numérote.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const lies = (n) => fs.readFileSync(path.join(process.cwd(), "supabase", "vorschlaege", n), "utf8");
const FZ03 = lies("t41_fz03_gf_fuehrerschein_standard.sql");
let db;
const M = {};
const katalog = async () => (await db.query("select recht, standard, unentziehbar from public.rechte_katalog order by recht")).rows;
const perms = async () => (await db.query("select rolle::text r, permission p from public.role_permissions order by 1, 2")).rows;
const zeile = async (recht) => (await db.query("select recht, art, gruppe, standard, unentziehbar from public.rechte_katalog where recht = $1", [recht])).rows[0] || null;
const ohne = (rows, recht) => rows.filter((r) => r.recht !== recht && r.p !== recht);

beforeAll(async () => {
  db = await weltAufbauen();
  M.kat0 = await katalog(); M.perm0 = await perms();
  M.fz0 = await zeile("sonder.fuehrerschein_pflegen");
  await db.exec(FZ03); await db.exec(FZ03);
  M.fz = await zeile("sonder.fuehrerschein_pflegen");
  M.katFz = await katalog(); M.permFz = await perms();
  await db.query("update public.rechte_katalog set standard = array['master','fuhrpark']::text[] where recht = 'sonder.fuehrerschein_pflegen'");
  const mutFz = FZ03.replace("and not ('chefin' = any (standard))", "");
  M.mutFzPose = mutFz !== FZ03;
  await db.exec(mutFz); await db.exec(mutFz);
  M.mutFz = (await zeile("sonder.fuehrerschein_pflegen")).standard;
}, 600000);

describe("T41 FZ-03 · chefin au standard de sonder.fuehrerschein_pflegen", () => {
  it("avant : standard (master, fuhrpark), comme la prod", () => {
    expect(M.fz0.standard).toEqual(["master", "fuhrpark"]);
  });
  it("après (posé deux fois) : chefin ajoutée UNE fois, rien d'autre ne bouge", () => {
    expect(M.fz.standard).toEqual(["master", "fuhrpark", "chefin"]);
    expect(ohne(M.katFz, "sonder.fuehrerschein_pflegen")).toEqual(ohne(M.kat0, "sonder.fuehrerschein_pflegen"));
    expect(M.permFz).toEqual(M.perm0);
  });
  it("mutant sans la garde « pas déjà là » : chefin en double (le banc mord)", () => {
    expect(M.mutFzPose).toBe(true);
    expect(M.mutFz.filter((x) => x === "chefin").length).toBe(2);
  });
});
