// FIX-VITESSE 16.12 (audit 3 A3, point 6 côté SQL) — 20261216100900_dokumente_work_mem (PGlite, arbre entier).
//  ① après l'arbre : les sept fonctions des Dokumente portent work_mem=16MB, et gardent leur search_path
//  ② l'inverse retire work_mem et lui seul ; la migration rejouée le repose (idempotente)
//  ③ la migration n'écrit aucune ligne (aucun insert/update/delete dans le fichier)
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261216100900_dokumente_work_mem.sql";
const INV = "supabase/rollback/20261216100900_dokumente_work_mem_inverse.sql";
const SIEBEN = ["dokument_version_archivieren", "dokumente_ketten_der_ids", "dokumente_ma_koepfe_lesen", "dokumente_ketten_lesen", "dokument_setzen", "dokumente_zeilen_setzen", "dokument_lesen"];
let W;
const konfig = async () => Object.fromEntries((await W.query(`select p.proname, coalesce(array_to_string(p.proconfig, '|'), '') c from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = any($1)`, [SIEBEN])).rows.map((r) => [r.proname, r.c]));

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("dokumente work_mem", () => {
  it("① les sept fonctions : work_mem=16MB, search_path gardé", async () => {
    const k = await konfig();
    expect(Object.keys(k).sort()).toEqual([...SIEBEN].sort());
    for (const f of SIEBEN) { expect(k[f], f).toMatch(/work_mem=16MB/); expect(k[f], f).toMatch(/search_path=/); }
  });
  it("② l'inverse retire work_mem seul ; rejouée, la migration le repose", async () => {
    await W.exec(__anwenden(() => fs.readFileSync(INV, "utf8")));
    let k = await konfig();
    for (const f of SIEBEN) { expect(k[f], f).not.toMatch(/work_mem/); expect(k[f], f).toMatch(/search_path=/); }
    await W.exec(__anwenden(() => fs.readFileSync(MIG, "utf8"))); await W.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    k = await konfig();
    for (const f of SIEBEN) expect(k[f], f).toMatch(/work_mem=16MB/);
  });
  it("③ aucune écriture de données dans le fichier", () => {
    const sql = fs.readFileSync(MIG, "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(sql).not.toMatch(/\b(insert|update|delete|truncate|drop)\b/i);
  });
});
