// ============================================================
//  SRV2-SCHNELL (23.12.2026) — « Ich komme » retiré : la cloche chez le conducteur part-elle ? (question de A5, COORD4)
//  Monde de toutes les migrations, droits de PRODUCTION, vraies portes glocke_senden et glocke_zurueckziehen (celles que l'app
//  appelle quand read_from notifications = tables et notifications:kv = aus, comme en production). AUCUNE migration neuve :
//  ce banc garde que l'auteur retire sa propre cloche, et lui seul. Le 403 vu au banc venait de l'ancien chemin (magasin).
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

let db; let ich;
const q = async (s, p) => (await db.query(s, p)).rows;
const FG = "fg-probe-1", FAHRER = "fahrer-probe";
const id = () => `fg-empfang:${FG}:${ich}`;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return { code: e.code, m: e.message }; }
}
const weg = async () => (await q("select zurueckgezogen_am is not null w, absender_id = $2 von_mir from public.notifications where quelle_id = $1 and empfaenger_id = $3", [id(), KONTEN.ma.sub, KONTEN.chefin.sub]));
beforeAll(async () => {
  db = await weltAufbauen();
  ich = (await q("select mitarbeiter_id m from public.profiles where id = $1", [KONTEN.ma.sub]))[0].m;
  await db.exec("set session_replication_role = replica");
  await q("update public.profiles set mitarbeiter_id = $1 where id = $2", [FAHRER, KONTEN.chefin.sub]);   // le conducteur a un compte
  await q("update public.profiles set role = 'mitarbeiter', drole = null, droles = '{}', mitarbeiter_id = 'andere-probe' where id = $1", [KONTEN.statistiker.sub]);   // un collègue
  await q("insert into public.app_state (key, value, version) values ('state:fahrgemeinschaften', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ fahrgemeinschaften: [{ id: FG, datum: "2026-12-24", baustelle: "Probeheim", fahrer: { maId: FAHRER, name: "Probe Fahrer" }, mitfahrer: [{ maId: ich, name: "Probe Mitfahrer" }] }] })]);
  await db.exec("set session_replication_role = origin");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

it("la cloche arrive au conducteur ; un autre ne la retire pas ; l'auteur la retire, sans refus", async () => {
  const gesendet = await als("ma", "select public.glocke_senden($1::jsonb)::text r", [JSON.stringify([{ id: id(), an: "ma:" + FAHRER, typ: "fahrgemeinschaft_empfang", prioritaet: "info", titel: "Mitfahrer bestätigt", text: "erfunden", ziel: { view: "fahrgemeinschaft" } }])]);
  expect(gesendet?.code, JSON.stringify(gesendet)).toBeUndefined();
  expect(await weg()).toEqual([{ w: false, von_mir: true }]);
  expect(await als("statistiker", "select public.glocke_zurueckziehen(array[$1]) r", [id()])).toBe(0);
  expect(await weg()).toEqual([{ w: false, von_mir: true }]);
  expect(await als("ma", "select public.glocke_zurueckziehen(array[$1]) r", [id()])).toBe(1);
  expect(await weg()).toEqual([{ w: true, von_mir: true }]);
});
