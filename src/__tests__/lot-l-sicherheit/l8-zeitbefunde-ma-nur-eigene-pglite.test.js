// ============================================================
//  LOT L · 8 (11.11.2026) — state:zeitbefunde : app_state_eigen_lesen servait
//  à un Mitarbeiter les corrections d'heures de tous ses collègues (sans les €).
//  20261111111700 pose le projecteur « zeitbefunde » — désarmé ; l'armer est
//  une ligne de spec (runbook). `LOTL_OHNE=1` : sans la migration, ② est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code } from "./_welt.js";

const MIGRATION = "20261111111700_lot_l_zeitbefunde_ma_nur_eigene.sql";
const K = (min) => [{ minuten: min, kategorie: "pause", satzCentProStunde: 1850, abweichungCent: 925 }];
const WERT = {
  "s:11|p:ben bauer": { id: "s:11|p:ben bauer", person: { name: "Ben Bauer", maId: "ben-b" }, korrekturen: K(30) },
  "s:11|p:anna arndt": { id: "s:11|p:anna arndt", person: { name: "Anna Arndt", maId: "anna-a" }, korrekturen: K(15) },
  "t:2026-11-03|p:anna arndt": { id: "t:2026-11-03|p:anna arndt", person: { name: "Anna  Arndt", maId: null }, korrekturen: K(45) },
  "t:2026-11-04|p:ben bauer": { id: "t:2026-11-04|p:ben bauer", person: { name: "Ben Bauer", maId: null }, korrekturen: K(60) },
  "s:12|p:anna arndt": { id: "s:12|p:anna arndt", person: { name: "Anna Arndt", maId: "ben-b" }, korrekturen: K(5) },
};
const ARMER = `update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('ma', jsonb_build_object('projektor', 'zeitbefunde', 'ohne', spec -> 'ohne'))
 where grundschluessel = 'state:zeitbefunde'`;
const DESARMER = "update public.app_state_eigen_spec set spec = spec - 'ma' where grundschluessel = 'state:zeitbefunde'";
let db;
const lesen = async (wer) => {
  const r = (await als(db, wer, () => db.query("select public.app_state_eigen_lesen('state:zeitbefunde') r"))).rows[0].r;
  return r && JSON.parse(r.value);
};

beforeAll(async () => {
  db = await welt([MIGRATION]);
  await db.query("update public.mitarbeiter set source_key = 'ma:' || lower(split_part(name, ' ', 1)) || '-' || lower(left(split_part(name, ' ', 2), 1))");
  await db.query("insert into public.app_state (key, value) values ('state:zeitbefunde', $1)", [JSON.stringify(WERT)]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 8 · le Mitarbeiter ne reçoit que ses Zeitbefunde", () => {
  it("① désarmé (défaut) : rien ne change — la part d'Anna est celle d'avant", async () => {
    expect(Object.keys(await lesen("anna")).sort()).toEqual(Object.keys(WERT).sort());
  });

  it("② armé : Anna reçoit les siens (par maId ; sans maId, par son nom) — pas ceux de Ben, pas l'homonyme rattaché à un autre maId", async () => {
    await db.query(ARMER);
    const v = await lesen("anna");
    expect(Object.keys(v).sort()).toEqual(["s:11|p:anna arndt", "t:2026-11-03|p:anna arndt"]);
    expect(JSON.stringify(v)).not.toMatch(/Ben Bauer|ben-b/);
  });

  it("③ armé : ses propres corrections restent entières, toujours sans les € (la règle « ohne » suit)", async () => {
    const z = (await lesen("anna"))["s:11|p:anna arndt"].korrekturen[0];
    expect(z.minuten).toBe(15);
    expect(z.kategorie).toBe("pause");
    expect(z.satzCentProStunde).toBeUndefined();
    expect(z.abweichungCent).toBeUndefined();
  });

  it("④ armé : le bureau lit comme avant (toutes les entrées, sans les € sans lohn.betraege_lesen)", async () => {
    const v = await lesen("tom");
    expect(Object.keys(v).sort()).toEqual(Object.keys(WERT).sort());
    expect(v["s:11|p:ben bauer"].korrekturen[0].minuten).toBe(30);
    expect(v["s:11|p:ben bauer"].korrekturen[0].satzCentProStunde).toBeUndefined();
  });

  it("⑤ armé : Anna ne change toujours pas l'entrée de Ben, et la clé ne se vide pas par sa part", async () => {
    const version = Number((await db.query("select version from public.app_state where key = 'state:zeitbefunde'")).rows[0].version);
    const mine = await lesen("anna");
    expect(await code(als(db, "anna", () => db.query("select public.app_state_eigen_schreiben('state:zeitbefunde', $1, $2)",
      [JSON.stringify({ ...mine, "s:11|p:ben bauer": { id: "s:11|p:ben bauer", person: { name: "Ben Bauer", maId: "ben-b" }, korrekturen: K(999) } }), version])))).not.toBe("ok");
    const nach = JSON.parse((await db.query("select value from public.app_state where key = 'state:zeitbefunde'")).rows[0].value);
    expect(nach).toEqual(WERT);
  });

  it("⑥ désarmer rend la part d'avant", async () => {
    await db.query(DESARMER);
    expect(Object.keys(await lesen("anna")).sort()).toEqual(Object.keys(WERT).sort());
  });
});
