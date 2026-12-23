// ============================================================
//  SRV2-SCHNELL (23.12.2026) — 20261223633000 : verlauf_gezielt en une lecture.
//  Monde de toutes les migrations, droits de PRODUCTION, tous les comptes (inventés), un journal inventé.
//   ① réponse = celle d'avant, au caractère près : actions, ids, période, limite atteinte ou non, lignes à la même heure ;
//   ② la copie est fermée ; mêmes droits qu'avant sur verlauf_gezielt ; un refus reste le même refus ;
//   ③ si verlauf_seite change, l'ancien chemin reprend (jamais une vieille règle) ; rejouable ; inverse à l'octet.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const NAME = "20261223633000_verlauf_gezielt_ein_gang_1223";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const MIG = lies("migrations", NAME + ".sql"), INV = lies("rollback", NAME + "_inverse.sql");
const ALLE = [...DROLES, "ma", "inaktiv", "ohne", "anon"];
const FAELLE = [
  [["lohnsatz_geaendert", "probe_3"], [], 30, null, 5000], [["probe_1", "probe_2"], ["e-10", "e-901"], 60, 3, 700], [[], ["e-5", "ev-7"], null, null, 5000],
  [["probe_4"], [], null, null, 1], [["probe_4"], [], null, null, 40], [["gibtsnicht"], [], 5, null, 5000], [[], [], null, null, 5000], [null, null, null, null, null], [["probe_5"], [], 2, null, 0],
];
let db; let vorher; let antworten;
const q = async (s, p) => (await db.query(s, p)).rows;
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
async function frage(k, f) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    try { return (await q("select public.verlauf_gezielt($1::text[], $2::text[], date_trunc('day', now()) - make_interval(days => $3::int), date_trunc('day', now()) - make_interval(days => $4::int), $5::int)::text r", f))[0].r; }
    catch (e) { return `${e.code} ${e.message}`; }
  } finally { await db.exec("rollback"); }
}
const alle = async () => { const o = {}; for (const k of ALLE) for (const [i, f] of FAELLE.entries()) o[`${k} ${i}`] = await frage(k, f); return o; };

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [NAME + ".sql"] });
  await db.exec("set session_replication_role = replica");
  // trois lignes à la même heure : l'ordre dépend aussi du numéro
  await q(`insert into public.event_log (am, typ, rolle, domaene, aktion, akteur_name, vorher, nachher, ref_text, quelle_key, idempotenz_key, payload)
    select date_trunc('minute', now()) - (n / 3) * interval '35 minutes', 'verlauf.eintrag', 'chefin', d, a, 'Erfunden ' || n % 4, 'alt ' || n || ' €', 'neu ' || n || ' €', 'r-' || n % 13, 'verlauf', 'probe-' || n,
           jsonb_build_object('domaene', d, 'aktion', a, 'details', jsonb_build_object('betrag', n, 'text', 'erfunden „ä“ ' || n), 'dateien', jsonb_build_array('d' || n)) || case when n % 5 = 0 then jsonb_build_object('id', 'e-' || n) else '{}'::jsonb end
      from (select n, (array['ln','plan','lohn','kraftstoff','antraege'])[1 + n % 5] d, case when n % 11 = 0 then 'lohnsatz_geaendert' else 'probe_' || n % 9 end a from generate_series(1, 1400) n) x`);
  await db.exec("set session_replication_role = origin");
  vorher = await stand();
  antworten = await alle();
  await db.exec(MIG);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261223633000 · verlauf_gezielt en une lecture", () => {
  it("① ② même réponse et même refus pour chaque compte", async () => {
    expect(await alle()).toEqual(antworten);
    const voll = Object.values(antworten).filter((v) => v?.startsWith("{") && JSON.parse(v).zeilen.length);
    expect(voll.length).toBeGreaterThan(30);
    expect(voll.some((v) => JSON.parse(v).abgeschnitten)).toBe(true);
    expect(voll.some((v) => !JSON.parse(v).abgeschnitten)).toBe(true);
    expect(antworten["anon 0"]).toMatch(/^42501/);
  });
  it("② la copie est fermée, anon ne peut rien appeler", async () => {
    const r = (await q(`select has_function_privilege('authenticated', t.o, 'execute') ct, has_function_privilege('anon', t.o, 'execute') an, has_function_privilege('authenticated', g.o, 'execute') cg, has_function_privilege('anon', g.o, 'execute') ag
      from (select oid o from pg_proc where proname = 'verlauf_seite_treffer_1223') t, (select oid o from pg_proc where proname = 'verlauf_gezielt_1223') g`))[0];
    expect(r).toEqual({ ct: false, an: false, cg: true, ag: false });
  });
  it("③ verlauf_seite change → l'ancien chemin, donc la règle neuve", async () => {
    const def = (await q("select pg_get_functiondef('public.verlauf_seite(text,timestamptz,timestamptz,text,timestamptz,bigint,integer)'::regprocedure) d"))[0].d;
    await db.exec(def.replace(/begin\r?\n/i, "begin\n  return;\n"));
    expect(JSON.parse(await frage("chefin", FAELLE[0]))).toEqual({ zeilen: [], abgeschnitten: false });
    await db.exec(def);
    expect(await frage("chefin", FAELLE[0])).toBe(antworten["chefin 0"]);
  });
  it("③ rejouable ; l'inverse rend la base d'avant, à l'octet", async () => {
    const mit = await stand(); await db.exec(MIG); expect(await stand()).toBe(mit);
    await db.exec(INV); await db.exec(INV); expect(await stand()).toBe(vorher);
    await db.exec(MIG); expect(await stand()).toBe(mit);
  });
});
