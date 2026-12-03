// ============================================================
//  NETZ · Q-V POUR LES PROPOSITIONS (20261203000050 ; M9, 03.12, lot QV). Monde de la matrice RLS (droits de production,
//  toutes les migrations), chaque appel dans la session REST du compte. DONNÉES INVENTÉES.
//   ① AUS : chaque compte voit ce qu'il voyait hier (la liste entière, même le Büro sans fonction) ; corps d'hier dans la base
//   ② AN : GF tout ; Einsatzleitung la partie planning ; Abteilung (Fuhrpark, Verwaltung) sa part ; Büro sans fonction : [] ;
//      Mitarbeiter : 42501 comme hier
//   ③ aucun Anlass d'une autre Abteilung ne fuit ; mêmes champs, même ordre que la liste de la GF
//   ④ objets, inverse (55000 sous la clé ; rend le corps de 001200)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:qv_vorschlaege_1203";
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261203000050_netz_qv_vorschlaege_inverse.sql"), "utf8");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function lesen(k) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q("select public.tagesbericht_netz_vorschlaege_lesen() r"))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return { code: e.code }; }
}
const anl = (r) => (Array.isArray(r) ? r.map((x) => x.anlass).sort() : r);
const schritt = (nr, f) => ({ nr, funktion_id: f, titel: `Schritt ${nr}`, frist_werktage: 1 });
const KONTEN_ALLE = ["chefin", "einsatzleiter", "fuhrpark", "verwaltung", "statistiker"];

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values
    ('disposition_el', 'Disposition', 1), ('fuhrpark_pruefen', 'Fuhrpark prüfen', 2), ('verwaltung_akte', 'Akte', 3)`);
  await q(`insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values
    ('disposition_el', 'einsatzleiter'), ('fuhrpark_pruefen', 'fuhrpark'), ('verwaltung_akte', 'verwaltung')`);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('planung', 'Planung', 1, $1::jsonb), ('fuhrpark_check', 'Fuhrpark', 1, $2::jsonb), ('akte', 'Akte', 1, $3::jsonb)`,
  [J([schritt(1, "disposition_el"), schritt(2, "verwaltung_akte")]), J([schritt(1, "fuhrpark_pruefen")]), J([schritt(1, "verwaltung_akte")])]);
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, erstellt_am) values
    ('starten', 'planung', null, 'p1:x1', 'glocke:x', 1, 'offen', '2026-12-01T08:00:00Z'),
    ('melden', 'planung', 1, 'p2:x2', 'glocke:x', 1, 'offen', '2026-12-01T09:00:00Z'),
    ('melden', 'fuhrpark_check', 1, 'p3:x3', 'glocke:x', 1, 'offen', '2026-12-01T10:00:00Z'),
    ('starten', 'akte', null, 'p4:x4', 'glocke:x', 1, 'offen', '2026-12-01T11:00:00Z'),
    ('melden', 'planung', 2, 'p5:x5', 'glocke:x', 1, 'offen', '2026-12-01T12:00:00Z'),
    ('starten', 'fuhrpark_check', null, 'p6:x6', 'glocke:x', 1, 'angenommen', '2026-12-01T13:00:00Z')`);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
}, 900_000);
afterAll(async () => { await db?.close(); });

const ALLE = ["p1:x1", "p2:x2", "p3:x3", "p4:x4", "p5:x5"];

describe("① AUS : la liste d'hier", () => {
  it("chaque compte du module voit la liste entière (l'écart d'hier, conservé à l'octet sous AUS) ; Mitarbeiter 42501", async () => {
    const gf = await lesen("chefin");
    expect(anl(gf)).toEqual(ALLE);
    for (const k of KONTEN_ALLE) expect(J(await lesen(k)), k).toBe(J(gf));
    expect(await lesen("ma")).toEqual({ code: "42501" });
  });
});

describe("② AN : chacun sa part", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("GF : tout, à l'octet de la liste AUS", async () => {
    await ohne(CLE); const aus = J(await lesen("chefin")); await schalter({ [CLE]: "an" });
    expect(J(await lesen("chefin"))).toBe(aus);
  });
  it("Einsatzleitung : les Abläufe qui ont une étape EL (planung : starten, étape 1, étape 2)", async () => {
    expect(anl(await lesen("einsatzleiter"))).toEqual(["p1:x1", "p2:x2", "p5:x5"]);
  });
  it("Abteilung Fuhrpark : sa proposition d'étape seulement", async () => {
    expect(anl(await lesen("fuhrpark"))).toEqual(["p3:x3"]);
  });
  it("Abteilung Verwaltung : son étape (planung #2) et les Abläufe entiers où elle a une étape (planung, akte)", async () => {
    expect(anl(await lesen("verwaltung"))).toEqual(["p1:x1", "p4:x4", "p5:x5"]);
  });
  it("Büro sans fonction : une liste vide (pas 42501) ; Mitarbeiter : 42501 comme hier", async () => {
    expect(await lesen("statistiker")).toEqual([]);
    expect(await lesen("ma")).toEqual({ code: "42501" });
  });
  it("③ aucun Anlass d'une autre Abteilung ; mêmes champs et même ordre que la GF", async () => {
    const gf = await lesen("chefin");
    const fp = await lesen("fuhrpark");
    expect(J(fp)).not.toMatch(/p1:|p2:|p4:|p5:|p6:/);
    for (const k of ["einsatzleiter", "fuhrpark", "verwaltung"]) {
      const r = await lesen(k);
      expect(J(r), k).toBe(J(gf.filter((x) => r.some((y) => y.id === x.id))));
    }
  });
});

// M9 (03.12) QV-2 (20261203000200, remarques non bloquantes de la revue M3) : un « nr » écrit 1.0 dans le jsonb ne casse plus la lecture
describe("⑤ QV-2 : nr en ::numeric ; inverse rend 000050 à l'octet", () => {
  const Q2 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261203000200_netz_qv_2.sql"), "utf8");
  const Q2INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261203000200_netz_qv_2_inverse.sql"), "utf8");
  const QV1 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261203000050_netz_qv_vorschlaege.sql"), "utf8");
  const koerper = (sql) => { const i = sql.indexOf("create or replace function public.tagesbericht_netz_vorschlaege_lesen()");
    const a = sql.indexOf("as $$", i) + 5; return sql.slice(a, sql.indexOf("$$;", a)); };
  const live = async () => (await q("select prosrc s from pg_proc where oid = 'public.tagesbericht_netz_vorschlaege_lesen()'::regprocedure"))[0].s;
  it("« nr » 1.0 = étape 1 (Fuhrpark la voit) ; 1.5 : aucune étape ; la GF voit tout ; rien d'autre ne bouge", async () => {
    expect(await live()).toBe(koerper(Q2));
    await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('dezimal', 'Dezimal', 1, '[{"nr": 1.0, "funktion_id": "fuhrpark_pruefen", "titel": "a", "frist_werktage": 1},
                                 {"nr": 2.5, "funktion_id": "verwaltung_akte", "titel": "b", "frist_werktage": 1}]'::jsonb)`);
    await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, erstellt_am) values
      ('melden', 'dezimal', 1, 'p7:x7', 'glocke:x', 1, 'offen', '2026-12-01T14:00:00Z'),
      ('melden', 'dezimal', 2, 'p8:x8', 'glocke:x', 1, 'offen', '2026-12-01T15:00:00Z')`);
    await schalter({ [CLE]: "an" });
    expect(anl(await lesen("fuhrpark"))).toEqual(["p3:x3", "p7:x7"]);
    expect(anl(await lesen("verwaltung"))).toEqual(["p1:x1", "p4:x4", "p5:x5"]);   // 2.5 ≠ 2 : p8 n'est pas à elle
    expect(anl(await lesen("chefin"))).toEqual([...ALLE, "p7:x7", "p8:x8"]);
    await q("update public.tagesbericht_netz_vorschlaege set stand = 'verworfen' where anlass in ('p7:x7', 'p8:x8')");
    await ohne(CLE);
  });
  it("inverse QV-2 : 55000 sous la clé ; clé AUS : le corps de 000050 à l'octet ; la migration se rejoue", async () => {
    await schalter({ [CLE]: "an" });
    await expect(db.exec(Q2INV)).rejects.toMatchObject({ code: "55000" });
    await ohne(CLE);
    await db.exec(Q2INV);
    expect(await live()).toBe(koerper(QV1));
    await db.exec(Q2);
    expect(await live()).toBe(koerper(Q2));
  });
});

describe("④ objets, inverse", () => {
  it("definer, search_path '' ; droits d'hier ; la clé : service_role seul", async () => {
    const m = await q(`select p.proname n, p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') auth,
      has_function_privilege('anon', p.oid, 'execute') anon from pg_proc p where p.pronamespace = 'public'::regnamespace
      and p.proname in ('tagesbericht_netz_vorschlaege_lesen', 'netz_qv_vorschlaege_an') order by 1`);
    expect(m.map((x) => [x.n, x.d, x.c, x.auth, x.anon])).toEqual([
      ["netz_qv_vorschlaege_an", true, ['search_path=""'], false, false],
      ["tagesbericht_netz_vorschlaege_lesen", true, ['search_path=""'], true, false]]);
  });
  it("inverse : 55000 sous la clé ; clé AUS : le corps de 001200 revient, la clé tombe", async () => {
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await ohne(CLE);
    await db.exec(INV);
    const src = (await q("select prosrc s from pg_proc where proname = 'tagesbericht_netz_vorschlaege_lesen'"))[0].s;
    const alt = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261201001200_netz_motor_vorschlaege_lesen.sql"), "utf8");
    expect(alt).toContain(src.trim().split("\n").slice(-4).join("\n").trim());
    expect(src).not.toMatch(/netz_qv/);
    expect((await q("select to_regprocedure('public.netz_qv_vorschlaege_an()') r"))[0].r).toBeNull();
    expect(anl(await lesen("statistiker"))).toEqual(ALLE);
  });
});
