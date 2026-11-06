// ============================================================
//  DROITS-FUITES · KIT DE POSE (06.11.2026) — le banc du kit, sur PGlite.
//  Il joue la pose comme en prod : un monde AVANT le lot (toutes les autres
//  migrations, puis le seed = des données déjà là), puis les 6 fichiers dans
//  l'ordre de REIHE, puis les contrôles en lecture seule et le md5 attendu.
//  Ensuite : rejeu (idempotence), mauvais ordre (120100 après 120500) VU par le
//  kit, et le Notschalter B1.
//  Ce que PGlite ne peut pas montrer : le registre (contrôle 1, rempli par
//  migration-anwenden) et le m6 de 140200/140300 (fichiers d'anrufen).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import {
  REIHE, planPruefen, dateiVon, kontrollenAusfuehren, kontrollUrteil, md5Pglite, md5Vergleich, MD5_DATEI, lotFunktionen,
} from "../../../scripts/pose/droits-fuites-kit.mjs";

const LOT = REIHE.filter((z) => z.lot === "droits-fuites").map((z) => dateiVon(z.version));
let db;

const kontrollen = () => kontrollenAusfuehren(async (q) => (await db.query(q)).rows);
const urteil = async () => kontrollUrteil(await kontrollen(), { mit140300: false, registre: false });
const md5ab = async () => md5Vergleich(await md5Pglite(db), JSON.parse(fs.readFileSync(MD5_DATEI, "utf8")));
const zeile = async (praefix) => (await kontrollen()).find((z) => String(z.controle).startsWith(praefix));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!LOT.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("DROITS-FUITES · kit de pose", () => {
  it("plan : 7 fichiers, ordre numérique, 120100 et 120300 avant 120500, 120510 après ; 140300 absente → signalée", () => {
    const p = planPruefen();
    expect(p.fehler).toEqual([]);
    expect(LOT.every(Boolean)).toBe(true);
    expect(LOT).toHaveLength(7);
    expect(p.ohne140300).toBe(true);
    expect(lotFunktionen()).toContain("glocke_meldungen");
  });

  it("avant la pose : les contrôles ROUGISSENT (le kit voit l'absence du lot)", async () => {
    const ab = await urteil();
    expect(ab.length).toBeGreaterThan(10);
    expect(ab.map((z) => z.controle)).toContain("requête 7 en erreur");   // le contrôle 7 appelle 120500
    expect((await md5ab()).length).toBeGreaterThan(10);
  }, 300000);

  it("pose dans l'ordre du kit, sur des données déjà là : contrôles et md5 conformes", async () => {
    for (const f of LOT) await spielen(db, f);
    expect(await urteil()).toEqual([]);
    expect(await md5ab()).toEqual([]);
  }, 600000);

  it("rejeu des 7 fichiers : sans erreur, mêmes contrôles, mêmes md5", async () => {
    for (const f of LOT) await spielen(db, f);
    expect(await urteil()).toEqual([]);
    expect(await md5ab()).toEqual([]);
  }, 600000);

  it("mauvais ordre (120100 rejouée APRÈS 120500) : le kit le voit — contrôle 5 et md5 de glocke_zurueckziehen", async () => {
    await spielen(db, LOT[1]);
    const ab = await urteil();
    expect(ab.map((z) => z.controle)).toContain("5 glocke_zurueckziehen masque des pièces");
    expect((await md5ab()).map((a) => a.sig)).toContain("glocke_zurueckziehen(p_ids text[])");
    await spielen(db, LOT[5]);                       // 120500 la redéfinit : retour au conforme
    expect(await urteil()).toEqual([]);
    expect(await md5ab()).toEqual([]);
  }, 600000);

  it("Notschalter B1 (DML, sans DDL) : la part « ma » des 7 clés tombe, le reste du lot tient", async () => {
    await db.exec(`update public.app_state_eigen_spec set spec = spec - 'ma'
      where grundschluessel in ('state:ist','state:conf','state:conf2','state:verf','state:wa','state:qualis','state:durchfuehrung');
      delete from public.app_state_eigen_spec where spec = '{}'::jsonb;`);
    expect((await zeile("6 eigen_spec part ma")).obtenu).toBe(0);
    expect((await zeile("6 verwaltung part dispo")).obtenu).toBe(1);
    expect(await md5ab()).toEqual([]);
  }, 300000);
});
