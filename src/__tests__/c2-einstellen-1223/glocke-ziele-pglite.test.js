// C2-EINSTELLEN K2 (23.12.2026) — 20261223150100 et son inverse, sur les deux fonctions telles que leurs migrations les posent. Données inventées.
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { describe, it, expect, beforeAll, afterAll } from "vitest";

const lies = (f) => fs.readFileSync(f, "utf8");
const MIG = lies("supabase/migrations/20261223150100_glocke_ziele_1223.sql");
const INV = lies("supabase/rollback/20261223150100_glocke_ziele_1223_inverse.sql");
/** Le « create or replace function » d'UNE fonction, mot pour mot dans sa migration. */
function funktion(datei, name) {
  const s = lies(datei), a = s.indexOf(`create or replace function public.${name}(`), k = /as (\$\w*\$)/.exec(s.slice(a));
  const b = a + k.index + k[0].length;
  return s.slice(a, s.indexOf(k[1], b) + k[1].length) + ";";
}
let W;
const def = async (f) => (await W.query("select pg_get_functiondef($1::regprocedure) d", [f])).rows[0].d;
const LAUF = "public.autopilot_terrain_1214_lauf_b(timestamptz)", DIGEST = "public.signale_v2_digest_zustellen()";
beforeAll(async () => {
  W = new PGlite();
  await W.exec("set check_function_bodies = off; create role anon; create role authenticated; create role service_role;");
  await W.exec(funktion("supabase/migrations/20261214140100_autopilot_terrain_lot2.sql", "autopilot_terrain_1214_lauf_b"));
  await W.exec(funktion("supabase/migrations/20261216300000_signale_v2.sql", "signale_v2_digest_zustellen"));
}, 60000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223150100", () => {
  it("les deux cibles changent, rejeu sans effet, l'inverse rend les corps au caractère", async () => {
    const vor = [await def(LAUF), await def(DIGEST)];
    await W.exec(MIG);
    const nach = [await def(LAUF), await def(DIGEST)];
    expect(nach[0]).toContain("'view', 'durchfuehrung', 'weekTag'"); expect(nach[0]).not.toContain("'dispo' end");
    expect(nach[1]).toContain('{"view":"todos"}'); expect(nach[1]).not.toContain('"notifications"');
    await W.exec(MIG); expect([await def(LAUF), await def(DIGEST)]).toEqual(nach);
    await W.exec(INV); expect([await def(LAUF), await def(DIGEST)]).toEqual(vor);
    await W.exec(INV); expect([await def(LAUF), await def(DIGEST)]).toEqual(vor);
  });
  it("l'expression neuve rend la semaine et le Kasten de la référence", async () => {
    const a = MIG.indexOf("$n$case when v_ziel") + 3, neu = MIG.slice(a, MIG.indexOf("$n$", a));
    const q = (ziel, zref) => W.query(`select ${neu.replaceAll("v_ziel", "$1::text").replaceAll("r.zref", "$2::text")} z`, [ziel, zref]).then((r) => r.rows[0].z);
    expect(await q("einsatzleitung", "KW52-2026:3:2:m07")).toEqual({ view: "durchfuehrung", weekTag: "KW52-2026", bi: 3 });
    expect(await q("sakra", "KW52-2026:3:2:m07")).toEqual({ view: "heute" });
  });
  it("un corps inconnu : erreur, rien n'est changé", async () => {
    await W.exec("create or replace function public.signale_v2_digest_zustellen() returns int language sql as 'select 1'");
    await expect(W.exec(MIG)).rejects.toThrow(/unbekannte Fassung/);
    expect(await def(LAUF)).toContain("'dispo' end");
  });
});
