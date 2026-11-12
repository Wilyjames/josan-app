// ============================================================
//  BA-05 · VT2609 AB2-0 — « mes signalements » Fuhrpark : le DROIT SERVEUR,
//  prouvé par le vrai chemin de lecture (app_state sous RLS, sinon
//  app_state_eigen_lesen, comme supabase.js#get), toutes les migrations.
//  Le MA lit SES pannes et SES demandes de véhicule, jamais celles d'un autre.
//  Puis la lecture du module (`meineMeldungen`) les rend. DONNÉES INVENTÉES.
//  Contre-preuve : BA05_MUTANT=1 ôte la règle « eigen » des deux parts → ① tombe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { meineMeldungen } from "../meineMeldungen.js";

const MA1 = "00000000-0000-4000-8000-0000000ba501";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const FUHRPARK = {
  fahrzeuge: [{ id: "f1", kennzeichen: "B-BA 1", name: "Crafter BA-01", typ: "auto" }],
  zuordnungen: [], protokolle: [], dokumente: [], einstellungen: {},
  ereignisse: [
    { id: "p-eigen", fahrzeugId: "f1", typ: "panne", datum: "2026-11-10", beschreibung: "Reifen platt", panneStatus: "geschaetzt", meldungVon: "Anna Probe", meldungMaId: "m-1", createdAt: "2026-11-10T07:00:00Z" },
    { id: "p-fremd", fahrzeugId: "f1", typ: "panne", datum: "2026-11-11", beschreibung: "Licht defekt", panneStatus: "gemeldet", meldungVon: "Bert Probe", meldungMaId: "m-2", createdAt: "2026-11-11T07:00:00Z" }],
  fahrzeugAnfragen: [
    { id: "a-eigen", maId: "m-1", maName: "Anna Probe", grund: "Baustelle weit weg", status: "erledigt", antwort: "Caddy ab Montag", createdAt: "2026-11-09T07:00:00Z" },
    { id: "a-fremd", maId: "m-2", maName: "Bert Probe", grund: "eigener Grund", status: "offen", createdAt: "2026-11-09T08:00:00Z" }],
};
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const liest = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return JSON.parse(z[0].value);
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
  return r && r.value != null ? JSON.parse(r.value) : null;
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'anna@ba05.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@ba05.test', 'mitarbeiter', 'm-1', 'Anna Probe')", [MA1]);
  await q("insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(FUHRPARK)]);
  if (process.env.BA05_MUTANT === "1")
    await q(`update public.app_state_eigen_spec set spec = jsonb_set(spec, '{teile}', (select jsonb_agg(case when t ->> 'feld' in ('ereignisse', 'fahrzeugAnfragen') then t - 'eigen' else t end order by n)
               from jsonb_array_elements(spec -> 'teile') with ordinality x(t, n))) where grundschluessel = 'state:fuhrpark'`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AB2-0 · le MA relit ses signalements Fuhrpark", () => {
  it("① serveur : SA panne et SA demande arrivent, celles de Bert non", async () => {
    const w = await liest(MA1, "state:fuhrpark");
    expect((w.ereignisse || []).map((e) => e.id)).toEqual(["p-eigen"]);
    expect((w.fahrzeugAnfragen || []).map((a) => a.id)).toEqual(["a-eigen"]);
  });
  it("② module : meineMeldungen rend le statut et la réponse, dans les mots du MA", async () => {
    const w = await liest(MA1, "state:fuhrpark");
    const m = meineMeldungen(w, { maId: "m-1", maName: "Anna Probe" });
    expect(m.pannen.map((p) => [p.beschreibung, p.status])).toEqual([["Reifen platt", "Kosten geschätzt"]]);
    expect(m.anfragen.map((a) => [a.status, a.antwort])).toEqual([["erledigt", "Caddy ab Montag"]]);
    // un profil Dispo lit tout : le filtre du module garde « les siennes »
    expect(meineMeldungen(FUHRPARK, { maId: "m-1" }).pannen.map((p) => p.id)).toEqual(["p-eigen"]);
    expect(meineMeldungen(FUHRPARK, {}).pannen).toEqual([]);
  });
});
