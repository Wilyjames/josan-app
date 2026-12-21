// ============================================================
//  A.mig · 14.11.2026 · train 42 · A16 — 20261113433610, CONDITION M4 (12:15Z) de l'exception REST :
//  sous read_from["planung:nur_schreiben_plan"] = "an", LN (ln_manager) et Material (materialwirtschaft)
//  ne modifient en REST QUE leurs colonnes de plan_bloecke, schichten, schicht_zeilen.
//  Jeton : claims produits par public.custom_access_token_hook (user_role), comme en production.
//  Méthode : COLONNE PAR COLONNE (liste lue dans information_schema, rien n'est choisi à la main), un
//  UPDATE REST (role authenticated, JWT du compte) qui change la valeur, dans une transaction annulée.
//  « écrit » = l'UPDATE touche 1 ligne ; tout le reste (0 ligne, 42501, contrainte) = refusé.
//   ① AN : l'ensemble des colonnes écrites par chacun = EXACTEMENT ses colonnes ;
//   ② AN : Geschäftsführung (schreiben.plan) écrit les colonnes de contenu (témoin : la méthode sait écrire) ;
//   avec 20261113433615 (garde des colonnes non jugées de schichten : belegt, roh, sid — trou mesuré ici) ;
//   ④ rejeu de 433615 : un déclencheur ; fonction exécutable par personne.
//   ③ AUS : témoin, ce que LN / Material écrivent aujourd'hui (rien de plus que sous AN).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433615_a16_rest_spalten_garde.sql"), "utf8");
const CLE = "planung:nur_schreiben_plan";
const TAG = "12.10-18.10.26";
const TABELLEN = ["plan_bloecke", "schichten", "schicht_zeilen"];
// Leurs colonnes (plan_spalten_rechte de production : ln_manager → ln, re ; materialwirtschaft → material_status,
// material_standort, qui ne sont pas dans ces trois tables). updated_at : horodatage technique, jamais compté.
const EIGENE = {
  lnb: ["schicht_zeilen.lnw_buchstabe", "schichten.ln_nr", "schichten.lohn_nr", "schichten.rechnung_nr"],
  material: [],
};
let db;
const M = {};
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [CLE]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);

/** Le JETON comme en production : les claims passent par public.custom_access_token_hook (user_role,
 *  user_roles), que lisent les gardes de colonnes (jwt_rolle). Sans lui, ces gardes se taisent. */
async function jeton(wer) {
  const ev = { user_id: KONTEN[wer].sub, claims: { sub: KONTEN[wer].sub, role: "authenticated" } };
  const r = (await db.query("select public.custom_access_token_hook($1::jsonb) r", [JSON.stringify(ev)])).rows[0].r;
  return r.claims;
}
async function als(wer, fn) {
  const claims = await jeton(wer);
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec("set local role authenticated");
    return await fn();
  } catch (e) { return { fehler: e.code || String(e.message || e) }; } finally { await db.exec("rollback"); }
}

/** Une valeur DIFFÉRENTE de l'actuelle, selon le type. null = type non géré (le banc échoue alors). */
function neu(sp, typ, udt) {
  const c = `"${sp}"`;
  switch (typ) {
    case "text": return `coalesce(${c}, '') || 'x'`;
    case "uuid": return `gen_random_uuid()`;
    case "integer": case "bigint": case "smallint": case "numeric": return `coalesce(${c}, 0) + 1`;
    case "boolean": return `not coalesce(${c}, false)`;
    case "date": return `coalesce(${c}, current_date) + 1`;
    case "time without time zone": return `coalesce(${c}, '07:00'::time) + interval '1 hour'`;
    case "timestamp with time zone": return `coalesce(${c}, now()) + interval '1 day'`;
    case "jsonb": return `case when jsonb_typeof(${c}) = 'object' then ${c} || '{"zz": 1}' else '{"zz": 1}'::jsonb end`;
    case "USER-DEFINED": return `(select e from unnest(enum_range(null::public.${udt})) e where e is distinct from ${c} limit 1)`;
    default: return null;
  }
}

async function messen(wer) {
  const geschrieben = [];
  for (const s of M.spalten) {
    const r = await als(wer, async () => (await db.query(
      `update public.${s.t} set "${s.sp}" = ${s.ausdruck} where id = $1`, [M.ids[s.t]])).affectedRows);
    if (r === 1) geschrieben.push(`${s.t}.${s.sp}`);
  }
  return geschrieben.sort();
}

beforeAll(async () => {
  db = await weltAufbauen();
  const tag7 = (sid) => ["07:00 - 15:00", "Kunde X", "A-1", "", "", "", "", "", "", "", "", "", "", sid];
  const WOCHE = {
    tag: TAG, monday: "2026-10-12T00:00:00.000Z",
    blocks: [{ a: "Teststr. 2", rn: "", t: ["Teststrecke", "", "", "", "", "", ""],
      d: [tag7("sb0"), tag7("sb1"), tag7("sb2"), tag7("sb3"), tag7("sb4"), tag7("sb5"), tag7("sb6")],
      p: [[["150 SA", "Test Anna", "Test Anna", ""], null, null, null, null, null, null]],
      m: [[0, "ATWS", "1", "auf Baustelle", "Gleis 1"]] }],
  };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  const r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) r", [TAG, JSON.stringify(WOCHE)])).rows[0].r;
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', '', false)");
  if (!r || r.ok !== true) throw new Error("semaine non posée : " + JSON.stringify(r));
  const w = (await db.query("select id from public.plan_wochen where tag = $1", [TAG])).rows[0].id;
  const b = (await db.query("select id from public.plan_bloecke where woche_id = $1 order by block_index limit 1", [w])).rows[0].id;
  const s = (await db.query("select id from public.schichten where block_id = $1 order by wochentag limit 1", [b])).rows[0].id;
  const z = (await db.query("select id from public.schicht_zeilen where schicht_id = $1 order by zeilen_index limit 1", [s])).rows[0].id;
  M.ids = { plan_bloecke: b, schichten: s, schicht_zeilen: z };
  const cols = (await db.query(`select table_name t, column_name sp, data_type typ, udt_name udt from information_schema.columns
     where table_schema = 'public' and table_name = any ($1) and column_name <> 'updated_at'
       and is_generated = 'NEVER' and identity_generation is null order by 1, 2`, [TABELLEN])).rows;
  M.spalten = cols.map((c) => ({ ...c, ausdruck: neu(c.sp, c.typ, c.udt) }));
}, 600000);

describe("A16 · 433610 · exception REST : LN et Material ne touchent que leurs colonnes (sous AN)", () => {
  it("le jeton porte user_role comme en production", async () => {
    expect((await jeton("lnb")).user_role).toBe("ln_manager");
    expect((await jeton("material")).user_role).toBe("materialwirtschaft");
  });

  it("la méthode couvre chaque colonne des trois tables (aucun type ignoré)", () => {
    expect(M.spalten.filter((s) => s.ausdruck == null).map((s) => `${s.t}.${s.sp}:${s.typ}`)).toEqual([]);
    for (const t of TABELLEN) expect(M.spalten.some((s) => s.t === t), t).toBe(true);
    expect(M.spalten.length).toBeGreaterThan(40);
  });

  it("① AN : LN écrit EXACTEMENT ses colonnes ; Material aucune", async () => {
    await schalter(true);
    expect(await messen("lnb")).toEqual(EIGENE.lnb);
    expect(await messen("material")).toEqual(EIGENE.material);
    await schalter(false);
  });

  it("② AN : témoin, la Geschäftsführung écrit le contenu des trois tables par la même méthode", async () => {
    await schalter(true);
    const g = await messen("chefin");
    for (const k of ["plan_bloecke.adresse", "schichten.notiz", "schichten.ln_nr", "schicht_zeilen.funktion", "schicht_zeilen.lnw_buchstabe"]) {
      expect(g, k).toContain(k);
    }
    await schalter(false);
  });

  it("③ AUS : témoin, ce que LN / Material écrivent aujourd'hui couvre ce qu'ils écrivent sous AN", async () => {
    await schalter(false);
    const ln = await messen("lnb");
    const mat = await messen("material");
    for (const k of EIGENE.lnb) expect(ln, k).toContain(k);
    M.aus = { ln, mat };
    // l'état d'aujourd'hui est consigné dans le RENDU (pas une borne)
    expect(Array.isArray(mat)).toBe(true);
  });

  it("④ rejeu de 433615 : un déclencheur, fonction exécutable par personne, LN refusé sur belegt sous AN", async () => {
    await db.exec(MIG()); await db.exec(MIG());
    const t = (await db.query("select count(*)::int n from pg_trigger where tgrelid = 'public.schichten'::regclass and tgname = 'trg_02_a16_spalten_rest'")).rows[0].n;
    expect(t).toBe(1);
    const x = (await db.query(`select r, has_function_privilege(r, 'public.plan_a16_rest_spalten_garde()', 'EXECUTE') e
      from unnest(array['anon', 'authenticated']) r order by r`)).rows.map((z) => [z.r, z.e]);
    expect(x).toEqual([["anon", false], ["authenticated", false]]);
    await schalter(true);
    expect(await als("lnb", () => db.query("update public.schichten set belegt = not coalesce(belegt, false) where id = $1", [M.ids.schichten]))).toEqual({ fehler: "42501" });
    expect(await als("lnb", async () => (await db.query("update public.schichten set ln_nr = coalesce(ln_nr, '') || 'x' where id = $1", [M.ids.schichten])).affectedRows)).toBe(1);
    await schalter(false);
    expect(await als("lnb", async () => (await db.query("update public.schichten set belegt = not coalesce(belegt, false) where id = $1", [M.ids.schichten])).affectedRows)).toBe(1);   // AUS : comme aujourd'hui
  });
});
