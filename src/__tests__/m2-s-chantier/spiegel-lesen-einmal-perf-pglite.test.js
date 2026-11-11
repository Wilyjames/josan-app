// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-06 : la policy de lecture de huit
//  tables miroir (…_kv_…) juge UNE fois par requête (InitPlan), plus une fois
//  par ligne. Migration 20261111421100. Deux mondes : SANS la migration (rouge
//  d'avant) et AVEC. Même visibilité, rôle par rôle, table par table.
//  Aucune borne en ms : plan + rapport avant/après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111421100_s_chantier_spiegel_lesen_einmal_je_abfrage.sql";
const TAFELN = {
  ln_kv_anfragen: ["state:lnanfragen"],
  ln_kv_nachweise: ["state:ln", "state:ln_postfach"],
  rechnung_kv_eintraege: ["state:rechnreg", "state:rechnungzuordnung", "state:finanzen"],
  dateien_kv_eintraege: ["state:baustellenfotos", "state:dateien_status", "state:lohnexporte"],
  dateien_kv_bleibend: ["state:dateien_archiv", "state:dokumente"],
  unterkunft_kv_eintraege: ["state:unterkunft", "state:unterkunft_zahlungen", "state:unterkunft_vertraege"],
  qm_kv_eintraege: ["state:qm_freigaben", "state:nichtkonformitaeten"],
  statistik_kv_eintraege: ["state:nachtraege", "state:lohnsaetze", "state:lohn"],
};
const N = 600;   // lignes par quelle
let alt, neu;
const q = async (db, sql, p) => (await db.query(sql, p)).rows;

async function fuellen(db) {
  for (const [t, quellen] of Object.entries(TAFELN)) {
    const cols = (await q(db, "select column_name c, is_nullable n, column_default d, data_type y from information_schema.columns where table_schema = 'public' and table_name = $1", [t]));
    const extra = cols.filter((c) => c.n === "NO" && c.d === null && !["quelle", "teil", "eintrag_id", "daten", "kv_version"].includes(c.c));
    const namen = ["quelle", "teil", "eintrag_id", "daten", "kv_version", ...extra.map((c) => c.c)];
    const werte = ["s", "''", "'e' || g", "jsonb_build_object('id', 'e' || g, 'text', repeat('x', 100))", "1",
      ...extra.map((c) => (/int|numeric/.test(c.y) ? "g" : /bool/.test(c.y) ? "false" : /json/.test(c.y) ? "'{}'::jsonb" : /time|date/.test(c.y) ? "now()" : "'x' || g || s"))];
    await db.exec("set session_replication_role = replica");
    await q(db, `insert into public.${t} (${namen.join(", ")}) select ${werte.join(", ")} from generate_series(1, $1) g, unnest($2::text[]) s`, [N, quellen]);
    await db.exec("set session_replication_role = origin");
    await db.exec(`analyze public.${t}`);
  }
}
async function sicht(db) {
  const out = {};
  for (const t of Object.keys(TAFELN)) for (const wer of Object.keys(KONTEN)) {
    out[`${t}|${wer}`] = (await als(db, wer, () => q(db, `select quelle, count(*)::int n from public.${t} group by 1 order by 1`))).map((r) => `${r.quelle}=${r.n}`).join(",");
  }
  return out;
}
const plan = async (db, wer, t) => (await als(db, wer, () => q(db, `explain (costs off) select count(*) from public.${t}`))).map((r) => r["QUERY PLAN"]).join("\n");
const ms = async (fn) => { const a = performance.now(); await fn(); return performance.now() - a; };

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await fuellen(alt); await fuellen(neu);
}, 240000);
afterAll(async () => { if (alt) await alt.close(); if (neu) await neu.close(); });

describe("S-CHANTIER-06 · policy de lecture des miroirs : une fois par requête", () => {
  it("la visibilité est IDENTIQUE avec et sans la migration : 8 tables × 16 rôles, quelle par quelle", async () => {
    const a = await sicht(alt), b = await sicht(neu);
    expect(Object.keys(a).length).toBe(8 * 16);
    expect(b).toEqual(a);
    // le témoin n'est pas vide : au moins un rôle voit des lignes, au moins un n'en voit pas
    expect(Object.values(a).some((v) => v !== "")).toBe(true);
    expect(Object.values(a).some((v) => v === "")).toBe(true);
  }, 240000);
  it("avant : Filter app_state_lesbar(quelle) ligne par ligne ; après : InitPlan, sur les 8 tables", async () => {
    for (const t of Object.keys(TAFELN)) {
      expect(await plan(alt, "master", t), t).toMatch(/Filter: (?:\(\(InitPlan \d+\)\.col1 AND )?app_state_lesbar\(quelle\)/);
      const p = await plan(neu, "master", t);
      expect(p, t).toMatch(/InitPlan/);
      expect(p, t).not.toMatch(/Filter: (?:\(\(InitPlan \d+\)\.col1 AND )?app_state_lesbar\(quelle\)/);
    }
  }, 120000);
  it("mesure avant/après (master, count(*) sur chaque table) : rapport, sans borne en ms", async () => {
    const zeilen = [];
    let sa = 0, sb = 0;
    for (const t of Object.keys(TAFELN)) {
      const sql = `select count(*) from public.${t}`;
      await als(alt, "master", () => q(alt, sql)); await als(neu, "master", () => q(neu, sql));   // à chaud
      const a = await ms(() => als(alt, "master", () => q(alt, sql)));
      const b = await ms(() => als(neu, "master", () => q(neu, sql)));
      sa += a; sb += b; zeilen.push(`${t} ${a.toFixed(0)} → ${b.toFixed(0)} ms`);
    }
    console.log("[S-CHANTIER-06] " + zeilen.join(" · ") + ` · somme ${sa.toFixed(0)} → ${sb.toFixed(0)} ms (×${(sa / sb).toFixed(0)})`);
    expect(sa / sb).toBeGreaterThan(5);
  }, 120000);
  it("la fonction ne rend rien pour une table qui n'est pas un miroir, et n'est pas ouverte à anon", async () => {
    expect((await als(neu, "master", () => q(neu, "select public.kv_spiegel_lesbare_quellen('public.app_state'::regclass) v")))[0].v).toEqual([]);
    expect((await q(neu, "select has_function_privilege('anon', 'public.kv_spiegel_lesbare_quellen(regclass)', 'execute') x"))[0].x).toBe(false);
  });
});
