// ============================================================
//  M2.chef-serveur-2 11.11.2026 — 20261111429400 / 410 / 420 / 430 / 440 : REJOUABLES.
//  Chaque migration rejouée une seconde fois ne change aucun corps (la marque
//  « /* 4294x0 … */ » saute la greffe), la marque est présente UNE fois, et
//  Schalter AUS chaque fonction aide rend « rien » (comportement d'avant).
//  PGlite, toutes les migrations. DATEN ERFUNDEN.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen } from "../w4/_ma-schreiben.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const FN = {
  "public.lohndroits_kraftstoff_konto_garde()": "/* 429400 beleg_geldfelder_fest */",
  "public.app_state_eigen_spec_von(text)": "/* 429410 ma_doppel_lesen */",
  "public.d5_regeln_pruefen(text, jsonb, jsonb)": "/* 429420 rf2_archiv */",
  "public.lohndroits_lohnabzug_monat_garde()": "/* 429430 folgemonat */",
};
const MIG = ["20261111429400_m2_kraftstoff_beleg_geldfelder_fest.sql", "20261111429410_m2_kraftstoff_ma_doppel_lesen.sql", "20261111429420_m2_fuhrpark_rf2_archiv.sql",
  "20261111429430_m2_lohnabzug_folgemonat_buchen.sql", "20261111429440_m2_postfach_doppel_teilrecht.sql"];
const teilrecht = async () => (await db.query("select regel::text r from public.app_state_teilrecht where grundschluessel = 'state:fuelreq' and bereich = 'dateien'")).rows[0].r;
let db;
const koerper = async () => Object.fromEntries(await Promise.all(Object.keys(FN).map(async (f) =>
  [f, (await db.query(`select pg_get_functiondef('${f}'::regprocedure) d`)).rows[0].d])));

beforeAll(async () => { db = await baseAufbauen(); }, 600000);
afterAll(async () => { if (db) await db.close(); });

it("les quatre greffes et la part dateien sont posées, une marque chacune ; rejouer les cinq fichiers ne change rien", async () => {
  const vor = await koerper(); const regelVor = await teilrecht();
  expect(JSON.parse(regelVor).teile.doppelVersuche).toEqual({ form: "liste", nur_neu: true, kein_weg: true, neu: "in:status=offen" });
  for (const [f, marke] of Object.entries(FN)) expect(vor[f].split(marke).length - 1).toBe(1);
  for (const m of MIG) await spielen(db, m);
  expect(await koerper()).toEqual(vor);
  expect(await teilrecht()).toBe(regelVor);
});

it("Schalter AUS (défaut) : les interrupteurs sont faux, la spec MA de state:fuelreq est rendue telle quelle", async () => {
  const r = (await db.query(`select public.kraftstoff_beleg_geldfelder_fest_an() a, public.kraftstoff_ma_doppel_lesen_an() b, public.d5_rf2_archiv_an() c,
    public.lohnabzug_folgemonat_an() e,
    public.kraftstoff_ma_doppel_spec('state:fuelreq', s.spec) = s.spec d
    from public.app_state_eigen_spec s where s.grundschluessel = 'state:fuelreq'`)).rows[0];
  expect(r).toEqual({ a: false, b: false, c: false, d: true, e: false });
});
