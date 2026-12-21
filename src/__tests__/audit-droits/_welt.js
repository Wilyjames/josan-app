// AUDIT-DROITS — décor : toutes les migrations du tree (+ celles de AUDIT_DF_DIR si posé :
// le lot coord/droits-fuites, pour mesurer ce qu'il NE couvre PAS), seed, droits de PRODUCTION
// (supabase/baseline/rollenrechte-produktion.json), interrupteurs MA « scharf » comme la prod.
// Repris de src/__tests__/droits-fuites/_basis.js (coord/droits-fuites). Données inventées.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";

const uid = (i) => `00000000-0000-4000-8000-0000a0d1ec${String(i).padStart(2, "0")}`;
export const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
export const KONTEN = Object.fromEntries([
  ...DROLES.map((d, i) => [d, { sub: uid(i + 1), role: "disposition", drole: d }]),
  ["ma", { sub: uid(40), role: "mitarbeiter", maId: "anna-a", name: "Anna Arndt" }],
  ["ma2", { sub: uid(41), role: "mitarbeiter", maId: "bert-b", name: "Bert Brandt" }],
]);
export const DF_DIR = process.env.AUDIT_DF_DIR || "";

// ohne : noms de migrations du tree à NE PAS jouer (banc « rouge sans le correctif » ; vide = toutes).
export async function weltAufbauen({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const extra = DF_DIR ? fs.readdirSync(DF_DIR).filter((f) => f.endsWith(".sql")) : [];
  const alle = migrationsListe().filter((f) => !ohne.includes(f)).map((f) => [f, path.join(MIG, f)]);
  for (const f of extra.sort()) {
    const i = alle.findIndex(([g]) => g > f);
    alle.splice(i < 0 ? alle.length : i, 0, [f, path.join(DF_DIR, f)]);
  }
  for (const [f, p] of alle) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(p, "utf8")))); }   // C 1219d : appliquée, jamais lue
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`); }
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const [name, k] of Object.entries(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@audit.test`]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, `${name}@audit.test`, k.role, k.drole || null, k.maId || null, k.name || null]);
  }
  return db;
}
export async function als(db, name, fn) {
  const k = KONTEN[name];
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
