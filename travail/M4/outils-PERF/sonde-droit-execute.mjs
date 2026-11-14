import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
const dek = await import("./src/__tests__/bugs947/l15/_pglite-dekor.js");
const { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } = dek;
const db = await PGlite.create({ extensions: { pgcrypto } });
await db.exec(DECOR);
for (const f of migrationsListe()) await spielen(db, f);
await db.exec(fs.readFileSync(SEED, "utf8"));
await supabaseTischrechte(db);
const essai = async (rolle) => {
  await db.exec("begin");
  try { await db.exec(`set local role ${rolle}`); await db.query("select public.kv_familien_befund_markieren(false)"); await db.exec("rollback"); return "PASSE"; }
  catch (e) { try { await db.exec("rollback"); } catch {} return "REFUSÉ : " + String(e.message || e).slice(0, 80); }
};
const acl = async () => (await db.query(`select coalesce(proacl::text,'(nul = défaut)') a, pg_get_userbyid(proowner) o from pg_proc where oid='public.kv_familien_befund_markieren(boolean)'::regprocedure`)).rows[0];
let d = await acl(); console.log("ACL :", d.a, "| propriétaire :", d.o);
for (const r of ["service_role", "authenticated", "anon"]) console.log("SANS GRANT ·", r, "→", await essai(r));
await db.exec("grant execute on function public.kv_familien_befund_markieren(boolean) to service_role");
console.log("APRÈS grant · service_role →", await essai("service_role"));
d = await acl(); console.log("ACL après :", d.a);
await db.close();
