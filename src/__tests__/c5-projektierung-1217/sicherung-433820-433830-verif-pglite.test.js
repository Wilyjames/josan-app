// C5 (17.12.2026) — la requête de vérification en LECTURE SEULE de 20261113433820 et 20261113433830
// (docs/plan-1217/C5-sicherung-verif.sql), éprouvée sur deux bases : le dépôt rejoué en entier (attendu : tout à 1 ou 2)
// et le dépôt SANS ces deux migrations (attendu : 0 là où elles seules posent le contenu). La ligne k8 (registre de la
// plateforme, absent de PGlite) est retirée ici ; en prod elle dit si les deux versions sont inscrites.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const SQL = fs.readFileSync("docs/plan-1217/C5-sicherung-verif.sql", "utf8").split("\n").filter((z) => !/k8_registre/.test(z)).join("\n");
const OHNE = ["20261113433820_sicherung_tabellen_in_teilen.sql", "20261113433830_sicherung_aufbewahrung_7_12.sql", "20261213500100_n5_sicherung_schlank.sql",
  "20261223650000_sicherung_altes_magasin_1223.sql"];   // SRV3 23.12 : redéfinit aussi sicherung_export_tabellen (comme N5)
const lesen = async (db) => Object.fromEntries((await db.query(SQL)).rows.map((r) => [r.k, Number(r.n)]));
let voll, ohne, V, O;

beforeAll(async () => {
  voll = await weltAufbauen(); V = await lesen(voll);
  ohne = await weltAufbauen({ ohne: OHNE }); O = await lesen(ohne);
}, 30 * 60 * 1000);
afterAll(async () => { await voll?.close(); await ohne?.close(); });

describe("C5 · vérification 433820 / 433830 (lecture seule)", () => {
  it("① dépôt rejoué : la valeur attendue en prod", () => {
    expect(V).toEqual({ k1_tabelle_teile: 1, k2_spalte_teile: 1, k3_klasse_system: 1, k4_fn_neu: 2, k5_fn_mit_teilen: 6, k6_anon_auth_zu: 2, k7_aufbewahrung_7: 1 });
  });
  it("② sans 433820 / 433830 : la requête le voit (aucun faux « présent »)", () => {
    expect(O.k1_tabelle_teile).toBe(0);
    expect(O.k2_spalte_teile).toBe(0);
    expect(O.k3_klasse_system).toBe(0);
    expect(O.k4_fn_neu).toBe(0);
    expect(O.k5_fn_mit_teilen).toBe(0);
    expect(O.k7_aufbewahrung_7).toBe(0);
  });
  it("③ la requête n'écrit rien (aucun insert, update, delete, create, drop, alter, grant)", () => {
    expect(fs.readFileSync("docs/plan-1217/C5-sicherung-verif.sql", "utf8").replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete|create|drop|alter|grant|revoke|truncate)\b/i);
  });
});
