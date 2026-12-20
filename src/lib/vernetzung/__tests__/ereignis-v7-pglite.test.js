// ============================================================
//  VERNETZUNG V7 (17.12.2026) — 20261217120600_vernetzung_ereignis.sql dans le monde PGlite (toutes les migrations) :
//   ① vernetzung_folgen = ereignisse.gen.js (419 suites) ; fichiers générés à jour
//   ② clé AUS : { aus: true }, rien n'est écrit ; la clé seule sans les exécuteurs : AUS aussi
//   ③ clé AN : une ligne par suite, au niveau hérité de vernetzung_stufe (3 → fragen, 4 → starten, 2 → vorschlagen) ;
//      suite paie → paie ; un même signal rejoué : rien de plus ; Mitarbeiter : 42501 ; entrée vide : 22023
//   ④ garde t12 (la clé en toutes lettres dans ETAT-CIBLE.json) ; aucun DELETE ; inverse : fonctions retirées, tables gardées
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { FOLGEN_ROH } from "../ereignisse.gen.js";

const MIG = "supabase/migrations/20261217120600_vernetzung_ereignis.sql";
const INV = "supabase/rollback/20261217120600_vernetzung_ereignis_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const als = async (konto, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[konto].sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const melden = (ref, ablauf, konto = "chefin", art = "ablauf_ende") => als(konto, "select public.vernetzung_ereignis_melden($1, $2, $3, null) r", [art, ref, ablauf]);
// A → B, hors paie des deux côtés ; P : un Ablauf dont une suite touche la paie
const [A, B] = (() => { for (const a of Object.keys(FOLGEN_ROH)) for (const [n, , p] of FOLGEN_ROH[a]) if (!p && a !== n) return [a, n]; return [null, null]; })();
const P = Object.keys(FOLGEN_ROH).find((a) => FOLGEN_ROH[a].some(([, , p]) => p === 1));

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter("zwilling:regler_1213", "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V7 · migration 20261217120600", () => {
  it("① 419 suites = ereignisse.gen.js ; fichiers à jour", async () => {
    const rows = await q("select von, nach, schritt from public.vernetzung_folgen f where coalesce(to_jsonb(f) ->> 'luecke', '') = ''");   // V8 (120700) ajoute des suites : seules celles du catalogue ici
    expect(rows.length).toBe(419);
    for (const r of rows) expect(FOLGEN_ROH[r.von].find(([n]) => n === r.nach)[1], `${r.von}→${r.nach}`).toBe(r.schritt);
    expect(() => execFileSync("node", ["scripts/vernetzung/ereignisse-bauen.mjs", "--check"], { encoding: "utf8" })).not.toThrow();
  });

  it("② clé AUS : rien n'est écrit", async () => {
    expect(await melden("aus-1", A)).toEqual({ aus: true, folgen: [] });
    await schalter("vernetzung:ereignis_1217", "an");
    expect(await melden("aus-2", A)).toEqual({ aus: true, folgen: [] });   // sans maîtresse ni exécuteurs
    expect((await q("select count(*)::int n from public.vernetzung_ereignis"))[0].n).toBe(0);
  });

  it("③ clé AN : niveau hérité, paie, rejeu, droits", async () => {
    await schalter("concept:vernetzung_1217", "an"); await schalter("vernetzung:ausfuehrer_1217", "an"); await schalter("vernetzung:kette_1217", "an");
    const tun = async (ref) => { const r = await melden(ref, A); return r.folgen.find((f) => f.folge === B); };
    await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, grund) values ($1, 3, 'eigen', 'banc V7') on conflict (ablauf_id) do update set stufe = 3", [B]);
    expect(await tun("r3")).toEqual({ folge: B, stufe: 3, tun: "fragen" });
    await q("update public.zwilling_ablauf_stufe set stufe = 4 where ablauf_id = $1", [B]);
    expect(await tun("r4")).toEqual({ folge: B, stufe: 4, tun: "starten" });
    await q("update public.zwilling_ablauf_stufe set stufe = 2 where ablauf_id = $1", [B]);
    expect(await tun("r2")).toEqual({ folge: B, stufe: 2, tun: "vorschlagen" });
    const n0 = (await q("select count(*)::int n from public.vernetzung_ereignis"))[0].n;
    await melden("r2", A);
    expect((await q("select count(*)::int n from public.vernetzung_ereignis"))[0].n).toBe(n0);
    const p = await melden("p1", P);
    expect(p.folgen.some((f) => f.tun === "paie" && f.stufe === 0)).toBe(true);
    expect(await melden("m1", A, "ma")).toBe("42501");
    expect(await melden("", A)).toBe("22023");
    const z = (await q("select art, ref, ablauf_id, folge, tun from public.vernetzung_ereignis where ref = 'r4' and folge = $1", [B]))[0];
    expect(z).toEqual({ art: "ablauf_ende", ref: "r4", ablauf_id: A, folge: B, tun: "starten" });
  });

  it("④ garde t12 ; aucun DELETE ; inverse", async () => {
    const t = lies(MIG);
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect([...lus]).toEqual(["vernetzung:ereignis_1217"]);
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    expect(etat.some((e) => e.cle === "vernetzung:ereignis_1217" && e.prod == null)).toBe(true);
    expect(/\bdelete\s+from\b|\bdrop\s+table\b/i.test(t.replace(/--.*$/gm, "") + lies(INV).replace(/--.*$/gm, ""))).toBe(false);
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname in ('vernetzung_ereignis_melden', 'vernetzung_ereignis_an')"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.vernetzung_folgen f where coalesce(to_jsonb(f) ->> 'luecke', '') = ''"))[0].n).toBe(419);
    await db.exec(lies(MIG));
    expect((await q("select count(*)::int n from pg_proc where proname = 'vernetzung_ereignis_melden'"))[0].n).toBe(1);
  });
});
