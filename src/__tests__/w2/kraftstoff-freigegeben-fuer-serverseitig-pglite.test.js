// ============================================================
//  27.10.2026 — ENTSCHEID DES INHABERS (Kraftstoff 3), SERVERSEITIG.
//  Migration 20261027100000 : un Tankbeleg dont la demande porte
//  `freigegebenFuer` ne se rattache qu'aux chantiers de ces Schichten, même
//  quand l'écriture de 'state:tankbelegzuordnung' contourne le client.
//  Ce banc joue toutes les migrations sur PGlite, pose la demande dans
//  'state:fuelreq', puis écrit la carte des rattachements.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const W = "26.10-01.11.26";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setze = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const karte = async () => JSON.parse((await q("select value from public.app_state where key = 'state:tankbelegzuordnung'"))[0]?.value || "{}");

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

beforeEach(async () => {
  await q("delete from public.app_state where key in ('state:fuelreq', 'state:tankbelegzuordnung')");
  await setze("state:fuelreq", {
    anfragen: [
      { id: "a-eng", status: "angenommen", freigegebenFuer: [`${W}_0_1`] },
      { id: "a-frei", status: "angenommen", freigegebenFuer: null },
    ],
    transaktionen: [{ id: "tx-eng", anfrageId: "a-eng" }, { id: "tx-frei", anfrageId: "a-frei" }],
    belege: [{ id: "b-eng", transaktionId: "tx-eng" }, { id: "b-frei", transaktionId: "tx-frei" },
      { id: "b-pf", transaktionId: null, direkt: true }],
  });
});

describe("trg_10_tankbeleg_freigabe — der Server hält freigegebenFuer", () => {
  it("die freigegebene Baustelle geht durch, eine andere wird mit 23514 abgelehnt", async () => {
    await setze("state:tankbelegzuordnung", { "b-eng": { baustelleKey: `${W}|0`, baustelle: "Dom" } });
    expect((await karte())["b-eng"].baustelleKey).toBe(`${W}|0`);
    let fehler = null;
    try { await setze("state:tankbelegzuordnung", { "b-eng": { ziele: [{ baustelleKey: `${W}|1`, baustelle: "Bahnhof" }] } }); }
    catch (e) { fehler = e; }
    expect(fehler && fehler.code).toBe("23514");
    expect(String(fehler && fehler.message)).toMatch(/nur für die freigegebenen Baustellen/);
    expect((await karte())["b-eng"].baustelleKey, "die Karte bleibt, wie sie war").toBe(`${W}|0`);
  });

  it("ohne Liste, für Postfach-Belege und für unveränderte Einträge wird nichts eingeschränkt", async () => {
    await setze("state:tankbelegzuordnung", {
      "b-frei": { baustelleKey: `${W}|7` }, "b-pf": { baustelleKey: `${W}|8` } });
    // Eine Altlast neben der Freigabe — unverändert — blockiert das Schreiben eines anderen Belegs nicht.
    await q(`alter table public.app_state disable trigger trg_10_tankbeleg_freigabe`);
    await setze("state:tankbelegzuordnung", { ...(await karte()), "b-eng": { baustelleKey: `${W}|1` } });
    await q(`alter table public.app_state enable trigger trg_10_tankbeleg_freigabe`);
    await setze("state:tankbelegzuordnung", { ...(await karte()), "b-frei": { baustelleKey: `${W}|9` } });
    expect((await karte())["b-frei"].baustelleKey).toBe(`${W}|9`);
  });
});
