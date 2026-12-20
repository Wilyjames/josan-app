// ============================================================
//  C8 LOT 3 (REPRISE, 17.12.2026) — 20261217200700_jumeau_nr_filter sur l'arbre ENTIER (PGlite). Aucune donnée.
//   ① la migration ne change AUCUN corps : les 34 fonctions gardent leurs littéraux « [1-8] » (le nombre attendu) ;
//   ② setzen(true) refusé 55000 clé AUS ; clé AN : chaque littéral passe à 1–40 (le nombre attendu), la contrainte aussi ;
//      rejouable ; setzen(false) → corps et contrainte d'hier À L'OCTET ; l'inverse SQL de même, puis la fonction tombe ;
//   ③ le motif neuf : 1–40 passent, 0 et 41 non, le numéro capturé est le bon ; service_role seul.
//  Pose 1217-d : C14 (20261217410100) renomme le corps de zwilling_ablauf_kontrolle en zwilling_ablauf_kontrolle_c14roh (le
//  littéral y est) et pose un filtre sous l'ancien nom (aucun littéral) ; 20261217201100 met le nom neuf dans la liste.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync("supabase/migrations/20261217200700_jumeau_nr_filter.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217200700_jumeau_nr_filter_inverse.sql", "utf8");
const MIG_C14 = fs.readFileSync("supabase/migrations/20261217201100_jumeau_nr_filter_c14.sql", "utf8");
const INV_C14 = fs.readFileSync("supabase/rollback/20261217201100_jumeau_nr_filter_c14_inverse.sql", "utf8");
const NEU = "([1-9]|[1-3][0-9]|40)";
// le nombre de littéraux « [1-8] » de chaque fonction sur l'arbre complet (relevé dans les migrations, RAPPORT-2.md)
const ERWARTET = {
  autopilot_mz_ergaenzen: 3, frist_eine_1216_ins_modell: 1, n3_engpass_traeger: 1, netz_cockpit_teil: 1, netz_dossier_stand: 1,
  netz_eskalation_ketten: 1, netz_eskalation_lesen: 1, netz_eskalation_schutz: 1, netz_frist_mindest_aufgabe_roh: 1, netz_geld_stufe1_verlauf: 1,
  netz_leitstand: 1, netz_motor_dossiers: 1, netz_motor_einstellungen_setzen: 1, netz_motor_fakt_da: 1, netz_motor_schutz_element: 1,
  netz_paie_schritt_klassen: 1, netz_schritt_ende_ketten: 1, netz_schritt_steuerung_kern: 3, netz_schritt_steuerung_lage: 1, netz_stufe3_grund: 1,
  netz_stufe3_vorschlag_plan: 1, netz_verantwortung_erlaubt: 1, netz_zwilling_verlauf_roh: 2, tagesbericht_mein_zwilling_lesen: 1,
  tagesbericht_mein_zwilling_profil_schritte: 1, tagesbericht_netz_lage: 1, zwilling_ablauf_kontrolle: 0, zwilling_ablauf_kontrolle_c14roh: 1, zwilling_frist_setzen: 1,
  zwilling_frist_wert: 1, zwilling_hp_schritt_empfaenger: 1, zwilling_mein_zwilling_profil_lesen: 3, zwilling_netz_spiegeln: 1,
  zwilling_schritt_aufgaben: 2, zwilling_szenario_rechnen: 1,
};
const zaehle = (s, t) => s.split(t).length - 1;
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
async function defs() {
  const r = await q("select p.proname n, pg_get_functiondef(p.oid) d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any($1) order by 1", [Object.keys(ERWARTET)]);
  return Object.fromEntries(r.map((x) => [x.n, x.d]));
}
const kons = async () => (await q("select string_agg(pg_get_constraintdef(c.oid), ' ' order by c.conname) d from pg_constraint c where c.conrelid = 'public.netz_schritt_steuerung_versionen'::regclass and c.contype = 'c'"))[0].d;
const schalter = (v) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ "concept:jumeau_ablaeufe_1216": v })]);
const code = async (sql) => { try { await q(sql); return null; } catch (e) { return e.code; } };

beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("jumeau_nr_filter (20261217200700)", () => {
  let hier, hierKons;
  it("① la migration ne change aucun corps : les 34 gardent leurs littéraux « [1-8] »", async () => {
    expect(MIG).toContain("CETTE MIGRATION NE CHANGE AUCUN CORPS");
    hier = await defs(); hierKons = await kons();
    expect(Object.keys(hier).sort()).toEqual(Object.keys(ERWARTET).sort());
    for (const [n, k] of Object.entries(ERWARTET)) {
      expect(zaehle(hier[n], "[1-8]"), n).toBe(k);
      expect(hier[n], n).not.toContain(NEU);
    }
    expect(hierKons).toContain("#[1-8]");
    await W.exec(INV);
    expect(await defs()).toEqual(hier);
    await W.exec(MIG);
    expect(await defs()).toEqual(hier);
    // 200700 seule ne voit plus le corps renommé (le pas 9–40 y resterait filtré) ; 201100 l'y remet, sans toucher aux corps
    await schalter("an");
    expect((await q("select public.jumeau_nr_filter_setzen(true) r"))[0].r.ersetzt.zwilling_ablauf_kontrolle_c14roh).toBeUndefined();
    await q("select public.jumeau_nr_filter_setzen(false)");
    await schalter("aus");
    expect(await defs()).toEqual(hier);
    await W.exec(MIG_C14);
    expect(await defs()).toEqual(hier);
    const setzer = async () => (await q("select pg_get_functiondef('public.jumeau_nr_filter_setzen(boolean)'::regprocedure) d"))[0].d;
    const mitC14 = await setzer();
    await W.exec(INV_C14);
    expect((await setzer()).replace("'zwilling_ablauf_kontrolle_c14roh', ", "").replace(" ; pose 1217-d : + zwilling_ablauf_kontrolle_c14roh", "")).toBe(mitC14.replace("'zwilling_ablauf_kontrolle_c14roh', ", "").replace(" ; pose 1217-d : + zwilling_ablauf_kontrolle_c14roh", ""));
    expect(await setzer()).not.toContain("c14roh");
    await W.exec(MIG_C14);
    expect(await setzer()).toBe(mitC14);
  });

  it("② AUS : refusé ; AN : 1–40 partout, rejouable ; false → hier à l'octet ; l'inverse aussi", async () => {
    await schalter("aus");
    expect(await code("select public.jumeau_nr_filter_setzen(true)")).toBe("55000");
    expect(await defs()).toEqual(hier);
    await schalter("an");
    const r = (await q("select public.jumeau_nr_filter_setzen(true) r"))[0].r;
    for (const [n, k] of Object.entries(ERWARTET)) expect(r.ersetzt[n], n).toBe(k);
    const an = await defs();
    for (const [n, k] of Object.entries(ERWARTET)) {
      expect(zaehle(an[n], "[1-8]"), n).toBe(0);
      expect(zaehle(an[n], NEU), n).toBe(k);
      expect(an[n].split(NEU).join("[1-8]"), n).toBe(hier[n]);   // seuls les littéraux ont changé
    }
    expect(await kons()).toBe(hierKons.split("[1-8]").join(NEU));
    const r2 = (await q("select public.jumeau_nr_filter_setzen(true) r"))[0].r;
    expect(Object.values(r2.ersetzt).every((x) => x === 0)).toBe(true);
    expect(await defs()).toEqual(an);
    await q("select public.jumeau_nr_filter_setzen(false)");
    expect(await defs()).toEqual(hier);
    expect(await kons()).toBe(hierKons);
    await q("select public.jumeau_nr_filter_setzen(true)");
    await schalter("aus");
    await W.exec(INV);   // l'inverse rend hier même clé AUS
    expect(await defs()).toEqual(hier);
    expect(await kons()).toBe(hierKons);
    expect(await q("select 1 from pg_proc where proname = 'jumeau_nr_filter_setzen'")).toEqual([]);
    await W.exec(MIG);
    await W.exec(MIG_C14);
  });

  it("③ le motif neuf : 1–40 passent, 0 et 41 non ; le numéro capturé ; service_role seul", async () => {
    const r = await q(`select n, n ~ ('^' || $1 || '$') ok, ('abc_d#' || n) ~ ('^[a-z0-9_]{2,40}#' || $1 || '$') el,
      substring('netz:funktion_folge:a#' || n from ('#(' || $1 || ')$')) nr from unnest(array['0','1','8','9','12','39','40','41']) n`, [NEU]);
    expect(Object.fromEntries(r.map((x) => [x.n, [x.ok, x.el, x.nr]]))).toEqual({
      0: [false, false, null], 1: [true, true, "1"], 8: [true, true, "8"], 9: [true, true, "9"], 12: [true, true, "12"],
      39: [true, true, "39"], 40: [true, true, "40"], 41: [false, false, null] });
    await W.exec("begin");
    let c = null;
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      await q("select public.jumeau_nr_filter_setzen(false)");
    } catch (e) { c = e.code; }
    await W.exec("rollback");
    expect(c).toBe("42501");
  });
});
