// ============================================================
//  W4 « Lese-Umstellung », Release 3.2 (27.10.2026) — la porte rend la PART
//  d'une clé refusée (migration 20261027070000_w4_kv_lesen_eigen).
//
//   · Mitarbeiter, clé partagée (fuelreq, notation, fuhrpark) en tables :
//     UNE requête, quelle = 'eigen', exactement app_state_eigen_lesen ;
//     app_state lui rend toujours zéro ligne ;
//   · Dispo : la valeur entière, recomposée depuis les tables (= le KV) ;
//   · Mitarbeiter, clé refusée sans part (state:personalakte) : da faux.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FAELLE = JSON.parse(fs.readFileSync(path.join(globalThis.process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
const MA1 = "00000000-0000-4000-8000-0000000a7001";
const MASTER = "00000000-0000-4000-8000-0000000a7101";
const DOM = ["fuelreq", "notation", "fuhrpark"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const tuer = (sub, keys) => als(sub, () => q("select key, value, version, da, quelle from public.kv_tabellen_lesen($1::text[])", [keys]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma1@w4l.test'), ($2, 'master@w4l.test')", [MA1, MASTER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@w4l.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@w4l.test', 'dispo', 'master')", [MASTER]);
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify(Object.fromEntries(DOM.map((d) => [d, "an"])))]);
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify(Object.fromEntries(DOM.map((d) => ["kvs:" + d, "tables"])))]);
  let v = 7000;
  for (const d of DOM) {
    v += 1;
    await q("insert into public.app_state (key, value, version) values ($1, $2, $3)", [FAELLE[d].key, JSON.stringify(FAELLE[d].a), v]);
  }
  await q("insert into public.app_state (key, value, version) values ('state:personalakte', '{\"dokumente\": {}}', 1) on conflict (key) do nothing");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 R3.2 · la porte et la part du Mitarbeiter", () => {
  for (const d of DOM) {
    it(`${d} : Mitarbeiter → la part, une requête ; Dispo → la valeur entière depuis les tables`, async () => {
      const key = FAELLE[d].key;
      // le Mitarbeiter ne lit pas la ligne…
      expect(await als(MA1, () => q("select 1 from public.app_state where key = $1", [key]))).toHaveLength(0);
      // …la porte lui rend sa part, telle que sa propre RPC la rend
      const [z] = await tuer(MA1, [key]);
      const eigen = (await als(MA1, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r;
      expect(eigen).toBeTruthy();
      expect(z).toMatchObject({ key, da: true, quelle: "eigen" });
      expect(JSON.parse(z.value)).toEqual(JSON.parse(eigen.value));
      expect(Number(z.version)).toBe(Number(eigen.version));
      // le Dispo lit tout, depuis les tables
      const [m] = await tuer(MASTER, [key]);
      expect(m.quelle).toBe("tabellen");
      expect(JSON.parse(m.value)).toEqual(FAELLE[d].a);
    });
  }
  it("Mitarbeiter, clé refusée sans part : da faux, aucune valeur", async () => {
    expect(await als(MA1, () => q("select 1 from public.app_state where key = 'state:personalakte'"))).toHaveLength(0);
    expect(await tuer(MA1, ["state:personalakte"])).toEqual([
      { key: "state:personalakte", value: null, version: null, da: false, quelle: "verweigert" }]);
  });
  it("plusieurs clés, une requête : la part, la valeur entière et le refus côte à côte", async () => {
    const r = await tuer(MA1, [FAELLE.fuelreq.key, "state:personalakte", FAELLE.qualis.key]);
    expect(r.map((z) => [z.key, z.quelle, z.da])).toEqual([[FAELLE.fuelreq.key, "eigen", true], ["state:personalakte", "verweigert", false],
      [FAELLE.qualis.key, "verweigert", false]]);   // qualis absente du KV ici : da faux — depuis droits-fuites B1
    // (20261106120000) qualis est une part du MA : absente, la porte la dit « verweigert » (aucune valeur), plus « kv »
  });
});
