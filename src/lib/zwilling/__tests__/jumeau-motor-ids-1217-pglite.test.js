// ============================================================
//  C8 LOT 5 (REPRISE, 17.12.2026) — 20261217200800 (ids moteur EN PROD) et 20261217200900 (commentaire de 400200), arbre ENTIER.
//  DONNÉES INVENTÉES (niveaux de banc). L'état de la prod est reconstruit : 400000 posée avec les 8 ids LONGS (58 lignes),
//  signale_v2_plan avec 9 renvois longs, plus des niveaux du moteur (netz_motor_stufen) posés par un client d'avant C8 lot 4.
//  Lot 5b (17.12, demande coordination : 57014 en prod sur sicherung_tabellen) : LISTE EXPLICITE de trois colonnes, égalités seules.
//   ① l'état prod : 58 lignes longues au catalogue, 9 au plan des signaux, 3 niveaux longs ;
//   ② 200800 : la liste passe à l'id moteur ; client et serveur concordent (catalogue ligne à ligne, renvois des signaux) ;
//      un niveau dont la forme moteur existe déjà reste (rien n'est supprimé) ; TOUT le reste du schéma est intact (sauvegardes,
//      journaux, app_state compris) ; la migration n'écrit que dans les trois tables de la liste, sans regex ;
//   ③ rejouée : rien ; ④ l'inverse rend l'état prod à l'identique ;
//   ⑤ 200900 : le commentaire d'hier → le nouveau ; rejouée : rien ; la garde de paie du corps passe ; l'inverse le rend.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { motorId, motorSchritt } from "../motorId1217.js";
import { SIGNALE } from "../../../modules/signale1216/signalPlan.js";
import { zeilen } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";

const MIG = fs.readFileSync("supabase/migrations/20261217200800_jumeau_motor_ids.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217200800_jumeau_motor_ids_inverse.sql", "utf8");
const ZAEHLEN = fs.readFileSync("scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql", "utf8");
const K_MIG = fs.readFileSync("supabase/migrations/20261217200900_jumeau_meine_ablaeufe_kommentar.sql", "utf8");
const K_INV = fs.readFileSync("supabase/rollback/20261217200900_jumeau_meine_ablaeufe_kommentar_inverse.sql", "utf8");
const PAARE = [...MIG.matchAll(/\('([a-z0-9_]+)', '([a-z0-9_]+)'\)/g)].filter((m) => m[1].length > 40).map((m) => [m[1], m[2]]);
const LANG = PAARE.map((p) => p[0]);
const MUSTER = (ids) => `(^|[^a-z0-9_])(${ids.join("|")})([^a-z0-9_]|$)`;
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;

/** Toutes les colonnes (hors paie) qui portent un id long : { "table.spalte": n }. */
async function langZaehlen({ journale = false } = {}) {
  const sp = await q(`select c.table_name t, c.column_name k from information_schema.columns c
    join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
    where c.table_schema = 'public' and (c.data_type in ('text', 'character varying', 'jsonb') or (c.data_type = 'ARRAY' and c.udt_name in ('_text', '_varchar')))
      and c.table_name !~ '^lohn' and c.table_name not in ('app_state', 'app_state_history')`);
  const out = {};
  for (const { t, k } of sp) {
    if (!journale && /(_verlauf|_journal|_spur|_anpassung|_log|_audit)$/.test(t)) continue;
    const [{ n }] = await q(`select count(*)::int n from public."${t}" where "${k}"::text ~ $1`, [MUSTER(LANG)]);
    if (n) out[`${t}.${k}`] = n;
  }
  return out;
}
const LISTE = ["jumeau_katalog_1216.ablauf_id", "signale_v2_plan.ablauf", "netz_motor_stufen.element"];
const ausserListe = (z) => Object.fromEntries(Object.entries(z).filter(([k]) => !LISTE.includes(k)));
/** Le script de comptage de la prod (lecture seule, même liste) : { tabelle: "lang/kurz" }. */
async function zaehlen() {
  const r = await q(ZAEHLEN.replace(/^--.*$/gm, ""));
  return Object.fromEntries(r.map((x) => [x.tabelle, `${x.lang}/${x.kurz}`]));
}
async function bild() {
  return {
    katalog: await q("select ablauf_id, nr, profil from public.jumeau_katalog_1216 order by 1, 2"),
    plan: await q("select typ, ablauf from public.signale_v2_plan order by 1"),
    stufen: await q("select art, element, aktion, stufe from public.netz_motor_stufen order by 1, 2, 3"),
  };
}

beforeAll(async () => {
  W = await weltAufbauen();
  // l'état de la prod : 400000 avec les ids longs (l'inverse de 200800 les rend), puis des niveaux posés sur des ids longs
  await W.exec(INV);
  const stufe = (art, el, aktion) => q("insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ($1, $2, $3, 1, 'Banc C8')", [art, el, aktion]);
  await stufe("schritt", `${LANG[6]}#3`, "alle");
  await stufe("ablauf", LANG[0], "erinnern");
  await stufe("schritt", `${LANG[1]}#2`, "starten");
  await stufe("schritt", `${motorId(LANG[1])}#2`, "starten");   // la forme moteur existe déjà : la longue reste
  await stufe("schritt", "banc_c8_ablauf#2", "alle");   // hors des 8 : jamais touchée
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("ids moteur en prod (200800) et commentaire (200900)", () => {
  let prod, nach;
  it("① l'état prod : 58 lignes longues au catalogue, 9 renvois longs au plan", async () => {
    expect(PAARE).toHaveLength(8);
    for (const [l, k] of PAARE) expect(motorId(l)).toBe(k);
    prod = await bild();
    expect(prod.katalog.filter((r) => LANG.includes(r.ablauf_id))).toHaveLength(58);
    expect(prod.plan.filter((r) => r.ablauf && LANG.includes(r.ablauf.split("#")[0]))).toHaveLength(9);
    const z = await langZaehlen();
    expect(z["jumeau_katalog_1216.ablauf_id"]).toBe(58);
    expect(z["signale_v2_plan.ablauf"]).toBe(9);
    expect(z["netz_motor_stufen.element"]).toBe(3);
    expect(await zaehlen()).toEqual({ jumeau_katalog_1216: "58/0", signale_v2_plan: "9/0", netz_motor_stufen: "3/1" });
  });

  it("② 200800 : la liste passe à l'id moteur ; client et serveur concordent ; rien d'autre ne bouge", async () => {
    // la migration n'écrit que dans les trois tables de la liste, par égalité (aucune regex, aucune recherche dans le schéma)
    expect([...MIG.matchAll(/\bupdate public\.(\w+)/g)].map((m) => m[1]).sort()).toEqual(["jumeau_katalog_1216", "netz_motor_stufen", "signale_v2_plan"]);
    expect(MIG).not.toMatch(/information_schema|regexp_replace|::text ~|sicherung_tabellen\b.*set/);
    const vorher = await langZaehlen({ journale: true });
    await W.exec(MIG);
    const z = await langZaehlen({ journale: true });
    expect(ausserListe(z)).toEqual(ausserListe(vorher));   // sauvegardes, journaux, app_state, réglages : à l'identique
    expect(z["jumeau_katalog_1216.ablauf_id"]).toBeUndefined();
    expect(z["signale_v2_plan.ablauf"]).toBeUndefined();
    expect(z["netz_motor_stufen.element"]).toBe(1);   // la longue dont la forme moteur existait déjà
    expect(await zaehlen()).toEqual({ jumeau_katalog_1216: "0/58", signale_v2_plan: "0/9", netz_motor_stufen: "1/3" });
    nach = await bild();
    // le catalogue serveur = celui que le client lit (katalog-sql.mjs passe par la même porte motorKatalog), ligne à ligne
    const client = zeilen().map((r) => ({ ablauf_id: r.ablauf_id, nr: r.nr, profil: r.profil }))
      .sort((a, b) => (a.ablauf_id < b.ablauf_id ? -1 : a.ablauf_id > b.ablauf_id ? 1 : a.nr - b.nr));
    expect(nach.katalog).toEqual(client);
    expect(nach.katalog.filter((r) => r.ablauf_id.length > 40)).toEqual([]);
    // chaque renvoi d'un signal vers un des 8 Abläufe = ce que traduit la porte client (motorSchritt)
    const kurzRef = new Set(SIGNALE.map((s) => motorSchritt(s.ablauf)));
    const ids = new Set(nach.katalog.map((r) => r.ablauf_id));
    for (const r of nach.plan.filter((x) => x.ablauf && PAARE.some(([, k]) => x.ablauf.startsWith(`${k}#`)))) {
      expect(kurzRef.has(r.ablauf), r.typ).toBe(true);
      expect(ids.has(r.ablauf.split("#")[0]), r.typ).toBe(true);
    }
    const el = nach.stufen.map((r) => `${r.art}|${r.element}|${r.aktion}`);
    expect(el).toContain(`schritt|${motorId(LANG[6])}#3|alle`);
    expect(el).toContain(`ablauf|${motorId(LANG[0])}|erinnern`);
    expect(el).toContain(`schritt|${LANG[1]}#2|starten`);
    expect(el).toContain(`schritt|${motorId(LANG[1])}#2|starten`);
    expect(el).toContain("schritt|banc_c8_ablauf#2|alle");
  });

  it("③ rejouée : rien ne change", async () => {
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
  });

  it("④ l'inverse rend l'état prod à l'identique ; re-aller = après", async () => {
    await W.exec(INV);
    expect(await bild()).toEqual(prod);
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
  });

  it("⑤ 200900 : le commentaire d'hier (prod) → le nouveau ; rejouée : rien ; la garde de paie du corps ; l'inverse", async () => {
    const def = async () => (await q("select pg_get_functiondef('public.zwilling_meine_ablaeufe()'::regprocedure) d"))[0].d;
    const src = async () => (await q("select prosrc s from pg_proc where proname = 'zwilling_meine_ablaeufe'"))[0].s;
    const dep = await def();
    expect(dep).toContain("(un seul ; jedes et le profil de la paie à personne)");
    await W.exec(K_INV);   // l'état de la prod (400200 appliquée le 17.12 avec l'ancien commentaire)
    const p = await def();
    expect(p).toContain("(un seul ; jedes et lohn à personne)");
    expect(p.replace("(un seul ; jedes et lohn à personne)", "(un seul ; jedes et le profil de la paie à personne)")).toBe(dep);
    await W.exec(K_MIG);
    expect(await def()).toBe(dep);
    expect(await src()).not.toMatch(/\blohn\w*/i);
    await W.exec(K_MIG);
    expect(await def()).toBe(dep);
  });
});
