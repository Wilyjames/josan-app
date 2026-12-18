// ============================================================
//  LOT 55 (18.12.2026, B) — 20261217202400_vernetzung_lohn_setzen.sql dans le monde PGlite (toutes les migrations, 202400
//  jouée à la main). La porte du pupitre (zwilling_ablauf_stufe_setzen) refusait tout Ablauf de paie (0A000), même
//  la clé lohn AN : la paie n'était pas « paramétrable ». Désormais :
//   ⓪ clé lohn AUS : la porte refuse la paie comme hier (0A000) ; hors paie : le même résultat ;
//   ① clé AN : un Ablauf de paie se règle 0…3 ; 4 demandé → 3 enregistré (« gedeckelt ») — la paie ne part jamais sans Ja ;
//      hors paie : 4 reste 4 ; aucune donnée écrite par la migration ;
//   ② inverse : le corps d'avant (pg_get_functiondef), à l'octet ; rejouable.
//  Données inventées (comptes de banc _welt.js). Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";

const MIG = "supabase/migrations/20261217202400_vernetzung_lohn_setzen.sql";
const INV = "supabase/rollback/20261217202400_vernetzung_lohn_setzen_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
const LOHN = "DL.lohn.kraftstoffAbzugEntscheiden";
const VERW = Object.keys(ABLAUF_DOMAENE).find((k) => ABLAUF_DOMAENE[k] === "verw");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const setzen = async (ablauf, stufe) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q("select public.zwilling_ablauf_stufe_setzen($1, $2, 'Banc 202400') r", [ablauf, stufe]))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const gespeichert = async (a) => ((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [a]))[0] || {}).stufe ?? null;
const koerper = async () => J(await q("select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'zwilling_ablauf_stufe_setzen'"));
const daten = async () => J(await q("select (select count(*)::int from public.zwilling_ablauf_stufe) s, (select count(*)::int from public.zwilling_regler_verlauf) v"));
let VORHER; let ALT;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261217202400_vernetzung_lohn_setzen.sql"] });
  for (const k of ["zwilling:regler_1213", "concept:vernetzung_1217", "vernetzung:kette_1217", "vernetzung:ausfuehrer_1217"]) await schalter(k, "an");
  VORHER = await koerper();
  await setzen(VERW, 2);
  ALT = { lohn: await setzen(LOHN, 3), verw: J(await setzen(VERW, 4)) };
  await setzen(VERW, 2);
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT 55 · 202400", () => {
  it("⓪ avant : la paie refusée ; clé lohn AUS après : pareil ; hors paie : le même résultat", async () => {
    expect(ALT.lohn).toBe("0A000");
    const d0 = await daten();
    await db.exec(lies(MIG));
    expect(await daten()).toBe(d0);   // aucune donnée écrite
    expect(await setzen(LOHN, 3)).toBe("0A000");
    const neu = await setzen(VERW, 4);
    expect(J({ ...neu, gesetzt_am: undefined })).toBe(J({ ...JSON.parse(ALT.verw), gesetzt_am: undefined }));
  });
  it("① clé AN : la paie se règle 0…3 ; 4 → 3 « gedeckelt » ; hors paie : 4 reste 4", async () => {
    await schalter("vernetzung:wirkung_lohn_1217", "an");
    for (const s of [0, 1, 2, 3]) { expect(await setzen(LOHN, s)).toMatchObject({ stufe: s }); expect(await gespeichert(LOHN)).toBe(s); }
    const r = await setzen(LOHN, 4);
    expect(r).toMatchObject({ stufe: 3, gedeckelt: true, gewuenscht: 4 });
    expect(await gespeichert(LOHN)).toBe(3);
    const v = await q("select alt, neu from public.zwilling_regler_verlauf where ablauf_id = $1 order by id desc limit 1", [LOHN]).catch(() => null);
    if (v && v[0] && "neu" in v[0]) expect(Number(v[0].neu)).toBe(3);
    expect(await setzen(VERW, 4)).toMatchObject({ stufe: 4 });
    expect(await setzen(VERW, 4)).not.toHaveProperty("gedeckelt");
    await schalter("vernetzung:wirkung_lohn_1217", null);
  });
  it("② inverse : le corps d'avant, à l'octet ; rejouable", async () => {
    await db.exec(lies(INV));
    expect(await koerper()).toBe(VORHER);
    expect(await setzen(LOHN, 3)).toBe("0A000");
    await db.exec(lies(MIG)); await db.exec(lies(INV)); await db.exec(lies(INV));
    expect(await koerper()).toBe(VORHER);
  });
});
