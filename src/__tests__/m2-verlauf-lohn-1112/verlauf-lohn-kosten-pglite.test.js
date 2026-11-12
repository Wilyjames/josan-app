// =============================================================================
// M2 · 12.11.2026 — COÛT de 20261112431340 (exigence de M2) : verlauf_seite ne doit pas ralentir ;
// aucune fonction appelée par ligne. 176 000 lignes inventées dans event_log (≈ 6 % de paie, comme en
// prod : 6 634 sur ≈ 110 000), réparties sur 30 jours. Mesure AUS puis AN (greffe posée), médiane de 5,
// pour Teamleiter (masqué) et Geschäftsführung (libre), plus EXPLAIN ANALYZE de la lecture directe.
// Les chiffres sont écrits dans le RENDU ; le banc tient deux bornes larges (ratio ≤ 1,5) et la forme
// du plan (le droit est un InitPlan, une fois par requête — jamais un appel par ligne).
// =============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als } from "../audit-droits/_welt.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => q(an
  ? `update public.app_config set value = value || '{"verlauf:lohn_verdeckt":"an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from'`);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
async function zeit(wer, sql) {
  const t = [];
  for (let i = 0; i < 6; i++) {
    const t0 = performance.now();
    await als(db, wer, () => q(sql));
    if (i) t.push(performance.now() - t0);           // le premier tour chauffe
  }
  return median(t);
}
const SEITE = `select count(*) from public.verlauf_seite(null, null, null, null, null, null, 200)`;
const DIREKT = `select count(*) from public.event_log where am > now() - interval '30 days'`;
const messung = {};

describe("431340 · coût sur 176 000 lignes", () => {
  beforeAll(async () => {
    db = await weltAufbauen();
    await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
    for (let m = 0; m < 3; m++) await q(`select public.event_log_partition_anlegen((date_trunc('month', now()) - make_interval(months => $1))::date)`, [m]);
    await q(`insert into public.event_log (am, typ, domaene, aktion, quelle_key, ref_text, tabelle, payload)
      select now() - make_interval(secs => g * 14.7),
             case when g % 16 = 0 then 'lohn.fester_stundensatz_geaendert' when g % 2 = 0 then 'plan.schicht_geaendert' else 'schichten.update' end,
             case when g % 16 = 0 then 'lohn' when g % 2 = 0 then 'plan' end,
             case when g % 16 = 0 then 'fester_stundensatz_geaendert' when g % 2 = 0 then 'schicht_geaendert' end,
             case when g % 2 = 0 then 'verlauf' end,
             case when g % 2 = 0 then 'ma:x' || (g % 40) end,
             case when g % 2 = 1 then 'schichten' end,
             jsonb_build_object('id', 'k' || g, 'details', jsonb_build_object('n', g))
        from generate_series(1, 176000) g`);
    await q(`analyze public.event_log`);
    for (const [phase, an] of [["aus", false], ["an", true]]) {
      await schalter(an);
      await q(`select public.verlauf_lohn_maske_anwenden()`);
      messung[phase] = {
        seite_tl: await zeit("teamleiter", SEITE), seite_gf: await zeit("chefin", SEITE),
        direkt_tl: await zeit("teamleiter", DIREKT), direkt_gf: await zeit("chefin", DIREKT),
      };
    }
    messung.plan = (await als(db, "teamleiter", () => q(`explain (analyze, costs off, timing off, summary off) ${DIREKT}`))).map((r) => r["QUERY PLAN"]).join("\n");
    await schalter(false);
    await q(`select public.verlauf_lohn_maske_anwenden()`);
  }, 900000);

  it("① le droit est lu une fois par requête (InitPlan) ; aucun appel de verlauf_lohn_* par ligne dans le filtre", () => {
    expect(messung.plan).toMatch(/InitPlan/);
    const filtre = messung.plan.split("\n").filter((l) => /Filter:/.test(l)).join("\n");
    expect(filtre).not.toMatch(/verlauf_lohn_(zeile|bedingung|maske_an)\(/);
  });

  it("② verlauf_seite et la lecture directe ne ralentissent pas (médiane AN ≤ 1,5 × AUS, à 10 ms près)", () => {
    for (const k of ["seite_tl", "seite_gf", "direkt_tl", "direkt_gf"]) {
      expect(messung.an[k], `${k} : AUS ${messung.aus[k].toFixed(1)} ms, AN ${messung.an[k].toFixed(1)} ms`).toBeLessThanOrEqual(messung.aus[k] * 1.5 + 10);
    }
  });
});
