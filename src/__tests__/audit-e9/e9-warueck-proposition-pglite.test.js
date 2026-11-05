// ============================================================
//  AUDIT 05.11.2026 · LOT E9 · warueck — 20261105090100_audit_e9_warueck_status_st.sql
//  (décidé par la coordination, délégation du propriétaire ; préparée, pas posée).
//  Prouve sur le schéma complet : ① avant, status est NULL même quand le
//  retour porte `st` (le défaut) ; ② après, status = st pour les lignes
//  existantes et nouvelles ; ③ rejouable ; ④ liste : les 4 états passent, un
//  autre est refusé (23514) ; ⑤ la liste = les états qu'écrit le code.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const MIG = "20261105090100_audit_e9_warueck_status_st.sql";
const VORSCHLAG = path.join(ROOT, "supabase/migrations", MIG);
const ZUSTAENDE = ["offen", "validiert", "verworfen", "zurueckgenommen"];
let db; let nr = 0;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = (p) => p.then(() => null, (e) => ({ code: e.code, message: String(e.message || e) }));
const rueck = (st) => db.query(`insert into public.bestaetigung_kv_rueckmeldungen (quelle, teil, eintrag_id, daten)
  values ('kv:state:warueck', '', $1, $2)`, [`wr-e9-${++nr}`, JSON.stringify(st === undefined ? { tag: "KW45", name: "E9 Muster" } : { tag: "KW45", name: "E9 Muster", st })]);
let vorher;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe(); const i = alle.indexOf(MIG);
  expect(i, MIG).toBeGreaterThan(-1);
  for (const f of alle.slice(0, i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await rueck("validiert"); await rueck("offen");
  vorher = await q(`select daten->>'st' st, status from public.bestaetigung_kv_rueckmeldungen order by eintrag_id`);
  for (const f of alle.slice(i)) await spielen(db, f);
  await db.exec(fs.readFileSync(VORSCHLAG, "utf8"));   // rejouable
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("E9 · proposition warueck", () => {
  it("① avant : status NULL alors que le retour porte `st` (le défaut mesuré)", () => {
    expect(vorher.map((r) => r.st)).toEqual(["validiert", "offen"]);
    for (const r of vorher) expect(r.status).toBe(null);
  });
  it("② après : status = st (lignes existantes et nouvelles)", async () => {
    await rueck("verworfen");
    const r = await q(`select daten->>'st' st, status from public.bestaetigung_kv_rueckmeldungen`);
    for (const x of r) expect(x.status).toBe(x.st);
  });
  it("la colonne garde sa position (set expression, pas drop + add)", async () => {
    const r = await q(`select column_name from information_schema.columns
      where table_schema = 'public' and table_name = 'bestaetigung_kv_rueckmeldungen' order by ordinal_position`);
    const namen = r.map((x) => x.column_name);
    expect(namen.indexOf("status")).toBe(namen.indexOf("name") + 1);
    expect(fs.readFileSync(VORSCHLAG, "utf8").replace(/--.*$/gm, "")).not.toMatch(/drop\s+column/i);
  });
  it("③ rejouable : une seule contrainte, NOT VALID", async () => {
    const r = await q(`select convalidated from pg_constraint where conname = 'bestaetigung_kv_rueckmeldungen_status_liste'`);
    expect(r).toHaveLength(1);
    expect(r[0].convalidated).toBe(false);
  });
  it("④ les 4 états passent, sans `st` = NULL admis, un autre état est refusé", async () => {
    for (const s of ZUSTAENDE) expect(await fehler(rueck(s)), s).toBe(null);
    expect(await fehler(rueck(undefined))).toBe(null);
    const e = await fehler(rueck("erfunden"));
    expect(e && e.code).toBe("23514");
  });
  it("⑤ la liste = les états qu'écrit le code (rueck.js, repository.js)", () => {
    const s = fs.readFileSync(path.join(ROOT, "src/modules/bestaetigung/repository.js"), "utf8")
      + fs.readFileSync(path.join(ROOT, "src/modules/bestaetigung/rueck.js"), "utf8");
    const geschrieben = new Set([...s.matchAll(/\bst: "([a-z_]+)"/g)].map((m) => m[1]));
    for (const w of geschrieben) if (w !== "bestaetigt" && w !== "pendeln") expect(ZUSTAENDE, w).toContain(w);
    for (const z of ZUSTAENDE) expect(geschrieben.has(z), z).toBe(true);
  });
  it("inscrite « ausstehend » au manifeste ; aucun VALIDATE", () => {
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, "supabase/baseline/manifest-abweichungen.json"), "utf8"));
    expect(m.ausstehend["20261105090100"]).toEqual(["constraint:bestaetigung_kv_rueckmeldungen.bestaetigung_kv_rueckmeldungen_status_liste"]);
    const sql = fs.readFileSync(VORSCHLAG, "utf8");
    expect(sql.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n")).not.toMatch(/validate\s+constraint/i);
  });
});
