// ============================================================
//  04.12.2026 · lnb-projekte — la saat 20261204400000_lnb_ansicht_projekte.sql
//  Décision PROPRIÉTAIRE (DECISIONS-PROPRIETAIRE.md, « oui c est neccessaire ») :
//  le LN-Management (ln_manager / lnb) VOIT Projekte, pour atteindre LN-Versand.
//
//  Joue toutes les migrations dans PGlite (en processus, aucune base touchée)
//  SAUF celle-ci, relève role_permissions et rechte_katalog, pose la migration,
//  puis mesure :
//   ① ln_manager a ansicht.projekte (et projekte.select, son couplage) ;
//   ② il n'a ni projekte.insert, ni projekte.update, ni aucun droit d'écrire neuf ;
//   ③ aucun autre rôle, aucun autre droit ne bouge ; le standard du catalogue
//     gagne « lnb » pour ansicht.projekte, et rien d'autre ;
//   ④ une deuxième passe ne change rien ;
//   ⑤ une ligne déjà posée (écran Rechte) reste telle quelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const DIESE = "20261204400000_lnb_ansicht_projekte.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const rechte = async () => (await q("select to_jsonb(r) j from public.role_permissions r order by rolle, permission")).map((x) => JSON.stringify(x.j));
const katalog = async () => (await q("select recht, standard from public.rechte_katalog order by recht")).map((x) => `${x.recht}=${(x.standard || []).join(",")}`);
let vorR, vorK, nachR, nachK;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  expect(liste).toContain(DIESE);
  for (const f of liste) if (f !== DIESE) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  vorR = await rechte(); vorK = await katalog();
  await spielen(db, DIESE);
  nachR = await rechte(); nachK = await katalog();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const hat = async (rolle, permission) => (await q("select 1 from public.role_permissions where rolle = $1 and permission = $2", [rolle, permission])).length === 1;

describe("lnb-projekte · la saat 20261204400000", () => {
  it("① ln_manager voit Projekte : ansicht.projekte et son couplage projekte.select", async () => {
    expect(await hat("ln_manager", "ansicht.projekte")).toBe(true);
    expect(await hat("ln_manager", "projekte.select")).toBe(true);
  });

  it("② aucun droit d'écrire : ni projekte.insert, ni projekte.update, ni rien de neuf hors de la lecture", async () => {
    expect(await hat("ln_manager", "projekte.insert")).toBe(false);
    expect(await hat("ln_manager", "projekte.update")).toBe(false);
    expect(await hat("ln_manager", "schreiben.projekte")).toBe(false);
    const neu = nachR.filter((z) => !vorR.includes(z)).map((z) => JSON.parse(z));
    expect(neu.map((z) => `${z.rolle}|${z.permission}`)).toEqual(["ln_manager|ansicht.projekte"]);
  });

  it("③ aucun autre rôle ni droit ne bouge ; rien n'est retiré ; le standard gagne « lnb » pour ansicht.projekte seulement", () => {
    expect(vorR.filter((z) => !nachR.includes(z))).toEqual([]);
    const geaendert = nachK.filter((z) => !vorK.includes(z));
    expect(geaendert).toHaveLength(1);
    expect(geaendert[0]).toMatch(/^ansicht\.projekte=/);
    expect(geaendert[0].split("=")[1].split(",")).toContain("lnb");
    expect(vorK.filter((z) => !nachK.includes(z)).map((z) => z.split("=")[0])).toEqual(["ansicht.projekte"]);
  });

  it("④ une deuxième passe ne change rien", async () => {
    await spielen(db, DIESE);
    expect(await rechte()).toEqual(nachR);
    expect(await katalog()).toEqual(nachK);
  });

  it("⑤ une ligne déjà posée dans l'écran Rechte reste telle quelle (on conflict do nothing)", async () => {
    const vorher = (await q("select to_jsonb(r) j from public.role_permissions r where rolle = 'ln_manager' and permission = 'ansicht.projekte'")).map((x) => JSON.stringify(x.j));
    await spielen(db, DIESE);
    const nachher = (await q("select to_jsonb(r) j from public.role_permissions r where rolle = 'ln_manager' and permission = 'ansicht.projekte'")).map((x) => JSON.stringify(x.j));
    expect(nachher).toEqual(vorher);
    expect(nachher).toHaveLength(1);
  });
});
