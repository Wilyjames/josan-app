// ============================================================
//  VERNETZUNG V6 (17.12.2026) — 20261217120500_vernetzung_wirkung.sql dans le monde PGlite (toutes les migrations) :
//   ① zwilling_ablauf_domaene = domaenen.gen.js (700) ; fichiers générés à jour
//   ② vernetzung_wirkung_an : maîtresse + exécuteurs + clé du domaine ; la paie n'en a pas
//   ③ zwilling_auftrag_anlegen : un Ablauf du catalogue exige la clé de son domaine (55000) ; le niveau revérifié inclut le
//      domaine (Selbstständigkeit konformitaet → verw) ; un Ablauf hors catalogue garde la règle de V5
//   ④ gardes t12 (chaque clé de domaine en toutes lettres) ; inverse : corps de V5, table gardée
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";

const MIG = "supabase/migrations/20261217120500_vernetzung_wirkung.sql";
const INV = "supabase/rollback/20261217120500_vernetzung_wirkung_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
const NK = "D4.audit.nkAbschlussTl";   // domaine verw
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
const anlegen = (ablauf, stufe, schluessel) => als("select public.zwilling_auftrag_anlegen('nk.schliessen', $1, null, '{}'::jsonb, $2, $3) r", [ablauf, stufe, schluessel]);
const wirkung = async (d) => (await q("select public.vernetzung_wirkung_an($1) a", [d]))[0].a;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261217202300_vernetzung_paie.sql"] });   // LOT 54 : 202300 redéfinit vernetzung_wirkung_an (+ lohn) ; ce banc garde le corps de V6, son propre banc : wirkung-paie-pglite
  await schalter("zwilling:regler_1213", "an");
  await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('konformitaet', 4, 900, 'banc V6')");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V6 · migration 20261217120500", () => {
  // 24.12 (P1) : 700 + les cinq Abläufe de 20261222124000 (demoLadenModule, erinnerungMitteilungenAblegen, wochenprojektionSetzen, planLvGlockeSenden, wochenkontingentSetzen)
  it("① 705 Abläufe et leur domaine = domaenen.gen.js ; fichiers à jour", async () => {
    const rows = await q("select ablauf_id, domaene from public.zwilling_ablauf_domaene");
    expect(rows.length).toBe(705);
    for (const r of rows) expect(r.domaene, r.ablauf_id).toBe(ABLAUF_DOMAENE[r.ablauf_id]);
    expect(() => execFileSync("node", ["scripts/vernetzung/wirkung-bauen.mjs", "--check"], { encoding: "utf8" })).not.toThrow();
  });

  it("② vernetzung_wirkung_an : trois clés ; la paie n'a pas de domaine de branchement", async () => {
    await schalter("vernetzung:wirkung_verw_1217", "an");
    expect(await wirkung("verw")).toBe(false);
    await schalter("concept:vernetzung_1217", "an");
    expect(await wirkung("verw")).toBe(false);   // les exécuteurs manquent
    await schalter("vernetzung:ausfuehrer_1217", "an");
    expect(await wirkung("verw")).toBe(true);
    expect(await wirkung("plan")).toBe(false);
    await schalter("vernetzung:wirkung_lohn_1217", "an");
    expect(await wirkung("lohn")).toBe(false);
    expect(await wirkung(null)).toBe(false);
  });

  it("③ anlegen : clé du domaine exigée, niveau du domaine lu ; hors catalogue : règle de V5", async () => {
    expect(await anlegen(NK, 4, "v6-a")).toMatchObject({ status: "einspruch_frist", stufe: 4 });   // konformitaet 4 → verw 4
    await q("update public.zwilling_selbststaendigkeit set stufe = 3 where bereich = 'konformitaet'");
    expect(await anlegen(NK, 4, "v6-b")).toBe("22023");
    expect(await anlegen(NK, 3, "v6-b")).toMatchObject({ status: "wartet_ja" });
    await schalter("vernetzung:wirkung_verw_1217", null);
    expect(await anlegen(NK, 2, "v6-c")).toBe("55000");
    expect(await anlegen("D9.v6.ausserhalb", 2, "v6-d")).toBe("22023");   // hors catalogue : niveau par défaut 1, comme V5
    await schalter("vernetzung:wirkung_verw_1217", "an");
    const plan = Object.keys(ABLAUF_DOMAENE).find((k) => ABLAUF_DOMAENE[k] === "plan");
    expect(await anlegen(plan, 2, "v6-e")).toBe("55000");   // autre domaine, clé AUS
  });

  it("④ gardes t12 ; inverse", async () => {
    const t = lies(MIG);
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect([...lus].sort()).toEqual(["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"].map((d) => `vernetzung:wirkung_${d}_1217`).sort());
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    for (const k of lus) expect(etat.some((e) => e.cle === k && e.prod == null), k).toBe(true);
    expect(/\bdelete\s+from\b|\bdrop\s+table\b/i.test(t.replace(/--.*$/gm, "") + lies(INV).replace(/--.*$/gm, ""))).toBe(false);
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'vernetzung_wirkung_an'"))[0].n).toBe(0);
    await schalter("vernetzung:wirkung_verw_1217", null);
    expect(await anlegen(NK, 2, "v6-f")).toBe("22023");   // corps de V5 : sans clé de domaine, mais sans le domaine non plus → défaut 1
    await db.exec(lies(MIG));
    expect(await anlegen(NK, 2, "v6-f")).toBe("55000");
  });
});
