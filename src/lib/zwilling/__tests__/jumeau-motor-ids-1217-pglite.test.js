// ============================================================
//  C8 LOT 5 (REPRISE, 17.12.2026) — 20261217200800 (ids moteur EN PROD) et 20261217200900 (commentaire de 400200), arbre ENTIER.
//  DONNÉES INVENTÉES (deux réglages de banc). L'état de la prod est reconstruit : 400000 posée avec les 8 ids LONGS (58 lignes),
//  signale_v2_plan avec 9 renvois longs, plus un Soll et une classe de protection posés par la Leitung sur un id long.
//   ① l'état prod : 58 lignes longues au catalogue, 3 au plan des signaux ;
//   ② 200800 : plus aucun id long hors journaux ; client et serveur concordent (catalogue ligne à ligne, renvois des signaux) ;
//      le Soll suit ; une table qui refuse elle-même (netz_schutz_klassen) reste telle quelle, signalée ; un journal garde sa trace ;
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
async function bild() {
  return {
    katalog: await q("select ablauf_id, nr, profil from public.jumeau_katalog_1216 order by 1, 2"),
    plan: await q("select typ, ablauf from public.signale_v2_plan order by 1"),
    soll: await q("select objektiv, wert from public.zwilling_regler_soll order by 1"),
    schutz: await q("select art, element, kategorie from public.netz_schutz_klassen order by 1, 2"),
  };
}

beforeAll(async () => {
  W = await weltAufbauen();
  // l'état de la prod : 400000 avec les ids longs (l'inverse de 200800 les rend), puis deux réglages de la Leitung sur un id long
  await W.exec(INV);
  await q("insert into public.zwilling_regler_soll (objektiv, wert) values ($1, 90)", [`ablauf_fristgerecht:${LANG[6]}`]);
  await q("insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('schritt', $1, 'plan', 'Banc C8 Schutz', md5('banc'))", [`${LANG[6]}#3`]);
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
    expect(z["zwilling_regler_soll.objektiv"]).toBe(1);
    expect(z["netz_schutz_klassen.element"]).toBe(1);
  });

  it("② 200800 : plus aucun id long ; client et serveur concordent ; les réglages suivent", async () => {
    const journalVorher = await langZaehlen({ journale: true });
    await W.exec(MIG);
    // seule reste la classe de protection : sa table refuse elle-même de changer art / element (laissée, signalée)
    expect(await langZaehlen()).toEqual({ "netz_schutz_klassen.element": 1 });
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
    expect(nach.soll.map((r) => r.objektiv)).toContain(`ablauf_fristgerecht:${motorId(LANG[6])}`);
    expect(nach.schutz.map((r) => r.element)).toContain(`${LANG[6]}#3`);   // inchangée : la table refuse (déclencheur d'immuabilité)
    // les journaux gardent la trace d'hier (aucune ligne de journal réécrite)
    const journalNach = await langZaehlen({ journale: true });
    for (const [k, n] of Object.entries(journalVorher)) if (/(_verlauf|_journal|_spur|_anpassung|_log|_audit)\./.test(k)) expect(journalNach[k], k).toBe(n);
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
