// ============================================================
//  R3.4 · PERF P5a (27.10.2026) — 20261029160300 kv_tabellen_lesen_versioniert.
//  La porte des tables, avec la version que le navigateur tient déjà :
//   ① Dispo (master), version tenue = version actuelle : quelle 'unveraendert',
//     AUCUNE valeur ; version périmée ou inconnue : exactement la porte
//     d'avant (tables, la valeur entière) ;
//   ② Mitarbeiter, clé partagée : TOUJOURS sa part (eigen), même s'il annonce
//     la version de la ligne entière — aucun droit de plus ;
//   ③ clé refusée sans part : verweigert, jamais 'unveraendert' (la version
//     d'une ligne interdite ne se confirme pas) ;
//   ④ SECURITY INVOKER ; anon n'exécute pas ; plus de 60 clés : refus.
//  DONNÉES INVENTÉES (les cas de lese-faelle.json, comme w4-lese-eigen).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FAELLE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
const MA1 = "00000000-0000-4000-8000-0000034a7001";
const MASTER = "00000000-0000-4000-8000-0000034a7101";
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
const alt = (sub, keys) => als(sub, () => q("select key, value, version, da, quelle from public.kv_tabellen_lesen($1::text[])", [keys]));
const neu = (sub, keys, vers) => als(sub, () => q("select key, value, version, da, quelle from public.kv_tabellen_lesen_versioniert($1::text[], $2::bigint[])", [keys, vers]));
const ohneVersion = (zeilen) => zeilen.map((z) => ({ ...z, version: z.version == null ? null : Number(z.version) }));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma1@r34.test'), ($2, 'master@r34.test')", [MA1, MASTER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@r34.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@r34.test', 'dispo', 'master')", [MASTER]);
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

const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);

describe("20261029160300 · kv_tabellen_lesen_versioniert", () => {
  it("① Dispo : version tenue → 'unveraendert' sans valeur ; périmée/inconnue → la porte d'avant", async () => {
    const keys = DOM.map((d) => FAELLE[d].key);
    const vers = await Promise.all(keys.map(version));
    const z = await neu(MASTER, keys, vers);
    expect(z.map((x) => [x.key, x.quelle, x.value, Number(x.version), x.da])).toEqual(keys.map((k, i) => [k, "unveraendert", null, vers[i], true]));
    // périmée pour la première, inconnue pour la deuxième, tenue pour la troisième
    const gemischt = await neu(MASTER, keys, [vers[0] - 1, null, vers[2]]);
    const vorher = await alt(MASTER, keys.slice(0, 2));
    expect(ohneVersion(gemischt.filter((x) => x.quelle !== "unveraendert")).sort((a, b) => a.key.localeCompare(b.key)))
      .toEqual(ohneVersion(vorher).sort((a, b) => a.key.localeCompare(b.key)));
    expect(gemischt.filter((x) => x.quelle === "unveraendert").map((x) => x.key)).toEqual([keys[2]]);
    // sans versions du tout : exactement la porte d'avant
    expect(ohneVersion(await neu(MASTER, keys, null))).toEqual(ohneVersion(await alt(MASTER, keys)));
  });

  it("② Mitarbeiter : toujours sa part, même en annonçant la version de la ligne entière", async () => {
    for (const d of DOM) {
      const key = FAELLE[d].key;
      const [z] = await neu(MA1, [key], [await version(key)]);
      const [vorher] = await alt(MA1, [key]);
      expect(z.quelle).toBe("eigen");
      expect(ohneVersion([z])).toEqual(ohneVersion([vorher]));
    }
  });

  it("③ clé refusée sans part : verweigert, jamais 'unveraendert'", async () => {
    expect(await neu(MA1, ["state:personalakte"], [1])).toEqual([
      { key: "state:personalakte", value: null, version: null, da: false, quelle: "verweigert" }]);
  });

  it("④ invoker ; anon n'exécute pas ; plus de 60 clés refusées", async () => {
    expect((await q("select prosecdef from pg_proc where proname = 'kv_tabellen_lesen_versioniert'"))[0].prosecdef).toBe(false);
    expect((await q("select has_function_privilege('anon', 'public.kv_tabellen_lesen_versioniert(text[], bigint[])', 'execute') a"))[0].a).toBe(false);
    const viele = Array.from({ length: 61 }, (_, i) => "state:x" + i);
    await expect(neu(MASTER, viele, null)).rejects.toThrow(/trop de clés/);
  });
});
