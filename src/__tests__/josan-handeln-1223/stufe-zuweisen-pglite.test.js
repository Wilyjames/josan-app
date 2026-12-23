// S2-HANDELN (23.12.2026) — 20261223305000 sur un vrai Postgres (PGlite) : « Aufgabe zuweisen » et « Fahrzeug zuordnen » au niveau 3
// (Josan le fait après le oui, jamais seul) ; un niveau plus haut reste ; le retour rend l'état d'avant, sauf un choix fait depuis.
import { it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";
import { sqlDatei } from "./_welt.js";

const DATEI = "20261223305000_josan_stufe_zuweisen_1223", A = "9963932999", F = "0cbe5a38d1";
const HIN = sqlDatei(`supabase/migrations/${DATEI}.sql`), HER = sqlDatei(`supabase/rollback/${DATEI}_inverse.sql`);
let S;
const stufe = async (id) => (await S.q("select public.zwilling_autonomie_stufe($1) s", [id]))[0].s;
const beide = async () => [await stufe(A), await stufe(F)];
const zeilen = async () => (await S.q("select katalog_id id, stufe from public.zwilling_autonomie where katalog_id in ($1, $2) order by 1", [F, A]));
beforeAll(async () => {
  S = await serverBauen(); await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an" });
  await S.db.exec(HER); await S.q("delete from public.zwilling_autonomie where katalog_id in ($1, $2)", [A, F]);
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

it("d'un niveau plus bas à 3, tracé ; rejouée, elle ne fait rien de plus", async () => {
  await S.q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, 1)", [A]); const vor = await beide(); expect(vor[0]).toBe(1);
  await S.db.exec(HIN); const n = (await S.q("select count(*)::int n from public.zwilling_regler_verlauf where grund like '%(20261223305000)'"))[0].n;
  expect(await stufe(A)).toBe(3); expect(await stufe(F)).toBeGreaterThanOrEqual(3); expect(n).toBeGreaterThanOrEqual(1);
  await S.db.exec(HIN); expect((await S.q("select count(*)::int n from public.zwilling_regler_verlauf where grund like '%(20261223305000)'"))[0].n).toBe(n);
  await S.db.exec(HER); expect(await beide()).toEqual(vor); expect((await zeilen()).find((z) => z.id === A).stufe).toBe(1);
}, 600_000);
it("sans ligne avant : le retour l'enlève ; le choix fait depuis par la Geschäftsführung reste", async () => {
  await S.schalter({ "zwilling:autopilot_1214": "aus" }); await S.q("delete from public.zwilling_autonomie where katalog_id in ($1, $2)", [A, F]);
  const vor = await beide(); expect(Math.max(...vor)).toBeLessThan(3); await S.db.exec(HIN); expect(await beide()).toEqual([3, 3]);
  await S.db.exec(HER); expect(await zeilen()).toEqual([]); expect(await beide()).toEqual(vor);
  await S.db.exec(HIN); expect((await S.rpc("zwilling_autonomie_setzen", { p_id: F, p_stufe: 2, p_grund: "Probe" }, "chefin")).stufe).toBe(2);
  await S.db.exec(HER); expect(await stufe(F)).toBe(2); expect(await stufe(A)).toBe(vor[0]);
}, 600_000);
