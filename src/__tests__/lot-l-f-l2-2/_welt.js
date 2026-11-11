// ============================================================
//  LOT L · F-L2-2 (11.11.2026) — le décor du banc (copie autonome du décor lot-l-sicherheit) : le monde
//  team-t2k (toutes les migrations, comptes inventés), plus deux fiches
//  Mitarbeiter rattachées (anna, ben) et une session qui porte, comme en
//  production, le claim `user_role` (ou pas : `ohneClaim`). Tout est inventé.
// ============================================================
import process from "node:process";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";

export { KONTEN };
export const OHNE = process.env.LOTL_OHNE === "1";
export const MA = Object.freeze({
  anna: "00000000-0000-4000-8000-0000111100a1",
  ben: "00000000-0000-4000-8000-0000111100b2",
});

export async function welt(migrationen = []) {
  const db = await weltAufbauen({ ohne: OHNE ? migrationen : [] });
  for (const [n, id] of Object.entries(MA)) {
    await db.query("insert into public.mitarbeiter (id, name, quelle) values ($1, $2, 'bank')", [id, KONTEN[n].name]);
    await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [id, KONTEN[n].sub]);
  }
  return db;
}

/** fn dans la session REST de `name` ; le JWT porte `user_role` sauf `ohneClaim`. */
export async function als(db, name, fn, { ohneClaim = false } = {}) {
  const k = KONTEN[name];
  const claims = { sub: k.sub, role: "authenticated" };
  if (!ohneClaim) claims.user_role = k.role === "mitarbeiter" ? "mitarbeiter" : k.drole;
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Le code SQLSTATE d'un appel, ou "ok". */
export const code = (p) => p.then(() => "ok", (e) => { if (process.env.LOTL_LAUT) console.log("LAUT", e.code, e.message); return e.code || String(e.message || e); });
