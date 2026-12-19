// ============================================================
//  K-R6 (compte 3, 19.12.2026) — banc PGlite de la migration 20261219683100_v2_ein_ausfuehrer_1219.sql (ÉCRITE SEULEMENT,
//  jouée ici dans le monde PGlite complet de m2-s-droits/_welt.js, jamais ailleurs).
//   ① clé AN : un ordre « v2dossier:… » n'est posé que pour un dossier STOCKÉ en phase « gespeichert » et une option qui y
//      figure ; sinon 23514 et AUCUN ordre ; réessai d'un dossier décidé avec la même clé : l'ordre existant ; autres clés : libres ;
//   ② contre-épreuve clé AUS : les mêmes appels qui étaient refusés passent (comportement d'avant) ;
//   ③ le chemin complet speichern → stufe (Vernetzung) → entscheiden marche avec la clé AN ;
//   ④ inverse : déclencheur et fonctions retirés, la pose d'un ordre sans dossier redevient possible.
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, w]);
const SUB = KONTEN.chefin.sub;   // le compte du bureau du monde : celui qui passe zwilling_regler_garde
const als = async (sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: SUB, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const KEY = "concept:v2_ein_ausfuehrer_1219";
const DA = "ent-00000000000c3a01"; const DV = "ent-00000000000c3b02"; const DX = "ent-00000000000c3f09";
const OPT = J([{ id: "var-a", geste: "zeuge.erinnern", ablauf: "D9.c3r6.zeuge" }, { id: "var:b", geste: "zeuge.erinnern", ablauf: "D9.c3r6.zeuge" }]);
const anlegen = (schl) => als("select public.zwilling_auftrag_anlegen('zeuge.erinnern', 'D9.c3r6.zeuge', null, '{}'::jsonb, 3, $1) r", [schl]);
const zahl = async (schl) => (await q("select count(*)::int n from public.zwilling_auftraege where schluessel = $1", [schl]))[0].n;

beforeAll(async () => {
  db = await weltAufbauen();
  const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261219683100_v2_ein_ausfuehrer_1219.sql"), "utf8");
  if (!(await q("select 1 from pg_proc where proname = 'v2_auftrag_braucht_entscheidung'")).length) await db.exec(sql);
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.c3r6.zeuge', 'alle', 3)");
  for (const k of ["zwilling:regler_1213", "concept:v2_dossier_1218", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217",
    "concept:v2_zwilling_echt_1218", "zwilling:verteilung_1213"]) await schalter(k, "an");
  expect(await als("select public.zwilling_entscheidung_speichern($1, 'Einsatz Nord', '{}'::jsonb, '{}'::jsonb, $2::jsonb) r", [DA, OPT])).toMatchObject({ id: DA });
  await als("select public.zwilling_entscheidung_speichern($1, 'Einsatz Süd', '{}'::jsonb, '{}'::jsonb, $2::jsonb) r", [DV, OPT]);
  await als("select public.zwilling_entscheidung_verwerfen($1, 'Test') r", [DV]);
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("K-R6 · aucune exécution sans décision stockée (serveur)", () => {
  it("① clé AN : dossier absent, option absente, clé mal formée, dossier verworfen → 23514 et aucun ordre", async () => {
    await schalter(KEY, "an");
    for (const s of [`v2dossier:${DX}:var-a`, `v2dossier:${DA}:var-x`, "v2dossier:ent-123:var-a", `v2dossier:${DA}:`, `v2dossier:${DV}:var-a`]) {
      expect(await anlegen(s), s).toBe("23514");
      expect(await zahl(s), s).toBe(0);
    }
  });
  it("① clé AN : option d'un dossier stocké (même avec « : » dans l'id d'option) → ordre posé ; autre clé d'ordre libre", async () => {
    await schalter(KEY, "an");
    const a = await anlegen(`v2dossier:${DA}:var:b`);
    expect(a).toMatchObject({ neu: true });
    expect(await anlegen("c3r6:hors-dossier:1")).toMatchObject({ neu: true });
  });
  it("③ chemin complet : speichern → ordre de la Vernetzung → entscheiden ; réessai même clé → l'ordre existant", async () => {
    await schalter(KEY, "an");
    const auf = await anlegen(`v2dossier:${DA}:var-a`);
    expect(auf).toMatchObject({ neu: true });
    const e = await als("select public.zwilling_entscheidung_entscheiden($1, 'var-a', 'wartet_ja', $2::uuid) r", [DA, auf.id]);
    expect(typeof e).toBe("object");
    expect((await q("select phase, auftrag_schluessel from public.zwilling_entscheidungen where id = $1", [DA]))[0]).toEqual({ phase: "entschieden", auftrag_schluessel: `v2dossier:${DA}:var-a` });
    expect(await anlegen(`v2dossier:${DA}:var-a`)).toMatchObject({ neu: false, id: auf.id });
    expect(await zahl(`v2dossier:${DA}:var-a`)).toBe(1);
  });
  it("① après décision : l'AUTRE option du même dossier n'est plus admise (dossier plus ouvert)", async () => {
    await schalter(KEY, "an");
    await q("delete from public.zwilling_auftraege where schluessel = $1", [`v2dossier:${DA}:var:b`]);
    expect(await anlegen(`v2dossier:${DA}:var:b`)).toBe("23514");
  });
  it("② contre-épreuve clé AUS : le même appel refusé passe (comportement d'avant)", async () => {
    await schalter(KEY, "aus");
    expect(await anlegen(`v2dossier:${DX}:var-a`)).toMatchObject({ neu: true });
    expect(await zahl(`v2dossier:${DX}:var-a`)).toBe(1);
  });
  it("droits : authenticated n'exécute ni la fonction de clé ni celle du déclencheur", async () => {
    const r = await q(`select p.proname, has_function_privilege('authenticated', p.oid, 'execute') x from pg_proc p
      where p.proname in ('v2_ein_ausfuehrer_an', 'v2_auftrag_braucht_entscheidung') order by 1`);
    expect(r).toEqual([{ proname: "v2_auftrag_braucht_entscheidung", x: false }, { proname: "v2_ein_ausfuehrer_an", x: false }]);
  });
  it("④ inverse : tout est retiré ; clé AN, un ordre sans dossier redevient possible", async () => {
    await db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261219683100_v2_ein_ausfuehrer_1219_inverse.sql"), "utf8"));
    expect(await q("select 1 from pg_proc where proname in ('v2_ein_ausfuehrer_an', 'v2_auftrag_braucht_entscheidung')")).toEqual([]);
    expect(await q("select 1 from pg_trigger where tgname = 'v2_auftrag_braucht_entscheidung'")).toEqual([]);
    await schalter(KEY, "an");
    expect(await anlegen(`v2dossier:${DX}:var-z`)).toMatchObject({ neu: true });
  });
});
