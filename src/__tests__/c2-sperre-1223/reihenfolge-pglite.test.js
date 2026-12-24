// A3-PERSONAL (23.12.2026) — réunion des lots 2 à 6 de C2-SPERRE : l'ordre de pose de 152000 et 152100 avec 651000 (la cloche de nuit
// rapide, déjà posée), la double pose, et l'ordre des retours. Base de bout en bout, aucune donnée de personne.
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const HAUPT = "20261223152000_plansperre_haupt_1223", GLOCKEN = "20261223152100_ablauf_glocken_sperre_1223", SCHNELL = "20261223651000_dok_ablauf_schnell_1223";
const vor = (n) => fs.readFileSync(`supabase/migrations/${n}.sql`, "utf8"), zurueck = (n) => fs.readFileSync(`supabase/rollback/${n}_inverse.sql`, "utf8");
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const NAMEN = ["dokument_typ_gedeckt", "waechter_ablauf_stempel_1223", "erinnerungen_verarbeiten", "dok_ablauf_ma_soll", "dok_ablauf_ma_glocken", "plan_sperre_pruefen", "plan_sperre_tabelle_pruefen",
  "plansperre_haupt_ein", "plansperre_haupt_setzen", "dokument_ablauf_sperrt"];
const defs = () => q("select p.oid::regprocedure::text f, md5(pg_get_functiondef(p.oid)) h, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any($1) order by 1", [NAMEN]);
const quelle = async (f) => (await q("select prosrc s from pg_proc where pronamespace = 'public'::regnamespace and proname = $1", [f]))[0].s;
const schluessel = async () => (await q("select value ->> 'plansperre.haupt_1223' v from public.app_config where key = 'read_from'"))[0].v;

beforeAll(async () => { db = await basisAufbauen({ ohne: [`${HAUPT}.sql`, `${GLOCKEN}.sql`, `${SCHNELL}.sql`] }); }, 900000);
afterAll(async () => { if (db) await db.close(); });

it("comme en production : 651000 d'abord, puis 152000 et 152100 ; la version rapide reste, aucune clé posée", async () => {
  await db.exec(vor(SCHNELL)); const start = await defs();
  await db.exec(vor(HAUPT)); await db.exec(vor(GLOCKEN));
  const s = await quelle("dok_ablauf_ma_soll"); expect(s).toContain("SRV3 20261223651000"); expect(s).toContain("dokument_ablauf_sperrt");
  expect(await quelle("dok_ablauf_ma_glocken")).toContain("SRV3 20261223651000");
  expect(await schluessel()).toBe(null);
  expect((await q("select public.plansperre_haupt_ein() e"))[0].e).toBe(true);
  // déjà posées : une deuxième pose ne change rien, 651000 comprise
  const einmal = await defs(); await db.exec(vor(HAUPT)); await db.exec(vor(GLOCKEN)); await db.exec(vor(SCHNELL)); expect(await defs()).toEqual(einmal);
  // retour de 152000 seul : refusé, rien de changé (sinon les cloches de la nuit s'arrêtent)
  await expect(db.exec(zurueck(HAUPT))).rejects.toThrow("jouer d'abord l'inverse de 20261223152100"); expect(await defs()).toEqual(einmal);
  // les deux retours, dans l'ordre : au bit près, comme avant
  await db.exec(zurueck(GLOCKEN)); await db.exec(zurueck(HAUPT)); expect(await defs()).toEqual(start);
});
it("dans l'ordre des numéros (base neuve), 651000 arrivée après renonce : c'est pourquoi elle passe d'abord", async () => {
  await db.exec(zurueck(SCHNELL)); await db.exec(vor(HAUPT)); await db.exec(vor(GLOCKEN)); const d = await defs();
  await db.exec(vor(SCHNELL)); expect(await defs()).toEqual(d);
  expect(await quelle("dok_ablauf_ma_soll")).not.toContain("SRV3 20261223651000");
});
