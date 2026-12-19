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
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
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
const PROD_VERSIONEN = new Set(JSON.parse(fs.readFileSync("supabase/baseline/manifest-produktion-vor-c17.json", "utf8")).migrationen);   // C17 : registre du train 26 figé (référence d'avant 17.12)
// RECALAGE NOMMÉ (hotfix rouges prod, 07.11.2026 ; décision de B, à contester par A) — 20261108209800 (gf03) et
// 20261108209810 (pj02) réalignent LA SONDE EUX-MÊMES (`dokumente_probe_wachen_angleichen()`) et ont été posés en prod : le manifeste de la prod le porte (commit bfc4d101cb). La prod
// d'AUJOURD'HUI n'a donc plus l'écart que ① décrit. Ce banc garde ce scénario comme MODÈLE de l'état d'avant (`ohneGf03` :
// la prod du train 25, sans gf03, pj02 ni NEU) et ajoute ①bis, la vérité d'aujourd'hui (prod avec gf03, sans NEU : parité entière).
const GF03 = "20261108209800_gf03_koordination_zuweisen_qm.sql";
const PJ02 = "20261108209810_pj02_nachtraege_schreiben_nachtrag.sql";   // réaligne lui aussi la sonde, posé en prod
// RECALAGE (suite 5, 08.11.2026) : d'autres migrations posées en prod APRÈS gf03 réalignent elles aussi la
// sonde (250600, 250700, 250900, via dokumente_probe_wachen_angleichen()). « La prod d'avant gf03 » s'arrête
// donc AVANT la version de gf03 : tout ce qui vient à partir d'elle en est exclu, pas seulement gf03 et pj02.
const VOR_GF03 = (f) => f.split("_")[0] < GF03.split("_")[0];
async function reiheProd({ mitNeu, ohneGf03 = false }) {
  const alle = (await migrationsReihenfolge(DIR))
    .filter((f) => PROD_VERSIONEN.has(f.split("_")[0]) && f !== NEU && !GARDES.includes(f) && !(ohneGf03 && (f === GF03 || f === PJ02 || !VOR_GF03(f))));
  const i = alle.indexOf(SONDE_ALT);
  const prod = [...alle.slice(0, i + 1), ...GARDES, ...alle.slice(i + 1)];
  return mitNeu ? [...prod, NEU] : prod;
}

describe("train 26 · sondes trg_17_lohndroits sur dokumente_wache_probe", () => {
  let prodOhne, prodMit, numerisch, prodHeute;
  beforeAll(async () => {
    expect(NEU, "la migration du train 26 existe").toBeTruthy();
    // Le modèle « prod » porte bien ce que la prod a : les gardes et la sonde du train 25, pas 209950.
    for (const f of [SONDE_ALT, ...GARDES]) expect(PROD_VERSIONEN.has(f.split("_")[0]), f).toBe(true);
    // RECALAGE NOMMÉ (hotfix rouges prod, 07.11.2026 ; décision de B, à contester par A) — cette ligne affirmait « la
    // migration du train 26 n'est PAS encore en prod » (`toBe(false)`). Elle y est : le manifeste de la prod l'a reçue
    // au commit bfc4d101cb (« manifeste prod : train 26 (5 migrations posées staging puis prod) »). L'assertion est
    // INVERSÉE, pas retirée : elle dit la vérité actuelle (NEU est déployée et figure dans manifest-produktion.json).
    // Le scénario « prod SANS NEU » ci-dessous (`reiheProd({ mitNeu: false })`) reste un modèle de l'état d'AVANT la pose :
    // il exclut NEU explicitement (`f !== NEU`) et ne dépend pas de cette prémisse.
    expect(PROD_VERSIONEN.has(NEU.split("_")[0])).toBe(true);
    prodOhne = await aufbauen(await reiheProd({ mitNeu: false, ohneGf03: true }));
    prodHeute = await aufbauen(await reiheProd({ mitNeu: false }));
    prodMit = await aufbauen(await reiheProd({ mitNeu: true }));
    numerisch = await aufbauen(await migrationsReihenfolge(DIR));
  }, 900_000);
  afterAll(async () => { for (const db of [prodOhne, prodMit, numerisch, prodHeute]) await db?.close(); });

  it("① ordre de la prod d'AVANT gf03, sans la migration : les deux sondes manquent (l'écart d'alors)", async () => {
    expect(await sonden(prodOhne)).toEqual([]);
    const p = await paritaet(prodOhne);
    expect([...p.fehlt].sort()).toEqual(ZWEI);
    expect(p.zuviel).toEqual([]);
  });
  // RÉÉCRIT NOMMÉ (audit-Business, décision de Proprietaire 09.11.2026, B) : G41 20261109110100 a posé en prod la garde
  // trg_05_journal_nur_anhaengen SANS réaligner la sonde ; c'est G25 20261109110200 qui la réaligne (la fin du fichier).
  // Tant que le manifeste de la prod porte 110100 sans 110200, la prod d'aujourd'hui a EXACTEMENT cet écart-là, et
  // pas un autre ; ①ter montre que 110200 le referme. Les deux sondes du train 26 restent exigées comme avant.
  const G41 = "20261109110100", G25 = "20261109110200";
  const G41_SANS_G25 = PROD_VERSIONEN.has(G41) && !PROD_VERSIONEN.has(G25);
  it("①bis la prod d'AUJOURD'HUI (avec gf03, sans la migration du train 26) : parité entière, hors trg_05 de G41 tant que G25 n'est pas posée", async () => {
    expect(await sonden(prodHeute)).toEqual(ZWEI.map((n) => "probe_" + n));
    const p = await paritaet(prodHeute);
    expect(p.fehlt).toEqual(G41_SANS_G25 ? ["trg_05_journal_nur_anhaengen"] : []);
    expect(p.zuviel).toEqual([]);
  });
  it("①ter la prod d'aujourd'hui + G25 (110200) : la parité est entière", async () => {
    const g25 = fs.readdirSync(DIR).find((f) => f.startsWith(G25 + "_"));
    expect(g25, "G25 110200 existe").toBeTruthy();
    if (!PROD_VERSIONEN.has(G25)) await prodHeute.exec(ohneSupabaseExtension(fs.readFileSync(path.join(DIR, g25), "utf8")));
    const p = await paritaet(prodHeute);
    expect(p.fehlt).toEqual([]);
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
  // RECALAGE NOMMÉ (M2.chef-serveur-2, wagon m2/zero-flotte-1111, 11.11.2026) — deux migrations GREFFENT ces deux
  // gardes (pg_get_functiondef + replace, marque) : 20261111429400 (W-04, un appel kraftstoff_beleg_geldfelder_pruefen
  // dans lohndroits_kraftstoff_konto_garde) et 20261111429430 (W-01, la branche « Folgemonat » et le mois nommé dans
  // lohndroits_lohnabzug_monat_garde). Validé par A (…vyt0, 12.11 00:08Z).
  // SUITE (manifeste de production relu le 25.11 01:16Z, lecture seule) : 429400 et 429430 sont au registre de la
  // prod. Les mondes « prod d'aujourd'hui » (prodHeute, prodMit) et le numérique portent donc les greffes ; seul le
  // modèle d'AVANT gf03 (prodOhne, la prod du 07.11) ne les porte pas. ④ dit désormais : NEU ne touche pas les gardes
  // (prodMit = prodHeute) ; le numérique = la prod d'aujourd'hui ; et la prod d'aujourd'hui, ces greffes POSÉES
  // nommées défaites mot pour mot (et seulement elles, chacune exactement une fois), = le modèle d'avant gf03 ;
  // toute autre différence fait toujours tomber ④.
  const GREFFES_POSEES = [
    ["lohndroits_kraftstoff_konto_garde", "perform public.kraftstoff_beleg_geldfelder_pruefen(v_alt, v_neu); /* 429400 beleg_geldfelder_fest */\n  ", ""],
    ["lohndroits_lohnabzug_monat_garde", "elsif public.lohnabzug_folgemonat_ok(a, e, v_vor) /* 429430 folgemonat */ then\n      null;   -- P053-1 : Abzug auf Folgemonat buchen\n    elsif ((a ->> 'monat') is distinct from (e ->> 'monat')",
      "elsif ((a ->> 'monat') is distinct from (e ->> 'monat')"],
    ["lohndroits_lohnabzug_monat_garde", "case when public.lohnmonat_geschlossen(e ->> 'monat', v_vor) then e ->> 'monat' else coalesce(a ->> 'monat', e ->> 'monat') end using errcode = '42501';",
      "coalesce(e ->> 'monat', a ->> 'monat') using errcode = '42501';"],
  ];
  const gardeText = async (db) => (await db.query(
    "select t.tgname, pg_get_functiondef(t.tgfoid) d from pg_trigger t where t.tgrelid = 'public.app_state'::regclass and t.tgname like 'trg_17_lohndroits%' order by 1")).rows;
  it("④ les gardes lohndroits elles-mêmes : NEU n'y touche pas, numérique = prod d'aujourd'hui, et = la prod d'avant gf03 aux greffes posées nommées près", async () => {
    const a = await gardeFn(prodOhne);
    expect(a.map((r) => r.tgname)).toEqual(ZWEI);
    const heuteFn = await gardeFn(prodHeute);
    expect(await gardeFn(prodMit)).toEqual(heuteFn);
    // RECALAGE NOMMÉ (M3 KV2, 28.11.2026, à valider par le coordinateur) : 20261128400200 (clé kraftstoff:beleg_teilannahme_1128, AUS)
    // GREFFE la garde L-D3 (pg_get_functiondef + replace, marque) — la Gutschrift du MA reste le rebooking exact d'un Nachreichen, admise
    // aussi sur le reste ouvert d'une Teilannahme. Tant qu'elle n'est PAS au registre de la prod, le numérique la porte et la prod non :
    // le numérique, CETTE greffe nommée défaite mot pour mot (exactement une fois), = la prod d'aujourd'hui ; toute autre différence tombe.
    const AUSSTEHEND = PROD_VERSIONEN.has("20261128400200") ? [] : [["lohndroits_kraftstoff_konto_garde",
      "if ob is null or nb is null or (coalesce(ob ->> 'status', '') <> 'eingereicht' and not public.kraftstoff_beleg_teil_nachreichen(ob, nb)) then /* 400200 teilannahme */",
      "if ob is null or nb is null or coalesce(ob ->> 'status', '') <> 'eingereicht' then"]];
    const heuteT = await gardeText(prodHeute);
    for (const r of await gardeText(numerisch)) {
      let d = r.d;
      for (const [fn, neu, alt] of AUSSTEHEND) {
        if (!d.includes("FUNCTION public." + fn + "(")) continue;
        expect(d.split(neu).length - 1, fn + " : greffe en attente présente une fois").toBe(1);
        d = d.replace(neu, alt);
      }
      expect(d, "numérique = prod d'aujourd'hui : " + r.tgname).toBe(heuteT.find((x) => x.tgname === r.tgname).d);
    }
    const vorText = await gardeText(prodOhne);
    const heute = await gardeText(prodMit);
    expect(heute.map((r) => r.tgname)).toEqual(ZWEI);
    for (const r of heute) {
      let d = r.d;
      for (const [fn, neu, alt] of GREFFES_POSEES) {
        if (!d.includes("FUNCTION public." + fn + "(")) continue;
        expect(d.split(neu).length - 1, fn + " : greffe nommée présente une fois").toBe(1);
        d = d.replace(neu, alt);
      }
      expect(d, r.tgname).toBe(vorText.find((x) => x.tgname === r.tgname).d);
    }
  });
  it("⑤ la migration ne fait QUE rejouer l'alignement, gardé et rejouable", () => {
    const sql = fs.readFileSync(path.join(DIR, NEU), "utf8").replace(/--.*$/gm, "");
    expect(sql).toMatch(/to_regprocedure\('public\.dokumente_probe_wachen_angleichen\(\)'\) is not null/);
    expect(sql).toMatch(/perform public\.dokumente_probe_wachen_angleichen\(\);/);
    expect(sql).not.toMatch(/create (or replace )?function|drop function|alter table|create trigger|grant |revoke /i);
  });
});
