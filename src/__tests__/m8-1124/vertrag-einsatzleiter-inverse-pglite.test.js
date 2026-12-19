// ============================================================
//  HOTFIX 24.11.2026 — migration 20261124130000 (Vertragsart lisible par plan.anlegen) et son INVERSE
//  (supabase/rollback/…_inverse.sql, demandé par M3 ax1z). L'inverse remet la règle d'avant, mot pour mot,
//  et ne fait rien s'il est rejoué ; la migration, rejouée après, repose la règle.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "supabase/migrations/20261124130000_planung_vertrag_lesen_einsatzleiter.sql";
const INV = "supabase/rollback/20261124130000_planung_vertrag_lesen_einsatzleiter_inverse.sql";
const ALT = "lohn.betraege_lesen|personal.select|mitarbeiter.write";
const NEU = ALT + "|plan.anlegen";
let db, vorher;
const spec = async () => JSON.parse((await db.query("select spec::text s from public.app_state_eigen_spec where grundschluessel = 'app:stammdaten'")).rows[0].s);
const regel = (s, recht) => (s.ohne || []).find((r) => r.recht === recht);
const hatVertrag = (r) => !!r && r.pfade.some((p) => JSON.stringify(p) === JSON.stringify(["mitarbeiter", "*fremd", "vertrag"]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < "20261124130000")) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  vorher = await spec();
  await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261124130000 et son inverse", () => {
  it("avant : vertrag derrière la règle lohn/personal ; après la migration : sa règle à lui, plan.anlegen compris", async () => {
    expect(hatVertrag(regel(vorher, ALT))).toBe(true);
    const s = await spec();
    expect(hatVertrag(regel(s, ALT))).toBe(false);
    expect(hatVertrag(regel(s, NEU))).toBe(true);
    expect(regel(s, ALT).pfade.map((p) => p[2]).sort()).toEqual(["steuerklasse", "urlaubTage"]);
  });
  it("l'inverse remet la règle d'avant (mêmes règles, mêmes chemins), et rejoué ne fait rien", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(INV, "utf8")));
    const s = await spec();
    expect(regel(s, NEU)).toBeUndefined();
    const norm = (x) => JSON.stringify((x.ohne || []).map((r) => ({ recht: r.recht, pfade: r.pfade.map((p) => p.join("/")).sort() })));
    expect(norm(s)).toBe(norm(vorher));
    await db.exec(__anwenden(() => fs.readFileSync(INV, "utf8")));
    expect(norm(await spec())).toBe(norm(vorher));
  });
  it("la migration rejouée après l'inverse repose la règle", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    const s = await spec();
    expect(hatVertrag(regel(s, NEU))).toBe(true);
    expect(hatVertrag(regel(s, ALT))).toBe(false);
  });
});
