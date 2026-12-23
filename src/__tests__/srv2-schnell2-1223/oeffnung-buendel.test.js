// ============================================================
//  SRV2-SCHNELL (23.12.2026) — 20261223632000 : oeffnung_buendel_lesen, l'ouverture en une lecture groupée.
//  Monde de toutes les migrations, droits de PRODUCTION, 15 profils du bureau et les autres comptes (inventés).
//   ① chaque part est, au caractère près, ce que la lecture seule rend au même compte ; un refus seul est le même refus ;
//   ② INVOKER, search_path vide ; ni anon ni PUBLIC ; hors liste 42883 pour cet appel seul ; bornes 22023 ;
//   ③ aucune donnée écrite ; aucune fonction existante changée ; rejouable ; l'inverse retire tout.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const MIG = "20261223632000_oeffnung_buendel_lesen_1223.sql";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const ALLE = [...DROLES, "ma", "inaktiv", "ohne"];
const S = (t) => t.split(" ").map((x) => "state:" + x);
const NAMEN = ["zwilling_ablauf_stufen_lesen", "zwilling_schutz_regler_lesen", "zwilling_fristen_wirksam", "zwilling_katalog_stand", "tagesbericht_vorrat_ruhe", "netz_signal_regler_waechter_tage", "audit_probe_lage", "n3_traeger_ohne_recht", "verbandbuch_lesen"];
const RUFE = [{ f: "app_state", k: ["app:ui", "app:stammdaten", ...S("lohn finanzen conf verwaltung antraege ln")] }, { f: "kv_tabellen_lesen", k: S("antraege ln msgs wa qualis hinweise") },
  { f: "app_state_eigen_viele_lesen", k: S("antraege msgs notation chatindex") }, { f: "plan_wochen" }, ...NAMEN.map((f) => ({ f }))];
const TEXT = "select coalesce(json_agg(t), '[]'::json)::text r from ";
const ALLEIN = {
  app_state: TEXT + "(select key, value, version, updated_at from public.app_state where key = any ($1)) t",
  kv_tabellen_lesen: TEXT + "public.kv_tabellen_lesen($1) t",
  app_state_eigen_viele_lesen: "select to_json(public.app_state_eigen_viele_lesen($1))::text r",
  plan_wochen: TEXT + "(select tag, monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday) t",
};
let db; let vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const alleFunktionen = async () => (await q("select md5(string_agg(oid::regprocedure::text || md5(prosrc) || coalesce(proacl::text, ''), '|' order by oid::regprocedure::text)) h from pg_proc where pronamespace = 'public'::regnamespace and proname <> 'oeffnung_buendel_lesen'"))[0].h;
/** Dans UNE transaction annulée : l'heure (now()) est la même pour toutes les lectures du compte. */
async function konto(k, fn) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    return await fn(async (sql, p) => { await db.exec("savepoint s"); try { return (await q(sql, p))[0].r; } catch (e) { await db.exec("rollback to s"); return { code: e.code, message: e.message }; } });
  } finally { await db.exec("rollback"); }
}
const gruppe = (ruf, rufe) => ruf("select public.oeffnung_buendel_lesen($1::jsonb)::text r", [JSON.stringify(rufe)]);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  for (const k of [...S("antraege ln msgs wa qualis hinweise lohn finanzen conf verwaltung notation"), "app:ui", "app:stammdaten"]) {
    await q("insert into public.app_state (key, value, version) values ($1, $2, 3) on conflict (key) do nothing", [k, JSON.stringify([{ id: k + "-1", text: "erfunden „ä“ \\ \"x\"" }])]);
  }
  await q("insert into public.plan_wochen (tag, monday, kopf) values ('21.12-27.12.26', '2026-12-21', '{\"tag\":\"21.12-27.12.26\"}'), ('28.12-03.01.27', '2026-12-28', '{\"tag\":\"28.12-03.01.27\"}'), ('01.01-07.01.24', '2024-01-01', '{\"tag\":\"01.01-07.01.24\"}') on conflict do nothing");
  for (const t of ["21.12-27.12.26", "01.01-07.01.24"]) await q("insert into public.app_state (key, value, version) values ($1, '{\"blocks\":[]}', 1) on conflict (key) do nothing", ["plan:week:" + t]);
  // les clés de la production (sans celles qui disent où une donnée est rangée : c'est ce monde-ci qui le sait)
  const an = fs.readFileSync(path.join(process.cwd(), "docs/plan-1217/PROD-CLES-0602.tsv"), "utf8").split("\n").map((l) => l.split("\t")).filter(([k, w]) => k && !k.startsWith("#") && (w || "").replace(/"/g, "").trim() === "an" && !/^(kvs:|lies_zeile|schreib_zeile|eigen_)/.test(k));
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries(an.map(([k]) => [k.trim(), "an"])))]);
  vorher = await alleFunktionen();
  await db.exec(lies("migrations", MIG));
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261223632000 · oeffnung_buendel_lesen", () => {
  it("① chaque part = la lecture seule, au caractère près, pour chaque compte", async () => {
    let da = 0, nein = 0;
    for (const k of ALLE) await konto(k, async (ruf) => {
      const teile = JSON.parse(await gruppe(ruf, RUFE)); expect(teile).toHaveLength(RUFE.length);
      for (const [i, r] of RUFE.entries()) {
        const allein = await ruf(ALLEIN[r.f] || `select to_json(public.${r.f}())::text r`, r.k ? [r.k] : []);
        if (allein === null || typeof allein === "string") { da++; expect(JSON.stringify(teile[i]), `${k} ${r.f}`).toBe(JSON.stringify({ ok: true, d: JSON.parse(allein) })); }
        else { nein++; expect(teile[i], `${k} ${r.f}`).toEqual({ ok: false, code: allein.code, message: allein.message }); }
      }
    });
    expect(da).toBeGreaterThan(100); expect(nein).toBeGreaterThan(10);
  });
  it("① « wochen » : la fenêtre par dates, les semaines et leurs copies comme lues seules", async () => {
    for (const k of ["chefin", "qm", "ma"]) await konto(k, async (ruf) => {
      const [{ ok, d }] = JSON.parse(await gruppe(ruf, [{ f: "wochen", von: "2026-05-01", bis: "2028-02-01" }])); expect(ok).toBe(true);
      const alle = JSON.parse(await ruf(ALLEIN.plan_wochen, [])).map((x) => x.tag); expect(d.tags).toEqual(alle.filter((t) => t !== "01.01-07.01.24"));
      const sort = (o) => Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1));
      expect(sort(d.plan)).toEqual(sort(JSON.parse(await ruf("select to_json(public.plan_wochen_lesen($1))::text r", [d.tags]))));
      expect(d.kv).toEqual(JSON.parse(await ruf(ALLEIN.app_state, [d.tags.map((t) => "plan:week:" + t)])));
    });
  });
  it("② droits, liste fermée, bornes", async () => {
    const f = (await q("select prosecdef d, proconfig::text c, has_function_privilege('anon', oid, 'execute') a, has_function_privilege('authenticated', oid, 'execute') u from pg_proc where proname = 'oeffnung_buendel_lesen'"));
    expect(f).toEqual([{ d: false, c: '{"search_path=\\"\\""}', a: false, u: true }]);
    await konto("anon", async (ruf) => expect((await gruppe(ruf, [])).code).toBe("42501"));
    await konto("chefin", async (ruf) => {
      const t = JSON.parse(await gruppe(ruf, [{ f: "zwilling_fakten_melden" }, { f: "app_state", k: ["app:ui"] }, {}, { f: "app_state", k: Array(61).fill("x") }, { f: "kv_tabellen_lesen", k: "x" }, { f: "wochen", von: "kein Datum", bis: "2028-01-01" }]));
      expect(t.map((x) => x.code || "ok")).toEqual(["42883", "ok", "42883", "22023", "22023", "22007"]);
      expect(JSON.parse(await gruppe(ruf, []))).toEqual([]);
      for (const x of [{}, Array(41).fill({ f: "plan_wochen" })]) expect((await gruppe(ruf, x)).code).toBe("22023");
    });
  });
  it("③ aucune écriture dans le corps ; rien d'autre changé ; rejouable ; l'inverse", async () => {
    const src = (await q("select prosrc s from pg_proc where proname = 'oeffnung_buendel_lesen'"))[0].s;
    expect(src).not.toMatch(/\b(insert|update|delete|truncate|execute|perform)\b/i);
    expect(await alleFunktionen()).toBe(vorher);
    await db.exec(lies("migrations", MIG)); expect(await alleFunktionen()).toBe(vorher);
    const inv = lies("rollback", MIG.replace(".sql", "_inverse.sql")); await db.exec(inv); await db.exec(inv);
    expect(await q("select 1 from pg_proc where proname = 'oeffnung_buendel_lesen'")).toEqual([]);
    await db.exec(lies("migrations", MIG));
  });
});
