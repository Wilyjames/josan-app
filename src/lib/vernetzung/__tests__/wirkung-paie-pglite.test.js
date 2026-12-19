// ============================================================
//  LOT 54 « Lohn reliée » (18.12.2026, B) — 20261217202300_vernetzung_paie.sql dans le monde PGlite (toutes les migrations,
//  202300 jouée à la main).
//   ⓪ avant 202300 et clé AUS après : vernetzung_wirkung_an('lohn') faux ; la paie garde son plafond 0 ; un ordre de paie : 55000 ;
//      les autres domaines et le niveau d'un Ablauf hors paie : le même résultat, à l'octet ;
//   ① clé AN : wirkung_an('lohn') vrai ; plus de plafond 0 ; un ordre de paie au niveau réglé passe (3 → « wartet_ja »),
//      au-dessus non (22023) ; aucune donnée écrite par la migration ;
//   ② inverse : les corps d'avant (pg_get_functiondef), à l'octet ; rejouable.
//   ③ (18.12, pose l) l'ordre POSÉ complet : 202300 → 20261218450000_bereich_stopp (renomme vernetzung_stufe en _basis, pose
//      l'enveloppe « stopp ») → inverse de 202300 : l'enveloppe reste intacte, _basis revient au corps de 120300 ; rejouable.
//      Le monde est donc bâti SANS 202300 NI 450000 : 202300 se rejoue à la main dans l'ordre posé.
//  Données inventées (comptes de banc _welt.js). Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";

const MIG = "supabase/migrations/20261217202300_vernetzung_paie.sql";
const INV = "supabase/rollback/20261217202300_vernetzung_paie_inverse.sql";
const STOPP = "supabase/migrations/20261218450000_bereich_stopp.sql";   // pose l : posée APRÈS 202300
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
const LOHN = "DL.lohn.freigabe";
const VERW = Object.keys(ABLAUF_DOMAENE).find((k) => ABLAUF_DOMAENE[k] === "verw");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const als = async (sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const anlegen = (ablauf, stufe, schluessel) => als("select public.zwilling_auftrag_anlegen('lo.DL.lohn.freigabe.freigeben', $1, 'lohn.freigeben', '{}'::jsonb, $2, $3) r", [ablauf, stufe, schluessel]);
const wirkung = async (d) => (await q("select public.vernetzung_wirkung_an($1) a", [d]))[0].a;
const stufe = async (a, d) => (await q("select public.vernetzung_stufe($1, null, null, $2, null, 0) s", [a, d]))[0].s;
const koerper = async () => J(await q("select p.proname, pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('vernetzung_wirkung_an', 'vernetzung_stufe', 'vernetzung_stufe_basis') order by 1"));
const daten = async () => J(await q("select (select count(*)::int from public.zwilling_ablauf_stufe) s, (select count(*)::int from public.zwilling_auftraege) a, (select count(*)::int from public.zwilling_autonomie) k"));
let VORHER, BILD;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261217202300_vernetzung_paie.sql", "20261218450000_bereich_stopp.sql", "20261219670000_selbst_stopp_deckel_1219.sql"] });   // 670000 (AUDIT-SELBST D2) redéfinit l'enveloppe de 450000 : hors de ce monde avec elle
  await schalter("zwilling:regler_1213", "an");
  for (const k of ["concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "vernetzung:kette_1217", "vernetzung:wirkung_verw_1217"]) await schalter(k, "an");
  VORHER = await koerper();
  BILD = { verw: await wirkung("verw"), plan: await wirkung("plan"), sVerw: J(await stufe(VERW, "verw")), sLohn: J(await stufe(LOHN, "lohn")) };
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT 54 · 202300", () => {
  it("⓪ avant et clé AUS : la paie comme hier, le reste à l'octet", async () => {
    expect(BILD.verw).toBe(true);
    expect(JSON.parse(BILD.sLohn)).toMatchObject({ deckel: 0, deckel_quelle: "lohn", wirksam: 0 });
    const d0 = await daten();
    await db.exec(lies(MIG));
    expect(await daten()).toBe(d0);   // aucune donnée écrite
    expect(await wirkung("lohn")).toBe(false);
    expect(await wirkung("verw")).toBe(BILD.verw);
    expect(await wirkung("plan")).toBe(BILD.plan);
    expect(J(await stufe(VERW, "verw"))).toBe(BILD.sVerw);
    expect(J(await stufe(LOHN, "lohn"))).toBe(BILD.sLohn);
    await schalter("vernetzung:wirkung_lohn_1217", "an");
    await schalter("vernetzung:ausfuehrer_1217", null);
    expect(await wirkung("lohn")).toBe(false);   // sans les exécuteurs : rien
    expect(J(await stufe(LOHN, "lohn"))).toBe(BILD.sLohn);
    await schalter("vernetzung:ausfuehrer_1217", "an");
    await schalter("vernetzung:wirkung_lohn_1217", null);
    expect(await anlegen(LOHN, 2, "l54-a")).toBe("55000");
  }, 900000);

  it("① clé AN : la paie reliée, au niveau réglé", async () => {
    await schalter("vernetzung:wirkung_lohn_1217", "an");
    expect(await wirkung("lohn")).toBe(true);
    expect(await stufe(LOHN, "lohn")).toMatchObject({ stufe: 1, quelle: "standard", deckel: 5, deckel_quelle: "keiner", wirksam: 1 });
    expect(await anlegen(LOHN, 2, "l54-b")).toBe("22023");   // jamais réglé : Standard 1
    await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, grund) values ($1, 3, 'eigen', 'Banc LOT 54')", [LOHN]);
    expect(await anlegen(LOHN, 3, "l54-c")).toMatchObject({ status: "wartet_ja", stufe: 3 });
    expect(await anlegen(LOHN, 4, "l54-d")).toBe("22023");
    expect(J(await stufe(VERW, "verw"))).toBe(BILD.sVerw);
    await q("delete from public.zwilling_auftraege where schluessel like 'l54-%'");
    await q("delete from public.zwilling_ablauf_stufe where ablauf_id = $1", [LOHN]);
    await schalter("vernetzung:wirkung_lohn_1217", null);
  }, 900000);

  it("② inverse : les corps d'avant, à l'octet ; rejouable", async () => {
    await db.exec(lies(MIG));
    await db.exec(lies(INV));
    expect(await koerper()).toBe(VORHER);
    await db.exec(lies(INV));
    expect(await koerper()).toBe(VORHER);
    await schalter("vernetzung:wirkung_lohn_1217", "an");
    expect(await wirkung("lohn")).toBe(false);
    expect(JSON.parse(J(await stufe(LOHN, "lohn")))).toMatchObject({ deckel: 0 });
  }, 900000);

  it("③ ordre posé : 202300 → 450000 → inverse 202300 : l'enveloppe intacte, _basis = 120300 ; rejouable", async () => {
    const def = async (n) => ((await q("select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n]))[0] || {}).d || null;
    const acl = async (n) => ((await q("select p.proacl::text a from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n]))[0] || {}).a || null;
    const corps120300 = (await def("vernetzung_stufe")).replace("public.vernetzung_stufe(p_ablauf", "public.vernetzung_stufe_basis(p_ablauf");   // après ② : le corps de 120300
    expect(await def("vernetzung_stufe_basis")).toBe(null);
    await db.exec(lies(MIG));
    await db.exec(lies(STOPP));
    const huelle = await def("vernetzung_stufe"), huelleAcl = await acl("vernetzung_stufe");
    expect(huelle).toMatch(/stopp/);
    expect(await def("vernetzung_stufe_basis")).not.toBe(corps120300);   // _basis porte la paie (202300)
    for (let i = 0; i < 2; i++) {
      await db.exec(lies(INV));
      expect(await def("vernetzung_stufe")).toBe(huelle);
      expect(await acl("vernetzung_stufe")).toBe(huelleAcl);
      expect(await def("vernetzung_stufe_basis")).toBe(corps120300);
    }
    await schalter("vernetzung:wirkung_lohn_1217", "an");
    expect(await wirkung("lohn")).toBe(false);
    expect(JSON.parse(J(await stufe(LOHN, "lohn")))).toMatchObject({ deckel: 0 });
    await schalter("vernetzung:wirkung_lohn_1217", null);
  }, 900000);
});
