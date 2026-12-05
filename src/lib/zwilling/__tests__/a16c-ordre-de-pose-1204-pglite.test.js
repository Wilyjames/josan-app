// ============================================================
//  M10-A16c (04.12) intégration 6 — L'ORDRE DE POSE RÉEL : M3 pose l'intégration 5 entière, PUIS l'intégration 6. Plusieurs
//  numéros de l'int6 (200300 … 201320) sont plus petits que des numéros de l'int5 (201900, 201910) : ils sont donc posés APRÈS eux,
//  hors de l'ordre numérique que jouent les autres bancs PGlite. Ce banc rejoue les deux ordres et compare l'état final.
//   ① monde A : toutes les migrations dans l'ordre numérique (comme weltAufbauen) ;
//   ② monde B : tout SAUF les 16 migrations de l'int6 (= prod + int5 posées, données de banc semées), puis les 16 de l'int6 dans
//      leur ordre numérique, posées après coup sur ce monde vivant ;
//   ③ les deux mondes ont les MÊMES fonctions publiques : même corps (prosrc) à l'octet, même security definer, même search_path,
//      mêmes droits anon / authenticated / service_role. (201320 repose un instant netz_eskalation_ketten sur le corps de 100050
//      + la ligne T17 ; 201950, posée ensuite dans la même pose, rend le corps de 201910 + la ligne T17 : l'état final est le même.)
//  Aucune donnée de personne, aucune donnée de paie.
//  M40-P8 (05.12), décision D78 : 20261205101300 (int6, posée par M3 juste après 201960, dans la même fenêtre) s'ajoute à la pose
//  de l'int6 (INT6_NACH). Dans B, 201960 écrase d'abord les corps du lot 2 de M12, puis 101300 pose M12 + T6a : l'état final
//  doit être celui de A (ordre numérique, où 101300 passe après 100200 / 100910). Ajout seul : INT6 et ses assertions inchangés.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

// les migrations de l'intégration 6 (absentes de l'intégration 5 finale f30288e3ac), ordre numérique = ordre de pose de l'int6
const INT6 = [
  "20261204200300_netz_paie_schritt.sql", "20261204200310_netz_kunde_stufe3.sql", "20261204200320_netz_stufe3_vorschlag.sql",
  "20261204200500_netz_verteilung.sql", "20261204200600_netz_signal_einmal.sql", "20261204200700_netz_signal_regler.sql",
  "20261204200800_netz_signal_kanal.sql", "20261204200900_netz_funktion_last.sql", "20261204201000_netz_schritt_steuerung.sql",
  "20261204201300_netz_d2_fuehrerschein.sql", "20261204201320_netz_verantwortung.sql", "20261204201950_netz_verantwortung_motor.sql",
  "20261204201960_fuhrpark_signal_regler_waechter.sql", "20261204201970_netz_geld_stufe_setzen.sql",
  "20261204201980_netz_verteilung_paie_vorsicht.sql", "20261204201990_netz_schritt_ende_greffe.sql",
];

// D78 : posée juste après 201960, dans la même fenêtre (ordre de pose réel)
const INT6_NACH = ["20261205101300_fuhrpark_signal_regler_nach_lot2.sql"];

const STAND = `select p.oid::regprocedure::text sig, md5(p.prosrc) k, p.prosecdef d, coalesce(p.proconfig::text, '') c,
  has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') u,
  has_function_privilege('service_role', p.oid, 'execute') s
  from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;

let A, B;
beforeAll(async () => {
  A = await weltAufbauen();
  B = await weltAufbauen({ ohne: [...INT6, ...INT6_NACH] });   // D78 : et sans 101300
  for (const f of [...INT6, ...INT6_NACH]) await spielen(B, f);
}, 3_600_000);
afterAll(async () => { await A?.close(); await B?.close(); });

describe("ordre de pose réel (int5 entière, puis int6) = ordre numérique", () => {
  it("les 16 migrations de l'int6 existent et sont dans l'ordre numérique", () => {
    expect(INT6).toHaveLength(16);
    expect([...INT6].sort()).toEqual(INT6);
  });
  it("mêmes fonctions publiques, mêmes corps à l'octet, mêmes réglages et mêmes droits", async () => {
    const a = (await A.query(STAND)).rows; const b = (await B.query(STAND)).rows;
    const ka = new Map(a.map((r) => [r.sig, r])); const kb = new Map(b.map((r) => [r.sig, r]));
    expect([...kb.keys()].filter((s) => !ka.has(s)), "seulement dans l'ordre de pose").toEqual([]);
    expect([...ka.keys()].filter((s) => !kb.has(s)), "seulement dans l'ordre numérique").toEqual([]);
    const diff = a.filter((r) => JSON.stringify(r) !== JSON.stringify(kb.get(r.sig))).map((r) => r.sig);
    expect(diff).toEqual([]);
    expect(a.length).toBeGreaterThan(500);
  });
  it("netz_eskalation_ketten posé = le corps de 201910 + la ligne T17 dans les deux mondes", async () => {
    const q = "select prosrc s from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure";
    const sa = (await A.query(q)).rows[0].s; const sb = (await B.query(q)).rows[0].s;
    expect(sb).toBe(sa);
    expect(sa.split("\n").filter((z) => z.includes("-- lot T17")).length).toBe(1);
  });
});
