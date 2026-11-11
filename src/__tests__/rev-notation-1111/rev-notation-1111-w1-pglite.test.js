// ============================================================
//  REVUE 33 · notation (11.11.2026) — W1, tranché par le coordinateur.
//  Le check-in du compte Mitarbeiter dépose toujours sa proposition : le
//  serveur pose le delta (20261107132500). Quand ce delta vaut 0 (tolérance,
//  ponctualité désactivée) la proposition restait, avec sa cloche à trancher.
//  Migration 20261111331100 : le serveur l'écarte — derrière l'interrupteur
//  read_from["notation:vorschlag_null_weglassen"] = "an", STANDARD AUS.
//  Toutes migrations jouées (pglite). Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U = (n) => `00000000-0000-4000-8000-0000000b3${String(n).padStart(3, "0")}`;
const MA1 = U(1);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);

const SONST = { antraege: [], checkins: [
  { id: "ci-tol", mitarbeiterId: "ma-1", am: "2026-11-07T07:03:00Z", minuten: 3, stufe: "verspaetet" },   // dans la tolérance (5 min) → 0
  { id: "ci-spaet", mitarbeiterId: "ma-1", am: "2026-11-08T07:40:00Z", minuten: 40, stufe: "verspaetet" },
  { id: "ci-da", mitarbeiterId: "ma-1", am: "2026-11-09T06:58:00Z", minuten: 0, stufe: "puenktlich" },
] };
const ALT = { id: "v-0", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "vorgeschlagen", delta: -2, minutenVerspaetung: 10, refId: "ci-0", notiz: "Check-in: 10 Min. später" };
const reset = async (regeln = { startwert: 100 }) => {
  await q("update public.app_state set value = $1, version = 1 where key = 'state:notation'",
    [JSON.stringify({ bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [ALT], regeln })]);
  await q("update public.app_state set value = $1, version = 1 where key = 'state:sonstige_antraege'", [JSON.stringify(SONST)]);
};
const schalter = async (wert) => {
  const alt = (await q("select value from public.app_config where key = 'read_from'"))[0];
  const v = { ...((alt && alt.value) || {}) };
  if (wert == null) delete v["notation:vorschlag_null_weglassen"]; else v["notation:vorschlag_null_weglassen"] = wert;
  await q("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(v)]);
};
const vorschlag = (id, refId) => ({ id, mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "vorgeschlagen",
  delta: 0, minutenVerspaetung: 0, refTabelle: "checkins", refId, notiz: "Check-in: pünktlich", createdAt: "2026-11-07T07:40:00Z" });
const telefon = async (sub, neu) => {
  const p = await eigen(sub, "state:notation");
  const S = { bewertungEreignisse: [], stellungnahmen: [], regeln: null, notenVorschlaege: [], ...p.value };
  return fehler(schreibt(sub, "state:notation", { ...S, notenVorschlaege: [...S.notenVorschlaege, neu] }, p.version));
};
const ids = async () => (await voll("state:notation")).notenVorschlaege.map((x) => x.id);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma-1@rev.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma-1@rev.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  for (const k of ["state:notation", "state:sonstige_antraege"])
    await q("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do nothing", [k]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("REV33 · W1 — la proposition à 0 point du téléphone", () => {
  it("interrupteur AUS (standard, absent) : rien ne change — la proposition à 0 reste", async () => {
    await reset(); await schalter(null);
    expect(await telefon(MA1, vorschlag("v-1", "ci-tol"))).toBeNull();
    expect(await ids()).toEqual(["v-0", "v-1"]);
    expect((await voll("state:notation")).notenVorschlaege[1].delta).toBe(0);
  });
  it("interrupteur AUS écrit en toutes lettres (« aus ») : pareil", async () => {
    await reset(); await schalter("aus");
    expect(await telefon(MA1, vorschlag("v-1", "ci-tol"))).toBeNull();
    expect(await ids()).toEqual(["v-0", "v-1"]);
  });
  it("interrupteur « an » : dans la tolérance → l'écriture passe, aucune proposition n'entre", async () => {
    await reset(); await schalter("an");
    expect(await telefon(MA1, vorschlag("v-1", "ci-tol"))).toBeNull();
    expect(await ids()).toEqual(["v-0"]);
    expect((await voll("state:notation")).notenVorschlaege[0]).toEqual(ALT);
  });
  it("interrupteur « an » : ponctualité désactivée au barème → ni bonus ni malus, rien n'entre", async () => {
    await reset({ startwert: 100, aktiv: { puenktlichkeit: false } }); await schalter("an");
    expect(await telefon(MA1, vorschlag("v-2", "ci-spaet"))).toBeNull();
    expect(await telefon(MA1, vorschlag("v-3", "ci-da"))).toBeNull();
    expect(await ids()).toEqual(["v-0"]);
  });
  it("interrupteur « an » : un vrai retard (−5) et un check-in à l'heure (+1) se proposent comme avant", async () => {
    await reset(); await schalter("an");
    expect(await telefon(MA1, vorschlag("v-4", "ci-spaet"))).toBeNull();
    expect(await telefon(MA1, vorschlag("v-5", "ci-da"))).toBeNull();
    const l = (await voll("state:notation")).notenVorschlaege;
    expect(l.map((x) => [x.id, x.delta])).toEqual([["v-0", -2], ["v-4", -5], ["v-5", 1]]);
  });
  it("interrupteur « an » : les refus restent des refus (check-in inconnu → 42501)", async () => {
    await reset(); await schalter("an");
    const e = await telefon(MA1, vorschlag("v-6", "ci-x"));
    expect(e && e.code).toBe("42501");
    await schalter(null);
  });
});
