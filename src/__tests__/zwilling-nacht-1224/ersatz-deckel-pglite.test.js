// ============================================================
//  ZWILLING-SMART-3 (24.12.2026) · 20261224011100_ersatz_deckel_hoch_1224 (PGlite, arbre entier, monde de banc, DONNÉES INVENTÉES).
//   ① clé vernetzung:auto_max_1217 AUS : rien n'est écrit ;
//   ② un niveau déjà enregistré > 1 : le plafond N'EST PAS levé (rien ne part tout seul par surprise) ;
//   ③ clé AN, pas de niveau > 1 : le plafond de D1.app.ersatzKette passe de 1 à 4, et lui seul ; le niveau réglé ne bouge pas ; rejouable ;
//   ④ l'inverse rend la ligne d'avant et se rejoue.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224011100_ersatz_deckel_hoch_1224", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
const ID = "D1.app.ersatzKette";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const deckel = async () => (await q("select deckel from public.zwilling_ablauf_deckel where ablauf_id = $1", [ID]))[0]?.deckel ?? null;
const andere = async () => (await q("select md5(string_agg(ablauf_id || ':' || deckel, ',' order by ablauf_id)) h from public.zwilling_ablauf_deckel where ablauf_id <> $1", [ID]))[0].h;
const stufen = async () => (await q("select md5(coalesce(string_agg(ablauf_id || ':' || stufe || ':' || quelle, ',' order by ablauf_id), '')) h from public.zwilling_ablauf_stufe"))[0].h;
const vorher = async () => (await q("select count(*)::int n from public.zwilling_plafonds_vorher where art = 'deckel' and id = $1", [ID]))[0].n;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  // le monde de banc a peut-être déjà joué la migration : on repart de la ligne d'avant.
  await db.exec(INV);
  await q("update public.zwilling_ablauf_deckel set deckel = 1 where ablauf_id = $1", [ID]);
  await q("delete from public.zwilling_plafonds_vorher where art = 'deckel' and id = $1", [ID]).catch(() => {});
  await q("delete from public.zwilling_ablauf_stufe where ablauf_id = $1", [ID]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261224011100 · le plafond de « Ersatz über die Ersatzkette einplanen »", () => {
  it("① clé auto-max éteinte : rien n'est écrit", async () => {
    await karte({ "vernetzung:auto_max_1217": "aus" });
    await db.exec(MIG);
    expect(await deckel()).toBe(1); expect(await vorher()).toBe(0);
  });
  it("② un niveau déjà enregistré au-dessus de 1 : le plafond n'est pas levé", async () => {
    await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 3, 'eigen')", [ID]); // clé éteinte : le trigger ne rabat pas
    expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [ID]))[0].stufe).toBe(3);
    await karte({ "vernetzung:auto_max_1217": "an" });
    await db.exec(MIG);
    expect(await deckel()).toBe(1); expect(await vorher()).toBe(0);
    await q("delete from public.zwilling_ablauf_stufe where ablauf_id = $1", [ID]);
  });
  it("③ clé allumée : 1 → 4 pour cet Ablauf seul ; le niveau réglé ne bouge pas ; rejouable", async () => {
    await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 1, 'eigen')", [ID]);
    const a = await andere(), s = await stufen();
    await db.exec(MIG);
    expect(await deckel()).toBe(4); expect(await vorher()).toBe(1);
    expect(await andere()).toBe(a); expect(await stufen()).toBe(s);
    await db.exec(MIG);
    expect(await deckel()).toBe(4); expect(await vorher()).toBe(1); expect(await stufen()).toBe(s);
    expect((await q("select (vorher ->> 'deckel')::int d from public.zwilling_plafonds_vorher where art = 'deckel' and id = $1", [ID]))[0].d).toBe(1);
  });
  it("④ l'inverse rend le plafond d'avant, garde le niveau réglé, et se rejoue", async () => {
    const s = await stufen(), a = await andere();
    await db.exec(INV);
    expect(await deckel()).toBe(1); expect(await vorher()).toBe(0); expect(await stufen()).toBe(s); expect(await andere()).toBe(a);
    await db.exec(INV);
    expect(await deckel()).toBe(1);
    await db.exec(MIG); expect(await deckel()).toBe(4);
  });
});
