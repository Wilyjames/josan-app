// AUDIT-DROITS A10 — state:smart-bilanz : le client ne l'écrit qu'avec sonder.josan_bilanz
// (administrator, geschaeftsfuehrung, qualitaetsmanagement, teamleiter) ; app_state_schreibbar
// répond « oui » aux 15 rôles. Un profil Kraftstoff réécrit-il la Bilanz par REST direct ? Données inventées.
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";
let db;
beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:smart-bilanz', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ wochen: { "2026-W45": { note: "echt" } } })]);
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => db && db.close());
it("A10 : kraftstoff (sans sonder.josan_bilanz) réécrit la Bilanz → refusé", async () => {
  let code = "ok", n = 0;
  await als(db, "kraftstoff", async () => {
    try { n = (await db.query("update public.app_state set value = $1 where key = 'state:smart-bilanz'", [JSON.stringify({ wochen: { "2026-W45": { note: "gefälscht" } } })])).affectedRows; } catch (e) { code = e.code; }
  });
  const v = (await db.query("select value from public.app_state where key = 'state:smart-bilanz'")).rows[0].value;
  console.log(`[A10] kraftstoff → ${code}, ${n} ligne(s) ; ${v}`);
  expect(v).toContain("echt");
});
