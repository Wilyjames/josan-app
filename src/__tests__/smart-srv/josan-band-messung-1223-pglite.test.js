// S5-LAGE · 23.12.2026 — 20261223361000 sous un vrai Postgres (PGlite) : compteurs sans personne, clé, droits, retour.
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
let db;
const an = (v) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify({ "josan:zwilling_eins_1223": v })]);
const ruf = (wer, sql) => als(db, wer, () => db.query(sql)).then((r) => r.rows[0].r, (e) => e.code);
const zaehl = (wer, l) => ruf(wer, `select public.josan_band_zaehlen('${JSON.stringify(l)}'::jsonb) r`);
const Z = (geste, n = 1, mehr = {}) => ({ ort: "ln", dimension: "kompass", geste, n, ...mehr });
let profile = {}, leitung, buero, draussen;
beforeAll(async () => {
  db = await weltAufbauen(); await an("an"); await db.query("update public.profiles set drole = 'chefin' where id = $1", [KONTEN.probe.sub]);   // la direction du banc
  for (const k of Object.keys(KONTEN).filter((x) => KONTEN[x] && KONTEN[x].sub)) profile[k] = (await db.query("select public.zwilling_konto_profile($1) p", [KONTEN[k].sub])).rows[0].p || [];
  const K = Object.keys(profile), leitet = (k) => profile[k].some((p) => p === "chefin" || p === "master");
  leitung = K.find(leitet); buero = K.find((k) => profile[k].length && !leitet(k)); draussen = K.find((k) => !profile[k].length);
}, 600000);
afterAll(async () => { await db?.close(); });
describe("josan_band_messung", () => {
  it("le banc a bien les trois sortes de comptes", () => { expect([!!leitung, !!buero, !!draussen]).toEqual([true, true, true]); });
  it("additionne les paquets ; le résumé va à la direction seule", async () => {
    expect(await zaehl(buero, [Z("gezeigt", 3), Z("gezeigt", 2), Z("still", 1, { dimension: "-" })])).toBe(2); expect(await zaehl(leitung, [Z("gezeigt", 5), Z("geloest", 4)])).toBe(2);
    const r = await ruf(leitung, "select public.josan_band_messung(28) r"); expect(r.summe).toEqual({ gezeigt: 10, geloest: 4, still: 1 }); expect(r.dimensionen).toEqual({ kompass: { gezeigt: 10, geloest: 4 } }); expect(r.tage).toBe(28);
    expect(await ruf(buero, "select public.josan_band_messung(28) r")).toBe("42501"); expect(JSON.stringify(r)).not.toContain("ln\"");
  });
  it("la table ne garde ni compte, ni profil ; personne ne la lit directement", async () => {
    expect((await db.query("select column_name c from information_schema.columns where table_name = 'josan_band_zaehler' order by ordinal_position")).rows.map((x) => x.c)).toEqual(["tag", "ort", "dimension", "geste", "n"]);
    // le banc redonne les droits de table après coup : la RLS sans règle ne montre alors aucune ligne ; dans la migration, le droit lui-même est retiré
    expect(await als(db, leitung, () => db.query("select n from public.josan_band_zaehler")).then((r) => r.rows.length, () => 0)).toBe(0);
    expect(readFileSync("supabase/migrations/20261223361000_josan_band_messung_1223.sql", "utf8")).toContain("revoke all on table public.josan_band_zaehler from public, anon, authenticated;");
  });
  it("hors du bureau, clé éteinte, paquet faux : refusés, rien d'écrit", async () => {
    const n = async () => (await db.query("select sum(n)::int n from public.josan_band_zaehler")).rows[0].n, vor = await n();
    expect(await zaehl(draussen, [Z("gezeigt")])).toBe("42501");
    for (const l of [[], {}, [Z("gezeigt", 0)], [Z("gezeigt", 1000)], [Z("gezeigt", 1.5)], [Z("gelogen")], [Z("gezeigt", 1, { ort: "Ein Name" })], [Z("gezeigt", 1, { dimension: "x" })], [1], Array(201).fill(Z("gezeigt"))]) expect(await zaehl(buero, l), JSON.stringify(l).slice(0, 60)).toBe("22023");
    await an("aus"); expect(await zaehl(buero, [Z("gezeigt")])).toBe("55000"); expect(await ruf(leitung, "select public.josan_band_messung() r")).toBe("55000"); await an("an"); expect(await n()).toBe(vor);
  });
  it("search_path vide, anon refusé, rejouable ; le retour enlève tout", async () => {
    const f = (await db.query("select proname, prosecdef, proconfig, has_function_privilege('anon', oid, 'execute') anon from pg_proc where proname in ('josan_band_zaehlen', 'josan_band_messung', 'josan_eins_an')")).rows; expect(f).toHaveLength(3);
    for (const x of f) expect(x).toMatchObject({ prosecdef: true, proconfig: ['search_path=""'], anon: false });
    await db.exec(readFileSync("supabase/migrations/20261223361000_josan_band_messung_1223.sql", "utf8")); await db.exec(readFileSync("supabase/rollback/20261223361000_josan_band_messung_1223_inverse.sql", "utf8"));
    expect((await db.query("select 1 from pg_proc where proname like 'josan_band_%'")).rows).toHaveLength(0); expect((await db.query("select to_regclass('public.josan_band_zaehler') t")).rows[0].t).toBe(null);
  });
});
