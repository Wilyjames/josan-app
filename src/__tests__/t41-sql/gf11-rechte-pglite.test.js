// ============================================================
//  14.11.2026 · train 41 · couloir SQL du domaine (M1.a3-sql, compte M5).
//  GF-11 : le droit neuf sonder.reparatur_freigeben (catalogue, puis
//  role_permissions au PREMIER passage seulement).
//  Le SQL est SANS NUMÉRO (supabase/vorschlaege/t41_*.sql) : M4 numérote. → numéroté par A.mig : 20261113433297.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const lies = (n) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", n), "utf8");
const GF11 = lies("20261113433297_t41_gf11_reparatur_freigabe_recht.sql");
let db;
const M = {};
const perms = async () => (await db.query("select rolle::text r, permission p from public.role_permissions order by 1, 2")).rows;
const zeile = async (recht) => (await db.query("select recht, art, gruppe, standard, unentziehbar from public.rechte_katalog where recht = $1", [recht])).rows[0] || null;
async function darf(wer, recht) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return (await db.query("select public.authorize($1) b", [recht])).rows[0].b;
  } catch (e) { return e.code || String(e.message || e); } finally { await db.exec("rollback"); }
}
const ohne = (rows, recht) => rows.filter((r) => r.recht !== recht && r.p !== recht);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261113433297_t41_gf11_reparatur_freigabe_recht.sql"] });   // A.mig : monde SANS le fichier, posé ensuite par le banc
  // n°1001 (22.11) : la baseline est l'export prod du 22.11 (+71/−4 vs 03.11) ; 433297 y est posée, ses deux lignes
  // [administrator|geschaeftsfuehrung, sonder.reparatur_freigeben] font partie des +71. Monde d'AVANT = baseline moins ces deux lignes.
  await db.query("delete from public.role_permissions where permission = 'sonder.reparatur_freigeben'");
  M.perm0 = await perms();
  M.gf0 = await zeile("sonder.reparatur_freigeben");
  M.darf0 = { chefin: await darf("chefin", "sonder.reparatur_freigeben") };
  await db.exec(GF11); await db.exec(GF11);
  M.gf = await zeile("sonder.reparatur_freigeben");
  M.perm1 = await perms();
  M.darf1 = {};
  for (const w of ["chefin", "master", "fuhrpark", "teamleiter", "ma"]) M.darf1[w] = await darf(w, "sonder.reparatur_freigeben");
  // retrait à la main (écran des droits), puis rejeu : le droit ne revient PAS
  await db.query("delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = 'sonder.reparatur_freigeben'");
  await db.exec(GF11);
  M.permRetrait = (await perms()).filter((r) => r.p === "sonder.reparatur_freigeben");
  const mutGf = GF11.replace("on conflict (recht) do nothing\n  returning recht", "on conflict (recht) do update set label = excluded.label\n  returning recht");
  M.mutGfPose = mutGf !== GF11;
  await db.exec(mutGf);
  M.mutGf = (await perms()).filter((r) => r.p === "sonder.reparatur_freigeben").map((r) => r.r);
}, 600000);

describe("T41 GF-11 · droit neuf sonder.reparatur_freigeben", () => {
  it("avant : absent du catalogue ; la GF ne l'a pas", () => {
    expect(M.gf0).toBe(null);
    expect(M.darf0.chefin).toBe(false);
  });
  it("après (posé deux fois) : une ligne au catalogue, standard {master, chefin}, unentziehbar {master}", () => {
    expect(M.gf).toEqual({ recht: "sonder.reparatur_freigeben", art: "sonder", gruppe: "Fuhrpark", standard: ["master", "chefin"], unentziehbar: ["master"] });
  });
  it("role_permissions : seulement administrator et geschaeftsfuehrung en plus, rien d'autre ne bouge", () => {
    const neu = M.perm1.filter((r) => r.p === "sonder.reparatur_freigeben").map((r) => r.r);
    expect(neu).toEqual(["administrator", "geschaeftsfuehrung"]);
    expect(ohne(M.perm1, "sonder.reparatur_freigeben")).toEqual(M.perm0);
  });
  it("authorize : la GF et le master l'ont ; Fuhrpark, Teamleiter et Mitarbeiter non", () => {
    expect(M.darf1).toEqual({ chefin: true, master: true, fuhrpark: false, teamleiter: false, ma: false });
  });
  it("rejeu après un retrait à la main : le droit ne revient pas (premier passage seulement)", () => {
    expect(M.permRetrait.map((r) => r.r)).toEqual(["administrator"]);
  });
  it("mutant qui « met à jour » au lieu de ne rien faire : le retrait est annulé (le banc mord)", () => {
    expect(M.mutGfPose).toBe(true);
    expect(M.mutGf).toContain("geschaeftsfuehrung");
  });
});
