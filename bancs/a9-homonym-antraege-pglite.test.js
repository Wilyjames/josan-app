// ============================================================
//  AUDIT-DROITS A9 — IDENTITÉ PAR LE NOM dans les règles d'écriture MA (app_state_ma_schreibregel).
//  state:antraege : { form: liste, eigen: "name:name" } — une demande est « à lui » si son champ
//  `name` égale le nom de son profil. Deux salariés homonymes (maId différents) : le second
//  modifie (retire, change les dates) la demande d'Urlaub du premier. Upsert REST direct, droits
//  de PRODUCTION, interrupteurs MA scharf. Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "./_welt.js";

let db;
const A = "00000000-0000-4000-8000-0000a0d1ec81", B = "00000000-0000-4000-8000-0000a0d1ec82";
const ANTRAG = { id: "u1", name: "Jan Weber", maId: "jan-w1", typ: "urlaub", von: "2026-12-01", bis: "2026-12-10", status: "beantragt" };
beforeAll(async () => {
  db = await weltAufbauen();
  for (const [id, ma] of [[A, "jan-w1"], [B, "jan-w2"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${ma}@audit.test`]);
    await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, 'Jan Weber')", [id, `${ma}@audit.test`, ma]);
  }
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify([ANTRAG])]);
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => db && db.close());

async function alsUid(uid, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
it("A9 (ROUGE) : l'homonyme jan-w2 change les dates de la demande de jan-w1 → refusé", async () => {
  const neu = [{ ...ANTRAG, von: "2026-12-20", bis: "2026-12-31" }];
  let code = "ok", sicht = null;
  await alsUid(B, async () => {
    sicht = (await db.query("select public.app_state_eigen_lesen('state:antraege') as v")).rows[0].v;
    try { await db.query("select public.app_state_eigen_schreiben('state:antraege', $1, null)", [JSON.stringify(neu)]); } catch (e) { code = e.code + " " + String(e.message).slice(0, 80); }
  });
  console.log(`[A9] ce que l'homonyme LIT : ${JSON.stringify(sicht).slice(0, 200)}`);
  const v = JSON.parse((await db.query("select value from public.app_state where key = 'state:antraege'")).rows[0].value);
  console.log(`[A9] homonyme → ${code} ; von=${v[0]?.von}`);
  expect(v[0].von, "la demande de jan-w1 a été modifiée par son homonyme").toBe("2026-12-01");
});
