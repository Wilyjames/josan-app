// ============================================================
//  N1 (13.12.2026, lot réseau) — LES PLUS LENTES DU BALAYAGE, MÊME SORTIE AVANT/APRÈS (20261213600300).
//  ① zwilling_regler_lesen : l'ancien corps (repris tel quel de 20261213090000, sous un autre nom) et le nouveau
//     rendent EXACTEMENT le même jsonb — catalogue nu, puis avec des niveaux réglés, une Vertretung, des Fristen par
//     profil, des ancres « lohn » — et le nouveau fait le travail au moins 3 fois plus vite ;
//  ② zwilling_autonomie_lesen : même jsonb avec et sans l'index (katalog_id, am) sur 6000 mesures, dont des
//     anciennes (> 28 jours) ; le plan du verlauf passe par l'index ;
//  ③ l'inverse (supabase/rollback) remet l'ancien corps et retire l'index — même sortie, aucune donnée touchée.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsChefin(sql) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const a = performance.now();
    const r = (await q(sql))[0];
    const ms = performance.now() - a;
    await db.exec("commit");
    return { r: r && r.r, ms };
  } catch (e) { await db.exec("rollback"); throw e; }
}
function altKoerper() {
  const src = fs.readFileSync("supabase/migrations/20261213090000_zwilling_regler.sql", "utf8");
  const i = src.indexOf("create or replace function public.zwilling_regler_lesen()");
  const j = src.indexOf("\n$$;", i) + 4;
  return src.slice(i, j).replace("public.zwilling_regler_lesen()", "public.n1_alt_regler_lesen()");
}
async function vergleichen(was) {
  const alt = await alsChefin("select public.n1_alt_regler_lesen()::text r");
  const neu = await alsChefin("select public.zwilling_regler_lesen()::text r");
  expect(neu.r, was).toBe(alt.r);
  return { alt, neu };
}

beforeAll(async () => {
  db = await weltAufbauen({});
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "zwilling:regler_1213": "an", "zwilling:katalog_verteilung_1213": "an" })]);
  await db.exec(altKoerper());
  await q("grant execute on function public.n1_alt_regler_lesen() to authenticated");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("N1 · les plus lentes du balayage : même sortie, moins de travail", () => {
  it("① zwilling_regler_lesen : même jsonb sur 4 états, au moins 3 fois plus vite", async () => {
    const n = Number((await q("select count(*) n from public.zwilling_katalog"))[0].n);
    expect(n).toBeGreaterThan(1000);
    const nackt = await vergleichen("catalogue nu");
    const m = JSON.parse(nackt.neu.r).matrix;
    expect(m.length).toBe(15);
    expect(m.some((x) => x.zeilen > 0 && x.stufen)).toBe(true);
    // des niveaux réglés, une Vertretung, des Fristen par profil
    const ids = (await q("select id, art from public.zwilling_katalog order by id limit 40")).map((x) => x.id);
    for (const [i, id] of ids.entries()) await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, $2) on conflict (katalog_id) do update set stufe = excluded.stufe", [id, 1 + (i % 4)]);
    await q("insert into public.zwilling_vertretung (profil, vertretung) values ('lohn', 'verwaltung') on conflict do nothing");
    await q(`insert into public.zwilling_frist (art, element, portee, portee_ref, wert, einheit, herkunft, aktiv)
             values ('relance', 'test_a', 'profil', 'qm', 3, 'werktage', 'leitung', true), ('relance', 'test_b', 'profil', 'qm', 5, 'tage', 'leitung', true),
                    ('relance', 'test_c', 'profil', 'lohn', 2, 'werktage', 'leitung', false) on conflict do nothing`);
    await vergleichen("niveaux, Vertretung, Fristen");
    // des ancres « lohn » (grenze 2) et une ligne passée à un profil vide
    const frei = (await q("select k.id from public.zwilling_katalog k where not exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id) order by k.id desc limit 3")).map((x) => x.id);
    for (const [i, id] of frei.entries()) await q("insert into public.zwilling_anker (art, element, katalog_id) values ('regel', $1, $2) on conflict (art, element) do update set katalog_id = excluded.katalog_id",
      [["lohn_ist_abweichung", "monat_nicht_abschliessbar", "abwesenheit_offen"][i], id]);
    await q("update public.zwilling_katalog set profile = '{}' where id = $1", [frei[0]]);
    const voll = await vergleichen("ancres et profil vide");
    // temps : la moyenne de 3 lectures
    let alt = 0, neu = 0;
    for (let i = 0; i < 3; i++) {
      alt += (await alsChefin("select public.n1_alt_regler_lesen()::text r")).ms;
      neu += (await alsChefin("select public.zwilling_regler_lesen()::text r")).ms;
    }
    expect(neu * 3, `alt ${(alt / 3).toFixed(0)} ms · neu ${(neu / 3).toFixed(0)} ms`).toBeLessThan(alt);
    expect(voll.neu.r.length).toBeGreaterThan(100);
  });

  it("② zwilling_autonomie_lesen : même jsonb avec et sans l'index, le verlauf passe par l'index", async () => {
    await q(`insert into public.zwilling_autonomie_messung (katalog_id, ergebnis, am)
             select k.id, (array['ausgefuehrt', 'ausgefuehrt', 'korrigiert', 'fehler'])[1 + (g % 4)], now() - make_interval(days => (g % 40))
               from (select id, row_number() over (order by id) r from public.zwilling_katalog) k
               join generate_series(1, 60) g on k.r <= 100`);
    expect(Number((await q("select count(*) n from public.zwilling_autonomie_messung"))[0].n)).toBe(6000);
    const mit = await alsChefin("select public.zwilling_autonomie_lesen()::text r");
    await q("analyze public.zwilling_autonomie_messung");
    const plan = (await q("explain select count(*) from public.zwilling_autonomie_messung where katalog_id = 'abcdef0123' and am >= now() - interval '28 days'")).map((x) => x["QUERY PLAN"]).join("\n");
    expect(plan).toMatch(/zwilling_autonomie_messung_katalog_am_idx/);
    await db.exec("begin");
    await db.exec("drop index public.zwilling_autonomie_messung_katalog_am_idx");
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const a = performance.now();
    const ohne = (await q("select public.zwilling_autonomie_lesen()::text r"))[0].r;
    const ohneMs = performance.now() - a;
    await db.exec("rollback");
    expect(mit.r, `mit Index ${mit.ms.toFixed(0)} ms · ohne ${ohneMs.toFixed(0)} ms`).toBe(ohne);
    const z = JSON.parse(mit.r).zeilen;
    expect(z.some((x) => x.verlauf && x.verlauf.ausgefuehrt > 0)).toBe(true);
  });

  it("③ l'inverse : l'ancien corps, l'index retiré, même sortie, aucune donnée touchée", async () => {
    const vorher = await alsChefin("select public.zwilling_regler_lesen()::text r");
    const zahl = async () => (await q("select (select count(*) from public.zwilling_autonomie_messung) + (select count(*) from public.zwilling_katalog) n"))[0].n;
    const n0 = await zahl();
    await db.exec("begin");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261213600300_n1_zwilling_lesen_schneller_inverse.sql", "utf8")));
    const idx = (await q("select to_regclass('public.zwilling_autonomie_messung_katalog_am_idx') is null r"))[0].r;
    const koerper = (await q("select prosrc from pg_proc where proname = 'zwilling_regler_lesen'"))[0].prosrc;
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const nach = (await q("select public.zwilling_regler_lesen()::text r"))[0].r;
    await db.exec("rollback");
    expect(idx).toBe(true);
    expect(koerper).toMatch(/where b = any \(public\.zwilling_zeile_profile\(k\.profile\)\) group by 1/);
    expect(nach).toBe(vorher.r);
    expect(await zahl()).toBe(n0);
  });
});
