// ============================================================
//  r35 (27.10.2026) — NACHZUG : DIE DREI SCHWESTERSCHLÜSSEL DER
//  FAHRGEMEINSCHAFT (Migration 20261029180700, Koordination Punkt 3).
//
//  Gemessen vor dem Nachzug : das MA-Konto las state:fahrgemeinschaft,
//  _vorschlaege und _probleme GANZ (Namen, Abfahrtsorte, Problemtexte).
//   ① je Schlüssel : kein fremder Name, über beide Lesewege ; das Eigene bleibt ;
//   ② ROT OHNE DEN FIX : ohne die Migration liest das MA-Konto die Fremden ;
//   ③ Problem melden über die Part : hängt an, kein fremdes verloren ;
//   ④ die Disposition liest unverändert ganz.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql";
const MA1 = "00000000-0000-4000-8000-0000035c0001";
const MASTER = "00000000-0000-4000-8000-0000035c0002";
const FREMD = ["Bert Beispiel", "Carla Clever", "Bertweg 5", "Carlastr. 9"];

const WERTE = {
  "state:fahrgemeinschaft": { fahrten: [
    { id: "f1", datum: "2026-10-28", baustelle: "Nord", abfahrtOrt: "Annaplatz 1", fahrerId: "m-1", fahrerName: "Anna Muster", plaetze: 3, mitfahrer: [] },
    { id: "f2", datum: "2026-10-28", baustelle: "Süd", abfahrtOrt: "Bertweg 5", fahrerId: "m-2", fahrerName: "Bert Beispiel", plaetze: 3,
      mitfahrer: [{ maId: "m-3", name: "Carla Clever" }] },
    { id: "f3", datum: "2026-10-29", baustelle: "Ost", abfahrtOrt: "Carlastr. 9", fahrerId: "m-3", fahrerName: "Carla Clever", plaetze: 2,
      mitfahrer: [{ maId: "m-1", name: "Anna Muster" }] }] },
  "state:fahrgemeinschaft_vorschlaege": { vorschlaege: [
    { id: "v1", datum: "2026-10-28", baustelle: "Süd", fahrer: { maId: "m-2", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-3", name: "Carla Clever" }] }],
    stand: "2026-10-27T08:00:00Z" },
  "state:fahrgemeinschaft_probleme": { probleme: [
    { id: "p1", fgId: "f1", typ: "sonstiges", text: "Anna Muster (Nord 2026-10-28): Reifen", status: "offen", von: "Anna Muster" },
    { id: "p2", fgId: "f2", typ: "sonstiges", text: "Bert Beispiel (Süd 2026-10-28): Carla Clever krank", status: "offen", von: "Bert Beispiel" }] },
};
// Was vom Eigenen bleiben muss.
const EIGEN = { "state:fahrgemeinschaft": ["f1", "f3"], "state:fahrgemeinschaft_vorschlaege": [], "state:fahrgemeinschaft_probleme": ["p1"] };
const ids = (key, w) => (w[{ "state:fahrgemeinschaft": "fahrten", "state:fahrgemeinschaft_vorschlaege": "vorschlaege", "state:fahrgemeinschaft_probleme": "probleme" }[key]] || []).map((e) => e.id);
const zaehle = (wert) => { const s = JSON.stringify(wert ?? null); return FREMD.filter((n) => s.includes(n)); };
// Ausnahme wie E9 : in der EIGENEN Mitfahrt (f3) stehen, wer mich fährt und wo ich einsteige.
const ERLAUBT = { "state:fahrgemeinschaft": ["Carla Clever", "Carlastr. 9"], "state:fahrgemeinschaft_vorschlaege": [], "state:fahrgemeinschaft_probleme": [] };

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // S1 (03.11.2026) : le contre-factuel « sans le fix » se mesure aussi sans 20261103180290 (EIN),
  // qui ferme à lui seul la lecture MA hors liste blanche (2e barrière, banc s1/).
  for (const f of migrationsListe()) if (mitFix || (f !== MIGRATION && f !== "20261103180290_s1_schalter_ein.sql")) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'anna@r35c.test'), ($2, 'master@r35c.test')", [MA1, MASTER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@r35c.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@r35c.test', 'dispo', 'master')", [MASTER]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, { id: "m-3", name: "Carla Clever" }] })]);
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [k, JSON.stringify(v)]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  /** Was das Konto liest : die Zeile, sonst die Part (wie supabase.js#get). */
  const liest = (sub, key) => als(sub, async () => {
    const z = await q("select value, version from public.app_state where key = $1", [key]);
    if (z.length) return { wert: JSON.parse(z[0].value), version: Number(z[0].version), ganz: true };
    const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
    return r && r.value != null ? { wert: JSON.parse(r.value), version: Number(r.version), ganz: false } : null;
  });
  const tuer = (sub, key) => als(sub, async () => {
    const [z] = await q("select value, da from public.kv_tabellen_lesen($1::text[])", [[key]]);
    return z && z.da ? JSON.parse(z.value) : null;
  });
  const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
  return { db, q, als, liest, tuer, voll };
}

let A, OHNE;
beforeAll(async () => { [A, OHNE] = await Promise.all([bauen(true), bauen(false)]); }, 600000);
afterAll(async () => { if (A) await A.db.close(); if (OHNE) await OHNE.db.close(); });

describe("r35 Nachzug · Fahrgemeinschaft-Schwesterschlüssel", () => {
  for (const key of Object.keys(WERTE)) {
    it(`① ${key} : kein fremder Name, über beide Lesewege ; das Eigene bleibt`, async () => {
      const r = await A.liest(MA1, key);
      expect(r, key).toBeTruthy();
      expect(r.ganz).toBe(false);
      expect(zaehle(r.wert)).toEqual(ERLAUBT[key]);
      expect(ids(key, r.wert)).toEqual(EIGEN[key]);
      const t = await A.tuer(MA1, key);
      expect(zaehle(t)).toEqual(ERLAUBT[key]);
      expect(ids(key, t)).toEqual(EIGEN[key]);
    });
  }

  it("① f3 : die eigene Mitfahrt bleibt ganz ; Berts Fahrt (f2) fehlt ganz", async () => {
    const r = await A.liest(MA1, "state:fahrgemeinschaft");
    const f = WERTE["state:fahrgemeinschaft"].fahrten;
    expect(r.wert).toEqual({ fahrten: [f[0], f[2]] });
  });

  it("② ROT OHNE DEN FIX : ohne die Migration liest das MA-Konto die Fremden, je Schlüssel", async () => {
    for (const key of Object.keys(WERTE)) {
      const r = await OHNE.liest(MA1, key);
      expect(zaehle(r && r.wert).length, key).toBeGreaterThan(ERLAUBT[key].length);
    }
  });

  it("③ Problem melden über die Part : hängt an, das fremde bleibt", async () => {
    const key = "state:fahrgemeinschaft_probleme";
    const r = await A.liest(MA1, key);
    const neu = { probleme: [...r.wert.probleme, { id: "p9", fgId: "f3", typ: "passagier_offen", text: "Anna Muster (Ost 2026-10-29): verspätet", status: "offen", von: "Anna Muster" }] };
    await A.als(MA1, () => A.q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(neu), r.version]));
    expect((await A.voll(key)).probleme.map((p) => p.id)).toEqual(["p1", "p2", "p9"]);
    expect((await A.voll(key)).probleme[1]).toEqual(WERTE[key].probleme[1]);
  });

  it("③b ein fremdes Problem fälschen geht nicht durch (trg_15 bleibt Richter)", async () => {
    const key = "state:fahrgemeinschaft_probleme";
    const r = await A.liest(MA1, key);
    const neu = { probleme: [...r.wert.probleme, { id: "p8", typ: "sonstiges", text: "falsch", status: "offen", von: "Bert Beispiel" }] };
    let fehler = null;
    try { await A.als(MA1, () => A.q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(neu), r.version])); } catch (e) { fehler = e; }
    expect(fehler).toBeTruthy();
    expect((await A.voll(key)).probleme.map((p) => p.id)).not.toContain("p8");
  });

  it("④ die Disposition (master) liest unverändert ganz", async () => {
    for (const key of Object.keys(WERTE)) {
      const r = await A.liest(MASTER, key);
      expect(r.ganz, key).toBe(true);
      expect(r.wert, key).toEqual(await A.voll(key));
    }
  });
});
