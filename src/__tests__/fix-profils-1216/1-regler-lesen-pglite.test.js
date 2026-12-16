// ============================================================
//  FIX-PROFILS LOT 1 (REPRISE, 16.12.2026) — 20261216110000_fix_profile_sicht sur l'arbre ENTIER (PGlite). DONNÉES INVENTÉES.
//   ① clé AUS : zwilling_regler_lesen rend la même sortie pour chaque profil (comparée au corps d'avant, inverse rejoué) ;
//   ② clé AN : hors Leitung, `abwesend` et `grund` sont null, les Szenarien des autres disparaissent ; la Leitung lit tout ;
//   ③ inverse : le corps d'avant revient.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIG = fs.readFileSync("supabase/migrations/20261216110000_fix_profile_sicht.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261216110000_fix_profile_sicht_inverse.sql", "utf8");
const CLE = "fix:profile_sicht_1216";
const RG = "zwilling:regler_1213";
const LESEN = "select public.zwilling_regler_lesen() r";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ohneTag = (r) => (r && typeof r === "object" ? J({ ...r, ziele: undefined }) : r);
const PROFILE = ["chefin", "master", "teamleiter", "material", "kraftstoff", "lohn"];

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ [RG]: "an" });
  // un réglage avec un motif libre, un scénario en brouillon d'un autre compte (inventés)
  await q("insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von_profil) values ('soll', 'banc', null, null, 'Grund (erfunden)', 'chefin')");
  await q("insert into public.zwilling_szenario (titel, art, modus, eingaben, ergebnis, erstellt_von) values ('Abwesend: Banc (erfunden)', 'vertretung', 'entwurf', '{}'::jsonb, '{}'::jsonb, $1)", [KONTEN.chefin.sub]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("fix:profile_sicht_1216 — zwilling_regler_lesen", () => {
  it("① clé AUS : même sortie qu'avec le corps d'avant", async () => {
    await ohne(CLE);
    const jetzt = {};
    for (const p of PROFILE) jetzt[p] = ohneTag(await als(p, LESEN));
    await W.exec(INV);
    for (const p of PROFILE) expect(ohneTag(await als(p, LESEN)), p).toBe(jetzt[p]);
    await W.exec(MIG);
    for (const v of ["aus", "AN"]) { await schalter({ [CLE]: v }); for (const p of PROFILE) expect(ohneTag(await als(p, LESEN)), `${p}/${v}`).toBe(jetzt[p]); }
  });
  it("② clé AN : masqué hors Leitung, entier pour la Leitung", async () => {
    await schalter({ [CLE]: "an" });
    for (const p of ["material", "kraftstoff", "lohn", "teamleiter"]) {
      const r = await als(p, LESEN);
      expect(r.matrix.every((m) => m.abwesend === null), p).toBe(true);
      expect(r.verlauf.every((v) => v.grund === null), p).toBe(true);
      expect(r.szenarien.some((s) => /Abwesend/.test(s.titel)), p).toBe(false);
    }
    for (const p of ["chefin", "master"]) {
      const r = await als(p, LESEN);
      expect(r.verlauf.some((v) => v.grund === "Grund (erfunden)"), p).toBe(true);
      expect(r.szenarien.some((s) => /Abwesend/.test(s.titel)), p).toBe(true);
      expect(r.matrix.every((m) => typeof m.abwesend === "boolean"), p).toBe(true);
    }
  });
  it("③ inverse : le corps d'avant", async () => {
    await W.exec(INV);
    const r = await als("material", LESEN);
    expect(r.verlauf.some((v) => v.grund === "Grund (erfunden)")).toBe(true);
    await W.exec(MIG);
  });
});
