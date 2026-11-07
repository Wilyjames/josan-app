// ============================================================
//  RELECTURE C.aud-droits — team-chat T2-k (f896bf21a).
//  team_anforderung_zurueckziehen retire les cloches par PRÉFIXE « anf:<id>: ». Les id admettent « : ».
//  Eva retire SA demande « tom » … non : Eva crée « T » puis la retire ; la demande de Tom « T:1 »
//  ne doit pas perdre ses cloches. Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN, eins } from "./_welt.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 900000);
afterAll(async () => db && db.close());
const frist = () => new Date(Date.now() + 30 * 3600e3).toISOString();
const stellen = (id) => eins(db, "select public.team_anforderung_stellen($1, 'ln_anfordern', $2::timestamptz, $3::text[], '{}'::jsonb) as r",
  [id, frist(), [KONTEN.anna.sub]]);
const lebend = async (praefix) => Number((await eins(db,
  "select count(*)::int n from public.notifications where typ = 'team_anforderung' and quelle_id like $1 and zurueckgezogen_am is null", [praefix + "%"])).n);

it("Eva retire SA demande « T » : les cloches de la demande « T:1 » de Tom restent", async () => {
  await als(db, "tom", () => stellen("T:1"));
  expect(await lebend("anf:T:1:")).toBe(1);
  await als(db, "eva", () => stellen("T"));
  const r = await als(db, "eva", () => eins(db, "select public.team_anforderung_zurueckziehen('T') as r"));
  expect(r.r).toBe(true);
  expect(await lebend("anf:T:1:")).toBe(1);   // ROUGE si le préfixe « anf:T: » emporte « anf:T:1:… »
});
