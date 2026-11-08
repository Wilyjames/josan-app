// ============================================================
//  AUDIT 05.11.2026 · LOT E4 · AUD-BACK-G6-020 — app_state_datei_meta lit
//  d'abord les clés par l'index, puis la RLS et l'en-tête sur ces seules
//  lignes (migration 20261105030000_audit_e4_datei_meta_index.sql).
//   ① même résultat que la version 20261104030300 (rejouée sous un autre
//     nom), pour trois sessions (Dispo, MA lesen_scharf, compte sans profil) :
//     mêmes droits, même liste ;
//   ② la policy ne juge que les lignes demandées : app_state_lesbar est
//     appelée 1 fois pour 1 pièce (avant : une fois par ligne de app_state) ;
//     EXPLAIN : l'ancienne lecture = Seq Scan, la nouvelle = Index Scan ;
//   ③ mesure : 1 pièce parmi 400 lignes, session Dispo.
//  ② et ③ en plan GÉNÉRIQUE : c'est le plan de Prod (Postgres 17, lu le 05.11 :
//  Seq Scan, Filter app_state_lesbar(key) AND … AND key = ANY(…)).
//  ROUGE avant la migration (② et ③), VERT après. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const U = {
  dispo: "00000000-0000-4000-8000-0000000e4001",
  ma: "00000000-0000-4000-8000-0000000e4002",
  ohne: "00000000-0000-4000-8000-0000000e4003",
};
// GENERISCH = wie Prod (Postgres 17) : eine SQL-Funktion mit SET-Klausel wird nicht inline
// gerechnet, ihre Anweisung bekommt p_keys als Parameter ($1) — PGlite (Postgres 18) plant
// sie sonst mit dem Wert (custom plan) und nähme den Index auch für die alte Fassung.
async function als(sub, fn, { generisch = false } = {}) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    if (generisch) await db.exec("set local plan_cache_mode = force_generic_plan");
    await db.exec("set local role authenticated");
    return await fn();
  } finally { await db.exec("rollback"); }
}
const setzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, typeof wert === "string" ? wert : JSON.stringify(wert)]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // la version d'avant (04.11.2026), telle quelle, sous un autre nom : la référence.
  const alt = fs.readFileSync(path.join(MIG, "20261104030300_audit_g6_datei_meta_ohne_base64.sql"), "utf8");
  const a = alt.indexOf("create or replace function public.app_state_datei_meta(");
  await db.exec(alt.slice(a, alt.indexOf("comment on function", a)).replaceAll("public.app_state_datei_meta(", "public.e4_alt_datei_meta("));
  await db.exec("grant execute on function public.e4_alt_datei_meta(text[]) to authenticated");
  for (const [w, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, w + "@e4.test"]);
    if (w === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Probe Anna')", [id, w + "@e4.test"]);
    else if (w === "dispo") await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, w + "@e4.test"]);
  }
  await q("update public.app_state_ma_schalter set scharf = true, lesen_scharf = true");
  const daten = "data:application/pdf;base64," + "QUJD".repeat(500);
  await setzen("file:vorn", { data: daten, name: "vorn.pdf", type: "application/pdf", sha256: "aa" });
  await setzen("file:hinten", { name: "hinten.jpg", type: "image/jpeg", sha256: "bb", data: daten });
  await setzen("file:ohne", { name: "ohne.txt", type: "text/plain" });
  await setzen("file:tief", { meta: { data: "x" }, name: "tief.pdf", data: daten });
  await setzen("file:liste", [1, 2]);
  await setzen("file:eigen", { name: "eigen.pdf", type: "application/pdf", data: daten });
  await q("insert into public.app_state_ma_dateiautor (key, profil) values ('file:eigen', $1)", [U.ma]);
  await setzen("anders:x", { name: "nicht", data: daten });
  await setzen("state:lohn_probe", { name: "geheim" });
  for (let i = 0; i < 400; i++) await setzen(`file:masse${String(i).padStart(3, "0")}`, { name: `m${i}.pdf`, type: "application/pdf", data: daten });
  await q("analyze public.app_state");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const KEYS = ["file:vorn", "file:hinten", "file:ohne", "file:tief", "file:liste", "file:eigen", "anders:x", "state:lohn_probe",
  "file:fehlt", "file:vorn", null, "file:masse007"];

describe("AUD-BACK-G6-020 · LOT E4 · d'abord l'index, puis la RLS", () => {
  it("① même résultat que la version 030300, pour chaque session (mêmes droits)", async () => {
    const zeilen = {};
    for (const [w, id] of Object.entries(U)) {
      const r = await als(id, async () => ({
        neu: await q(`select * from public.app_state_datei_meta($1) order by key`, [KEYS]),
        alt: await q(`select * from public.e4_alt_datei_meta($1) order by key`, [KEYS]),
      }));
      expect(r.neu, w).toEqual(r.alt);
      zeilen[w] = r.neu.map((x) => x.key);
    }
    expect(zeilen.dispo).toEqual(["file:eigen", "file:hinten", "file:masse007", "file:ohne", "file:tief", "file:vorn"]);
    // la session compte : l'une au moins voit moins que la Dispo
    expect(Math.min(zeilen.ma.length, zeilen.ohne.length)).toBeLessThan(zeilen.dispo.length);
    process.stdout.write(`AUD-BACK-G6-020 E4 Rechte : dispo ${zeilen.dispo.length}, ma ${zeilen.ma.length}, ohne Profil ${zeilen.ohne.length}\n`);
    // la limite de 200 : la 201e clé n'est pas lue (comme avant)
    const viele = [...Array.from({ length: 200 }, (_, i) => `anders:${i}`), "file:vorn"];
    const r = await als(U.dispo, async () => [await q(`select count(*)::int n from public.app_state_datei_meta($1)`, [viele]),
      await q(`select count(*)::int n from public.e4_alt_datei_meta($1)`, [viele])]);
    expect(r[0][0].n).toBe(0);
    expect(r[1][0].n).toBe(0);
    const r2 = await als(U.dispo, () => q(`select count(*)::int n from public.app_state_datei_meta(null)`));
    expect(r2[0].n).toBe(0);
  });

  it("② la policy ne juge que la ligne demandée ; Index Scan", async () => {
    const zaehlen = async (fn) => {
      await db.exec("set track_functions = 'all'");
      await q("select pg_stat_reset()");
      await als(U.dispo, () => q(`select * from public.${fn}($1)`, [["file:vorn"]]), { generisch: true });
      await q("select pg_stat_force_next_flush()");
      await q("select 1");
      await q("select pg_stat_clear_snapshot()");
      const r = await q(`select coalesce(sum(calls), 0)::int n from pg_stat_user_functions where schemaname = 'public' and funcname = 'app_state_lesbar'`);
      return r[0].n;
    };
    const alt = await zaehlen("e4_alt_datei_meta");
    const neu = await zaehlen("app_state_datei_meta");
    const zeilen = (await q("select count(*)::int n from public.app_state"))[0].n;
    process.stdout.write(`AUD-BACK-G6-020 E4 app_state_lesbar-Aufrufe für 1 Pièce : alt ${alt}, neu ${neu} (app_state ${zeilen} Zeilen)\n`);
    expect(alt).toBeGreaterThan(300);
    expect(neu).toBeLessThanOrEqual(2);
    // EXPLAIN (session Dispo, plan générique comme en Prod — même plan que Prod lu le 05.11) :
    // l'ancienne requête (tableau en paramètre) balaie la table, lesbar AVANT le filtre ;
    // celle de la nouvelle (une clé en paramètre) prend l'index.
    const plan = await als(U.dispo, async () => {
      await db.exec(`prepare e4_a(text[]) as select s.key from public.app_state s cross join lateral public.audit_g6_datei_kopf(s.value) j
        where s.key = any ((coalesce($1, '{}'::text[]))[1:200]) and s.key like 'file:%' and s.value is not null and jsonb_typeof(j.wert) = 'object'`);
      const a = (await q(`explain execute e4_a(array['file:vorn'])`)).map((x) => x["QUERY PLAN"]).join("\n");
      await db.exec("deallocate e4_a");
      await db.exec(`prepare e4_k(text) as select s.key from public.app_state s cross join lateral public.audit_g6_datei_kopf(s.value) j
        where s.key = $1 and s.value is not null and jsonb_typeof(j.wert) = 'object'`);
      const n = (await q(`explain execute e4_k('file:vorn')`)).map((x) => x["QUERY PLAN"]).join("\n");
      await db.exec("deallocate e4_k");
      return { a, n };
    }, { generisch: true });
    process.stdout.write(`AUD-BACK-G6-020 E4 EXPLAIN alt :\n${plan.a}\nneu :\n${plan.n}\n`);
    expect(plan.a).toMatch(/Seq Scan on app_state/);
    expect(plan.n).toMatch(/Index (Only )?Scan using app_state_\w+/);
    expect(plan.n).not.toMatch(/Seq Scan/);
    const quelle = (await q(`select prosrc, (select lanname from pg_language where oid = prolang) l, prosecdef from pg_proc where oid = 'public.app_state_datei_meta(text[])'::regprocedure`))[0];
    expect(quelle.l).toBe("plpgsql");
    expect(quelle.prosecdef).toBe(false);
    expect(quelle.prosrc).toMatch(/where s\.key = v_k/);
  });

  it("③ mesure : 1 pièce parmi 400+ lignes, session Dispo", async () => {
    const mal = async (fn) => {
      const t = [];
      for (let k = 0; k < 5; k++) {
        const a = performance.now();
        await als(U.dispo, () => q(`select count(*) from public.${fn}($1)`, [["file:vorn"]]), { generisch: true });
        t.push(performance.now() - a);
      }
      return Math.min(...t);
    };
    const alt = await mal("e4_alt_datei_meta");
    const neu = await mal("app_state_datei_meta");
    process.stdout.write(`AUD-BACK-G6-020 E4 Messung 1 Pièce : alt ${alt.toFixed(1)} ms, neu ${neu.toFixed(1)} ms\n`);
    expect(neu).toBeLessThan(alt / 3);
    const r = (await q(`select has_function_privilege('anon', 'public.app_state_datei_meta(text[])', 'EXECUTE') anon,
      has_function_privilege('authenticated', 'public.app_state_datei_meta(text[])', 'EXECUTE') auth`))[0];
    expect(r).toEqual({ anon: false, auth: true });
  });
});
