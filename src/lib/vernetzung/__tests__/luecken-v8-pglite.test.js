// ============================================================
//  VERNETZUNG V8 · socle (17.12.2026) — 20261217120700_vernetzung_luecken.sql dans le monde PGlite (toutes les migrations) :
//   ① les 18 suites V8 (colonne luecke) = luecken.gen.js ; 134 fins de chaîne ; 54 suites « kreis » ; fichiers à jour
//   ② une suite V8 ne compte que sous la clé de son domaine ; une suite « kreis » plafonnée à 3 au niveau 4
//   ③ garde t12 : les 10 clés en toutes lettres dans ETAT-CIBLE.json ; aucun DELETE ; inverse : corps de V7, suites V8 inertes
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { FOLGEN_V8, KETTENENDE } from "../luecken.gen.js";
import { FOLGEN_ROH } from "../ereignisse.gen.js";

const MIG = "supabase/migrations/20261217120700_vernetzung_luecken.sql";
const INV = "supabase/rollback/20261217120700_vernetzung_luecken_inverse.sql";
const DOM = ["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation"];
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const melden = async (ref, ablauf) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q("select public.vernetzung_ereignis_melden('ablauf_ende', $1, $2, null) r", [ref, ablauf]))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const [VA, [VB, , VD]] = Object.entries(FOLGEN_V8).map(([a, l]) => [a, l[0]])[0];
const [KA, KB] = (() => { for (const a of Object.keys(FOLGEN_ROH)) for (const [n, , p, k] of FOLGEN_ROH[a]) if (k && !p) return [a, n]; return [null, null]; })();
const stufe = (ablauf, n) => q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, grund) values ($1, $2, 'eigen', 'banc V8') on conflict (ablauf_id) do update set stufe = $2", [ablauf, n]);

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of ["zwilling:regler_1213", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "vernetzung:ereignis_1217", "vernetzung:kette_1217"]) await schalter(k, "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V8 · socle · migration 20261217120700", () => {
  it("① données = générés ; fichiers à jour", async () => {
    const v8 = await q("select von, nach, luecke from public.vernetzung_folgen where luecke is not null");
    expect(v8.length).toBe(18);
    for (const r of v8) expect(FOLGEN_V8[r.von].find(([n]) => n === r.nach)[2]).toBe(r.luecke);
    expect((await q("select count(*)::int n from public.vernetzung_kettenende"))[0].n).toBe(Object.keys(KETTENENDE).length);
    expect((await q("select count(*)::int n from public.vernetzung_folgen where kreis"))[0].n).toBe(54);
    expect(() => execFileSync("node", ["scripts/vernetzung/luecken-bauen.mjs", "--check"], { encoding: "utf8" })).not.toThrow();
  });

  it("② clé du domaine ; plafond « kreis »", async () => {
    await stufe(VB, 3);
    expect((await melden("v1", VA)).folgen.some((f) => f.folge === VB)).toBe(false);
    await schalter(`vernetzung:luecken_${DOM.find((d) => d !== VD)}_1217`, "an");
    expect((await melden("v2", VA)).folgen.some((f) => f.folge === VB)).toBe(false);
    await schalter(`vernetzung:luecken_${VD}_1217`, "an");
    expect((await melden("v3", VA)).folgen.find((f) => f.folge === VB)).toEqual({ folge: VB, stufe: 3, tun: "fragen" });
    await stufe(KB, 4);
    expect((await melden("k1", KA)).folgen.find((f) => f.folge === KB)).toEqual({ folge: KB, stufe: 3, tun: "fragen" });
  });

  it("③ garde t12 ; aucun DELETE ; inverse", async () => {
    const t = lies(MIG);
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect([...lus].sort()).toEqual(DOM.map((d) => `vernetzung:luecken_${d}_1217`).sort());
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    for (const k of lus) expect(etat.some((e) => e.cle === k && e.prod == null), k).toBe(true);
    expect(/\bdelete\s+from\b|\bdrop\s+table\b/i.test(t.replace(/--.*$/gm, "") + lies(INV).replace(/--.*$/gm, ""))).toBe(false);
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'vernetzung_luecken_an'"))[0].n).toBe(0);
    expect((await melden("v4", VA)).folgen.some((f) => f.folge === VB)).toBe(false);   // suites V8 inertes
    expect((await melden("k2", KA)).folgen.find((f) => f.folge === KB).tun).toBe("starten");   // corps de V7 : sans plafond « kreis »
    await db.exec(lies(MIG));
    expect((await melden("v5", VA)).folgen.find((f) => f.folge === VB).tun).toBe("fragen");
  });
});
