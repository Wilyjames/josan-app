// ============================================================
//  M40-NZ (05.12) — lot 32 : 20261205100800 LA VOIE DIRECTE netz_steuerung_anwenden FERMÉE AUX CONDITIONS DE FIN HORS CATALOGUE
//  (clé de T8 zwilling:schritt_steuerung_1204, AUS). Réponse 32 de M3 ; D63, D64, D69 de M40.
//  Monde : la prod (toutes les migrations SAUF 20261205100800), réglages du réseau allumés comme en prod ; chaque essai
//  (simulation annoncée + Übernehmen) est joué par la Leitung dans une transaction ANNULÉE, sauf le décor posé exprès.
//   ⓪ AVANT le lot, clé AN : une condition de fin libre passe (le défaut)
//   ① décor SANS la fonction catalogue de T8 : toute condition neuve refusée (22023, texte de T8) ; retrait permis ; entrée
//      inchangée permise (un autre réglage passe)
//   ② décor AVEC une fonction catalogue FACTICE de même signature : l'entrée du catalogue passe ; libre, mauvais pas, « weg » : refusées
//   ③ AUS (clé absente) : la condition libre passe comme avant ; le corps posé = 003700 à l'octet + le seul bloc « lot 32 »
//   ④ aucune autre fonction ne change ; ⑤ inverse : 55000 sous la clé, puis le corps d'hier à l'octet
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { ohneSupabaseExtension } from "../../../../scripts/lib/migrations-bootstrap.mjs";

const J = (x) => JSON.stringify(x);
const NEU = "20261205100800_netz_steuerung_anwenden_zu.sql";
const CLE = "zwilling:schritt_steuerung_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies(`supabase/migrations/${NEU}`);
const INV = lies("supabase/rollback/20261205100800_netz_steuerung_anwenden_zu_inverse.sql");
const ALT = lies("supabase/migrations/20261201003700_netz_steuerung_5.sql");
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:steuerung_1201": "an" };
const TEXT = "Endbedingung nicht im Katalog für diesen Schritt — nur die Bedingungen des Katalogs";
const FOTO = `select p.oid::regprocedure::text sig, md5(p.prosrc) k, p.prosecdef d, coalesce(p.proconfig::text, '') c,
  coalesce(p.proacl::text, '') a from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;
// le catalogue FACTICE (même signature que celui de T8) : deux pas, deux conditions
const KATALOG = { "abwesenheit_ersatz#1": "glocke:au_eingegangen", "fahrzeug#1": "bedingung:erneuerung_tuev.erneuert" };
const ALT_FREI = { "vorschuss#1": { quelle: "glocke:frei_banc_alt", wenn: "da" } };   // une entrée libre posée AVANT la clé

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const eins = async (s, p) => (await q(s, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ende = async () => (await eins("select public.netz_motor_werte() -> 'schritt_ende' r")).r;
// simulation annoncée + Übernehmen, par la Leitung ; behalten = false : transaction annulée
const uebernehmen = async (werte, { behalten = false } = {}) => {
  await db.exec("begin");
  try {
    const version = (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
    const stand = (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s;
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const m = (await eins("select public.netz_steuerung_simulation_melden($1::jsonb, '[]'::jsonb, $2, $3::jsonb) r", [J(werte), version, J({ verlauf_stand: stand, verlauf_tage: 28, banc: "NZ32" })])).r;
    const r = (await eins("select public.netz_steuerung_anwenden($1::jsonb, '[]'::jsonb, 'Banc NZ32', $2, $3) r", [J(werte), version, m.simulation_id])).r;
    await db.exec("reset role");
    const nach = await ende();
    await db.exec(behalten ? "commit" : "rollback");
    return { ok: true, version: r.version, ende: nach };
  } catch (e) { await db.exec("rollback"); return { ok: false, code: e.code, message: e.message, detail: e.detail }; }
};

const M = {};
// la fonction catalogue de T8 : absente en prod, présente après la fusion avec l'int6. Les décors ① et ② la mettent de côté
// le temps du décor (renommée, puis rendue) : le banc juge la même chose dans les deux mondes.
const KAT = "public.netz_schritt_steuerung_ende_katalog()";
const WEG = "netz_schritt_steuerung_ende_katalog_banc_weg";
const beiseite = async () => {
  if ((await eins(`select to_regprocedure('${KAT}') r`)).r) { await db.exec(`alter function ${KAT} rename to ${WEG}`); return true; }
  return false;
};
const zurueckLegen = async (war) => { if (war) await db.exec(`alter function public.${WEG}() rename to netz_schritt_steuerung_ende_katalog`); };
beforeAll(async () => {
  // P1 (24.12) : + 20261223661000, qui greffe sa garde dans netz_steuerung_anwenden ; l'inverse de ce lot rend le corps d'avant elle
  db = await weltAufbauen({ ohne: [NEU, "20261223661000_planspiel_rechte_1223.sql"] });
  await schalter(KEYS);
  M.foto0 = await q(FOTO);
  // le décor : une entrée libre posée AVANT la clé (elle restera « ancienne et inchangée »)
  M.decor = await uebernehmen({ schritt_ende: ALT_FREI }, { behalten: true });
  // ⓪ AVANT le lot, clé AN : une condition libre passe
  await schalter({ [CLE]: "an" });
  M.vorher = await uebernehmen({ schritt_ende: { ...ALT_FREI, "abwesenheit_ersatz#1": { quelle: "glocke:libre_banc", wenn: "da" } } });
  await ohne(CLE);
  await spielen(db, NEU);
  M.foto1 = await q(FOTO);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("⓪ le défaut, avant le lot", () => {
  it("le décor est posé ; clé AN, une condition de fin libre passe par la voie directe", () => {
    expect(M.decor.ok, J(M.decor)).toBe(true);
    expect(M.decor.ende).toEqual(ALT_FREI);
    expect(M.vorher.ok, J(M.vorher)).toBe(true);
    expect(M.vorher.ende["abwesenheit_ersatz#1"]).toEqual({ quelle: "glocke:libre_banc", wenn: "da" });
  });
});

describe("① décor SANS la fonction catalogue de T8 (catalogue vide)", () => {
  let war = false;
  beforeAll(async () => { war = await beiseite(); await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); await zurueckLegen(war); });
  it("la fonction de T8 est absente du décor", async () => {
    expect((await eins("select to_regprocedure('public.netz_schritt_steuerung_ende_katalog()') r")).r).toBe(null);
  });
  it("toute condition de fin neuve est refusée : 22023, le texte de T8, rien écrit", async () => {
    for (const neu of [{ quelle: "glocke:au_eingegangen", wenn: "da" }, { quelle: "glocke:libre_banc", wenn: "da" }]) {
      const r = await uebernehmen({ schritt_ende: { ...ALT_FREI, "abwesenheit_ersatz#1": neu } });
      expect(r, J(r)).toMatchObject({ ok: false, code: "22023", message: TEXT, detail: "nicht_im_katalog" });
    }
    const r = await uebernehmen({ schritt_ende: { "vorschuss#1": { quelle: "glocke:frei_banc_alt", wenn: "weg" } } });   // CHANGÉE
    expect(r, J(r)).toMatchObject({ ok: false, code: "22023" });
    expect(await ende()).toEqual(ALT_FREI);
  });
  it("retirer une entrée reste permis", async () => {
    const r = await uebernehmen({ schritt_ende: {} });
    expect(r, J(r)).toMatchObject({ ok: true, ende: {} });
  });
  it("une entrée ancienne inchangée ne bloque pas un autre réglage", async () => {
    const r = await uebernehmen({ schritt_ende: ALT_FREI, einspruch_stunden: 12 });
    expect(r, J(r)).toMatchObject({ ok: true, ende: ALT_FREI });
    const r2 = await uebernehmen({ einspruch_stunden: 12 });   // sans schritt_ende du tout
    expect(r2, J(r2)).toMatchObject({ ok: true });
  });
});

describe("② décor AVEC une fonction catalogue FACTICE de même signature", () => {
  let war = false;
  beforeAll(async () => {
    war = await beiseite();
    await db.exec(`create function public.netz_schritt_steuerung_ende_katalog() returns jsonb language sql immutable security definer
      set search_path = '' as $$ select '${J(KATALOG)}'::jsonb $$`);
    await schalter({ [CLE]: "an" });
  });
  afterAll(async () => { await ohne(CLE); await db.exec("drop function public.netz_schritt_steuerung_ende_katalog()"); await zurueckLegen(war); });
  it("l'entrée du catalogue, à son pas, avec « da », passe", async () => {
    const neu = { quelle: KATALOG["abwesenheit_ersatz#1"], wenn: "da" };
    const r = await uebernehmen({ schritt_ende: { ...ALT_FREI, "abwesenheit_ersatz#1": neu } });
    expect(r, J(r)).toMatchObject({ ok: true });
    expect(r.ende).toEqual({ ...ALT_FREI, "abwesenheit_ersatz#1": neu });
  });
  it("libre, condition d'un autre pas, pas hors catalogue, « weg » : refusées en 22023", async () => {
    for (const [k, v] of [["abwesenheit_ersatz#1", { quelle: "glocke:libre_banc", wenn: "da" }],
      ["abwesenheit_ersatz#1", { quelle: KATALOG["fahrzeug#1"], wenn: "da" }],
      ["abwesenheit_ersatz#2", { quelle: KATALOG["abwesenheit_ersatz#1"], wenn: "da" }],
      ["fahrzeug#1", { quelle: KATALOG["fahrzeug#1"], wenn: "weg" }]]) {
      const r = await uebernehmen({ schritt_ende: { ...ALT_FREI, [k]: v } });
      expect(r, `${k} ${J(v)} → ${J(r)}`).toMatchObject({ ok: false, code: "22023", message: TEXT });
    }
    expect(await ende()).toEqual(ALT_FREI);
  });
});

describe("③ AUS : la voie d'hier", () => {
  it("clé absente : la condition libre passe comme avant le lot", async () => {
    const r = await uebernehmen({ schritt_ende: { ...ALT_FREI, "abwesenheit_ersatz#1": { quelle: "glocke:libre_banc", wenn: "da" } } });
    expect(r).toEqual(M.vorher);
  });
  it("le corps posé = le corps de 20261201003700 à l'octet, plus le seul bloc « lot 32 » et sa variable", async () => {
    const neu = (await eins("select prosrc s from pg_proc where oid = 'public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid)'::regprocedure")).s;
    const alt = /create or replace function public\.netz_steuerung_anwenden\([\s\S]*?\nas \$\$([\s\S]*?)\$\$;/.exec(ALT)[1];
    const block = /\n {2}-- lot 32 \(netz-anwenden-zu, 20261205100800 ;[\s\S]*?\n {4}end if;\n {2}end if;\n/.exec(neu);
    expect(block).not.toBe(null);
    const ohneBlock = neu.replace(block[0], "\n").replace("\n  v_kat jsonb;   -- lot 32 (netz-anwenden-zu, 20261205100800)", "");
    expect(ohneBlock).toBe(alt);
  });
});

describe("④ rien d'autre", () => {
  it("seule netz_steuerung_anwenden change, droits réémis à l'identique ; aucune fonction neuve", () => {
    expect([...MIG.matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1])).toEqual(["netz_steuerung_anwenden"]);
    const k0 = new Map(M.foto0.map((r) => [r.sig, r])); const k1 = new Map(M.foto1.map((r) => [r.sig, r]));
    expect([...k1.keys()].filter((s) => !k0.has(s))).toEqual([]);
    expect([...k0.keys()].filter((s) => !k1.has(s))).toEqual([]);
    const sig = "netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)";
    expect(M.foto0.filter((r) => J(r) !== J(k1.get(r.sig))).map((r) => r.sig)).toEqual([sig]);
    expect({ d: k1.get(sig).d, c: k1.get(sig).c, a: k1.get(sig).a }).toEqual({ d: k0.get(sig).d, c: k0.get(sig).c, a: k0.get(sig).a });
    expect(MIG.includes("netz_schritt_steuerung_ende_katalog() returns")).toBe(false);   // aucune copie du catalogue
  });
});

describe("⑤ inverse", () => {
  it("55000 sous la clé AN ; clé AUS : le corps d'hier à l'octet ; rejouable", async () => {
    await schalter({ [CLE]: "an" });
    let code = null;
    try { await db.exec(ohneSupabaseExtension(INV)); } catch (e) { code = e.code; }
    expect(code).toBe("55000");
    expect(await q(FOTO)).toEqual(M.foto1);
    await ohne(CLE);
    await db.exec(ohneSupabaseExtension(INV));
    expect(await q(FOTO)).toEqual(M.foto0);
    await db.exec(ohneSupabaseExtension(INV));
    expect(await q(FOTO)).toEqual(M.foto0);
  });
});
