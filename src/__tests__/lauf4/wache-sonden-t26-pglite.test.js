// ============================================================
//  TRAIN 26 · LES SONDES DE `dokumente_wache_probe` REJOINTES (B.m4, 07.11.2026)
//
//  En prod, 20261107192700 (ln_l123_probe_lotb_angleichen) a été posé AVANT
//  20261107152700 (trg_17_lohndroits_kraftstoff_konto) et 20261107152900
//  (trg_17_lohndroits_lohnabzug_monat). Quand la sonde s'est réalignée, ces deux
//  gardes n'existaient pas encore : la prod a les gardes sur app_state, pas leurs
//  copies sur la table sonde. La reconstruction rejoue dans l'ordre numérique et
//  les a toutes deux : d'où deux écarts « akzeptiert » dans
//  manifest-abweichungen.json.
//
//  Ce banc rejoue l'ordre de la PROD (192700 avant 152700 et 152900) :
//    ① sans la migration du train 26, les deux sondes manquent et
//      dokumente_probe_paritaet() les nomme dans `fehlt` (l'état de la prod) ;
//    ② avec elle, la parité est entière (fehlt = [], zuviel = []) ;
//    ③ dans l'ordre numérique (la reconstruction), elle ne change rien ;
//    ④ les gardes elles-mêmes (les fonctions lohndroits) ne sont pas touchées.
//  ERFUNDENE DATEN : aucune donnée, le schéma seul.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";

const DIR = "supabase/migrations";
const NEU = fs.readdirSync(DIR).find((f) => /_wache_sonden_lohndroits_angleichen\.sql$/.test(f));
const SONDE_ALT = "20261107192700_ln_l123_probe_lotb_angleichen.sql";
const GARDES = ["20261107152700_lohndroits_d3_kraftstoff_konto.sql", "20261107152900_lohndroits_d6_lohnabzug_monat_sperre.sql"];
const ZWEI = ["trg_17_lohndroits_kraftstoff_konto", "trg_17_lohndroits_lohnabzug_monat"];

async function aufbauen(reihe) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of reihe) await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, f), "utf8")));
  return db;
}
const paritaet = async (db) => (await db.query("select public.dokumente_probe_paritaet() p")).rows[0].p;
const sonden = async (db) => (await db.query(
  "select tgname from pg_trigger where tgrelid = 'public.dokumente_wache_probe'::regclass and not tgisinternal and tgname like 'probe_trg_17_lohndroits%' order by 1")).rows.map((r) => r.tgname);
const gardeFn = async (db) => (await db.query(
  "select t.tgname, md5(pg_get_functiondef(t.tgfoid)) f from pg_trigger t where t.tgrelid = 'public.app_state'::regclass and t.tgname like 'trg_17_lohndroits%' order by 1")).rows;

// L'ordre de la PROD : les SEULES migrations que la prod a reçues (son registre, tel que
// supabase/baseline/manifest-produktion.json le porte), dans l'ordre numérique, sauf les DEUX
// gardes 152700 et 152900, posées APRÈS 192700 (train 25). Train 26 (A.t24, km66) : les
// migrations du dépôt PAS ENCORE posées (les `ausstehend` de manifest-abweichungen.json, dont
// 209800 gf03 qui réaligne lui-même la sonde) ne sont pas la prod et n'y entrent pas.
const PROD_VERSIONEN = new Set(JSON.parse(fs.readFileSync("supabase/baseline/manifest-produktion.json", "utf8")).migrationen);
async function reiheProd({ mitNeu }) {
  const alle = (await migrationsReihenfolge(DIR))
    .filter((f) => PROD_VERSIONEN.has(f.split("_")[0]) && f !== NEU && !GARDES.includes(f));
  const i = alle.indexOf(SONDE_ALT);
  const prod = [...alle.slice(0, i + 1), ...GARDES, ...alle.slice(i + 1)];
  return mitNeu ? [...prod, NEU] : prod;
}

describe("train 26 · sondes trg_17_lohndroits sur dokumente_wache_probe", () => {
  let prodOhne, prodMit, numerisch;
  beforeAll(async () => {
    expect(NEU, "la migration du train 26 existe").toBeTruthy();
    // Le modèle « prod » porte bien ce que la prod a : les gardes et la sonde du train 25, pas 209950.
    for (const f of [SONDE_ALT, ...GARDES]) expect(PROD_VERSIONEN.has(f.split("_")[0]), f).toBe(true);
    expect(PROD_VERSIONEN.has(NEU.split("_")[0])).toBe(false);
    prodOhne = await aufbauen(await reiheProd({ mitNeu: false }));
    prodMit = await aufbauen(await reiheProd({ mitNeu: true }));
    numerisch = await aufbauen(await migrationsReihenfolge(DIR));
  }, 900_000);
  afterAll(async () => { for (const db of [prodOhne, prodMit, numerisch]) await db?.close(); });

  it("① ordre de la prod, sans la migration : les deux sondes manquent (c'est l'écart de la prod)", async () => {
    expect(await sonden(prodOhne)).toEqual([]);
    const p = await paritaet(prodOhne);
    expect([...p.fehlt].sort()).toEqual(ZWEI);
    expect(p.zuviel).toEqual([]);
  });
  it("② ordre de la prod, avec la migration : la parité est entière", async () => {
    expect(await sonden(prodMit)).toEqual(ZWEI.map((n) => "probe_" + n));
    const p = await paritaet(prodMit);
    expect(p.fehlt).toEqual([]);
    expect(p.zuviel).toEqual([]);
  });
  it("③ ordre numérique (la reconstruction) : la migration ne change rien, parité entière", async () => {
    expect(await sonden(numerisch)).toEqual(ZWEI.map((n) => "probe_" + n));
    const p = await paritaet(numerisch);
    expect(p.fehlt).toEqual([]);
    expect(p.zuviel).toEqual([]);
  });
  it("④ les gardes lohndroits elles-mêmes sont identiques dans les trois mondes", async () => {
    const a = await gardeFn(prodOhne);
    expect(a.map((r) => r.tgname)).toEqual(ZWEI);
    expect(await gardeFn(prodMit)).toEqual(a);
    expect(await gardeFn(numerisch)).toEqual(a);
  });
  it("⑤ la migration ne fait QUE rejouer l'alignement, gardé et rejouable", () => {
    const sql = fs.readFileSync(path.join(DIR, NEU), "utf8").replace(/--.*$/gm, "");
    expect(sql).toMatch(/to_regprocedure\('public\.dokumente_probe_wachen_angleichen\(\)'\) is not null/);
    expect(sql).toMatch(/perform public\.dokumente_probe_wachen_angleichen\(\);/);
    expect(sql).not.toMatch(/create (or replace )?function|drop function|alter table|create trigger|grant |revoke /i);
  });
});
