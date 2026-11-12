// ============================================================
//  M2.s-chantier (11.11.2026) — domaine « ln » : policies et lectures en volume
//  (20 000 Leistungsnachweise inventés, 300 Mitarbeiter).
//   · ln_schichten_select / ln_baustellen_select : la forme de la policy fait
//     relire leistungsnachweise même au porteur de ln.select ;
//   · la liste de l'app (repository.js listeAusTabellen) : toute la table ;
//   · index des filtres réellement envoyés (source_key, schicht_id) et des RPC.
//  Banc de perf (joué en série) : AUCUNE borne en ms — on vérifie le PLAN et on
//  imprime les ms (avant/après). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

let db;
const N = 20000;
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];
const plan = async (sql, p) => (await q("explain " + sql, p)).map((r) => r["QUERY PLAN"]).join("\n");
/** Médiane de 5 exécutions, en ms. */
async function med(fn) {
  const a = [];
  for (let i = 0; i < 5; i++) { const t = performance.now(); await fn(); a.push(performance.now() - t); }
  a.sort((x, y) => x - y);
  return Math.round(a[2] * 10) / 10;
}
const NEU = (t) => `
  drop policy ${t}_select on public.${t};
  create policy ${t}_select on public.${t} for select to authenticated using (
    (select public.authorize('ln.select'))
    or exists (select 1 from public.leistungsnachweise l
                where l.id = ${t}.ln_id
                  and l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())));`;

const MIG = "20261112418570_itfails_c2_ln_policies_vorab.sql";   // ln-13 (M1.ba-04) : ce banc garde le monde d'AVANT, le vert d'après est au bloc ln-13
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  const B1 = await w("insert into public.baustellen (name) values ('BS A') returning id");
  await db.exec("set session_replication_role = replica");   // semis en masse : sans déclencheurs
  await q("insert into public.mitarbeiter (source_key, name) select 'm'||g, 'M '||g from generate_series(1,300) g");
  await q("update public.profiles set mitarbeiter_uuid = (select id from public.mitarbeiter where source_key = 'm1') where id = $1", [KONTEN.ma.sub]);
  await q(`insert into public.schichten (baustelle_id, datum, source_key)
           select $1, date '2025-01-01' + (g % 700), 'plan:KW'||(g/50)||':b'||g||':t'||(g%7) from generate_series(1,$2) g`, [B1, N]);
  await q(`insert into public.leistungsnachweise (schicht_id, baustelle_id, sakra_mitarbeiter_id, status, source_key)
           select x.id, x.baustelle_id, m.id, 'eingereicht', 'kv:'||x.source_key
             from (select s.*, row_number() over () rn from public.schichten s) x
             join public.mitarbeiter m on m.source_key = 'm'||(1 + x.rn % 300)`);
  await q("insert into public.ln_schichten (ln_id, schicht_id) select id, schicht_id from public.leistungsnachweise");
  await q("insert into public.ln_baustellen (ln_id, baustelle_id, typ) select id, baustelle_id, 'manuell' from public.leistungsnachweise");
  await db.exec("set session_replication_role = origin; analyze");
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("ln-13 · ln_schichten_select / ln_baustellen_select : le porteur de ln.select paie quand même la sous-requête", () => {
  it("CONSTAT : pour le LN-Manager, `select count(*) from ln_schichten` passe par un SubPlan qui relit leistungsnachweise (20 000 lignes) ; la policy sœur ln_dateien_select, elle, sort par authorize d'abord", async () => {
    const p = await als(db, "lnb", () => plan("select count(*) from public.ln_schichten"));
    expect(p).toMatch(/SubPlan/);
    expect(p).toMatch(/Seq Scan on leistungsnachweise/);
    const quals = await q("select tablename, qual from pg_policies where schemaname = 'public' and policyname in ('ln_schichten_select','ln_baustellen_select','ln_dateien_select') order by 1");
    expect(quals.find((r) => r.tablename === "ln_dateien").qual).toMatch(/^\(\( SELECT authorize\('ln\.select'/);
    expect(quals.find((r) => r.tablename === "ln_schichten").qual).toMatch(/^\(EXISTS/);
    expect(quals.find((r) => r.tablename === "ln_baustellen").qual).toMatch(/^\(EXISTS/);
  });
  it("S-CHANTIER ln-13 (corrigé : 20261112418570) : ln_schichten_select et ln_baustellen_select sortent par authorize('ln.select') AVANT la sous-requête, comme ln_dateien_select — monde complet, mêmes lignes vues", async () => {
    const avec = await basisAufbauen();   // toutes les migrations ; ce fichier garde sinon le monde SANS 418570 (constat, preuve)
    try {
      const qa = async (s2, p) => (await avec.query(s2, p)).rows;
      const quals = await qa("select tablename, qual from pg_policies where schemaname = 'public' and policyname in ('ln_schichten_select','ln_baustellen_select') order by 1");
      expect(quals.length).toBe(2);
      for (const r of quals) expect(r.qual, r.tablename).toMatch(/^\(\( SELECT authorize\('ln\.select'/);
      const B = (await qa("insert into public.baustellen (name) values ('BS V') returning id"))[0].id;
      await qa("insert into public.mitarbeiter (source_key, name) values ('v1', 'V 1'), ('v2', 'V 2')");
      await qa("update public.profiles set mitarbeiter_uuid = (select id from public.mitarbeiter where source_key = 'v1') where id = $1", [KONTEN.ma.sub]);
      await qa(`insert into public.schichten (baustelle_id, datum, source_key) select $1, date '2026-01-01' + g, 'plan:V:'||g from generate_series(1,4) g`, [B]);
      await qa(`insert into public.leistungsnachweise (schicht_id, baustelle_id, sakra_mitarbeiter_id, status, source_key)
                select s.id, s.baustelle_id, m.id, 'eingereicht', 'kv:'||s.source_key from public.schichten s
                  join public.mitarbeiter m on m.source_key = case when s.source_key like '%:1' then 'v1' else 'v2' end where s.source_key like 'plan:V:%'`);
      await qa("insert into public.ln_schichten (ln_id, schicht_id) select id, schicht_id from public.leistungsnachweise");
      await qa("insert into public.ln_baustellen (ln_id, baustelle_id, typ) select id, baustelle_id, 'manuell' from public.leistungsnachweise");
      for (const t of ["ln_schichten", "ln_baustellen"]) {
        expect(await als(avec, "lnb", async () => (await qa(`select count(*)::int c from public.${t}`))[0].c), t + " lnb").toBe(4);
        expect(await als(avec, "ma", async () => (await qa(`select count(*)::int c from public.${t}`))[0].c), t + " ma").toBe(1);
      }
    } finally { await avec.close(); }
  }, 180000);
  it("PREUVE DU CORRECTIF (transaction annulée) : mêmes lignes vues (lnb 20 000, ma les siennes), le plan du porteur de ln.select ne relit plus leistungsnachweise en entier", async () => {
    const sql = (t) => `select count(*)::int c from public.${t}`;
    const vor = {}, nach = {};
    for (const t of ["ln_schichten", "ln_baustellen"]) {
      vor[t] = { lnb: await als(db, "lnb", async () => [await med(() => q(sql(t))), (await q(sql(t)))[0].c]),
        ma: await als(db, "ma", async () => [await med(() => q(sql(t))), (await q(sql(t)))[0].c]) };
    }
    await db.exec("begin");
    let planNach;
    try {
      await db.exec(NEU("ln_schichten") + NEU("ln_baustellen"));
      for (const t of ["ln_schichten", "ln_baustellen"]) {
        nach[t] = { lnb: await als(db, "lnb", async () => [await med(() => q(sql(t))), (await q(sql(t)))[0].c]),
          ma: await als(db, "ma", async () => [await med(() => q(sql(t))), (await q(sql(t)))[0].c]) };
      }
      planNach = await als(db, "lnb", () => plan("select count(*) from public.ln_schichten"));
    } finally { await db.exec("rollback"); }
    console.log("[ln-policies-perf] [ms médiane, lignes] avant :", JSON.stringify(vor), "après :", JSON.stringify(nach));
    for (const t of ["ln_schichten", "ln_baustellen"]) {
      expect(nach[t].lnb[1]).toBe(N);
      expect(vor[t].lnb[1]).toBe(N);
      expect(nach[t].ma[1]).toBe(vor[t].ma[1]);
      expect(vor[t].ma[1]).toBeGreaterThan(0);
      expect(vor[t].ma[1]).toBeLessThan(N / 100);
    }
    expect(planNach).not.toMatch(/Seq Scan on leistungsnachweise/);
    expect(planNach).toMatch(/Filter: \(\(InitPlan 1\)\.col1 OR/);
  }, 120000);
});

describe("lectures réellement envoyées par l'app (src/modules/ln/repository.js)", () => {
  it("JUSTE : lnIdFinden — leistungsnachweise par source_key et par schicht_id, schichten par source_key : trois Index Scan", async () => {
    const [a, b, c] = await als(db, "lnb", async () => [
      await plan("select id from public.leistungsnachweise where source_key = 'kv:plan:KW1:b77:t0'"),
      await plan("select id from public.schichten where source_key = 'plan:KW1:b77:t0'"),
      await plan("select id from public.leistungsnachweise where schicht_id = (select id from public.schichten limit 1)"),
    ]);
    expect(a).toMatch(/Index Scan using leistungsnachweise_source_key_key/);
    expect(b).toMatch(/Index.*Scan using schichten_source_key/);
    expect(c).toMatch(/Index Scan using leistungsnachweise_schicht_id_key/);
  });
  it("JUSTE : les filtres des RPC — ln_zeitraum_vorschlag (baustelle_id, schicht_id is null), ln_schichten_neu_berechnen (schichten par baustelle/datum), erinnerungen par (ref_tabelle, ref_id) — passent par un index", async () => {
    const B1 = await w("select id from public.baustellen limit 1");
    const p1 = await plan("select id from public.leistungsnachweise where baustelle_id = $1 and schicht_id is null and zuordnung_bestaetigt_am is null order by created_at limit 1", [B1]);
    const p2 = await plan("select s.id from public.schichten s where s.datum between '2026-01-05' and '2026-01-06' and s.status is distinct from 'storniert'");
    // erinnerungen est vide ici : on vérifie que l'index du filtre existe
    const p3 = await w("select count(*)::int from pg_indexes where schemaname = 'public' and tablename = 'erinnerungen' and indexdef like '%(ref_tabelle, ref_id)%'");
    expect(p1).toMatch(/leistungsnachweise_zeitraum_idx/);
    expect(p2).toMatch(/schichten_datum/);
    expect(p3).toBe(1);
  });
  it("CONSTAT ln-12 : listeAusTabellen (backend « tables ») rend TOUTE la table au LN-Manager — 20 000 lignes sur 20 000, v2kv compris, sans borne", async () => {
    const liste = "select l.status, l.eingereicht_am, l.v2kv, l.source_key, s.source_key as sk from public.leistungsnachweise l join public.schichten s on s.id = l.schicht_id";
    const [ms, n] = await als(db, "lnb", async () => [await med(() => q(liste)), (await q(liste)).length]);
    console.log("[ln-policies-perf] listeAusTabellen lnb : ms médiane", ms, "lignes", n);
    expect(n).toBe(N);
  });
  it("CONSTAT (faible) : le Mitarbeiter lit SES LN par un Seq Scan — la policy « authorize OR sakra_mitarbeiter_id = … » n'emploie pas leistungsnachweise_sakra_idx", async () => {
    const p = await als(db, "ma", () => plan("select id from public.leistungsnachweise"));
    expect(p).toMatch(/Seq Scan on leistungsnachweise/);
    expect(p).not.toMatch(/leistungsnachweise_sakra_idx/);
  });
});
