// ============================================================
//  M3 vague 4 · G4 point 2 (30.11.2026, L6) — l'exemption Widerruf de fuhrpark_protokoll_pflicht ne vaut que pour le
//  DERNIER protocole non révoqué du véhicule (20261130198100), comme repository.js#protokollWiderrufen (« Für dieses
//  Fahrzeug gibt es ein neueres Protokoll »). PGlite, toutes les migrations, droits de production.
//  Un seul monde : SANS 198100 (le corps de prod 196200, le rouge), puis AVEC. G4_OHNE=1 : la migration n'est pas posée.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const M = "20261130198100_g4_widerruf_letztes_protokoll.sql";
const SPAETER = ["20261130198400_g4_tuev_periode_bearbeiten.sql"];   // redéfinit la même fonction : hors du monde
const PROD_MD5 = "b93c29ad74bcdac20f2221b7903ed164";
const K = "state:fuhrpark", KV = "state:verwaltung";
const P = (o) => ({ fahrzeugId: "F1", kennzeichen: "X-G 4", zustand: "gut", km: 1000, ts: "2026-11-01T08:00:00.000Z", unterschriftId: "sig-1", ...o });
const FZ = [{ id: "F1", kennzeichen: "X-G 4", mitarbeiterId: "ma-gut" }, { id: "F2", kennzeichen: "X-G 5", mitarbeiterId: null }];
const FS = { "ma-alt": { nummer: "A1", gueltigBis: "2020-01-01" } };
const fz = (an) => FZ.map((f) => (f.id === "F2" ? { ...f, mitarbeiterId: an } : f));
const RUECK = P({ id: "pr", fahrzeugId: "F2", art: "rueckgabe", maId: "ma-alt", mitarbeiterIdVorher: "ma-alt" });
const UEB2 = P({ id: "pu2", fahrzeugId: "F2", art: "uebernahme", maId: "ma-gut", mitarbeiterIdVorher: null, ts: "2026-11-10T08:00:00.000Z" });
const RUECK2 = P({ id: "pr2", fahrzeugId: "F2", art: "rueckgabe", maId: "ma-gut", mitarbeiterIdVorher: "ma-gut", ts: "2026-11-12T08:00:00.000Z" });
const welt = (protokolle, an) => ({ fahrzeuge: fz(an), protokolle, fuehrerscheine: FS, zuordnungen: [] });
const wid = (p) => ({ ...p, widerrufen: true, widerrufGrund: "falsch erfasst" });
// [vorher, nachher, attendu AVEC sous AN]
const FAELLE = {
  "légitime · Widerruf de la dernière Rückgabe (main d'avant expirée)": [welt([RUECK], null), welt([wid(RUECK)], "ma-alt"), "ok"],
  "légitime · Widerruf de la dernière Übernahme, rendu à personne": [welt([RUECK, UEB2], "ma-gut"), welt([RUECK, wid(UEB2)], null), "ok"],
  "légitime · le PV plus loin est déjà révoqué : celui-ci est le dernier non révoqué": [welt([RUECK, wid(UEB2)], null), welt([wid(RUECK), wid(UEB2)], "ma-alt"), "ok"],
  "légitime · PV d'un AUTRE véhicule plus loin dans la liste": [welt([RUECK, P({ id: "x1", fahrzeugId: "F1", art: "uebernahme", maId: "ma-gut" })], null), welt([wid(RUECK), P({ id: "x1", fahrzeugId: "F1", art: "uebernahme", maId: "ma-gut" })], "ma-alt"), "ok"],
  "FORGÉ · Widerruf d'une Rückgabe ANCIENNE (une Übernahme plus récente existe)": [welt([RUECK, UEB2], "ma-gut"), welt([wid(RUECK), UEB2], "ma-alt"), "fs"],
  "FORGÉ · Widerruf d'une Rückgabe ANCIENNE, deux PV plus récents": [welt([RUECK, UEB2, RUECK2], null), welt([wid(RUECK), UEB2, RUECK2], "ma-alt"), "fs"],
  "FORGÉ · le PV plus récent porte widerrufen: 0 (faux en JS)": [welt([RUECK, { ...UEB2, widerrufen: 0 }], "ma-gut"), welt([wid(RUECK), { ...UEB2, widerrufen: 0 }], "ma-alt"), "fs"],
};
const ERWARTET = Object.fromEntries(Object.entries(FAELLE).map(([k, [, , e]]) => [k, e]));
let db, rot, aus, md5Rot;
const schalter = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"fuhrpark:fs_sperre_server_1130": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"fuhrpark:fs_sperre_server_1130": "an"}'::jsonb`
  : `update public.app_config set value = value - 'fuhrpark:fs_sperre_server_1130' where key = 'read_from'`);
async function schreibe(vorher, nachher) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [K, JSON.stringify(vorher)]);
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KV, JSON.stringify({ maDokumente: [] })]);
    return await als(db, "fuhrpark", async () => {
      await db.exec("savepoint s");
      try {
        const r = await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(nachher), K]);
        return r.affectedRows === 0 ? "0 Zeilen" : "ok";
      } catch (e) {
        await db.exec("rollback to savepoint s");
        return e.code === "42501" ? (/abgelaufen seit 01\.01\.2020/.test(e.message) ? "fs" : e.message) : e.code + " " + e.message;
      }
    });
  } finally { await db.exec("rollback"); }
}
async function matrix() { const o = {}; for (const [k, [v, n]] of Object.entries(FAELLE)) o[k] = await schreibe(v, n); return o; }
const prosrcMd5 = async () => (await db.query("select md5(prosrc) m from pg_proc where proname = 'fuhrpark_protokoll_pflicht'")).rows[0].m;
const attr = async () => (await db.query("select prosecdef, proconfig::text cfg, proacl::text acl from pg_proc where proname = 'fuhrpark_protokoll_pflicht'")).rows[0];
let attrRot;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M, ...SPAETER] });
  md5Rot = await prosrcMd5(); attrRot = await attr();
  await schalter(true);
  rot = await matrix();
  await schalter(false);
  aus = await matrix();
  if (process.env.G4_OHNE !== "1") { await spielen(db, M); await spielen(db, M); }   // rejouable
}, 600000);
afterAll(async () => { await db?.close(); });

describe("G4 · 2 (L6) — l'exemption Widerruf ne vaut que pour le dernier protocole du véhicule", () => {
  it("le monde SANS porte le corps de production (md5 prosrc b93c29ad…)", () => {
    expect(md5Rot).toBe(PROD_MD5);
  });
  it("SANS 198100 (rouge mesuré) : le Widerruf d'un PV ancien ouvre l'exemption — le véhicule part chez un permis expiré", () => {
    for (const k of Object.keys(FAELLE).filter((x) => x.startsWith("légitime"))) expect([k, rot[k]]).toEqual([k, "ok"]);
    expect(rot["FORGÉ · Widerruf d'une Rückgabe ANCIENNE (une Übernahme plus récente existe)"]).toBe("ok");
  });
  it("AVEC, AN : légitimes ok, Widerruf d'un PV ancien jugé comme toute Zuordnung (42501 « abgelaufen »)", async () => {
    await schalter(true);
    expect(await matrix()).toEqual(ERWARTET);
  });
  it("AVEC, AUS : rien n'est jugé hors la signature — tout passe, comme avant", async () => {
    await schalter(false);
    const m = await matrix();
    expect(m).toEqual(aus);
    expect(Object.values(m).every((v) => v === "ok")).toBe(true);
  });
  it("droits et attributs identiques ; md5 du fichier ; l'inverse rend le corps de production", async () => {
    expect(await attr()).toEqual(attrRot);
    const neu = await prosrcMd5();
    expect(neu).not.toBe(PROD_MD5);
    expect(fs.readFileSync("supabase/migrations/" + M, "utf8")).toContain(neu);
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261130198100_g4_widerruf_letztes_protokoll_inverse.sql", "utf8")));
    expect(await prosrcMd5()).toBe(PROD_MD5);
    expect(await attr()).toEqual(attrRot);
  });
});
