// ============================================================
//  PUPITRE 1217 · LOT 5 — 20261218450000_bereich_stopp.sql dans le monde PGlite (toutes les migrations) :
//   ① clé planspiel:pupitre_stopp_1217 AUS : vernetzung_stufe rend exactement la même chose (même avec un Stopp en table) ;
//      gestes 55000 ;
//   ② clé AN, Bereich stoppé : vernetzung_stufe → 0 « stopp » pour TOUT le Bereich — ligne propre, ligne Netz d'un pas,
//      Katalogzeile du Bereich, Bereich seul ; les autres Bereiche et la paie : inchangés ;
//   ③ « Wieder starten » : chaque réponse de vernetzung_stufe redevient identique à l'avant ; aucune ligne de réglage touchée ;
//   ④ droits : Geschäftsführung seule (42501), Lohn jamais (0A000), Bereich inconnu / Grund trop long (22023), Verlauf écrit ;
//      anon / authenticated ne lisent ni la table ni le corps renommé ;
//   ⑤ l'inverse rend le corps d'avant sous son nom, garde la table ; rejouer la migration la remet.
//   ⑥ ordre de prod 202300 → 450000 → inverse 450000 : _basis = le corps de 202300 (paie reliée), et l'inverse le rend tel quel.
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261218450000_bereich_stopp.sql";
const INV = "supabase/rollback/20261218450000_bereich_stopp_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
const SCHLUESSEL = "planspiel:pupitre_stopp_1217";

let db;
let BASIS_202300 = null;   // ⑥ : lu avant l'inverse
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)", [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const stufe = async (a, s = null, k = null, d = null) => (await q("select public.vernetzung_stufe($1, $2, $3, $4, null, 0) r", [a, s, k, d]))[0].r;
const stopp = (d, g = null, wer = "chefin") => als(wer, "select public.zwilling_bereich_stopp_setzen($1, $2) r", [d, g]);
const start = (d, g = null, wer = "chefin") => als(wer, "select public.zwilling_bereich_stopp_aufheben($1, $2) r", [d, g]);
const lesen = (wer = "chefin") => als(wer, "select public.zwilling_bereich_stopp_lesen() r", []);

let PLAN_A, PLAN_B, ANDERS, LOHN;
// l'instantané : chaque Ablauf du catalogue (et quelques appels de Bereich / Katalogzeile), réponse de vernetzung_stufe
const alles = async () => {
  const ids = (await q("select ablauf_id, domaene from public.zwilling_ablauf_domaene order by ablauf_id")).map((r) => [r.ablauf_id, r.domaene]);
  const out = {};
  for (const [a, d] of ids) out[a] = J(await stufe(a, null, null, d));
  for (const d of ["plan", "verw", "geld", "lohn"]) out[`bereich:${d}`] = J(await stufe(null, null, null, d));
  out["schritt:plan"] = J(await stufe(PLAN_A, `${PLAN_A}#1`, null, null));
  return out;
};
const zeilen = async () => J(await q(`select (select count(*)::int from public.zwilling_ablauf_stufe) a, (select count(*)::int from public.netz_motor_stufen) n,
  (select count(*)::int from public.zwilling_autonomie) k, (select coalesce(sum(stufe), 0)::int from public.zwilling_ablauf_stufe) s`));

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of ["zwilling:regler_1213", "concept:vernetzung_1217", "vernetzung:kette_1217"]) await schalter(k, "an");
  const plan = (await q("select ablauf_id from public.zwilling_ablauf_domaene where domaene = 'plan' order by ablauf_id limit 2")).map((r) => r.ablauf_id);
  [PLAN_A, PLAN_B] = plan;
  ANDERS = (await q("select ablauf_id from public.zwilling_ablauf_domaene where domaene = 'verw' order by ablauf_id limit 1"))[0].ablauf_id;
  LOHN = (await q("select ablauf_id from public.zwilling_ablauf_domaene where domaene = 'lohn' order by ablauf_id limit 1"))[0]?.ablauf_id || null;
  // des réglages d'avant : ligne propre 4 sur PLAN_A et ANDERS, ligne Netz d'un pas de PLAN_B
  await db.exec("set session_replication_role = replica");
  await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, grund) values ($1, 4, 'eigen', 'Banc'), ($2, 4, 'eigen', 'Banc') on conflict (ablauf_id) do update set stufe = 4, quelle = 'eigen'", [PLAN_A, ANDERS]);
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('schritt', $1, 'alle', 3) on conflict do nothing", [`${PLAN_A}#1`]);
  await db.exec("set session_replication_role = origin");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT 5 · Stopp dur par Bereich (20261218450000)", () => {
  let VORHER;
  it("① clé AUS : vernetzung_stufe identique, même avec un Stopp en table ; gestes 55000", async () => {
    VORHER = await alles();
    expect(JSON.parse(VORHER[PLAN_A])).toMatchObject({ stufe: 4, quelle: "ablauf" });
    expect(JSON.parse(VORHER["schritt:plan"])).toMatchObject({ quelle: "schritt", stufe: 4 });
    await q("insert into public.zwilling_bereich_stopp (domaene, grund) values ('plan', 'Banc direkt')");
    expect(await alles()).toEqual(VORHER);
    await q("delete from public.zwilling_bereich_stopp");
    expect(await stopp("plan")).toBe("55000");
    expect(await start("plan")).toBe("55000");
    expect(await lesen()).toBe("55000");
  });

  it("② clé AN, Planung stoppée : tout le Bereich à 0 (ligne propre, pas, Katalogzeile, Bereich) ; le reste inchangé", async () => {
    await schalter(SCHLUESSEL, "an");
    expect(await alles()).toEqual(VORHER);   // clé AN sans Stopp : identique
    const Z0 = await zeilen();
    expect(await stopp("plan", "Stopp Planung: Banc")).toEqual({ bereich: "plan", gestoppt: true, neu: true });
    const NULL = { stufe: 0, quelle: "stopp", deckel: 0, deckel_quelle: "stopp", wirksam: 0, ohne_einspruch: false };
    expect(await stufe(PLAN_A)).toEqual(NULL);                                  // ligne propre 4, Bereich lu dans zwilling_ablauf_domaene
    expect(await stufe(PLAN_A, `${PLAN_A}#1`)).toEqual(NULL);                   // ligne Netz du pas (3 → 4)
    expect(await stufe(PLAN_B, null, null, "plan")).toEqual(NULL);
    expect(await stufe(null, null, "katalog.banc", "plan")).toEqual(NULL);       // Katalogzeile du Bereich
    expect(await stufe(null, null, null, "plan")).toEqual(NULL);                 // le Bereich seul (autopilot_darf)
    const nachher = await alles();
    for (const [k, v] of Object.entries(VORHER)) {
      const istPlan = k === "bereich:plan" || k === "schritt:plan" || (await q("select domaene from public.zwilling_ablauf_domaene where ablauf_id = $1", [k]))[0]?.domaene === "plan";
      if (istPlan) expect(JSON.parse(nachher[k]).wirksam, k).toBe(0); else expect(nachher[k], k).toBe(v);
    }
    if (LOHN) expect(nachher[LOHN]).toBe(VORHER[LOHN]);
    expect(await zeilen()).toBe(Z0);   // aucune ligne de réglage touchée
    expect(await stopp("plan")).toEqual({ bereich: "plan", gestoppt: true, neu: false });   // rejouable
    const l = await lesen();
    expect(Object.keys(l.gestoppt)).toEqual(["plan"]);
    expect(l.gestoppt.plan.grund).toBe("Stopp Planung: Banc");
    expect(l.darf).toBe(true);
    expect((await lesen("master")).darf).toBe(false);
  });

  it("③ « Wieder starten » : chaque réponse redevient exactement celle d'avant ; aucune ligne touchée", async () => {
    const Z0 = await zeilen();
    expect(await start("plan", "Wieder gestartet Planung:")).toEqual({ bereich: "plan", gestoppt: false, neu: true });
    expect(await alles()).toEqual(VORHER);
    expect(await zeilen()).toBe(Z0);
    expect(await start("plan")).toEqual({ bereich: "plan", gestoppt: false, neu: false });
    // plusieurs Bereiche, puis l'un seulement relancé
    await stopp("plan"); await stopp("verw");
    expect((await stufe(ANDERS)).quelle).toBe("stopp");
    await start("verw");
    expect(J(await stufe(ANDERS))).toBe(VORHER[ANDERS]);
    expect((await stufe(PLAN_A)).quelle).toBe("stopp");
    await start("plan");
    expect(await alles()).toEqual(VORHER);
  });

  it("④ droits : Geschäftsführung seule, Lohn jamais, Bereich inconnu, Grund trop long ; Verlauf ; privilèges", async () => {
    expect(await stopp("plan", null, "master")).toBe("42501");
    expect(await start("plan", null, "master")).toBe("42501");
    expect(await stopp("plan", null, "teamleiter")).toBe("42501");
    expect(await stopp("lohn")).toBe("0A000");
    expect(await stopp("paie")).toBe("0A000");
    expect(await stopp("unbekannt")).toBe("22023");
    expect(await stopp("plan", "x".repeat(301))).toBe("22023");
    const v = await q("select ziel, vorher, nachher, von_profil from public.zwilling_regler_verlauf where ziel like 'stopp:%' order by id");
    expect(v.length).toBeGreaterThanOrEqual(6);
    expect(v.every((x) => x.von_profil === "chefin")).toBe(true);
    expect(v[0]).toMatchObject({ ziel: "stopp:plan", vorher: { gestoppt: false }, nachher: { gestoppt: true } });
    for (const r of ["anon", "authenticated"]) {
      expect((await q("select has_table_privilege($1, 'public.zwilling_bereich_stopp', 'select') h", [r]))[0].h).toBe(false);
      expect((await q("select has_function_privilege($1, 'public.vernetzung_stufe_basis(text, text, text, text, text, int)', 'execute') h", [r]))[0].h).toBe(false);
      expect((await q("select has_function_privilege($1, 'public.vernetzung_stufe(text, text, text, text, text, int)', 'execute') h", [r]))[0].h).toBe(false);
      expect((await q("select has_function_privilege($1, 'public.zwilling_bereich_stopp_an()', 'execute') h", [r]))[0].h).toBe(false);
    }
    expect((await q("select has_function_privilege('anon', 'public.zwilling_bereich_stopp_setzen(text, text)', 'execute') h"))[0].h).toBe(false);
    const t = lies(MIG);
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect([...lus]).toEqual([SCHLUESSEL]);
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    expect(etat.some((e) => e.cle === SCHLUESSEL && e.prod == null)).toBe(true);
  });

  it("⑥ ordre de prod 202300 → 450000 : vernetzung_stufe_basis est le corps de 202300 (paie reliée)", async () => {
    const reihe = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).sort();
    expect(reihe.indexOf("20261217202300_vernetzung_paie.sql")).toBeGreaterThan(-1);
    expect(reihe.indexOf("20261217202300_vernetzung_paie.sql")).toBeLessThan(reihe.indexOf("20261218450000_bereich_stopp.sql"));
    const basis = (await q("select prosrc from pg_proc where proname = 'vernetzung_stufe_basis'"))[0].prosrc;
    expect(basis).toContain("vernetzung_wirkung_an('lohn')");   // la ligne propre à 202300 (LOT 54), absente de 120300
    const corps202300 = lies("supabase/migrations/20261217202300_vernetzung_paie.sql").match(/create or replace function public\.vernetzung_stufe\([\s\S]*?as \$\$([\s\S]*?)\$\$;/)[1];
    expect(basis).toBe(corps202300);
    BASIS_202300 = basis;
  });

  it("⑤ l'inverse : corps d'avant sous son nom, table gardée ; rejouer la migration la remet", async () => {
    await stopp("plan");
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname in ('vernetzung_stufe_basis', 'zwilling_bereich_stopp_setzen', 'zwilling_bereich_stopp_an')"))[0].n).toBe(0);
    expect(await alles()).toEqual(VORHER);   // le Stopp n'est plus lu : corps d'avant, réponses d'avant
    expect((await q("select count(*)::int n from public.zwilling_bereich_stopp"))[0].n).toBe(1);
    expect(/\bdrop\s+table\b/i.test(lies(INV).replace(/--.*$/gm, ""))).toBe(false);
    expect((await q("select prosrc from pg_proc where proname = 'vernetzung_stufe'"))[0].prosrc).toBe(BASIS_202300);   // ⑥ : le corps de 202300, tel quel
    await db.exec(lies(MIG));
    expect((await stufe(PLAN_A)).quelle).toBe("stopp");
    await start("plan");
    expect(await alles()).toEqual(VORHER);
  });
});
