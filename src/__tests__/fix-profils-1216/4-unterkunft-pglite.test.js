// ============================================================
//  FIX-PROFILS LOT 4 (REPRISE C7, 17.12.2026) — 20261217200300_fix_unterkunft_lesen sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js, un hébergement « Testhaus »).
//   ① clé AUS : chaque compte lit l'hébergement comme hier (mêmes comptes de lignes, avant et après la migration) ;
//   ② clé AN : Statistiker et LN-Management (droit venu de ces seuls profils) ne lisent plus rien ; Unterkunft,
//      Fahrgemeinschaft, QM, Verwaltung, Leitung lisent comme hier ; aucun droit retiré de role_permissions ;
//   ③ un compte qui porte aussi un profil autorisé lit comme hier ;
//   ④ inverse : policies et fonctions retirées, la lecture redevient celle d'hier.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIG = fs.readFileSync("supabase/migrations/20261217200300_fix_unterkunft_lesen.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217200300_fix_unterkunft_lesen_inverse.sql", "utf8");
const CLE = "fix:unterkunft_lesen_1217";
const TABELLEN = ["unterkuenfte", "unterkunft_betten", "unterkunft_belegungen", "unterkunft_zuordnungen", "unterkunft_vertraege", "unterkunft_zahlungen", "unterkunft_zahlungseingaenge"];
const PROFILE = ["master", "chefin", "unterkunft", "fahrgemeinschaft", "qm", "verwaltung", "statistiker", "lnb", "material", "ma"];
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function zaehlen(k) {
  const out = {};
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    for (const t of TABELLEN) {
      await W.exec("savepoint t");   // une table sans GRANT (42501) ne doit pas fermer la transaction des suivantes
      try { out[t] = (await q(`select count(*)::int n from public.${t}`))[0].n; await W.exec("release savepoint t"); }
      catch (e) { out[t] = `FEHLER ${e.code}`; await W.exec("rollback to savepoint t"); }
    }
  } finally { await W.exec("rollback"); }
  return out;
}
const rechte = () => q("select rolle::text, permission from public.role_permissions where permission like 'unterkunft.%' order by 1, 2");

beforeAll(async () => {
  W = await weltAufbauen();
  const [h] = await q("insert into public.unterkuenfte (name, plaetze) values ('Testhaus (erfunden)', 4) returning id");
  await q("insert into public.unterkunft_belegungen (unterkunft_id, von, bis) values ($1, date '2026-12-14', date '2026-12-18')", [h.id]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("fix:unterkunft_lesen_1217", () => {
  let hier;
  it("① clé AUS : la même lecture avant et après la migration (inverse rejoué)", async () => {
    await ohne(CLE);
    const jetzt = {};
    for (const p of PROFILE) jetzt[p] = await zaehlen(p);
    await W.exec(INV);
    for (const p of PROFILE) expect(await zaehlen(p), p).toEqual(jetzt[p]);
    await W.exec(MIG);
    for (const v of ["aus", "AN"]) { await schalter({ [CLE]: v }); for (const p of PROFILE) expect(await zaehlen(p), `${p}/${v}`).toEqual(jetzt[p]); }
    // le constat G7 : la lecture par l'API existe aujourd'hui (tables avec GRANT dans ce monde : Belegungen, Betten, Zahlungseingänge)
    expect(jetzt.statistiker.unterkunft_belegungen).toBe(1);
    expect(jetzt.lnb.unterkunft_belegungen).toBe(1);
    hier = jetzt;
  });

  it("② clé AN : Statistiker et LN-Management ne lisent plus ; les autres comme hier ; aucun droit retiré", async () => {
    const vorher = await rechte();
    await schalter({ [CLE]: "an" });
    for (const p of PROFILE) {
      const z = await zaehlen(p);
      if (p === "statistiker" || p === "lnb") for (const t of TABELLEN) expect(z[t], `${p}/${t}`).toBe(typeof hier[p][t] === "number" ? 0 : hier[p][t]);
      else expect(z, p).toEqual(hier[p]);
    }
    expect(await rechte()).toEqual(vorher);
  });

  it("③ un Statistiker qui porte aussi Unterkunft lit comme hier", async () => {
    const [alt] = await q("select droles from public.profiles where id = $1", [KONTEN.statistiker.sub]);
    await q("update public.profiles set droles = array['statistiker', 'unterkunft'] where id = $1", [KONTEN.statistiker.sub]);
    expect((await zaehlen("statistiker")).unterkunft_belegungen).toBe(1);
    await q("update public.profiles set droles = $2 where id = $1", [KONTEN.statistiker.sub, alt.droles]);
    expect((await zaehlen("statistiker")).unterkunft_belegungen).toBe(0);
  });

  it("④ inverse : la lecture d'hier, policies et fonctions retirées", async () => {
    await W.exec(INV);
    for (const p of PROFILE) expect(await zaehlen(p), p).toEqual(hier[p]);
    expect((await q("select count(*)::int n from pg_policies where policyname = 'fix_g7_lesen'"))[0].n).toBe(0);
    expect((await q("select to_regprocedure('public.fix_unterkunft_1217_gesperrt()') f"))[0].f).toBe(null);
  });
});
