// ============================================================
//  M2.s-chantier (11.11.2026) — PERF des miroirs du domaine projekte/QM et
//  de l'archive de la Dokumentation. Constats pd-06 (policy jugée LIGNE PAR
//  LIGNE : app_state_lesbar(quelle)) et pd-07 (l'archive, sans borne, lue et
//  écrite entière à chaque geste). Aucune borne en ms : plans et rapports.
//  DONNÉES INVENTÉES. Un monde pour le fichier. Joué en série (…-perf-pglite).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ms = async (fn) => { const a = performance.now(); const r = await fn(); return [performance.now() - a, r]; };
const plan = async (wer, sql) => (await als(db, wer, () => q("explain (analyze, costs off, timing off, buffers off) " + sql))).map((r) => r["QUERY PLAN"]).join("\n");
const QUELLEN = ["state:qm_freigaben", "state:nichtkonformitaeten", "state:auditmappen", "state:nachfassen"];
const N = 1000;   // par quelle

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261111421100_s_chantier_spiegel_lesen_einmal_je_abfrage.sql"] })   // monde d'AVANT S-CHANTIER-06 (le vert d'après : spiegel-lesen-einmal-perf-pglite);
  await q(`insert into public.qm_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version)
           select s, '', 'e' || g, jsonb_build_object('id', 'e' || g, 'titel', 'Erfundener Eintrag ' || g, 'text', repeat('x', 200)), 1
             from generate_series(1, $1) g, unnest($2::text[]) s`, [N, QUELLEN]);
  await q(`insert into public.statistik_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version)
           select 'state:nachtraege', '', 'nt-' || g, jsonb_build_object('id', 'nt-' || g, 'projektId', 'p' || (g % 50), 'status', 'eingereicht', 'betrag', g), 1
             from generate_series(1, $1) g`, [N * 4]);
  await db.exec("analyze public.qm_kv_eintraege; analyze public.statistik_kv_eintraege");
}, 120000);
afterAll(async () => { if (db) await db.close(); });

const POLICY_NEU = (tabelle, quellen) => `
  drop policy ${tabelle}_lesen on public.${tabelle};
  create policy ${tabelle}_lesen on public.${tabelle} for select to authenticated
    using (quelle = any ((select array(select s from unnest(array[${quellen.map((s) => `'${s}'`).join(", ")}]) s where public.app_state_lesbar(s)))::text[]));`;

describe("pd-06 · qm_kv_eintraege / statistik_kv_eintraege : la policy appelle app_state_lesbar(quelle) pour CHAQUE ligne", () => {
  it(`constat : ${N * 4} lignes — plan « Filter: app_state_lesbar(quelle) » sur un Seq Scan ; ms avant / après une policy en InitPlan`, async () => {
    const sql = "select count(*)::int n from public.qm_kv_eintraege";
    const avantPlan = await plan("qm", sql);
    const [avant, a] = await ms(() => als(db, "qm", () => q(sql)));
    const [avantNt, an] = await ms(() => als(db, "projektmanager", () => q("select count(*)::int n from public.statistik_kv_eintraege where quelle = 'state:nachtraege'")));
    const [nu] = await ms(() => q(sql));
    const r = await (async () => {
      await db.exec("begin");
      try {
        await db.exec(POLICY_NEU("qm_kv_eintraege", QUELLEN));
        const apresPlan = await plan("qm", sql);
        const [apres, b] = await ms(() => als(db, "qm", () => q(sql)));
        const parRole = {};
        for (const d of ["qm", "teamleiter", "unterkunft", "ma"]) parRole[d] = (await als(db, d, () => q(sql)))[0].n;
        return { apresPlan, apres, b, parRole };
      } finally { await db.exec("rollback"); }
    })();
    const parRoleAvant = {};
    for (const d of ["qm", "teamleiter", "unterkunft", "ma"]) parRoleAvant[d] = (await als(db, d, () => q(sql)))[0].n;
    console.log(`[pd-06] qm_kv_eintraege ${N * 4} lignes : avant ${avant.toFixed(0)} ms (sans RLS ${nu.toFixed(0)} ms), après ${r.apres.toFixed(0)} ms, rapport ×${(avant / r.apres).toFixed(0)} ; statistik_kv_eintraege (nachtraege, ${N * 4} lignes) avant ${avantNt.toFixed(0)} ms`);
    console.log("[pd-06] plan avant :\n" + avantPlan + "\n[pd-06] plan après :\n" + r.apresPlan);
    console.log("[pd-06] lignes vues avant/après par profil :", JSON.stringify(parRoleAvant), JSON.stringify(r.parRole));
    expect(avantPlan).toMatch(/Filter: (?:\(\(InitPlan \d+\)\.col1 AND )?app_state_lesbar\(quelle\)/);
    expect(r.apresPlan).toMatch(/InitPlan/);
    expect(r.apresPlan).not.toMatch(/Filter: (?:\(\(InitPlan \d+\)\.col1 AND )?app_state_lesbar\(quelle\)/);
    expect(a[0].n).toBe(N * 4); expect(r.b[0].n).toBe(N * 4); expect(an[0].n).toBe(N * 4);
    expect(r.parRole).toEqual(parRoleAvant);          // la même visibilité, profil par profil
    expect(avant / r.apres).toBeGreaterThan(10);      // mesuré : ×100 et plus
  }, 120000);
  it("S-CHANTIER-06 (pd-06), monde SANS 421100 : la policy de lecture de qm_kv_eintraege juge app_state_lesbar ligne par ligne", async () => {
    expect(await plan("qm", "select count(*) from public.qm_kv_eintraege")).toMatch(/Filter: (?:\(\(InitPlan \d+\)\.col1 AND )?app_state_lesbar\(quelle\)/);
  }, 120000);
  it("S-CHANTIER-06 (pd-06), monde SANS 421100 : idem statistik_kv_eintraege (miroir de state:nachtraege)", async () => {
    expect(await plan("projektmanager", "select count(*) from public.statistik_kv_eintraege")).toMatch(/Filter: (?:\(\(InitPlan \d+\)\.col1 AND )?app_state_lesbar\(quelle\)/);
  }, 120000);
});

describe("pd-07 · state:dokumentationen : l'archive ne rétrécit jamais (kein_weg) et se lit / s'écrit ENTIÈRE à chaque archivage", () => {
  const E = (i) => ({ id: `DOK-2026-EL-${String(i).padStart(4, "0")}-v1`, nummer: `DOK-2026-EL-${String(i).padStart(4, "0")}`, version: 1, schluesselLinie: `einsatzleitung|tag|2026-${i}||`,
    abteilungId: "einsatzleitung", art: "tag", schluessel: `2026-${i}`, fokus: "", variante: "", fingerprint: "f" + i, gliederung: { Kopf: 3, Einsaetze: 12, Verlauf: 40 }, unterschied: ["Version 1"],
    erstelltAm: "2026-11-01T10:00:00.000Z", von: "Erfundene Person", rolle: "Einsatzleiter", stand: "vorlaeufig", titel: "Bautagebuch Einsatzleitung Tag " + i, dateiName: `Josan_EL_${i}.pdf`, dateiId: "doku-" + i, betraege: false });
  it("constat : octets et ms d'UN archivage (lire la part + écrire la part, einsatzleiter) à 250 / 1000 / 4000 pièces", async () => {
    const out = [];
    for (const n of [250, 1000, 4000]) {
      await db.exec("begin");
      try {
        const json = JSON.stringify({ zaehler: { "2026|EL": n }, eintraege: Array.from({ length: n }, (_, i) => E(i + 1)) });
        await q("insert into public.app_state (key, value, version) values ('state:dokumentationen', $1, 1)", [json]);
        const [l, teil] = await ms(() => als(db, "einsatzleiter", async () => (await q("select public.app_state_eigen_lesen('state:dokumentationen') v"))[0].v));
        const w = JSON.parse(teil.value); w.eintraege.push(E(n + 1)); w.zaehler["2026|EL"] = n + 1;
        const neu = JSON.stringify(w);
        const [s] = await ms(() => als(db, "einsatzleiter", () => q("select public.app_state_eigen_schreiben('state:dokumentationen', $1, $2)", [neu, teil.version])));
        out.push({ n, octetsLus: teil.value.length, octetsEcrits: neu.length, lireMs: Math.round(l), ecrireMs: Math.round(s) });
      } finally { await db.exec("rollback"); }
    }
    console.log("[pd-07] un archivage =", JSON.stringify(out), "— l'app relit la clé 3 fois par archivage (repository.js:1136, 1177, 1222)");
    expect(out[2].octetsLus / out[0].octetsLus).toBeGreaterThan(10);      // linéaire en nombre de pièces : ×16
    expect(out[2].octetsEcrits).toBeGreaterThan(1_500_000);               // 4000 pièces : plus de 1,5 Mo montés pour UNE entrée de ~500 octets
  }, 120000);
});
