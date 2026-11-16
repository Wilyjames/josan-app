// RELECTURE A5 (208d30380) — la migration 20261107135000 redéfinit app_state_eigene_ids /
// app_state_eigener_name APRÈS droits-fuites B1 (20261106120000, tour 3 : « une session Mitarbeiter
// sans maId ne résout plus par le nom de son profil » — fail-closed). Monde : AUDIT_DF_DIR = droits-fuites
// (+ les deux migrations de B si présentes). Une MA SANS mitarbeiter_id dont le nom de profil = le nom
// d'une fiche ne doit recevoir AUCUN id. Données inventées.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "./_welt.js";
let db;
const U = "00000000-0000-4000-8000-0000a0d1ec91";
beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.mitarbeiter (name, source_key, aktiv) values ('Carla Clean', 'carla-c', true)");
  await db.query("insert into auth.users (id, email) values ($1, 'carla@audit.test')", [U]);
  await db.query("insert into public.profiles (id, email, role, name) values ($1, 'carla@audit.test', 'mitarbeiter', 'Carla Clean')", [U]);
}, 600000);
afterAll(async () => db && db.close());
it("MA sans maId : ni ids ni nom par le nom du profil (fail-closed de droits-fuites)", async () => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = (await db.query("select public.app_state_eigene_ids() i, public.app_state_eigener_name() n")).rows[0]; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  console.log("[R-A5]", process.env.AUDIT_DF_DIR || "prod", JSON.stringify(r));
  expect(r.i).toEqual([]);
  expect(r.n).toBeNull();
});
