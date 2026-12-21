// ============================================================
//  A.mig · 14.11.2026 · train 42 · E4 — 20261113433680 : state:azkeinstellungen inscrit au KERN
//  (kv_zeilen_domaenen, los ZEILE-A), à côté du miroir de 433305 (kv_spiegel_quellen, kv_lese_quellen).
//   ① les trois inscriptions sont là, spec du client mot pour mot ;
//   ② AUS (aucune clé schreib_zeile / lies_zeile) : porte et lecture « aus », une écriture du blob ne crée
//      ni ligne ni forme, le blob s'écrit comme avant ;
//   ③ rejeu idempotent (une ligne, rien de réécrit).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";

const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433680_e4_azkeinstellungen_zeilen.sql"), "utf8");
const K = "state:azkeinstellungen";
const SPEC = [{ teil: "", pfad: [], form: "liste" }];
let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];

beforeAll(async () => { db = await weltAufbauen(); }, 600000);

describe("E4 · 433680 · azkeinstellungen en lignes (inscription KERN)", () => {
  it("① trois inscriptions ; spec du client", async () => {
    const z = await eins("select muster, spec, los, tuer from public.kv_zeilen_domaenen where domaene = 'azkeinstellungen'");
    expect(z).toEqual({ muster: "^state:azkeinstellungen$", spec: SPEC, los: "ZEILE-A", tuer: null });
    expect((await eins("select schluessel, funktion from public.kv_spiegel_quellen where domaene = 'azkeinstellungen'")))
      .toEqual({ schluessel: K, funktion: "kvs_azkeinstellungen" });
    expect((await eins("select tabelle, spec from public.kv_lese_quellen where domaene = 'azkeinstellungen'")))
      .toEqual({ tabelle: "lohn_kv_eintraege", spec: SPEC });
  });

  it("② AUS : porte et lecture fermées ; le blob s'écrit comme avant, sans ligne ni forme", async () => {
    const r = (await als(db, "chefin", () => db.query("select public.kv_zeilen_setzen($1, $2::jsonb) r",
      [K, JSON.stringify([{ teil: "", id: "x1", neu: JSON.stringify({ id: "x1" }) }])]))).rows[0].r;
    expect(r).toMatchObject({ ok: false, grund: "aus" });
    expect(await eins("select quelle, grund from public.kv_zeilen_lesen(array[$1])", [K])).toEqual({ quelle: "blob", grund: "aus" });
    const v = JSON.stringify([{ id: "e1", ab: "2026-11-01" }]);
    await db.query(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [K, v]);
    expect((await eins("select value from public.app_state where key = $1", [K])).value).toBe(v);
    expect((await eins("select count(*)::int n from public.kv_zeilen where schluessel = $1", [K])).n).toBe(0);
    expect((await eins("select count(*)::int n from public.kv_zeilen_form where schluessel = $1", [K])).n).toBe(0);
  });

  it("③ rejeu idempotent", async () => {
    await db.exec(MIG()); await db.exec(MIG());
    expect((await eins("select count(*)::int n from public.kv_zeilen_domaenen where domaene = 'azkeinstellungen'")).n).toBe(1);
  });
});
