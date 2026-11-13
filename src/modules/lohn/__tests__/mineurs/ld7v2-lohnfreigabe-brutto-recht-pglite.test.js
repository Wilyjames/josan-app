// ============================================================
//  13.11.2026 · train 39 · L-D7 v2 (20261113433000) — le Brutto libéré de state:lohnfreigabe se lit par un DROIT
//  (lohn.freigabe_brutto_lesen), donné à la pose à tous les porteurs de lohn.select : personne ne perd rien (AUS).
//  Retirer le droit à un rôle (écran des droits) = AN pour ce rôle : il garde la Freigabe (statut, mois, auteur)
//  sans le Brutto, par TOUS les chemins (clé, part, miroir lohn_kv_eintraege, kv_zeilen_lesen, kv_zeilen).
//  Reprend le banc ld7 de coord/lohn-mineurs (07.11) sur la forme AUS d'A.mig (…s9hh). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { r32Base, PROFILE } from "../../../../__tests__/w4/_r32.js";
import { setzen, U } from "../../../../__tests__/w4/_ma-schreiben.js";

const MIG = "20261113433000_ld7_lohnfreigabe_brutto_recht.sql";
const SQL = fs.readFileSync(new URL(`../../../../../supabase/migrations/${MIG}`, import.meta.url), "utf8");
const KEY = "state:lohnfreigabe", RECHT = "lohn.freigabe_brutto_lesen";
const FREIGABE = { "2026-10|ma-x": { monat: "2026-10", mitarbeiterId: "ma-x", name: "Ma Erfunden", status: "freigegeben",
  freigegebenVon: "Lohnbüro", freigabeTs: "2026-11-02T10:00:00Z", brutto: 3111.11 } };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const versuch = async (fn) => { try { return await fn(); } catch { return ""; } };
// Tous les chemins de lecture d'un profil, en un texte : clé, part, miroir, kv_zeilen_lesen, kv_zeilen.
const alles = (p) => als(U[p], p, async () => {
  const sp = await versuch(async () => JSON.stringify(await q("select value from public.app_state where key = $1", [KEY])));
  return {
    cle: sp,
    part: await versuch(async () => JSON.stringify((await q("select public.app_state_eigen_lesen($1) r", [KEY]))[0].r)),
    miroir: await versuch(async () => JSON.stringify(await q("select daten from public.lohn_kv_eintraege where quelle = $1", [KEY]))),
    zeilen: await versuch(async () => JSON.stringify(await q("select value, grund from public.kv_zeilen_lesen($1)", [[KEY]]))),
    roh: await versuch(async () => JSON.stringify(await q("select daten from public.kv_zeilen where schluessel = $1", [KEY]))),
  };
});
const siehtBrutto = (r) => Object.values(r).some((v) => /3111/.test(v));
const siehtStatus = (r) => Object.values(r).some((v) => /freigegeben/.test(v));

let VORHER;
beforeAll(async () => {
  db = await r32Base({ ohne: [MIG] });
  await setzen(db, KEY, FREIGABE);
  VORHER = {};
  for (const p of PROFILE) VORHER[p] = await alles(p);
  await db.exec(SQL);   // la pose
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("L-D7 v2 · pose AUS : personne ne perd rien", () => {
  it("chaque profil lit APRÈS la pose ce qu'il lisait AVANT (Brutto et statut)", async () => {
    const ecart = {};
    for (const p of PROFILE) {
      const a = VORHER[p], b = await alles(p);
      if (siehtBrutto(a) !== siehtBrutto(b) || siehtStatus(a) !== siehtStatus(b)) ecart[p] = { avant: siehtBrutto(a), apres: siehtBrutto(b) };
    }
    expect(ecart).toEqual({});
    expect(PROFILE.filter((p) => siehtBrutto(VORHER[p])).length).toBeGreaterThan(0);   // le banc voit bien le Brutto quelque part
  }, 240000);
  it("le droit neuf est porté par exactement les rôles de lohn.select", async () => {
    const a = (await q("select rolle::text r from public.role_permissions where permission = 'lohn.select' order by 1")).map((x) => x.r);
    const b = (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);
    expect(b).toEqual(a);
    expect((await q("select count(*)::int n from public.rechte_katalog where recht = $1", [RECHT]))[0].n).toBe(1);
  });
  it("rejouée : la migration s'arrête au lieu d'écraser la ligne en place", async () => {
    await expect(db.exec(SQL)).rejects.toThrow(/porte déjà state:lohnfreigabe/);
  });
});

describe("L-D7 v2 · AN pour un rôle (droit retiré) : la Freigabe sans le Brutto, par tous les chemins", () => {
  it("chaque porteur de lohn.select privé du droit neuf garde le statut et perd le Brutto", async () => {
    const porteurs = PROFILE.filter((p) => siehtBrutto(VORHER[p]) && !["master"].includes(p));
    expect(porteurs.length).toBeGreaterThan(0);
    const fautes = {};
    for (const p of porteurs) {
      await db.exec("begin");
      try {
        await db.query("delete from public.role_permissions where permission = $1", [RECHT]);
        const r = await alles(p);
        if (siehtBrutto(r)) fautes[p] = Object.fromEntries(Object.entries(r).filter(([, v]) => /3111/.test(v)).map(([k]) => [k, "Brutto"]));
        else if (!siehtStatus(r)) fautes[p] = "statut perdu";
      } finally { await db.exec("rollback"); }
    }
    expect(fautes).toEqual({});
  }, 240000);
});

describe("L-D7 v2 · anon refusé", () => {
  it("anon : ni la clé, ni la part, ni kv_zeilen_lesen (42501)", async () => {
    await db.exec("set role anon");
    try {
      for (const sql of ["select public.app_state_eigen_lesen('state:lohnfreigabe')", "select * from public.kv_zeilen_lesen(array['state:lohnfreigabe'])"]) {
        let code = null; try { await db.query(sql); } catch (e) { code = e.code; }
        expect(code, sql).toBe("42501");
      }
      let rows = []; try { rows = (await db.query("select value from public.app_state where key = 'state:lohnfreigabe'")).rows; } catch { rows = []; }
      expect(JSON.stringify(rows)).not.toMatch(/3111/);
    } finally { await db.exec("reset role"); }
  }, 60000);
});
