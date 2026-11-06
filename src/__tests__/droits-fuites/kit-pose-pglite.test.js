// ============================================================
//  DROITS-FUITES · KIT DE POSE (06.11.2026) — le banc du kit, sur PGlite.
//  Il joue la pose comme en prod : un monde AVANT le lot (toutes les autres
//  migrations, puis le seed = des données déjà là), puis les 6 fichiers dans
//  l'ordre de REIHE, puis les contrôles en lecture seule et le md5 attendu.
//  Ensuite : rejeu (idempotence), mauvais ordre (120100 après 120500) VU par le
//  kit, et le Notschalter B1.
//  140300 (anrufen) : si elle est dans l'arbre, le monde « avant » la saute
//  aussi (sa garde exige 120500, Z-1), et la pose la joue JUSTE APRÈS le lot,
//  comme le kit (K-1) ; le contrôle 5 « m6 » est alors jugé. Sans elle, il ne
//  l'est pas. Les contrôles passent par lectureSeule (mi-K1), comme en prod.
//  Ce que PGlite ne peut pas montrer : le registre (contrôle 1, rempli par
//  migration-anwenden).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import {
  REIHE, planPruefen, dateiVon, kontrollenAusfuehren, kontrollUrteil, md5Vergleich, MD5_DATEI, lotFunktionen, md5Sql,
  lectureSeule, letztesErgebnis,
} from "../../../scripts/pose/droits-fuites-kit.mjs";

const LOT = REIHE.filter((z) => z.lot === "droits-fuites").map((z) => dateiVon(z.version));
const F140300 = dateiVon("20261106140300");                // null si 140300 n'est pas dans l'arbre
const mit140300 = Boolean(F140300);
let db;

/** Comme le kit : le lot dans l'ordre, puis 140300 juste après s'il est là. */
const poser = async (liste) => { for (const f of liste) await spielen(db, f); if (mit140300) await spielen(db, F140300); };
const lesen = async (q) => letztesErgebnis((await db.exec(lectureSeule(q))).map((r) => r.rows));
const kontrollen = () => kontrollenAusfuehren(lesen);
const urteil = async () => kontrollUrteil(await kontrollen(), { mit140300, registre: false });
const md5ab = async () => md5Vergleich(await lesen(md5Sql(lotFunktionen())), JSON.parse(fs.readFileSync(MD5_DATEI, "utf8")), { mit140300 });
const zeile = async (praefix) => (await kontrollen()).find((z) => String(z.controle).startsWith(praefix));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!LOT.includes(f) && f !== F140300) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("DROITS-FUITES · kit de pose", () => {
  it("plan : 7 fichiers, ordre numérique, 120100 et 120300 avant 120500, 120510 après ; 140300 vue présente ou absente", () => {
    const p = planPruefen();
    expect(p.fehler).toEqual([]);
    expect(LOT.every(Boolean)).toBe(true);
    expect(LOT).toHaveLength(7);
    expect(LOT).not.toContain(F140300);
    expect(p.ohne140300).toBe(!mit140300);
    expect(lotFunktionen()).toContain("glocke_meldungen");
  });

  it("avant la pose : les contrôles ROUGISSENT (le kit voit l'absence du lot)", async () => {
    const ab = await urteil();
    expect(ab.length).toBeGreaterThan(10);
    expect(ab.map((z) => z.controle)).toContain("requête 7 en erreur");   // le contrôle 7 appelle 120500
    expect(ab.filter((z) => String(z.controle).startsWith("10 greffe"))).toHaveLength(7);   // mi-K2 : aucune greffe avant
    expect((await md5ab()).length).toBeGreaterThan(10);
  }, 300000);

  it("mi-K1 : la forme des contrôles rend le résultat de la requête et refuse toute écriture", async () => {
    expect(await lesen("select 41 + 1 as x;")).toEqual([{ x: 42 }]);
    await expect(db.exec(lectureSeule("insert into public.app_config (key, value) values ('df-kit-sonde', '1'::jsonb)")))
      .rejects.toThrow(/read-only transaction/);
    expect((await db.query("select count(*)::int as n from public.app_config where key = 'df-kit-sonde'")).rows[0].n).toBe(0);
    expect(letztesErgebnis([{ a: 1 }])).toEqual([{ a: 1 }]);              // l'API ne rend que le dernier résultat
    expect(letztesErgebnis([[], [{ a: 1 }]])).toEqual([{ a: 1 }]);        // ou la liste des résultats
  });

  it("pose dans l'ordre du kit, sur des données déjà là : contrôles et md5 conformes", async () => {
    await poser(LOT);
    expect(await urteil()).toEqual([]);
    expect(await md5ab()).toEqual([]);
    const greffes = (await kontrollen()).filter((z) => String(z.controle).startsWith("10 greffe"));
    expect(greffes.map((z) => z.obtenu)).toEqual(Array(7).fill(true));              // mi-K2 : les 7 greffes vues
    expect((await kontrollen()).some((z) => z.controle === "5 glocke_meldungen m6 anrufen (après 140300)" && z.obtenu === true))
      .toBe(mit140300);
  }, 600000);

  it("rejeu des 7 fichiers (et de 140300) : sans erreur, mêmes contrôles, mêmes md5", async () => {
    await poser(LOT);
    expect(await urteil()).toEqual([]);
    expect(await md5ab()).toEqual([]);
  }, 600000);

  it("mauvais ordre (120100 rejouée APRÈS 120500) : le kit le voit — contrôle 5 et md5 de glocke_zurueckziehen", async () => {
    await spielen(db, LOT[1]);
    const ab = await urteil();
    expect(ab.map((z) => z.controle)).toContain("5 glocke_zurueckziehen masque des pièces");
    expect((await md5ab()).map((a) => a.sig)).toContain("glocke_zurueckziehen(p_ids text[])");
    await poser([LOT[5]]);                           // 120500 la redéfinit (puis 140300 re-posée) : retour au conforme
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
