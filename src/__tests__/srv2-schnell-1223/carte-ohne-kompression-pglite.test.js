// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223620000_carte_ohne_kompression_1223 (PGlite, arbre entier, monde de banc).
//   ① les mêmes réponses, à l'octet : 9 lectures × 4 comptes, carte comprimée puis non comprimée ;
//   ② rien d'autre ne bouge : valeur, geaendert_am, geaendert_von, journal, état de chaque déclencheur (un déclencheur coupé le reste) ;
//   ③ la carte n'est plus comprimée, une écriture normale la garde ainsi, 2 000 lectures d'une clé au moins 2 fois plus rapides ;
//   ④ rejouable ; l'inverse la comprime de nouveau, même valeur.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223620000_carte_ohne_kompression_1223.sql");
const INV = lies("supabase/rollback/20261223620000_carte_ohne_kompression_1223_inverse.sql");
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (drole, f) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === drole).id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await f(); } finally { await db.exec("reset role"); }
};
const LESEN = [
  "select public.plan_wochen_lesen((select array_agg(tag) from public.plan_wochen))::text v",
  "select string_agg(t::text, '|') v from public.kv_zeilen_lesen(array['state:dokumente','state:msgs','app:stammdaten','state:wa']) t",
  "select string_agg(t::text, '|') v from public.kv_tabellen_lesen(array['state:msgs','state:antraege','state:wa','geo:perf-1']) t",
  "select public.zwilling_fakten_lesen()::text v", "select public.zwilling_regler_lesen()::text v", "select public.zwilling_autonomie_lesen()::text v",
  "select public.netz_eskalation_lesen()::text v", "select public.app_state_lesbar('state:lohnsaetze')::text v", "select count(*)::text v from public.app_state",
];
const alles = async () => {
  const out = {};
  for (const k of ["chefin", "einsatzleiter", "unterkunft", "mitarbeiter"]) for (const [i, s] of LESEN.entries()) {
    try { out[`${k}/${i}`] = ((await als(k, () => q(s)))[0].v || "").replace(/\d{4}-\d{2}-\d{2}T[\d:.]+(\+|Z)[\d:]*/g, "…"); } catch (e) { out[`${k}/${i}`] = `fehler ${e.code} ${e.message}`; }
  }
  return out;
};
const zeile = async () => (await q("select value::text v, geaendert_am::text am, geaendert_von::text von from public.app_config where key = 'read_from'"))[0];
const rest = async () => ({
  trg: await q("select tgname, tgenabled from pg_trigger where tgrelid = 'public.app_config'::regclass and not tgisinternal order by 1"),
  audit: (await q("select count(*)::int n from public.event_log"))[0].n,
  andere: await q("select key, md5(value::text) m from public.app_config where key <> 'read_from' order by 1"),
});
const groesse = async () => (await q("select pg_column_size(value) auf_platte, pg_column_size(value::text::jsonb) voll from public.app_config where key = 'read_from'"))[0];
const zeit = async () => { const t = []; for (let i = 0; i < 5; i++) { const a = performance.now(); await q("select count(public.zwilling_echo_still_an()) from generate_series(1, 2000) g where g > 0"); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[2]; };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(INV);
  // la carte à la taille de la production : ses clés, complétées par des clés inventées
  const karte = { ...PROD, ...Object.fromEntries(Array.from({ length: 1200 }, (_, i) => [`bank:erfundener_schluessel_nr_${i}_1223`, "an"])) };
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223620000 : la carte des clés sans compression", () => {
  it("① mêmes réponses, ② rien d'autre ne bouge, ③ non comprimée et plus rapide", async () => {
    await db.exec("alter table public.app_config disable trigger trg_95_geld_sicht_abgleich");
    const vor = { z: await zeile(), r: await rest(), a: await alles(), g: await groesse(), t: await zeit() };
    expect(vor.g.auf_platte).toBeLessThan(vor.g.voll / 2);
    await db.exec(MIG);
    const g = await groesse(); const t = await zeit();
    expect(await zeile()).toEqual(vor.z);
    expect(await rest()).toEqual(vor.r);
    expect(await alles()).toEqual(vor.a);
    expect(Object.values(vor.a).filter((x) => !x.startsWith("fehler")).length).toBeGreaterThan(20);
    expect(g.auf_platte).toBeGreaterThan(g.voll - 16);
    expect(t, `${t.toFixed(0)} ms contre ${vor.t.toFixed(0)} ms`).toBeLessThan(vor.t / 2);
    await q("update public.app_config set value = value || '{\"bank:neu\": \"an\"}'::jsonb where key = 'read_from'");
    const n = await groesse(); expect(n.auf_platte).toBeGreaterThan(n.voll - 16);
    expect((await rest()).audit).toBeGreaterThan(vor.r.audit);   // le journal écrit de nouveau
    await db.exec("alter table public.app_config enable trigger trg_95_geld_sicht_abgleich");
  }, 300000);
  it("④ rejouable ; l'inverse comprime de nouveau, même valeur", async () => {
    const z = await zeile(); const r = await rest();
    await db.exec(MIG); await db.exec(MIG);
    expect([await zeile(), await rest()]).toEqual([z, r]);
    await db.exec(INV);
    const g = await groesse(); expect(g.auf_platte).toBeLessThan(g.voll / 2);
    expect([await zeile(), await rest()]).toEqual([z, r]);
    await db.exec(MIG);
    const h = await groesse(); expect(h.auf_platte).toBeGreaterThan(h.voll - 16);
  }, 120000);
});
