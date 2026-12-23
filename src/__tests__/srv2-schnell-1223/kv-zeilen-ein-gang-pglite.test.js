// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223622000_kv_zeilen_lesen_ein_gang_1223 (PGlite, arbre entier, monde de banc).
//   ① réponse de kv_zeilen_lesen identique, au caractère (toutes les colonnes), pour CHAQUE domaine déclaré (une clé inventée par domaine,
//      selon sa spec) et chaque clé du monde, 4 comptes ;
//   ② cas tordus, sur une liste, un objet, une clé à parties et une clé mixte : ordre inversé, partiel, vide, avec id en double, null ou
//      nombre ; entrée JSON null ; ligne supprimée ; ligne changée (« abweichung ») ; reste « r » qui recouvre une partie ; empreinte d'avant
//      (md5) ; partie « wert » à deux lignes ; ids avec guillemets, accents, emoji ; clé vidée ;
//   ③ stammdaten et une grande liste plus rapides ; ④ pose : garde, rejeu, droits, inverse au caractère.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223622000_kv_zeilen_lesen_ein_gang_1223.sql");
const INV = lies("supabase/rollback/20261223622000_kv_zeilen_lesen_ein_gang_1223_inverse.sql");
let db; let KEYS; let EIGEN;
const q = async (s, p) => (await db.query(s, p)).rows;
const lesen = async (drole, keys) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === drole).id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { const out = []; for (let i = 0; i < keys.length; i += 50) out.push(...(await q("select key, value, version, am::text, da, quelle, grund from public.kv_zeilen_lesen($1::text[])", [keys.slice(i, i + 50)]))); return out; }
  finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
};
const IDS = ["b", "a", "ä-1", "z\"q", "10", "9", "Emoji 🙂", "a\\b", "langer schlüssel mit leerzeichen", "A"];
const eintrag = (i) => ({ id: IDS[i], name: `Erfunden ${i}`, n: i * 1.50, leer: null, tief: { x: [1, "zwei", { drei: null }], "ß": "\u00e9\n\t" }, text: "x".repeat(i * 40) });
const wertFuer = (spec) => {
  const teil = (s) => (s.form === "liste" ? IDS.map((_, i) => ({ ...eintrag(i), ...(s.schluessel ? { [s.schluessel]: IDS[i] } : {}) })) : s.form === "wert" ? { w: 1, liste: [1, 2] } : Object.fromEntries(IDS.map((id, i) => [id, eintrag(i)])));
  const wurzel = spec.length === 1 && !(spec[0].pfad || []).length;
  return wurzel ? teil(spec[0]) : { ...Object.fromEntries(spec.filter((s) => (s.pfad || []).length).map((s) => [s.pfad[0], teil(s)])), rest_ohne_teil: { a: 1 }, z: "Rest" };
};
const LISTE = "state:dokumente", TEILE = "app:stammdaten", OBJEKT = "state:durchfuehrung";
const FAELLE = {
  ordnung_um: [LISTE, "update public.kv_zeilen_form set form = jsonb_set(form, '{o,\"\"}', (select jsonb_agg(x order by n desc) from jsonb_array_elements(form -> 'o' -> '') with ordinality t(x, n))) where schluessel = $1"],
  ordnung_teil: [LISTE, "update public.kv_zeilen_form set form = jsonb_set(form, '{o,\"\"}', (select coalesce(jsonb_agg(x order by n), '[]') from jsonb_array_elements(form -> 'o' -> '') with ordinality t(x, n) where n % 3 = 0)) where schluessel = $1"],
  ordnung_leer: [LISTE, "update public.kv_zeilen_form set form = jsonb_set(form, '{o}', '{}') where schluessel = $1"],
  ordnung_doppelt: [LISTE, "update public.kv_zeilen_form set form = jsonb_set(form, '{o,\"\"}', (form -> 'o' -> '') || jsonb_build_array((form -> 'o' -> '') -> 3, null, 17)) where schluessel = $1"],
  teile_doppelt: [TEILE, "update public.kv_zeilen_form set form = jsonb_set(form, '{o,mitarbeiter}', (form -> 'o' -> 'mitarbeiter') || jsonb_build_array((form -> 'o' -> 'mitarbeiter') -> 1, null, 5)) where schluessel = $1"],
  teile_reihe: [TEILE, "update public.kv_zeilen_form set form = jsonb_set(form, '{o,mitarbeiter}', '[]') where schluessel = $1"],
  rest_deckt_teil: [TEILE, "update public.kv_zeilen_form set form = form || '{\"r\": {\"rollen\": {\"aus\": \"rest\"}, \"neu\": [1, 2]}}' where schluessel = $1"],
  rest_an_objekt: [OBJEKT, "update public.kv_zeilen_form set form = form || '{\"r\": {\"a\": \"aus dem Rest\", \"q\": 1}}' where schluessel = $1"],
  rest_an_liste: [LISTE, "update public.kv_zeilen_form set form = form || '{\"r\": {\"a\": 1}}' where schluessel = $1"],
  rest_kein_objekt: [TEILE, "update public.kv_zeilen_form set form = form || '{\"r\": [1]}' where schluessel = $1"],
  ganz_als_w: [OBJEKT, "update public.kv_zeilen_form set form = form || '{\"w\": {\"ganz\": 1}}' where schluessel = $1"],
};
for (const [n, k] of [["liste", LISTE], ["teile", TEILE], ["objekt", OBJEKT]]) {
  const eine = "ctid = (select ctid from public.kv_zeilen where schluessel = $1 and daten is not null order by teil, eintrag_id limit 1)";
  FAELLE[`${n}_json_null`] = [k, `update public.kv_zeilen set daten = 'null'::jsonb where ${eine}`];
  FAELLE[`${n}_json_null_gueltig`] = [k, `insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) select $1, teil, 'neu-null', domaene, 'null'::jsonb from public.kv_zeilen where schluessel = $1 order by teil limit 1`];
  FAELLE[`${n}_geloescht`] = [k, `update public.kv_zeilen set daten = null where ${eine}`];
  FAELLE[`${n}_geaendert`] = [k, `update public.kv_zeilen set daten = '{"id": "fremd"}'::jsonb where ${eine}`];
  FAELLE[`${n}_ohne_zeilen`] = [k, "delete from public.kv_zeilen where schluessel = $1"];
  FAELLE[`${n}_leer_gueltig`] = [k, "with d as (delete from public.kv_zeilen where schluessel = $1) update public.kv_zeilen_form set form = jsonb_set(form, '{h}', to_jsonb(public.kv_zeilen_abdruck2('[]'::jsonb))) where schluessel = $1"];
  FAELLE[`${n}_abdruck_md5`] = [k, "update public.kv_zeilen_form set form = jsonb_set(form, '{h}', (select to_jsonb(public.kv_zeilen_abdruck(jsonb_agg(jsonb_build_object('t', teil, 'i', eintrag_id, 'd', daten)))) from public.kv_zeilen where schluessel = $1 and daten is not null)) where schluessel = $1"];
  FAELLE[`${n}_fremder_teil`] = [k, "insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) select $1, 'kein_teil_der_spec', 'x', domaene, '{\"y\": 1}' from public.kv_zeilen where schluessel = $1 limit 1"];
}
// l'empreinte refaite après la modification : la ligne changée devient valable et la recomposition se juge vraiment
const NEUER_ABDRUCK = "update public.kv_zeilen_form set form = jsonb_set(form, '{h}', (select to_jsonb(public.kv_zeilen_abdruck2(coalesce(jsonb_agg(jsonb_build_object('t', teil, 'i', eintrag_id, 'd', daten)), '[]'))) from public.kv_zeilen where schluessel = $1 and daten is not null)) where schluessel = $1";
const faelle = async () => {
  const out = {};
  for (const [name, [key, sql]] of Object.entries(FAELLE)) for (const nach of [false, true]) {
    await db.exec("begin");
    try { await q(sql, [key]); if (nach) await q(NEUER_ABDRUCK, [key]); out[name + (nach ? "+h" : "")] = (await lesen("master", [key]))[0]; } finally { await db.exec("rollback"); }
  }
  return out;
};
const alles = async () => ({ chefin: await lesen("chefin", KEYS), master: await lesen("master", KEYS), einsatzleiter: await lesen("einsatzleiter", KEYS), mitarbeiter: await lesen("mitarbeiter", KEYS) });
const zeit = async (keys) => { const t = []; for (let i = 0; i < 5; i++) { const a = performance.now(); await lesen("master", keys); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[2]; };
const defs = async () => (await q("select proname, md5(pg_get_functiondef(oid)) m, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and proname in ('kv_zeilen_lesen', 'kvl_zusammensetzen', 'kv_zeilen_domaene', 'kv_zeilen_wert_1223') order by 1"));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {}, ma: 120 })).db;
  await db.exec(INV);
  const dom = (await q("select d.domaene, d.spec, (select min(i.schluessel) from public.kv_zeilen_domaene_index i where i.domaene = d.domaene and i.art = 'exakt') k from public.kv_zeilen_domaenen d order by 1"));
  const karte = {}; for (const d of dom) { karte["schreib_zeile." + d.domaene] = "ein"; karte["lies_zeile." + d.domaene] = "ein"; }
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
  const da = new Set((await q("select key from public.app_state")).map((r) => r.key));
  EIGEN = [];
  await db.exec("set session_replication_role = replica");   // seulement pour poser les clés inventées sans les miroirs
  for (const d of dom) if (d.k && !da.has(d.k)) { await q("insert into public.app_state (key, value, version) values ($1, $2, 7)", [d.k, JSON.stringify(wertFuer(d.spec))]); EIGEN.push(d.k); }
  for (const i of [1, 2]) { await q("insert into public.app_state (key, value, version) values ($1, $2, 3)", [`chat:konv:srv2-${i}`, JSON.stringify({ id: `srv2-${i}`, titel: "Probe", messages: IDS.map((id, n) => ({ id, text: `Hallo ${n}` })) })]); EIGEN.push(`chat:konv:srv2-${i}`); }
  await db.exec("set session_replication_role = origin");
  for (const d of dom) { await q("select public.kv_zeilen_rueckfuellen($1, true)", [d.domaene]); await q("select public.kv_zeilen_form_rueckfuellen($1)", [d.domaene]); }
  KEYS = [...(await q("select key from public.app_state where key not like 'geo:%' order by key")).map((r) => r.key), "demo:state:msgs", "state:gibt_es_nicht", "geo:perf-1", null];
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223622000 : kv_zeilen_lesen lit chaque ligne une fois", () => {
  it("① ② ③ ④", async () => {
    const vorDefs = await defs();
    const vor = await alles(); const vorF = await faelle(); const vt = [await zeit([TEILE]), await zeit([LISTE])];
    await db.exec(MIG);
    const nach = await alles(); const nachF = await faelle(); const nt = [await zeit([TEILE]), await zeit([LISTE])];
    expect(nach).toEqual(vor);
    expect(nachF).toEqual(vorF);
    // le banc couvre bien : presque tous les domaines lus par les lignes, et chaque issue vue
    const ja = vor.master.filter((r) => r.da && r.quelle === "zeilen").map((r) => r.key);
    expect(EIGEN.filter((k) => ja.includes(k)).length).toBeGreaterThan(EIGEN.length * 0.9);
    expect(EIGEN.length).toBeGreaterThan(60);
    expect(Object.values(vorF).filter((r) => r.da).length).toBeGreaterThan(30);
    expect(Object.values(vorF).filter((r) => r.grund === "abweichung").length).toBeGreaterThan(5);
    expect(vor.mitarbeiter.some((r) => r.grund === "verweigert")).toBe(true);
    if (process.env.SRV2_MESSUNG) fs.appendFileSync(process.env.SRV2_MESSUNG, `stammdaten ${vt[0].toFixed(1)} → ${nt[0].toFixed(1)} ms ; liste ${vt[1].toFixed(1)} → ${nt[1].toFixed(1)} ms\n`);
    expect(nt[0], `stammdaten ${vt[0]} → ${nt[0]}`).toBeLessThan(vt[0] * 0.8);
    const einmal = await defs();
    expect(einmal.find((x) => x.proname === "kv_zeilen_wert_1223").a).not.toMatch(/authenticated|anon|(^|[{,])=X/);
    for (const n of ["kv_zeilen_lesen", "kvl_zusammensetzen", "kv_zeilen_domaene"]) expect(einmal.find((x) => x.proname === n).a).toBe(vorDefs.find((x) => x.proname === n).a);
    await db.exec(MIG); expect(await defs()).toEqual(einmal);
    await db.exec(INV); expect(await defs()).toEqual(vorDefs);
    await db.exec(INV); expect(await defs()).toEqual(vorDefs);
    await db.exec("create or replace function public.kv_zeilen_domaene(p_key text) returns public.kv_zeilen_domaenen language sql stable security definer set search_path = public, pg_temp as $$ select d.* from public.kv_zeilen_domaenen d limit 0 $$");
    const fremd = (await q("select prosrc from pg_proc where proname = 'kv_zeilen_domaene'"))[0].prosrc;
    await db.exec(MIG); expect((await q("select prosrc from pg_proc where proname = 'kv_zeilen_domaene'"))[0].prosrc).toBe(fremd);   // un corps inattendu est laissé tel quel
  }, 300000);
});
