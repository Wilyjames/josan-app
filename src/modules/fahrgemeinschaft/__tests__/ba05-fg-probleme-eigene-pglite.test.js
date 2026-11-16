// ============================================================
//  BA-05 · VT2609 AB-11 (part FG) — « mes signalements » Fahrgemeinschaft (le droit existe déjà : projecteur fg_probleme, par le nom `von`) : le DROIT SERVEUR,
//  prouvé par le vrai chemin de lecture (app_state sous RLS, sinon
//  app_state_eigen_lesen, comme supabase.js#get), toutes les migrations.
//  Le MA lit SES pannes et SES demandes de véhicule, jamais celles d'un autre.
//  Puis la lecture du module (`meineMeldungen`) les rend. DONNÉES INVENTÉES.
//  Contre-preuve : BA05_MUTANT=1 ôte la part MA de la clé → ① tombe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { meineFgMeldungen } from "../meineMeldungen.js";

const MA1 = "00000000-0000-4000-8000-0000000ba511";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const PROBLEME = { probleme: [
  { id: "pr-eigen", fgId: "fg1", typ: "passagier_offen", text: "Ich komme nicht zum Treffpunkt", status: "offen", von: "Anna Probe", ts: "2026-11-10T07:00:00Z" },
  { id: "pr-fremd", fgId: "fg1", typ: "sonstiges", text: "Bert: Fahrer zu spät", status: "offen", von: "Bert Probe", ts: "2026-11-10T08:00:00Z" },
  { id: "pr-dispo", fgId: "fg2", typ: "adresse_pruefen", text: "Adresse prüfen", status: "geklaert", von: "Einsatzleitung", ts: "2026-11-09T08:00:00Z" }] };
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
  await q("insert into auth.users (id, email) values ($1, 'anna@ba05fg.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@ba05fg.test', 'mitarbeiter', 'm-1', 'Anna Probe')", [MA1]);
  await q("insert into public.app_state (key, value, version) values ('state:fahrgemeinschaft_probleme', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(PROBLEME)]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Probe" }, { id: "m-2", name: "Bert Probe" }] })]);
  if (process.env.BA05_MUTANT === "1")   // ROUGE prouvé : sans la part « fg_probleme » (r35 180700), rien n'arrive
    await q("delete from public.app_state_eigen_spec where grundschluessel = 'state:fahrgemeinschaft_probleme'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AB-11 (FG) · le MA relit SON signalement", () => {
  it("① serveur (projecteur fg_probleme, r35 20261029180700) : son cas arrive, ceux de Bert et de la Dispo non", async () => {
    const w = await liest(MA1, "state:fahrgemeinschaft_probleme");
    expect(((w && w.probleme) || []).map((p) => p.id)).toEqual(["pr-eigen"]);
  });
  it("② module : meineFgMeldungen rend son cas, en clair, pour un profil qui lit tout", () => {
    const m = meineFgMeldungen(PROBLEME.probleme, { maName: "Anna Probe" });
    expect(m.map((p) => [p.id, p.status, p.art])).toEqual([["pr-eigen", "offen", "Passagier ohne Lösung"]]);
    expect(meineFgMeldungen(PROBLEME.probleme, {})).toEqual([]);
  });
});
