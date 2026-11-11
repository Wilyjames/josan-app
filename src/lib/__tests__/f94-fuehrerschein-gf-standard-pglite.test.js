// ============================================================
//  F94 (revue 18 fuhrpark, H3 · DECISIONS-1111 n° 30) — « Führerscheine
//  pflegen » : la Geschäftsführung est dans le STANDARD, partout où il se lit.
//
//  Trois lieux disent le standard d'un droit, et ils doivent dire la même chose :
//   ① le catalogue du code (`rechteKatalog.js`, la valeur de secours du client) ;
//   ② `rechte_katalog.standard` au serveur (l'écran des droits le lit, et
//      « Standard wiederherstellen » s'y fie) — migration 20261111404700 ;
//   ③ la ligne de `role_permissions` — migration 20261111308000 (wagon
//      rev-fuhrpark). CE BANC EST ROUGE SANS ELLE : le catalogue ne se livre
//      pas avant le droit.
//  PGlite, toutes les migrations, monde de banc.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../../__tests__/bugs947/l15/_pglite-dekor.js";
import { standardRollen } from "../rechteKatalog.js";
import { STANDARD_NACH_W4, standardNachW4Fehlt } from "../../../scripts/w4/rechte-saat.mjs";

const RECHT = "sonder.fuehrerschein_pflegen";
const NEU = "20261111404700";
const ZEILE = "20261111308000";
let db; let vorher; let nachher; let zeilenVorher; let zeilenNachher;
const standard = async () => (await db.query("select recht, standard from public.rechte_katalog order by 1")).rows
  .map((x) => `${x.recht}|${[...x.standard].join(",")}`);
const zeilen = async () => (await db.query("select rolle::text r, permission p from public.role_permissions order by 1, 2")).rows.map((x) => `${x.r}|${x.p}`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const meine = alle.find((f) => String(f).includes(NEU));
  for (const f of alle) if (f !== meine) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  vorher = await standard(); zeilenVorher = await zeilen();
  if (meine) { await spielen(db, meine); nachher = await standard(); zeilenNachher = await zeilen(); await spielen(db, meine); }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("F94 · Führerscheine pflegen — le standard nomme la Geschäftsführung", () => {
  it("① le catalogue du code : master, fuhrpark, chefin", () => {
    expect([...standardRollen(RECHT)].sort()).toEqual(["chefin", "fuhrpark", "master"]);
  });
  it("le standard gagné après la W4 est déclaré, et sa migration existe et nomme le droit", () => {
    expect(STANDARD_NACH_W4[RECHT] && STANDARD_NACH_W4[RECHT].neu).toEqual(["chefin"]);
    expect(String(STANDARD_NACH_W4[RECHT].migration)).toContain(NEU);
    expect(standardNachW4Fehlt()).toEqual([]);
  });
  it("② le standard du serveur : avant sans chefin, après avec — et rien d'autre ne bouge", () => {
    const avant = vorher.find((z) => z.startsWith(RECHT + "|"));
    const apres = nachher.find((z) => z.startsWith(RECHT + "|"));
    expect(avant.split("|")[1].split(",")).not.toContain("chefin");
    expect(apres.split("|")[1].split(",").sort()).toEqual(["chefin", "fuhrpark", "master"]);
    expect(nachher.filter((z) => !vorher.includes(z))).toEqual([apres]);
    expect(vorher.filter((z) => !nachher.includes(z))).toEqual([avant]);
  });
  it("la migration du standard ne touche aucune ligne de droit", () => {
    expect(zeilenNachher).toEqual(zeilenVorher);
  });
  it("rejouée : idempotente", async () => {
    expect(await standard()).toEqual(nachher);
    expect(await zeilen()).toEqual(zeilenNachher);
  });
  it("③ le droit lui-même est posé pour la Geschäftsführung (20261111308000 : ce wagon SUIT le wagon rev-fuhrpark)", () => {
    expect(migrationsListe().some((f) => String(f).includes(ZEILE)), "la migration 20261111308000 est dans l'arbre").toBe(true);
    expect(zeilenNachher).toContain("geschaeftsfuehrung|" + RECHT);
  });
});
