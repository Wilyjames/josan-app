// ============================================================
//  AUDIT-DROITS A3 (mineur) — UN COMPTE SUPPRIMÉ GARDE SES DROITS jusqu'à l'expiration du jeton.
//  aktuelle_rollen() : rollen_von(uid) rend NULL quand la ligne profiles n'existe plus
//  (admin-accounts `delete` la retire), et retombe alors sur le claim JWT `user_role`
//  (jwt_rolle()). Le jeton d'accès déjà émis (custom_access_token_hook l'a signé avec
//  user_role) reste valable jusqu'à son `exp` : authorize() répond comme avant la suppression.
//  Le compte DÉSACTIVÉ, lui, est bien coupé (rollen_von → '{}'). Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "./_welt.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());

async function urteil(sub, claims, recht) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated", ...claims })]);
  await db.exec("set role authenticated");
  try { return (await db.query("select public.authorize($1) as ok", [recht])).rows[0].ok; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

it("témoin : la GF active a sonder.vollzugriff", async () => {
  expect(await urteil(KONTEN.chefin.sub, { user_role: "geschaeftsfuehrung" }, "sonder.vollzugriff")).toBe(true);
});
it("témoin : la GF DÉSACTIVÉE n'a plus rien (même jeton)", async () => {
  await db.query("update public.profiles set aktiv = false where id = $1", [KONTEN.chefin.sub]);
  expect(await urteil(KONTEN.chefin.sub, { user_role: "geschaeftsfuehrung" }, "sonder.vollzugriff")).toBe(false);
  await db.query("update public.profiles set aktiv = true where id = $1", [KONTEN.chefin.sub]);
});
it("A3 (ROUGE) : la GF SUPPRIMÉE (profil retiré), jeton encore valable → plus aucun droit", async () => {
  await db.exec("set session_replication_role = replica");
  await db.query("delete from public.profiles where id = $1", [KONTEN.chefin.sub]);
  await db.exec("set session_replication_role = origin");
  expect(await urteil(KONTEN.chefin.sub, { user_role: "geschaeftsfuehrung" }, "sonder.vollzugriff")).toBe(false);
});
